// Deterministic pipeline steps that Patchbay runs itself. No agent is involved: the narration
// build, the review stills, the final render and the verification all run as plain commands,
// and their output is measured rather than reported.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runCommand } from "./exec.ts";
import { episodePaths } from "./config.ts";
import { extractFrame, extractSheet, SHEET_FRACTIONS, verifyVideo, type CaptionWindow, type Verification } from "./verify.ts";

export type JobContext = {
  root: string;
  epId: string;
  slug: string;
  compositionId: string;
  /** A short unique tag for this job's output files. */
  stamp: string;
  log: (line: string) => void;
  signal: AbortSignal;
};

export type JobOutput = Record<string, unknown>;

const rel = (root: string, abs: string) => path.relative(root, abs).split(path.sep).join("/");

type Timeline = {
  duration: number;
  scenes: { id: string; chapter: string; start: number; end: number; captions: { cue: string; start: number; end: number }[] }[];
};

export const readJson = <T>(file: string): T | null => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return null;
  }
};

export const readTimeline = (root: string, epId: string): Timeline | null => readJson(path.join(root, episodePaths(epId).timeline));

export const captionWindows = (timeline: Timeline): CaptionWindow[] =>
  timeline.scenes.flatMap((scene) => scene.captions.map((caption) => ({ cue: caption.cue, start: caption.start, end: caption.end })));

const failed = (what: string, run: { stdout: string; stderr: string; code: number | null; aborted: boolean }) => {
  if (run.aborted) throw new Error("Cancelled.");
  const detail = (run.stderr.trim() || run.stdout.trim()).slice(-1500);
  throw new Error(`${what} (exit code ${run.code ?? "signal"}).\n${detail}`);
};

/** `node scripts/build-voice.mjs <ep>`: human recordings where they exist, Kokoro TTS for the rest. */
export const buildNarration = async (ctx: JobContext) => {
  ctx.log(`$ node scripts/build-voice.mjs ${ctx.epId}`);
  const run = await runCommand(process.execPath, ["scripts/build-voice.mjs", ctx.epId], { cwd: ctx.root, signal: ctx.signal, onLine: ctx.log });
  if (run.code !== 0) failed("Narration build failed", run);
  const match = /(\d+) cues \((\d+) human, (\d+) TTS\), (\d+) scenes, ([\d.]+)s/.exec(run.stdout);
  if (!match) throw new Error(`Narration build finished without its summary line.\n${run.stdout.slice(-800)}`);
  return {
    cues: Number(match[1]),
    human_cues: Number(match[2]),
    tts_cues: Number(match[3]),
    scenes: Number(match[4]),
    duration: Math.round(Number(match[5]) * 100) / 100,
    narration: episodePaths(ctx.epId).audio,
    timeline: episodePaths(ctx.epId).timeline,
    captions: episodePaths(ctx.epId).captions,
    vo_sheet: episodePaths(ctx.epId).voSheet,
  };
};

export const jobs: Record<string, (ctx: JobContext) => Promise<JobOutput>> = {
  async voice_draft(ctx) {
    const narration = await buildNarration(ctx);
    ctx.log(`${narration.cues} cues: ${narration.human_cues} human, ${narration.tts_cues} draft TTS — ${narration.duration}s`);
    return { ...narration, all_human: narration.tts_cues === 0 };
  },

  async stills(ctx) {
    ctx.log("$ node_modules/.bin/tsc --noEmit");
    const tsc = await runCommand(path.join(ctx.root, "node_modules", ".bin", "tsc"), ["--noEmit"], { cwd: ctx.root, signal: ctx.signal });
    if (tsc.code !== 0) {
      if (tsc.aborted) throw new Error("Cancelled.");
      throw new Error(`Typecheck failed. The builder's scenes do not compile yet.\n${tsc.stdout.trim().slice(-2000)}`);
    }
    const outDir = path.join(ctx.root, episodePaths(ctx.epId).stillsDir, `p-${ctx.stamp}`);
    ctx.log(`$ remotion still × scenes → ${rel(ctx.root, outDir)}/`);
    const worker = await runCommand(
      process.execPath,
      // The worker lives with Patchbay, not with the repository being rendered (a rehearsal runs against a copy).
      [fileURLToPath(new URL("./jobs/stills-worker.ts", import.meta.url)), ctx.root, ctx.epId, ctx.compositionId, outDir],
      { cwd: ctx.root, signal: ctx.signal, onLine: (line) => ctx.log(line) },
    );
    if (worker.code !== 0) failed("Rendering the review stills failed", worker);
    const last = worker.stdout.trim().split("\n").pop() ?? "";
    const result = JSON.parse(last) as { frames: string[]; sheet: string; samples: unknown[]; duration: number };
    ctx.log(`${result.frames.length} frames, contact sheet ${result.sheet}`);
    return { typecheck: "pass", composition_id: ctx.compositionId, ...result };
  },

  async render(ctx) {
    const narration = await buildNarration(ctx);
    ctx.log(`${narration.cues} cues: ${narration.human_cues} human, ${narration.tts_cues} draft TTS — ${narration.duration}s`);
    const video = `out/${ctx.slug}.mp4`;
    const srt = `out/${ctx.slug}.srt`;
    ctx.log(`$ remotion render src/index.ts ${ctx.compositionId} ${video}`);
    // Remotion reports every frame; the log keeps one line in twenty, plus anything that is not progress.
    let lastPercent = -1;
    const progress = (line: string) => {
      const match = /Rendered (\d+)\/(\d+)/.exec(line);
      if (!match) return /Encoded|Bundling|Benchmarking|Error|error/.test(line) ? line : undefined;
      const percent = Math.floor((20 * Number(match[1])) / Math.max(1, Number(match[2])));
      if (percent <= lastPercent) return undefined;
      lastPercent = percent;
      return line;
    };
    const render = await runCommand(
      path.join(ctx.root, "node_modules", ".bin", "remotion"),
      ["render", "src/index.ts", ctx.compositionId, video, "--overwrite", "--log=verbose"],
      { cwd: ctx.root, signal: ctx.signal, onLine: (line) => {
        const keep = progress(line);
        if (keep !== undefined) ctx.log(keep);
      } },
    );
    if (render.code !== 0) failed("Render failed", render);
    fs.copyFileSync(path.join(ctx.root, narration.captions), path.join(ctx.root, srt));

    const timeline = readTimeline(ctx.root, ctx.epId);
    const duration = timeline?.duration ?? narration.duration;
    ctx.log("$ ffprobe · ebur128 · caption-window RMS");
    const verification: Verification = await verifyVideo(path.join(ctx.root, video), timeline ? captionWindows(timeline) : [], duration);
    for (const check of verification.checks) ctx.log(`${check.pass ? "pass" : "FAIL"}  ${check.name}: ${check.actual} (expected ${check.expected})`);

    const verifyDir = path.join(ctx.root, "out", "verify", ctx.epId, `p-${ctx.stamp}`);
    const sheet = rel(ctx.root, path.join(verifyDir, "sheet.png"));
    const closing = rel(ctx.root, path.join(verifyDir, "closing-frame.png"));
    const title = `out/${ctx.slug}-title-frame.png`;
    await extractSheet(path.join(ctx.root, video), duration, path.join(ctx.root, sheet));
    await extractFrame(path.join(ctx.root, video), Math.max(0, duration - 0.4), path.join(ctx.root, closing));
    const frames: string[] = [];
    for (const [i, fraction] of SHEET_FRACTIONS.entries()) {
      const frame = rel(ctx.root, path.join(verifyDir, `frame-${String(i + 1).padStart(2, "0")}.png`));
      await extractFrame(path.join(ctx.root, video), fraction * duration, path.join(ctx.root, frame));
      frames.push(frame);
    }
    const titleAt = timeline?.scenes[0]?.captions[1]?.start ?? 3;
    await extractFrame(path.join(ctx.root, video), titleAt, path.join(ctx.root, title));
    ctx.log(verification.pass ? "All verification checks passed." : `${verification.checks.filter((c) => !c.pass).length} verification check(s) failed.`);

    return {
      video,
      srt,
      sheet,
      closing_frame: closing,
      frames,
      title_frame: title,
      duration,
      human_cues: narration.human_cues,
      tts_cues: narration.tts_cues,
      cues: narration.cues,
      verification: { pass: verification.pass, checks: verification.checks, loudness: verification.loudness, silent: verification.captions.silent },
    };
  },
};
