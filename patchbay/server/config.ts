// Patchbay configuration: where the app lives in the repo, plus the operator's settings.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Which Hermes toolsets each agent profile may use. Kanban, delegation, cron and browser tools are deliberately absent. */
export const DEFAULT_SETTINGS = {
  // Agents run unattended, so approval prompts are bypassed (same as a dispatcher-spawned worker).
  yolo: true,
  // How many times the critic may send work back to an agent before it goes to you with unresolved findings.
  maxFixRounds: 2,
  // Frames per contact sheet when Patchbay renders its own review stills.
  stillsCount: 9,
  // Agent runs that may be in flight at once (different profiles can work in parallel).
  maxConcurrentRuns: 2,
  // An agent run still going after this many minutes is stopped (its thread can be resumed).
  maxRunMinutes: 120,
  toolsets: {
    brainstormer: "file,web,search,skills,todo",
    orchestrator: "file,web,search,skills,todo",
    researcher: "file,terminal,web,search,skills,todo",
    builder: "file,terminal,skills,todo,vision",
    critic: "file,terminal,web,search,skills,vision",
  } as Record<string, string>,
};

export type Settings = typeof DEFAULT_SETTINGS;

export type Config = {
  /** Repository root (the Remotion project Patchbay manages). */
  root: string;
  /** Patchbay's own runtime data: database, prompts, logs. */
  dataDir: string;
  host: string;
  port: number;
  hermesBin: string;
  settings: Settings;
  settingsPath: string;
};

const PATCHBAY_DIR = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

const num = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

export function loadSettings(settingsPath: string): Settings {
  let stored: Record<string, unknown> = {};
  try {
    stored = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
  } catch {
    // Missing or unreadible settings fall back to defaults.
  }
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    toolsets: { ...DEFAULT_SETTINGS.toolsets, ...(stored.toolsets as object | undefined) },
  };
}

export function saveSettings(settingsPath: string, settings: Settings) {
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + "\n");
}

/** The launcher may not be on PATH when Patchbay starts from a GUI, so fall back to its usual install location. */
export function resolveHermesBin(env: NodeJS.ProcessEnv = process.env): string {
  if (env.PATCHBAY_HERMES) return env.PATCHBAY_HERMES;
  const local = path.join(os.homedir(), ".local", "bin", "hermes");
  return fs.existsSync(local) ? local : "hermes";
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const root = path.resolve(env.PATCHBAY_ROOT ?? path.join(PATCHBAY_DIR, ".."));
  const dataDir = path.resolve(env.PATCHBAY_DATA ?? path.join(PATCHBAY_DIR, "data"));
  const settingsPath = path.join(dataDir, "settings.json");
  return {
    root,
    dataDir,
    host: env.PATCHBAY_HOST ?? "127.0.0.1",
    port: num(env.PATCHBAY_PORT, 4173),
    hermesBin: resolveHermesBin(env),
    settings: loadSettings(settingsPath),
    settingsPath,
  };
}

/** Paths inside the repository for one episode. All are repo-relative except where noted. */
export function episodePaths(epId: string) {
  return {
    script: `src/episodes/${epId}/script.json`,
    timeline: `src/episodes/${epId}/timeline.json`,
    scenes: `src/episodes/${epId}/Scenes.tsx`,
    explainer: `src/episodes/${epId}/Explainer.tsx`,
    sources: `build/${epId}/sources.md`,
    captions: `build/${epId}/captions.srt`,
    voSheet: `build/${epId}/voiceover-script.md`,
    voiceDir: `voice/${epId}`,
    audio: `public/audio/${epId}/narration.wav`,
    stillsDir: `out/stills/${epId}`,
  };
}

export const absolute = (root: string, rel: string) => path.resolve(root, rel);
export const relative = (root: string, abs: string) => path.relative(root, abs).split(path.sep).join("/");
