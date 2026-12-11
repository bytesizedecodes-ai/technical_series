// Verification of an encoded MP4: what the pre-delivery checklist asks for. ZCode runs these checks
// itself before it delivers a film; Patchbay runs them again, on request, to show the numbers.
import fs from "node:fs";
import path from "node:path";
import { runCommand } from "./exec.ts";

export const SPEC = {
  width: 1920,
  height: 1080,
  fps: 30,
  videoCodec: "h264",
  pixFmt: "yuv420p",
  audioCodec: "aac",
  sampleRate: 48_000,
  channels: 2,
  lufs: -16,
  lufsTolerance: 1.5,
  maxTruePeakDbfs: -1.0,
  minWindowDbfs: -45,
} as const;

const FFMPEG = process.env.PATCHBAY_FFMPEG ?? "ffmpeg";
const FFPROBE = process.env.PATCHBAY_FFPROBE ?? "ffprobe";

export type ProbeInfo = {
  width: number | null;
  height: number | null;
  video_codec: string | null;
  pix_fmt: string | null;
  fps: number | null;
  audio_codec: string | null;
  sample_rate: number | null;
  channels: number | null;
  duration: number | null;
};

/** One caption's time window; `scene` is the scene it belongs to, when the caller knows it. */
export type CaptionWindow = { cue: string; start: number; end: number; scene?: string };

export type Check = { name: string; expected: string; actual: string; pass: boolean };

export type Verification = {
  probe: ProbeInfo;
  loudness: { integrated_lufs: number | null; true_peak_dbfs: number | null; lra_lu: number | null };
  captions: { total: number; with_audio: number; silent: (CaptionWindow & { rms_dbfs: number })[]; levels: (CaptionWindow & { rms_dbfs: number })[] };
  checks: Check[];
  pass: boolean;
};

const num = (value: unknown): number | null => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/** Parse `ffprobe -print_format json -show_streams -show_format`. */
export function parseProbe(json: { streams?: Record<string, unknown>[]; format?: Record<string, unknown> }): ProbeInfo {
  const streams = json.streams ?? [];
  const video = streams.find((s) => s.codec_type === "video") ?? {};
  const audio = streams.find((s) => s.codec_type === "audio") ?? {};
  const rate = String(audio.sample_rate ?? "");
  return {
    width: num(video.width),
    height: num(video.height),
    video_codec: typeof video.codec_name === "string" ? video.codec_name : null,
    pix_fmt: typeof video.pix_fmt === "string" ? video.pix_fmt : null,
    fps: parseRate(video.r_frame_rate ?? video.avg_frame_rate),
    audio_codec: typeof audio.codec_name === "string" ? audio.codec_name : null,
    sample_rate: /^\d+$/.test(rate) ? Number(rate) : null,
    channels: num(audio.channels),
    duration: num(json.format?.duration) ?? num(video.duration),
  };
}

/** `r_frame_rate` is a fraction such as `30/1`; null when absent or zero. */
export function parseRate(value: unknown): number | null {
  const [top, bottom] = String(value ?? "").split("/").map(Number);
  if (!Number.isFinite(top) || !top) return null;
  return top / (Number.isFinite(bottom) && bottom ? bottom : 1);
}

/** Parse the summary `ffmpeg -filter_complex ebur128=peak=true -f null -` prints on stderr (the per-frame lines come first, so each value is anchored to its summary heading). */
export function parseEbur128(stderr: string): Verification["loudness"] {
  const integrated = /Integrated loudness:\s*I:\s*(-?[\d.]+)\s*LUFS/.exec(stderr);
  const lra = /Loudness range:\s*LRA:\s*(-?[\d.]+)\s*LU/.exec(stderr);
  const peak = /True peak:\s*Peak:\s*(-?[\d.]+)\s*dBFS/.exec(stderr);
  return {
    integrated_lufs: integrated ? Number(integrated[1]) : null,
    lra_lu: lra ? Number(lra[1]) : null,
    true_peak_dbfs: peak ? Number(peak[1]) : null,
  };
}

/** Root-mean-square level of a slice of 16-bit PCM, in dBFS; -Infinity for digital silence. */
export function rmsDbfs(samples: Int16Array, from: number, to: number): number {
  let sum = 0;
  const end = Math.min(samples.length, to);
  for (let i = Math.max(0, from); i < end; i++) sum += samples[i] * samples[i];
  const count = Math.max(1, end - Math.max(0, from));
  const rms = Math.sqrt(sum / count) / 32768;
  return rms > 0 ? 20 * Math.log10(rms) : -Infinity;
}

/** Measure the encoded file against the delivery specification and the caption timeline. */
export async function verifyVideo(file: string, windows: CaptionWindow[], expectedDuration: number | null): Promise<Verification> {
  const probeRun = await runCommand(FFPROBE, ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", file]);
  let probe: ProbeInfo = parseProbe({});
  try {
    probe = parseProbe(JSON.parse(probeRun.stdout));
  } catch {
    // Unreadable probe output is reported by the checks below.
  }
  const loudRun = await runCommand(FFMPEG, ["-nostats", "-i", file, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]);
  const loudness = parseEbur128(loudRun.stderr);

  const pcm = await runCommand(FFMPEG, ["-v", "error", "-i", file, "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], { fullOutput: true });
  const bytes = pcm.stdoutBuffer;
  const samples = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  // Every window's level, so a player can draw the energy under each caption; the silent ones are the failures.
  const levels: (CaptionWindow & { rms_dbfs: number })[] = [];
  const silent: (CaptionWindow & { rms_dbfs: number })[] = [];
  for (const window of windows) {
    const level = rmsDbfs(samples, Math.floor(window.start * 16_000), Math.ceil(window.end * 16_000));
    const measured = { ...window, rms_dbfs: Number.isFinite(level) ? Math.round(level * 10) / 10 : -120 };
    levels.push(measured);
    if (level < SPEC.minWindowDbfs) silent.push(measured);
  }

  const r1 = (value: number | null) => (value == null ? "—" : value.toFixed(1));
  const checks: Check[] = [
    { name: "Resolution", expected: `${SPEC.width}×${SPEC.height}`, actual: probe.width != null ? `${probe.width}×${probe.height}` : "—", pass: probe.width === SPEC.width && probe.height === SPEC.height },
    { name: "Video codec", expected: `${SPEC.videoCodec}, ${SPEC.pixFmt}`, actual: `${probe.video_codec ?? "—"}, ${probe.pix_fmt ?? "—"}`, pass: probe.video_codec === SPEC.videoCodec && probe.pix_fmt === SPEC.pixFmt },
    { name: "Frame rate", expected: `${SPEC.fps} fps`, actual: probe.fps == null ? "—" : `${probe.fps} fps`, pass: probe.fps === SPEC.fps },
    { name: "Audio", expected: `${SPEC.audioCodec} ${SPEC.sampleRate / 1000} kHz, ${SPEC.channels} channels`, actual: `${probe.audio_codec ?? "—"} ${probe.sample_rate == null ? "—" : `${probe.sample_rate / 1000} kHz`}, ${probe.channels ?? "—"}`, pass: probe.audio_codec === SPEC.audioCodec && probe.sample_rate === SPEC.sampleRate && probe.channels === SPEC.channels },
    { name: "Integrated loudness", expected: `${SPEC.lufs} ± ${SPEC.lufsTolerance} LUFS`, actual: `${r1(loudness.integrated_lufs)} LUFS`, pass: loudness.integrated_lufs != null && Math.abs(loudness.integrated_lufs - SPEC.lufs) <= SPEC.lufsTolerance },
    { name: "True peak", expected: `≤ ${SPEC.maxTruePeakDbfs} dBFS`, actual: `${r1(loudness.true_peak_dbfs)} dBFS`, pass: loudness.true_peak_dbfs != null && loudness.true_peak_dbfs <= SPEC.maxTruePeakDbfs },
    { name: "Audio in every caption window", expected: `${windows.length} of ${windows.length}`, actual: `${windows.length - silent.length} of ${windows.length}`, pass: windows.length > 0 && silent.length === 0 },
    {
      name: "Duration matches timeline",
      expected: expectedDuration == null ? "—" : `${expectedDuration.toFixed(1)} s`,
      actual: probe.duration == null ? "—" : `${probe.duration.toFixed(1)} s`,
      pass: expectedDuration == null || probe.duration == null || Math.abs(probe.duration - expectedDuration) <= 1.5,
    },
  ];
  return { probe, loudness, captions: { total: windows.length, with_audio: windows.length - silent.length, silent, levels }, checks, pass: checks.every((check) => check.pass) };
}

/** Fractions of the film sampled for the 2×2 verification sheet. */
export const SHEET_FRACTIONS = [0.18, 0.46, 0.74, 0.985];

export async function extractFrame(video: string, seconds: number, outPng: string): Promise<void> {
  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  const run = await runCommand(FFMPEG, ["-y", "-loglevel", "error", "-ss", seconds.toFixed(3), "-i", video, "-frames:v", "1", "-update", "1", outPng]);
  if (run.code !== 0) throw new Error(`ffmpeg could not extract a frame at ${seconds.toFixed(2)}s: ${run.stderr.trim().slice(-400)}`);
}

/** Four frames straight from the encoded MP4, tiled 2×2. */
export async function extractSheet(video: string, duration: number, outPng: string): Promise<void> {
  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  const frames = SHEET_FRACTIONS.map((fraction) => Math.max(0, Math.round(fraction * duration * SPEC.fps) - 1));
  const select = frames.map((frame) => `eq(n\\,${frame})`).join("+");
  const run = await runCommand(FFMPEG, [
    "-y",
    "-loglevel",
    "error",
    "-i",
    video,
    "-vf",
    `select='${select}',scale=960:-2,tile=2x2:padding=10:margin=10:color=0x0F172A`,
    "-frames:v",
    "1",
    "-update",
    "1",
    outPng,
  ]);
  if (run.code !== 0) throw new Error(`ffmpeg could not build the verification sheet: ${run.stderr.trim().slice(-400)}`);
}
