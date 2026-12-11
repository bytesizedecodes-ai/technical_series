// HTTP layer: a small read-only JSON API over the catalog, an event stream, the repository's files,
// and the browser app. Binds to loopback only.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { courseProgress, episodeSummary, summaries, type Episode, type Timeline } from "./catalog.ts";
import type { Config } from "./config.ts";
import type { Hub } from "./events.ts";
import { verifyVideo, type CaptionWindow, type Verification } from "./verify.ts";
import type { Watcher } from "./watch.ts";

const WEB_DIR = fileURLToPath(new URL("../web/", import.meta.url));
const VENDOR_DIR = fileURLToPath(new URL("../node_modules/", import.meta.url));

/** Repository folders the browser may be shown. Nothing else is reachable through /api/files. */
const FILE_ROOTS = ["out", "build", "src/episodes", "voice", "public/audio", "docs"].map((dir) => `${dir}/`);

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".aac": "audio/aac",
  ".flac": "audio/flac",
  ".ogg": "audio/ogg",
  ".pdf": "application/pdf",
  ".srt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ts": "text/plain; charset=utf-8",
  ".tsx": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const mime = (file: string) => MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";

function sendJson(res: http.ServerResponse, status: number, body: unknown): boolean {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
  return true;
}

/** Measures one encoded film; tests substitute a scripted one. */
export type Measure = (root: string, video: string, windows: CaptionWindow[], expectedDuration: number | null) => Promise<Verification>;

const measureWithFfmpeg: Measure = (root, video, windows, expectedDuration) => verifyVideo(path.join(root, video), windows, expectedDuration);

/** Every caption of a timeline, with the scene it belongs to. */
export function captionWindows(timeline: Timeline | null): CaptionWindow[] {
  return (timeline?.scenes ?? []).flatMap((scene) => scene.captions.map((caption) => ({ cue: caption.cue, start: caption.start, end: caption.end, scene: scene.id })));
}

export function createApp(cfg: Config, catalog: Watcher, hub: Hub, measure: Measure = measureWithFfmpeg): http.Server {
  /** Measurements of the films on disk, keyed by path and kept only while the file is unchanged. */
  const measurements = new Map<string, { key: string; value: Verification }>();

  const episodeOf = (id: string): Episode => {
    const episode = catalog.current.episodes.find((item) => item.id === id);
    if (!episode) throw new HttpError(404, `There is no episode ${id} in the repository.`);
    return episode;
  };

  const state = () => {
    const current = catalog.current;
    const method = fs.existsSync(path.join(cfg.root, "docs/curriculum/README.md")) ? "docs/curriculum/README.md" : null;
    return {
      scanned_at: current.scanned_at,
      root: cfg.root,
      courses: courseProgress(current),
      episodes: summaries(current),
      pitch_sets: current.pitches.length,
      method: method ? "docs/curriculum/README.md" : null,
    };
  };

  /** Serve a file with byte ranges so the browser can seek in a video. */
  const serveFile = (req: http.IncomingMessage, res: http.ServerResponse, abs: string) => {
    let stat: fs.Stats;
    try {
      stat = fs.statSync(abs);
    } catch {
      throw new HttpError(404, "File not found.");
    }
    if (!stat.isFile()) throw new HttpError(404, "Not a file.");
    const headers: Record<string, string | number> = {
      "Content-Type": mime(abs),
      "Cache-Control": "no-cache",
      "Last-Modified": stat.mtime.toUTCString(),
      "Accept-Ranges": "bytes",
    };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
    if (range) {
      const start = range[1] ? Number(range[1]) : Math.max(0, stat.size - Number(range[2]));
      const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
      if (start >= stat.size || end < start) {
        res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
        res.end();
        return;
      }
      res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${stat.size}`, "Content-Length": end - start + 1 });
      fs.createReadStream(abs, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { ...headers, "Content-Length": stat.size });
    fs.createReadStream(abs).pipe(res);
  };

  async function measureEpisode(id: string) {
    const episode = episodeOf(id);
    const video = episode.videos[0];
    if (!video) throw new HttpError(404, "This episode has no video yet.");
    const key = `${video.size}:${video.mtime}`;
    const cached = measurements.get(video.path);
    if (cached?.key === key) return cached.value;
    let value: Verification;
    try {
      value = await measure(cfg.root, video.path, captionWindows(episode.timeline?.data ?? null), episode.timeline?.data.duration ?? null);
    } catch (error) {
      throw new HttpError(422, `The film could not be measured: ${(error as Error).message}`);
    }
    // A film that is gone or was rendered again is not measured again from its old numbers.
    for (const file of measurements.keys()) if (!catalog.current.episodes.some((item) => item.videos.some((item2) => item2.path === file))) measurements.delete(file);
    measurements.set(video.path, { key, value });
    return value;
  }

  async function api(url: URL, req: http.IncomingMessage, res: http.ServerResponse): Promise<boolean> {
    const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
    const method = req.method ?? "GET";
    const [head, id, third] = parts;
    if (method !== "GET") throw new HttpError(405, "Patchbay only reads; nothing is changed through it.");

    if (head === "events") {
      const lastId = req.headers["last-event-id"];
      const detach = hub.subscribe(res, Array.isArray(lastId) ? lastId[0] : lastId, url.searchParams.get("episode") ?? undefined);
      req.on("close", detach);
      return true;
    }
    if (head === "state") return sendJson(res, 200, state());
    if (head === "activity") return sendJson(res, 200, { changes: catalog.current.changes.slice(0, Math.min(400, Number(url.searchParams.get("limit")) || 120)) });
    if (head === "pitches") return sendJson(res, 200, { pitches: catalog.current.pitches });
    if (head === "courses" && !id) return sendJson(res, 200, { courses: catalog.current.courses });
    if (head === "courses" && id && !third) {
      const course = catalog.current.courses.find((item) => item.id === id);
      if (!course) throw new HttpError(404, `There is no course called ${id}.`);
      return sendJson(res, 200, { course });
    }
    if (head === "episodes" && !id) return sendJson(res, 200, { episodes: summaries(catalog.current) });
    if (head === "episodes" && id && parts.length === 2) {
      const episode = episodeOf(id);
      // The summary is what the list pages show; the episode page shows the same flags beside the detail.
      return sendJson(res, 200, { ...episode, summary: episodeSummary(episode) });
    }
    if (head === "episodes" && id && third === "measure" && parts.length === 3) return sendJson(res, 200, await measureEpisode(id));

    if (head === "files") {
      const rel = (url.searchParams.get("path") ?? "").replace(/\\/g, "/").replace(/^\/+/, "");
      const abs = path.resolve(cfg.root, rel);
      const normal = path.relative(cfg.root, abs).split(path.sep).join("/");
      if (!rel || normal.startsWith("..") || path.isAbsolute(normal) || !FILE_ROOTS.some((dir) => normal.startsWith(dir))) {
        throw new HttpError(403, "That path is outside the folders Patchbay serves.");
      }
      serveFile(req, res, abs);
      return true;
    }
    return false;
  }

  const handler = async (req: http.IncomingMessage, res: http.ServerResponse) => {
    try {
      const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "127.0.0.1"}`);
      // Only this machine's own pages may read the repository through Patchbay: blocks cross-site requests.
      const host = String(req.headers.host ?? "").replace(/^\[|\]$/g, "").split(":")[0];
      if (!["127.0.0.1", "localhost", "::1"].includes(host)) throw new HttpError(403, "Patchbay only answers on localhost.");
      if (url.pathname.startsWith("/api/")) {
        if (await api(url, req, res)) return;
        throw new HttpError(404, "No such API route.");
      }
      // shadcn's `cn` is twMerge(clsx()): the browser imports it as a plain ES module, served from
      // node_modules rather than copied into the tree.
      if (url.pathname === "/vendor/tailwind-merge.js") {
        serveFile(req, res, path.join(VENDOR_DIR, "tailwind-merge", "dist", "bundle-mjs.mjs"));
        return;
      }
      if (url.pathname.startsWith("/fonts/")) {
        serveFile(req, res, path.join(cfg.root, "public", "fonts", path.basename(url.pathname)));
        return;
      }
      const requested = url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, "");
      const abs = path.resolve(WEB_DIR, requested);
      if (abs.startsWith(WEB_DIR) && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        serveFile(req, res, abs);
        return;
      }
      // The app routes in the browser, so any other path gets its shell.
      serveFile(req, res, path.join(WEB_DIR, "index.html"));
    } catch (error) {
      const method = req.method ?? "GET";
      const status = error instanceof HttpError ? error.status : method === "GET" ? 404 : 409;
      const message = error instanceof HttpError ? error.message : (error as Error).message || "Something went wrong.";
      if (!(error instanceof HttpError)) console.error(`${method} ${req.url}: ${message}`);
      if (!res.headersSent) sendJson(res, status, { error: message });
      else res.end();
    }
  };

  return http.createServer((req, res) => {
    void handler(req, res);
  });
}
