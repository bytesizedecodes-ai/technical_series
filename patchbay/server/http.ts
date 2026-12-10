// HTTP layer: a small JSON API, an event stream, and the browser app. Binds to loopback only.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { saveSettings, type Config } from "./config.ts";
import { environment } from "./envcheck.ts";
import type { Engine } from "./engine.ts";
import type { Hub } from "./events.ts";
import { ROLES } from "./pipeline.ts";

const WEB_DIR = fileURLToPath(new URL("../web/", import.meta.url));
const VENDOR_DIR = fileURLToPath(new URL("../node_modules/", import.meta.url));
const MAX_BODY = 1024 * 1024;

/** Repository folders the browser may be shown. Nothing else is reachable through /api/files. */
const FILE_ROOTS = ["out", "build", "src/episodes", "voice", "public/audio"].map((dir) => `${dir}/`);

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

async function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk as Buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("not an object");
    return value as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "Request body must be a JSON object.");
  }
}

const string = (body: Record<string, unknown>, key: string): string | undefined => {
  const value = body[key];
  return typeof value === "string" ? value : undefined;
};

function sendJson(res: http.ServerResponse, status: number, body: unknown): boolean {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
  return true;
}

export function createApp(cfg: Config, engine: Engine, hub: Hub): http.Server {
  let envCache: { at: number; value: Awaited<ReturnType<typeof environment>> } | null = null;
  let gatewayCache: { at: number; value: unknown } | null = null;

  const state = () => ({
    episodes: engine.listEpisodes(),
    profiles: Object.entries(ROLES).map(([id, role]) => ({ id, role })),
    settings: { ...cfg.settings },
    data_dir: cfg.dataDir,
    root: cfg.root,
  });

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

  async function api(url: URL, req: http.IncomingMessage, res: http.ServerResponse): Promise<boolean> {
    const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
    const method = req.method ?? "GET";
    const [head, ep, third] = parts;

    if (head === "events" && method === "GET") {
      const lastId = req.headers["last-event-id"];
      const detach = hub.subscribe(res, Array.isArray(lastId) ? lastId[0] : lastId, url.searchParams.get("episode") ?? undefined);
      req.on("close", detach);
      return true;
    }
    if (head === "state" && method === "GET") return sendJson(res, 200, state());
    if (head === "activity" && method === "GET") return sendJson(res, 200, engine.activity(Number(url.searchParams.get("limit")) || 80));
    if (head === "settings" && method === "GET") return sendJson(res, 200, cfg.settings);

    if (head === "rack" && method === "GET") {
      if (!gatewayCache || Date.now() - gatewayCache.at > 30_000) {
        gatewayCache = { at: Date.now(), value: await engine.runner.listGateways().catch((error: Error) => ({ error: error.message })) };
      }
      return sendJson(res, 200, { units: engine.rack(), gateways: gatewayCache.value });
    }

    if (head === "environment" && method === "GET") {
      if (!envCache || Date.now() - envCache.at > 60_000 || url.searchParams.has("refresh")) {
        envCache = {
          at: Date.now(),
          value: await environment(cfg, Object.keys(ROLES)).catch((error: Error) => ({ checked_at: Math.floor(Date.now() / 1000), checks: [{ name: "Check", status: "fail" as const, detail: error.message }], compositions: [] })),
        };
      }
      return sendJson(res, 200, envCache.value);
    }

    if (head === "files" && method === "GET") {
      const rel = (url.searchParams.get("path") ?? "").replace(/\\/g, "/").replace(/^\/+/, "");
      const abs = path.resolve(cfg.root, rel);
      const normal = path.relative(cfg.root, abs).split(path.sep).join("/");
      if (!rel || normal.startsWith("..") || path.isAbsolute(normal) || !FILE_ROOTS.some((dir) => normal.startsWith(dir))) {
        throw new HttpError(403, "That path is outside the folders Patchbay serves.");
      }
      serveFile(req, res, abs);
      return true;
    }

    if (head === "episodes" && parts.length === 1 && method === "POST") {
      const body = await readJsonBody(req);
      const episode = engine.createEpisode({ seed: string(body, "seed"), brief: string(body, "brief"), title: string(body, "title") });
      return sendJson(res, 201, engine.episodeDetail(episode.id));
    }

    if (head === "episodes" && ep && parts.length === 2 && method === "GET") return sendJson(res, 200, engine.episodeDetail(ep));

    if (head === "episodes" && ep && third === "brief" && method === "PUT") {
      const body = await readJsonBody(req);
      engine.updateBrief(ep, body);
      return sendJson(res, 200, engine.episodeDetail(ep));
    }

    if (head === "episodes" && ep && third === "trace" && method === "GET") {
      const runId = Number(parts[3]);
      if (!Number.isInteger(runId)) throw new HttpError(400, "Bad run id.");
      const latest = Number(engine.store.get("SELECT COALESCE(MAX(seq), 0) AS seq FROM trace WHERE run_id = ?", runId)?.seq ?? 0);
      return sendJson(res, 200, { events: engine.trace(runId, Number(url.searchParams.get("after")) || 0), latest });
    }

    if (head === "episodes" && ep && third && method === "POST") {
      const body = await readJsonBody(req);
      const detail = () => sendJson(res, 200, engine.episodeDetail(ep));
      switch (third) {
        case "approve":
          engine.approve(ep, string(body, "note"));
          return detail();
        case "request-changes":
          engine.requestChanges(ep, String(body.target ?? ""), body.note);
          return detail();
        case "retry":
          engine.retry(ep, string(body, "note"));
          return detail();
        case "cancel":
          await engine.cancelEpisode(ep);
          return detail();
        case "select-pitch":
          engine.selectPitch(ep, Number(body.index));
          return detail();
        case "new-pitches":
          engine.newPitches(ep, string(body, "note") ?? "");
          return detail();
        case "own-brief":
          engine.writeOwnBrief(ep, string(body, "brief") ?? "");
          return detail();
        case "brief":
          engine.updateBrief(ep, body);
          return detail();
        case "rebuild-narration":
          void engine.rebuildNarration(ep);
          return sendJson(res, 202, { started: true });
        case "rerun":
          void engine.startRerun(ep, Array.isArray(body.jobs) ? body.jobs.map(String) : []);
          return sendJson(res, 202, { started: true });
        case "published":
          engine.markPublished(ep, string(body, "url") ?? "");
          return detail();
        case "archive":
          engine.archive(ep);
          return detail();
        case "restart":
          engine.restart(ep, String(body.step ?? ""), string(body, "reason") ?? "");
          return detail();
        case "delete":
          engine.deleteDraft(ep);
          return sendJson(res, 200, { ok: true });
      }
    }

    if (head === "settings" && method === "PUT") {
      const body = await readJsonBody(req);
      const next = { ...cfg.settings, ...body, toolsets: { ...cfg.settings.toolsets, ...((body.toolsets as object | undefined) ?? {}) } } as typeof cfg.settings;
      for (const key of ["maxFixRounds", "stillsCount", "maxConcurrentRuns"] as const) {
        const value = Number(next[key]);
        const min = key === "maxFixRounds" ? 0 : 1;
        if (!Number.isInteger(value) || value < min || value > 20) throw new HttpError(400, `${key} must be a whole number from ${min} to 20.`);
        (next as unknown as Record<string, unknown>)[key] = value;
      }
      if (typeof next.yolo !== "boolean") throw new HttpError(400, "yolo must be true or false.");
      for (const [profile, toolsets] of Object.entries(next.toolsets)) {
        if (typeof toolsets !== "string" || !/^[\w,-]*$/.test(toolsets)) throw new HttpError(400, `Toolsets for ${profile} must be a comma-separated list of names.`);
      }
      cfg.settings = next;
      saveSettings(cfg.settingsPath, next);
      return sendJson(res, 200, cfg.settings);
    }

    return false;
  }

  const handler = async (req: http.IncomingMessage, res: http.ServerResponse) => {
    try {
      const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "127.0.0.1"}`);
      // Only this machine's own pages may change anything: blocks cross-site requests.
      const host = String(req.headers.host ?? "").replace(/^\[|\]$/g, "").split(":")[0];
      if (!["127.0.0.1", "localhost", "::1"].includes(host)) throw new HttpError(403, "Patchbay only answers on localhost.");
      if (["POST", "PUT"].includes(req.method ?? "") && !String(req.headers["content-type"] ?? "").includes("application/json")) {
        throw new HttpError(415, "Send JSON with a Content-Type of application/json.");
      }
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
      // Anything else the engine throws is a plain statement about the episode's state ("This episode is not waiting for a sign-off").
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
