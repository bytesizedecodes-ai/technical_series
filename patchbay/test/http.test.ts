import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { createApp } from "../server/http.ts";
import { SPEC, json, setup, writeScript } from "./helpers.ts";

async function start(t: { after: (fn: () => unknown | Promise<unknown>) => void }) {
  const ctx = setup((options) => (options.sessionName.includes(":script:") ? { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "script" }) } : { text: json(SPEC) }));
  ctx.engine.importExisting();
  const server = createApp(ctx.cfg, ctx.engine, ctx.hub);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as { port: number }).port;
  t.after(async () => {
    await ctx.engine.shutdown();
    server.close();
    ctx.cleanup();
  });
  return { ...ctx, base: `http://127.0.0.1:${port}` };
}

/** fetch will not send a Host header of its own choosing, so this goes through http.request. */
const statusWithHost = (url: string, host: string) =>
  new Promise<number | undefined>((resolve, reject) => {
    http.get(url, { headers: { host } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    }).on("error", reject);
  });

const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });

test("the API serves state and refuses requests that do not come from the app's own pages", async (t) => {
  const { base } = await start(t);
  const state = await (await fetch(`${base}/api/state`)).json();
  assert.equal(state.profiles.length, 4, "the four profiles of the team");
  assert.deepEqual(state.episodes.map((ep: { id: string }) => ep.id), ["ep01"], "the episode on disk was imported");
  assert.equal(state.episodes[0].origin, "imported");

  assert.equal((await post(`${base}/api/episodes`, { brief: "x" }, { "Content-Type": "text/plain" })).status, 415, "changes need JSON");
  assert.equal(await statusWithHost(`${base}/api/state`, "evil.example"), 403, "another site cannot read this server");
  assert.equal(await statusWithHost(`${base}/api/state`, `127.0.0.1:${new URL(base).port}`), 200);
  assert.equal((await fetch(`${base}/api/nothing`)).status, 404);
  const empty = await post(`${base}/api/episodes`, {});
  assert.equal(empty.status, 409, "an empty request explains itself");
  assert.equal((await fetch(`${base}/api/episodes/ep99`)).status, 404, "an unknown episode is not found");
  assert.equal((await post(`${base}/api/episodes/ep01/approve`, {})).status, 409, "an action on an episode is never mistaken for a new episode");
  assert.equal((await (await fetch(`${base}/api/state`)).json()).episodes.length, 1, "and nothing was created by it");
  assert.match(String((await (await post(`${base}/api/episodes`, {})).json()).error), /Give a seed idea or a brief/);
});

test("an episode is created, approved at a gate, and guarded when it is not waiting", async (t) => {
  // The brief stays in flight until released, so "not waiting yet" is a state the test holds open.
  const ctx = setup((options) => (options.sessionName.includes(":spec:") ? { hold: true, text: json(SPEC) } : options.sessionName.includes(":script:") ? { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "script" }) } : { text: json({ verdict: "pass", summary: "Fine.", findings: [] }) }));
  ctx.engine.importExisting();
  const server = createApp(ctx.cfg, ctx.engine, ctx.hub);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  const { engine, runner } = ctx;
  t.after(async () => {
    await engine.shutdown();
    server.close();
    ctx.cleanup();
  });

  const created = await post(`${base}/api/episodes`, { brief: "Why passkeys resist phishing" });
  assert.equal(created.status, 201);
  const detail = await created.json();
  assert.equal(detail.episode.id, "ep02");
  assert.equal((await (await fetch(`${base}/api/episodes/ep02`)).json()).inflight.length, 1, "the brief is being drafted");

  const tooEarly = await post(`${base}/api/episodes/ep02/approve`, {});
  assert.equal(tooEarly.status, 409);
  assert.match(String((await tooEarly.json()).error), /not waiting for a sign-off/);

  (runner.handles[0] as unknown as { release: () => void }).release();

  await engine.idle();
  const approved = await post(`${base}/api/episodes/ep02/approve`, { note: "thesis is right" });
  assert.equal(approved.status, 200);
  await engine.idle();
  const after = await (await fetch(`${base}/api/episodes/ep02`)).json();
  assert.equal(after.episode.status, "waiting");
  assert.equal(after.steps.find((step: { id: string }) => step.id === "script_signoff").status, "needs_human");
  assert.ok(after.artifacts.some((artifact: { path: string }) => artifact.path === "src/episodes/ep02/script.json"));
  assert.ok(after.decisions.some((decision: { action: string; note: string }) => decision.action === "approve" && decision.note === "thesis is right"));

  const trace = await (await fetch(`${base}/api/episodes/ep02/trace/${after.runs[1].id}`)).json();
  assert.ok(trace.events.some((event: { type: string }) => event.type === "init"), "the run's events are kept");

  const badTarget = await post(`${base}/api/episodes/ep02/request-changes`, { target: "package", note: "x" });
  assert.match(String((await badTarget.json()).error), /cannot be revised/);
  const noNote = await post(`${base}/api/episodes/ep02/request-changes`, { target: "script" });
  assert.equal(noNote.status, 409);
  assert.match(String((await noNote.json()).error), /Describe what should change/);
});

test("files are served only from the repository's output folders, with byte ranges", async (t) => {
  const { base, cfg } = await start(t);
  fs.mkdirSync(path.join(cfg.root, "out"), { recursive: true });
  fs.writeFileSync(path.join(cfg.root, "out", "clip.bin"), Buffer.alloc(1000, 7));
  fs.writeFileSync(path.join(cfg.root, ".env"), "SECRET=1");
  fs.mkdirSync(cfg.dataDir, { recursive: true });
  fs.writeFileSync(path.join(cfg.settingsPath), "{}");

  const whole = await fetch(`${base}/api/files?path=out/clip.bin`);
  assert.equal(whole.status, 200);
  assert.equal((await whole.arrayBuffer()).byteLength, 1000);
  assert.equal(whole.headers.get("accept-ranges"), "bytes");

  const part = await fetch(`${base}/api/files?path=out/clip.bin`, { headers: { range: "bytes=100-199" } });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get("content-range"), "bytes 100-199/1000");
  assert.equal((await part.arrayBuffer()).byteLength, 100);

  for (const forbidden of ["../.env", ".env", "patchbay/data/settings.json", "package.json", "src/Root.tsx", "/etc/hosts"]) {
    const response = await fetch(`${base}/api/files?path=${encodeURIComponent(forbidden)}`);
    assert.equal(response.status, 403, forbidden);
  }
  assert.equal((await fetch(`${base}/api/files?path=out/missing.bin`)).status, 404);
});

test("the browser receives every change as it happens", async (t) => {
  const { base, engine } = await start(t);
  const stream = await fetch(`${base}/api/events?episode=ep02`);
  assert.equal(stream.status, 200);
  assert.match(String(stream.headers.get("content-type")), /text\/event-stream/);
  const reader = stream.body!.getReader();
  const decoder = new TextDecoder();
  await reader.read(); // the retry line

  void post(`${base}/api/episodes`, { brief: "Something" }).then(() => engine.idle());
  let text = "";
  while (!text.includes("event: change")) {
    const chunk = await Promise.race([reader.read(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000))]);
    assert.notEqual(chunk?.done, true, "the stream stays open");
    assert.ok(chunk?.value, "an event arrived within five seconds");
    text += decoder.decode(chunk.value);
  }
  await reader.cancel();
  assert.match(text, /event: event\ndata: .*"type":"episode_created"/);
  assert.match(text, /"needs_human"/, "the sign-off is announced");
  assert.match(text, /id: \d+/);
});

test("settings are validated and saved", async (t) => {
  const { base, cfg } = await start(t);
  assert.equal((await fetch(`${base}/api/settings`)).status, 200);
  const bad = await fetch(`${base}/api/settings`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ maxFixRounds: 99 }) });
  assert.equal(bad.status, 400);
  const badTools = await fetch(`${base}/api/settings`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ toolsets: { critic: "file; rm -rf" } }) });
  assert.equal(badTools.status, 400);

  const saved = await fetch(`${base}/api/settings`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ maxFixRounds: 0, yolo: false }) });
  assert.equal(saved.status, 200);
  const after = await (await fetch(`${base}/api/settings`)).json();
  assert.equal(after.maxFixRounds, 0);
  assert.equal(after.yolo, false);
  assert.equal(cfg.settings.maxFixRounds, 0, "the running engine sees the new setting");
  assert.equal(JSON.parse(fs.readFileSync(cfg.settingsPath, "utf8")).yolo, false, "and it is on disk for the next start");
});

test("the app itself is served, and unknown paths get its shell", async (t) => {
  const { base, cfg } = await start(t);
  fs.writeFileSync(path.join(cfg.root, "public", "fonts", "ibm-plex-sans-latin-400-normal.woff2"), "wOF2");
  const index = await fetch(`${base}/`);
  assert.equal(index.status, 200);
  assert.match(String(index.headers.get("content-type")), /text\/html/);
  assert.match(await index.text(), /<html[^>]+lang="en"/);
  const deep = await fetch(`${base}/episodes/ep01`);
  assert.equal(deep.status, 200);
  const font = await fetch(`${base}/fonts/ibm-plex-sans-latin-400-normal.woff2`);
  assert.equal(font.status, 200);
});

test("the narration is rebuilt as a job, and re-runs are validated before anything starts", async (t) => {
  const { base, engine, cfg } = await start(t);
  await post(`${base}/api/episodes`, { brief: "x" });
  await engine.idle();
  const refused = async (jobs: string[]) => String((await (await post(`${base}/api/episodes/ep02/rerun`, { jobs })).json()).error);
  assert.match(await refused(["render"]), /no script yet/);
  assert.match(await refused(["nonsense"]), /Nothing to re-run/);

  await post(`${base}/api/episodes/ep02/approve`, {});
  await engine.idle();
  assert.match(await refused(["voice_draft"]), /No recordings found/);
  assert.match(await refused(["stills"]), /scenes have not been built/);
  fs.mkdirSync(path.join(cfg.root, "voice", "ep02"), { recursive: true });
  fs.writeFileSync(path.join(cfg.root, "voice", "ep02", "scene-hook.m4a"), "audio");
  assert.equal((await post(`${base}/api/episodes/ep02/rebuild-narration`, {})).status, 202);
  await engine.idle();
  const detail = await (await fetch(`${base}/api/episodes/ep02`)).json();
  assert.equal(detail.adhoc, null, "the job finished");
  assert.ok(detail.runs.some((run: { kind: string; status: string; step_id?: string }) => run.step_id === "voice_draft" && run.kind === "job" && run.status === "completed"));
  assert.equal(detail.voice.human_cues, 2, "a whole-scene take covers both of its cues");
  assert.equal(detail.episode.current_step, "script_signoff", "the sign-off is still waiting where it was");
});
