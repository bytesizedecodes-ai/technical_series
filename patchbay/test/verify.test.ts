import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { extractFrame, extractSheet, parseEbur128, parseProbe, parseRate, rmsDbfs, verifyVideo } from "../server/verify.ts";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const has = (tool: string) => {
  try {
    execFileSync(tool, ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
const FFMPEG = has("ffmpeg") && has("ffprobe");
const MASTER = path.join(REPO, "out/course-1/00.episode1/what-is-cryptography.mp4");
const MASTER_EP = "ep03";

const EBUR = `[Parsed_ebur128_0 @ 0x7] t: 0.099979 TARGET:-23 LUFS    M: -70.0 LUFS S: -70.0 LUFS     I: -70.0 LUFS       LRA:   0.0 LU
[Parsed_ebur128_0 @ 0x7] t: 165.699979 TARGET:-23 LUFS    M:   nan S:   nan     I: -16.2 LUFS       LRA:   2.8 LU  TPK:  -4.5  -4.5 dBFS
[Parsed_ebur128_0 @ 0x7] Summary:

  Integrated loudness:
    I:         -16.2 LUFS
    Threshold: -26.6 LUFS

  Loudness range:
    LRA:         2.8 LU
    Threshold: -36.9 LUFS
    LRA low:   -18.3 LUFS
    LRA high:  -15.5 LUFS

  True peak:
    Peak:       -4.5 dBFS
`;

test("loudness values come from the summary, not the first frames", () => {
  assert.deepEqual(parseEbur128(EBUR), { integrated_lufs: -16.2, lra_lu: 2.8, true_peak_dbfs: -4.5 });
  assert.deepEqual(parseEbur128("no summary here"), { integrated_lufs: null, lra_lu: null, true_peak_dbfs: null });
});

test("frame rates are fractions", () => {
  assert.equal(parseRate("30/1"), 30);
  assert.ok(Math.abs(parseRate("30000/1001")! - 29.97) < 0.001);
  assert.equal(parseRate("25"), 25);
  assert.equal(parseRate(undefined), null);
  assert.equal(parseRate("0/0"), null);
});

test("ffprobe output is reduced to the delivery facts", () => {
  const probe = parseProbe({
    streams: [
      { codec_type: "video", codec_name: "h264", width: 1920, height: 1080, pix_fmt: "yuv420p", r_frame_rate: "30/1", duration: "165.7" },
      { codec_type: "audio", codec_name: "aac", sample_rate: "48000", channels: 2 },
    ],
    format: { duration: "165.693" },
  });
  assert.equal(probe.fps, 30);
  assert.equal(probe.duration, 165.693);
  assert.equal(probe.audio_codec, "aac");
  assert.equal(probe.sample_rate, 48000);
  assert.equal(parseProbe({}).width, null);
  assert.equal(parseProbe({ streams: [{ codec_type: "audio", sample_rate: "N/A" }] }).sample_rate, null);
});

test("window level is in dBFS and silence is minus infinity", () => {
  const square = new Int16Array(32768).fill(32767);
  assert.ok(Math.abs(rmsDbfs(square, 0, square.length)) < 0.001);
  assert.equal(rmsDbfs(new Int16Array(1000), 0, 1000), -Infinity);
  const half = new Int16Array(1000).fill(16384);
  assert.ok(Math.abs(rmsDbfs(half, 0, 1000) + 6.02) < 0.01);
  // Windows past the end of the audio are silence, not an error.
  assert.equal(rmsDbfs(square, 40_000, 50_000), -Infinity);
  assert.ok(Math.abs(rmsDbfs(square, 10_000, 20_000)) < 0.001);
});

test("spec checks catch a wrong master", { skip: FFMPEG ? false : "ffmpeg is not installed" }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "patchbay-verify-"));
  try {
    const file = path.join(dir, "wrong.mp4");
    // A silent, small, 25 fps clip: wrong in every way the checklist measures.
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=c=blue:s=640x360:r=25:d=2", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", file]);
    const result = await verifyVideo(file, [{ cue: "a", start: 0.2, end: 0.8 }], 10);
    assert.equal(result.pass, false);
    const byName = Object.fromEntries(result.checks.map((check) => [check.name, check]));
    for (const name of ["Resolution", "Frame rate", "Audio", "Integrated loudness", "Audio in every caption window", "Duration matches timeline"]) {
      assert.equal(byName[name].pass, false, name);
    }
    assert.equal(result.captions.silent.length, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a good file passes every check", { skip: FFMPEG ? false : "ffmpeg is not installed" }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "patchbay-verify-"));
  try {
    const file = path.join(dir, "right.mp4");
    // A 440 Hz stereo sine at amplitude 0.1716 integrates at about −16 LUFS.
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "testsrc2=s=1920x1080:r=30:d=4", "-f", "lavfi", "-i", "aevalsrc=0.1716*sin(2*PI*440*t):s=48000:d=4:c=stereo", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", file]);
    const result = await verifyVideo(file, [{ cue: "a", start: 0.2, end: 1.8 }, { cue: "b", start: 2.2, end: 3.8 }], 4);
    const byName = Object.fromEntries(result.checks.map((check) => [check.name, check.pass]));
    assert.deepEqual(byName, {
      Resolution: true,
      "Video codec": true,
      "Frame rate": true,
      Audio: true,
      "Integrated loudness": true,
      "True peak": true,
      "Audio in every caption window": true,
      "Duration matches timeline": true,
    });
    assert.ok(Math.abs(Number(result.loudness.integrated_lufs) - (-16)) < 1.5, `measured ${result.loudness.integrated_lufs} LUFS`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the verification sheet and frames come out of the encoded file", { skip: FFMPEG ? false : "ffmpeg is not installed" }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "patchbay-verify-"));
  try {
    const file = path.join(dir, "clip.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "testsrc2=s=1920x1080:r=30:d=10", "-c:v", "libx264", "-pix_fmt", "yuv420p", file]);
    const sheet = path.join(dir, "sheet.png");
    await extractSheet(file, 10, sheet);
    const png = fs.readFileSync(sheet);
    assert.equal(png.readUInt32BE(16), 1950, "two 960-px columns plus padding and margin");
    assert.equal(png.readUInt32BE(20), 1110, "two 540-px rows plus padding and margin");
    const frame = path.join(dir, "frame.png");
    await extractFrame(file, 9.7, frame);
    const single = fs.readFileSync(frame);
    assert.equal(single.readUInt32BE(16), 1920);
    assert.equal(single.readUInt32BE(20), 1080);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the delivered master passes the pre-delivery checklist", { skip: FFMPEG && fs.existsSync(MASTER) ? false : "the delivered master or ffmpeg is not on disk" }, async () => {
  const timeline = JSON.parse(fs.readFileSync(path.join(REPO, `src/episodes/${MASTER_EP}/timeline.json`), "utf8")) as {
    duration: number;
    scenes: { captions: { cue: string; start: number; end: number }[] }[];
  };
  const windows = timeline.scenes.flatMap((scene) => scene.captions.map((caption) => ({ cue: caption.cue, start: caption.start, end: caption.end })));
  const result = await verifyVideo(MASTER, windows, timeline.duration);
  assert.equal(result.pass, true, result.checks.filter((check) => !check.pass).map((check) => `${check.name}: ${check.actual}`).join("; "));
  assert.equal(result.captions.with_audio, windows.length);
});
