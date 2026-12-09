// The pre-flight panel: is everything the pipeline needs actually on this machine?
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import type { Config } from "./config.ts";

const exec = promisify(execFile);

export type EnvCheck = { name: string; status: "ok" | "fail" | "warn"; detail: string };
export type Environment = { checked_at: number; checks: EnvCheck[]; compositions: string[] };

const exists = (file: string) => fs.existsSync(file);
const firstLine = (text: string) => text.trim().split("\n")[0].trim();

export async function environment(cfg: Config, profiles: string[]): Promise<Environment> {
  const checks: EnvCheck[] = [];
  checks.push({ name: "Node", status: "ok", detail: process.version });

  try {
    const { stdout } = await exec(cfg.hermesBin, ["--version"], { timeout: 20_000 });
    checks.push({ name: "Hermes CLI", status: "ok", detail: firstLine(stdout) });
    const list = await exec(cfg.hermesBin, ["profile", "list"], { timeout: 30_000 });
    for (const profile of profiles) {
      const line = list.stdout.split("\n").find((row) => row.trim().replace(/^[^a-z\w-]+/, "").startsWith(profile));
      if (!line) checks.push({ name: `Profile ${profile}`, status: "fail", detail: "Not installed. Run: hermes profile list" });
      else if (/running/i.test(line)) checks.push({ name: `Profile ${profile}`, status: "ok", detail: "Gateway running" });
      else checks.push({ name: `Profile ${profile}`, status: "fail", detail: "Installed, but its gateway is not running. Run: hermes gateway start" });
    }
  } catch (error) {
    checks.push({ name: "Hermes CLI", status: "fail", detail: `Not reachable at ${cfg.hermesBin}: ${(error as Error).message.split("\n")[0]}` });
  }

  for (const tool of ["ffmpeg", "ffprobe"]) {
    try {
      const { stdout } = await exec(process.env.PATCHBAY_FFMPEG && tool === "ffmpeg" ? process.env.PATCHBAY_FFMPEG : tool, ["-version"], { timeout: 15_000 });
      checks.push({ name: tool, status: "ok", detail: firstLine(stdout).replace(/Copyright.*$/, "").trim() });
    } catch {
      checks.push({ name: tool, status: "fail", detail: "Not on PATH. The narration build and verification need it." });
    }
  }

  const browserDir = path.join(cfg.root, "node_modules", ".remotion", "chrome-headless-shell");
  const hasBrowser = exists(browserDir) && fs.readdirSync(browserDir).some((entry) => exists(path.join(browserDir, entry)));
  checks.push(
    hasBrowser
      ? { name: "Remotion browser", status: "ok", detail: "Headless browser downloaded" }
      : { name: "Remotion browser", status: "warn", detail: "Not downloaded yet; Remotion fetches it on the first render." },
  );

  const model = path.join(cfg.root, "build", "model-cache", "onnx-community", "Kokoro-82M-v1.0-ONNX");
  checks.push(
    exists(model)
      ? { name: "Narration model", status: "ok", detail: "Kokoro-82M cached locally" }
      : { name: "Narration model", status: "warn", detail: "Not cached yet; about 90 MB downloads on the first narration build." },
  );

  const compositions: string[] = [];
  try {
    for (const match of fs.readFileSync(path.join(cfg.root, "src", "Root.tsx"), "utf8").matchAll(/id="([\w-]+)"/g)) compositions.push(match[1]);
  } catch {
    // Reported below.
  }
  checks.push(
    compositions.length
      ? { name: "Remotion compositions", status: "ok", detail: compositions.join(", ") }
      : { name: "Remotion compositions", status: "fail", detail: "No composition found in src/Root.tsx." },
  );

  return { checked_at: Math.floor(Date.now() / 1000), checks, compositions };
}
