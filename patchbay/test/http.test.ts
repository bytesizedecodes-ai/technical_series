// The read-only API over a fixture repository: what each route answers, and what it refuses.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { createApp, captionWindows } from "../server/http.ts";
import { Hub } from "../server/events.ts";
import { watchCatalog } from "../server/watch.ts";
import type { Watcher } from "../server/watch.ts";
import type { Config } from "../server/config.ts";
import type { CaptionWindow, Verification } from "../server/verify.ts";
import { EP01_TITLE, repository, type Fixture } from "./fixtures.ts";

type MeasureCall = { root: string; video: string; windows: CaptionWindow[]; expected: number | null };
type Response = { status: number; headers: http.IncomingHttpHeaders; body: Buffer; text: string };

type Harness = {
  fx: Fixture;
  hub: Hub;
  watcher: Watcher;
  calls: MeasureCall[];
  failMeasure: (message: string | null) => void;
  get: (path: string, headers?: Record<string, string>) => Promise<Response>;
  post: (path: string) => Promise<number>;
  open: (path: string, headers?: Record<string, string>) => Promise<{ req: http.ClientRequest; res: http.IncomingMessage }>;
  readMore: (res: http.IncomingMessage, until: (text: string) => boolean, ms?: number) => Promise<string>;
  close: () => Promise<void>;
};

/** A Verification the scripted measure returns: every check green, so these tests need not care. */
const verification = (): Verification => ({
  probe: { width: 1920, height: 1080, video_codec: "h264", pix_fmt: "yuv420p", fps: 30, audio_codec: "aac", sample_rate: 48000, channels: 2, duration: 12.5 },
  loudness: { integrated_lufs: -16.2, true_peak_dbfs: -1.4, lra_lu: 7 },
  captions: { total: 3, with_audio: 3, silent: [], levels: [{ cue: "login", start: 1, end: 4.5, scene: "hook", rms_dbfs: -19.2 }] },
  checks: [
    { name: "Resolution", expected: "1920×1080", actual: "1920×1080", pass: true },
    { name: "Audio in every caption window", expected: "3 of 3", actual: "3 of 3", pass: true },
  ],
  pass: true,
});

let harness: Harness | null = null;

/** One app on a fixture repository, with the measure call scripted so no ffmpeg runs. */
async function app(): Promise<Harness> {
  if (harness) return harness;
  const fx = repository();
  const hub = new Hub();
  const calls: MeasureCall[] = [];
  let failure: string | null = null;
  const measure = async (root: string, video: string, windows: CaptionWindow[], expected: number | null): Promise<Verification> => {
    calls.push({ root, video, windows, expected });
    if (failure) throw new Error(failure);
    return verification();
  };
  const cfg: Config = { root: fx.root, host: "127.0.0.1", port: 0 };
  const watcher = watchCatalog(fx.root, () => hub.publish({ type: "change" }), 60_000);
  const server = createApp(cfg, watcher, hub, measure);
  const port = await new Promise<number>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port));
  });

  const get = (path: string, headers?: Record<string, string>): Promise<Response> =>
    new Promise((resolve, reject) => {
      const req = http.get({ host: "127.0.0.1", port, path, headers }, (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          const body = Buffer.concat(chunks);
          resolve({ status: res.statusCode ?? 0, headers: res.headers, body, text: body.toString("utf8") });
        });
      });
      req.on("error", reject);
    });

  /** Opens a request and resolves once the response head arrives; used for the event stream. */
  const open = (path: string, headers?: Record<string, string>) =>
    new Promise<{ req: http.ClientRequest; res: http.IncomingMessage }>((resolve, reject) => {
      const req = http.get({ host: "127.0.0.1", port, path, headers }, (res) => resolve({ req, res }));
      req.on("error", reject);
    });

  /** Keeps reading an open response until the body satisfies `until`. */
  const readMore = (res: http.IncomingMessage, until: (text: string) => boolean, ms = 5000) =>
    new Promise<string>((resolve, reject) => {
      let text = "";
      const timer = setTimeout(() => {
        res.destroy();
        reject(new Error(`the stream never reached the expected content; got: ${text.slice(0, 300)}`));
      }, ms);
      res.on("data", (chunk: Buffer) => {
        text += chunk.toString("utf8");
        if (!until(text)) return;
        clearTimeout(timer);
        resolve(text);
      });
    });

    harness = {
    fx,
    hub,
    watcher,
    calls,
    failMeasure: (message) => {
      failure = message;
    },
    get,
    post: () =>
      new Promise<number>((resolve, reject) => {
        const req = http.request({ host: "127.0.0.1", port, path: "/api/state", method: "POST" }, (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode ?? 0));
        });
        req.on("error", reject);
        req.end();
      }),
    open,
    readMore,
    close: async () => {
      watcher.stop();
      await new Promise((resolve) => server.close(resolve));
      fx.cleanup();
    },
  };
  return harness;
}

after(async () => {
  if (harness) await harness.close();
});

test("the state endpoint summarises the whole repository", async () => {
  const h = await app();
  const res = await h.get("/api/state");
  assert.equal(res.status, 200);
  const body = JSON.parse(res.text) as Record<string, unknown>;
  assert.equal(body.root, h.fx.root);
  assert.equal(body.method, "docs/curriculum/README.md", "the method document is named for the pages that render it");
  assert.equal(body.pitch_sets, 2);
  assert.deepEqual((body.courses as { id: string }[]).map((course) => course.id), ["cryptography"]);
  assert.ok((body.episodes as { id: string; title: string }[]).some((episode) => episode.id === "ep01" && episode.title === EP01_TITLE));
});

test("every list and detail route answers from the catalog, and unknown names are 404s", async () => {
  const h = await app();
  const list = JSON.parse((await h.get("/api/episodes")).text) as { episodes: { id: string }[] };
  assert.deepEqual(list.episodes.map((episode) => episode.id), ["ep01", "ep04", "ep09"]);

  const detail = JSON.parse((await h.get("/api/episodes/ep01")).text) as { status: { video: boolean }; frames: unknown[]; summary: { cues: number } };
  assert.equal(detail.status.video, true);
  assert.equal(detail.frames.length, 2, "the v1 stills and the title frame are two sets");
  assert.equal(detail.summary.cues, 3);
  assert.equal((await h.get("/api/episodes/nope")).status, 404);

  const course = JSON.parse((await h.get("/api/courses/cryptography")).text) as { course: { title: string; levels: unknown[]; file: { path: string } } };
  assert.equal(course.course.title, "Cryptography — Three-Course Curriculum");
  assert.equal(course.course.levels.length, 2);
  assert.equal(course.course.file.path, "docs/curriculum/cryptography.md");
  assert.equal((await h.get("/api/courses/nope")).status, 404);

  const activity = JSON.parse((await h.get("/api/activity")).text) as { changes: { path: string }[] };
  assert.equal(activity.changes[0]?.path, "out/ep09-teaser.mp4");
  assert.equal(((JSON.parse((await h.get("/api/pitches")).text) as { pitches: unknown[] }).pitches).length, 2);
});

test("the API is read-only and localhost-only, and unknown routes say so", async () => {
  const h = await app();
  assert.equal((await h.get("/api/state", { Host: "evil.example" })).status, 403, "a cross-site host is refused");
  assert.equal(await h.post("/api/state"), 405, "nothing can be changed through Patchbay");
  const missing = await h.get("/api/nope");
  assert.equal(missing.status, 404);
  assert.match(JSON.parse(missing.text).error as string, /No such API route/);
});

test("files are served with byte ranges, so the player can seek", async () => {
  const h = await app();
  const full = await h.get("/api/files?path=out/course-1/00.episode1/session-cookie.mp4");
  assert.equal(full.status, 200);
  assert.equal(full.headers["content-type"], "video/mp4");
  assert.equal(full.text, "....mp4");

  const range = await h.get("/api/files?path=out/course-1/00.episode1/session-cookie.mp4", { Range: "bytes=2-5" });
  assert.equal(range.status, 206);
  assert.equal(range.headers["content-range"], "bytes 2-5/7");
  assert.equal(range.text, "..mp");

  const suffix = await h.get("/api/files?path=out/course-1/00.episode1/session-cookie.mp4", { Range: "bytes=-3" });
  assert.equal(suffix.status, 206);
  assert.equal(suffix.text, "mp4");

  const past = await h.get("/api/files?path=out/course-1/00.episode1/session-cookie.mp4", { Range: "bytes=7-" });
  assert.equal(past.status, 416, "a range past the end of a 7-byte file is unsatisfiable");
});

test("the browser cannot read anything outside the folders Patchbay serves", async () => {
  const h = await app();
  for (const p of [".env", "package.json", "patchbay/data/patchbay.db", "src/Root.tsx", "docs/../package.json", "/etc/hosts", "..%2F..%2Fetc%2Fhosts"]) {
    assert.equal((await h.get(`/api/files?path=${encodeURIComponent(p)}`)).status, 403, `${p} must be refused`);
  }
  assert.equal((await h.get("/api/files?path=out/missing.png")).status, 404, "inside the served folders, a missing file is a 404");
});

test("measuring runs once per film, is cached, and runs again when the film changes", async () => {
  const h = await app();
  assert.equal(h.calls.length, 0, "nothing is measured until a page asks");
  const first = JSON.parse((await h.get("/api/episodes/ep01/measure")).text) as { pass: boolean; checks: unknown[] };
  assert.equal(first.pass, true);
  assert.equal(first.checks.length, 2);
  assert.deepEqual(h.calls[0]?.windows, [
    { cue: "login", start: 1, end: 4.5, scene: "hook" },
    { cue: "header", start: 7.1, end: 8, scene: "hook" },
    { cue: "replay", start: 8.5, end: 11, scene: "bearer" },
  ], "the windows are the timeline's captions with their scenes");
  assert.equal(h.calls[0]?.expected, 12.5);

  await h.get("/api/episodes/ep01/measure");
  assert.equal(h.calls.length, 1, "the same film is not measured twice");

  h.fx.touch("out/course-1/00.episode1/session-cookie.mp4", 30);
  h.watcher.refresh();
  await h.get("/api/episodes/ep01/measure");
  assert.equal(h.calls.length, 2, "a re-rendered film is measured again");
});

test("a film that cannot be measured is a 422, not a crash", async () => {
  const h = await app();
  h.fx.touch("out/course-1/00.episode1/session-cookie.mp4", 30);
  h.watcher.refresh();
  h.failMeasure("no such stream");
  const res = await h.get("/api/episodes/ep01/measure");
  h.failMeasure(null);
  assert.equal(res.status, 422);
  assert.match(JSON.parse(res.text).error as string, /no such stream/);
  assert.equal((await h.get("/api/episodes/ep01/measure")).status, 200, "the cache answers again once the measure works");
});

test("open pages hear about changes through the event stream", async () => {
  const h = await app();
  const open = await h.open("/api/events");
  assert.equal(open.res.statusCode, 200);
  assert.match(String(open.res.headers["content-type"]), /text\/event-stream/);
  await h.readMore(open.res, (text) => text.includes("retry:"));

  // Live: a change published while the page is connected is written to its stream.
  h.hub.publish({ type: "change" });
  const live = await h.readMore(open.res, (text) => text.includes("event: change"));
  const id = /id: (\d+)/.exec(live)?.[1];
  assert.ok(id, "the frame carries an id");
  open.req.destroy();

  // Reconnection: what a page missed while it was away is replayed from the Last-Event-ID.
  h.hub.publish({ type: "change", episode_id: "ep02" });
  const reconnected = await h.open("/api/events", { "Last-Event-ID": id ?? "" });
  const replay = await h.readMore(reconnected.res, (text) => text.includes("ep02"));
  assert.match(replay, /event: change/, "a browser that reconnects is given what it missed");
  reconnected.req.destroy();
});

test("the app shell, the app routes and the vendor module are served", async () => {
  const h = await app();
  const shell = await h.get("/");
  assert.equal(shell.status, 200);
  assert.match(shell.headers["content-type"] as string, /text\/html/);
  assert.match(shell.text, /<title>Patchbay — Technical Series<\/title>/);
  assert.equal((await h.get("/episodes/ep01")).status, 200, "an app route falls back to the shell");
  const vendor = await h.get("/vendor/tailwind-merge.js");
  assert.equal(vendor.status, 200);
  assert.match(vendor.headers["content-type"] as string, /javascript/);
});
