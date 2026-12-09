// Every route the browser calls, in the order an episode meets them. Routing mistakes hide here:
// a route that only answers to one method, or an action that matches a broader route first.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { createApp } from "../server/http.ts";
import type { RunOptions } from "../server/hermes.ts";
import { FakeRunner, PITCHES, SPEC, json, registerComposition, setup, writeScript, type FakeTurn } from "./helpers.ts";

/** Set by the test when it needs the first pitch run to stay in flight. */
let holdPitch = false;

/** An agent that does everything right: pitches, a brief, a script, scenes, a package. */
const happy = (options: RunOptions): FakeTurn => {
  switch (FakeRunner.stepOf(options)) {
    case "pitch": {
      const turn: FakeTurn = { text: json(PITCHES) };
      if (holdPitch) {
        holdPitch = false;
        turn.hold = true;
      }
      return turn;
    }
    case "spec":
      return { text: json(SPEC) };
    case "script":
      return { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "Script written.", files: ["build/ep02/sources.md"] }) };
    case "script_review":
    case "scenes_review":
      return { text: json({ verdict: "pass", summary: "Solid work.", findings: [] }) };
    case "scenes":
      return { write: (root) => registerComposition(root, "ep02"), text: json({ status: "done", composition_id: "ep02", typecheck: "pass" }) };
    case "package":
      return {
        write: (root) => {
          fs.mkdirSync(path.join(root, "build/ep02/youtube"), { recursive: true });
          fs.writeFileSync(path.join(root, "build/ep02/youtube/package.md"), "# Package\n");
        },
        text: json({ status: "done", file: "build/ep02/youtube/package.md", recommended_title: "Title" }),
      };
    default:
      throw new Error(`Unexpected step ${options.sessionName}`);
  }
};

type Reply = { status: number; body: any };

test("every route answers, and answers with the episode as it stands", async (t) => {
  const ctx = setup(happy);
  const { engine } = ctx;
  engine.importExisting();
  const server = createApp(ctx.cfg, engine, ctx.hub);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  t.after(async () => {
    await engine.shutdown();
    server.close();
    ctx.cleanup();
  });

  const call = async (method: string, route: string, body?: unknown): Promise<Reply> => {
    const response = await fetch(`${base}${route}`, { method, headers: body === undefined ? {} : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null };
  };
  /** An action on an episode: assert the status, let the agents finish, return the episode as it stands then. */
  const act = async (method: string, route: string, body: unknown, status = 200, ep = "ep02") => {
    const reply = await call(method, route, body);
    assert.equal(reply.status, status, `${method} ${route}: ${JSON.stringify(reply.body).slice(0, 160)}`);
    await engine.idle();
    return (await call("GET", `/api/episodes/${ep}`)).body;
  };
  const stepStatus = (detail: { steps: { id: string; status: string }[] }, id: string) => detail.steps.find((step) => step.id === id)?.status;

  // Reading
  assert.equal((await call("GET", "/api/state")).body.profiles.length, 4);
  assert.equal((await call("GET", "/api/activity?limit=5")).body.length, 0);
  assert.equal((await call("GET", "/api/rack")).body.units.length, 4);
  assert.ok((await call("GET", "/api/environment")).body.checks.length > 5);
  assert.equal((await call("GET", "/api/settings")).body.maxFixRounds, 2);
  assert.equal((await call("PUT", "/api/settings", { maxFixRounds: 1 })).status, 200);
  assert.equal((await call("PUT", "/api/settings", { maxFixRounds: -1 })).status, 400);
  assert.deepEqual(await call("GET", "/api/episodes/ep01/trace/999"), { status: 200, body: { events: [], latest: 0 } });
  assert.equal((await call("GET", "/api/episodes/ep01/trace/abc")).status, 400);
  assert.equal((await call("GET", "/api/episodes/ep99")).status, 404);
  assert.equal((await call("GET", "/api/files?path=src/episodes/ep01/script.json")).status, 200);
  assert.equal((await call("GET", "/api/files?path=patchbay/package.json")).status, 403, "Patchbay's own files are not served");
  assert.equal((await call("GET", "/api/files?path=../secrets")).status, 403);

  // Pitches
  holdPitch = true;
  const created = await call("POST", "/api/episodes", { seed: "post-quantum for developers" });
  assert.equal(created.status, 201);
  assert.equal(created.body.episode.id, "ep02");
  let detail = await call("GET", "/api/episodes/ep02").then((reply) => reply.body);
  assert.equal(detail.inflight.length, 1, "the pitch run is in flight");
  assert.equal((await call("POST", "/api/episodes/ep02/select-pitch", { index: 0 })).status, 409, "nothing to choose from while the pitches are being written");
  (ctx.runner.handles[0] as unknown as { release: () => void }).release();
  await engine.idle();
  detail = await call("GET", "/api/episodes/ep02").then((reply) => reply.body);
  assert.equal(stepStatus(detail, "pitch"), "needs_human");
  await engine.idle();
  detail = await call("GET", "/api/episodes/ep02").then((reply) => reply.body);
  assert.equal(stepStatus(detail, "pitch"), "needs_human");

  await act("POST", "/api/episodes/ep02/new-pitches", {}, 409);
  detail = await act("POST", "/api/episodes/ep02/new-pitches", { note: "More concrete, please." });
  assert.equal(stepStatus(detail, "pitch"), "needs_human", "the same thread pitches again");
  assert.equal((await call("POST", "/api/episodes/ep02/select-pitch", { index: 99 })).status, 409);

  // Brief
  detail = await act("POST", "/api/episodes/ep02/select-pitch", { index: 1 });
  assert.equal(stepStatus(detail, "brief"), "needs_human");
  assert.equal(detail.episode.title, SPEC.title);
  const edited = await act("PUT", "/api/episodes/ep02/brief", {
    title: "Passkey replay, edited",
    thesis: "Edited thesis.",
    target_seconds: 300,
    chapters: [{ id: "hook", chapter: "01 / ORIGIN", purpose: "p", artifacts: ["a", "b"] }, { chapter: "02 / REPLAY" }],
    signature_artifacts: ["WebAuthn JSON"],
  });
  assert.equal(edited.episode.title, "Passkey replay, edited");
  assert.equal(edited.episode.thesis, "Edited thesis.");
  assert.equal(edited.episode.target_seconds, 300);
  assert.deepEqual(edited.episode.spec.chapters, [
    { id: "hook", chapter: "01 / ORIGIN", purpose: "p", artifacts: ["a", "b"] },
    { id: "replay", chapter: "02 / REPLAY", purpose: "", artifacts: [] },
  ]);
  assert.deepEqual(edited.episode.spec.signature_artifacts, ["WebAuthn JSON"]);
  assert.equal(edited.decisions[0].note, "Brief edited: title, thesis, target length, chapters, signature artifacts", "the record names what changed");
  await call("PUT", "/api/episodes/ep02/brief", { title: "Passkey replay, edited" });
  assert.equal((await call("GET", "/api/episodes/ep02")).body.decisions[0].note, "Brief saved without changes");

  detail = await act("POST", "/api/episodes/ep02/request-changes", { target: "spec", note: "Tighten the audience." });
  assert.equal(stepStatus(detail, "brief"), "needs_human", "the revised brief comes back to the same sign-off");

  // Script
  detail = await act("POST", "/api/episodes/ep02/approve", { note: "thesis is right" });
  assert.equal(stepStatus(detail, "script_signoff"), "needs_human");
  await act("POST", "/api/episodes/ep02/request-changes", { target: "script" }, 409);
  assert.equal((await call("PUT", "/api/episodes/ep02/brief", { title: "signed already" })).status, 409, "the brief cannot change after its sign-off");
  detail = await act("POST", "/api/episodes/ep02/request-changes", { target: "script", note: "Cue a is two sentences." });
  assert.equal(stepStatus(detail, "script_signoff"), "needs_human", "the critic sees the fix first");
  assert.equal((await call("POST", "/api/episodes/ep02/retry", {})).status, 409, "nothing failed");

  // Scenes and master
  detail = await act("POST", "/api/episodes/ep02/approve", {});
  assert.equal(stepStatus(detail, "visuals_signoff"), "needs_human");
  assert.equal((await call("POST", "/api/episodes/ep02/rebuild-narration", {})).status, 409, "nothing to merge until a recording exists");
  fs.mkdirSync(path.join(ctx.cfg.root, "voice", "ep02"), { recursive: true });
  fs.writeFileSync(path.join(ctx.cfg.root, "voice", "ep02", "a.m4a"), "audio");
  assert.equal((await call("POST", "/api/episodes/ep02/rebuild-narration", {})).status, 202);
  await engine.idle();
  detail = await act("POST", "/api/episodes/ep02/approve", {});
  assert.equal(stepStatus(detail, "final_signoff"), "needs_human");
  assert.equal((await call("POST", "/api/episodes/ep02/rerun", { jobs: ["nonsense"] })).status, 409, "an unknown job is refused");
  detail = await act("POST", "/api/episodes/ep02/approve", {});
  assert.equal(detail.episode.status, "approved");
  assert.equal(detail.episode.current_step, null);
  assert.equal((await call("POST", "/api/episodes/ep02/approve", {})).status, 409, "there is no sign-off left");
  await act("POST", "/api/episodes/ep02/published", { url: "ftp://nope" }, 409);
  detail = await act("POST", "/api/episodes/ep02/published", { url: "https://youtu.be/x" });
  assert.equal(detail.episode.status, "published");
  assert.equal(detail.episode.youtube_url, "https://youtu.be/x");
  await act("POST", "/api/episodes/ep02/restart", { step: "scenes" }, 409);
  await act("POST", "/api/episodes/ep02/delete", {}, 409);

  // Archive, delete, and ids that are never reused
  detail = await act("POST", "/api/episodes/ep02/archive", {});
  assert.equal(detail.episode.status, "archived");
  await act("POST", "/api/episodes/ep01/delete", {}, 409, "ep01");
  const second = await call("POST", "/api/episodes", { brief: "A draft that goes nowhere" });
  assert.equal(second.status, 201);
  assert.equal(second.body.episode.id, "ep03", "an archived id is not handed out again");
  await engine.idle();
  await act("POST", "/api/episodes/ep03/archive", {}, 200, "ep03");
  assert.deepEqual(await call("POST", "/api/episodes/ep03/delete", {}), { status: 200, body: { ok: true } });
  assert.equal((await call("GET", "/api/episodes/ep03")).status, 404);
  assert.equal((await call("GET", "/api/activity?limit=200")).body.length > 10, true, "everything above is on the record");
});
