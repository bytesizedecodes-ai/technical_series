import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

// Renders review frames of one episode from its composition, for looking at before the full render:
//
//   node scripts/stills.mjs ep03 --tag v1              one frame per cue, into out/stills/ep03/v1/
//   node scripts/stills.mjs ep03 --every scene         one frame per scene, late in its last caption
//   node scripts/stills.mjs ep03 --only stakes,thesis  just those scenes
//   node scripts/stills.mjs ep01 --times 4.5,12.25     exactly these seconds
//
// Each run also writes contact sheets (sheet-01.png, …) and a manifest.json that says which scene,
// chapter and cue every frame shows. Patchbay reads that manifest to show the frames in order.
// Progress goes to stderr; the last line on stdout is one JSON object describing the run.

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};
const epId = args[0];
if (!/^ep\d+$/.test(epId ?? "")) {
  console.error("usage: node scripts/stills.mjs <ep> [--tag v1] [--every cue|scene] [--only scene,scene] [--times t1,t2] [--scale 1] [--sheet 9]");
  process.exit(2);
}

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const timelineFile = path.join(ROOT, "src/episodes", epId, "timeline.json");
const times = (option("--times") ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean)
  .map(Number)
  .filter(Number.isFinite);
const every = times.length ? "time" : (option("--every") ?? "cue");
if (!["cue", "scene", "time"].includes(every)) fail(`--every must be cue or scene, not "${every}".`);

let timeline = null;
if (every !== "time") {
  try {
    timeline = JSON.parse(fs.readFileSync(timelineFile, "utf8"));
  } catch {
    fail(`There is no readable ${path.relative(ROOT, timelineFile)}. Build the narration first: npm run voice -- ${epId}`);
  }
}

// The storyboard (src/episodes/<ep>/storyboard.json) gives every cue its screen, its category and the one
// idea the picture should carry: it travels with the frames into the manifest and the review sheet.
const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};
const storyboard = every === "cue" ? readJson(path.join(ROOT, "src/episodes", epId, "storyboard.json")) : null;
const screenOf = (cue) => storyboard?.screens.find((screen) => screen.id === storyboard?.cues.find((row) => row.cue === cue)?.screen);

const only = new Set((option("--only") ?? "").split(",").map((value) => value.trim()).filter(Boolean));
const scale = Number(option("--scale") ?? 1);
const perSheet = Number(option("--sheet") ?? 9);
const compositionId = epId === "ep01" ? "Explainer" : epId;

// ── What to render ────────────────────────────────────────────────────────────

/** A moment inside a caption when what it reveals has settled on screen. */
const within = (caption) => {
  const length = caption.end - caption.start;
  return Math.round(Math.min(caption.start + Math.max(0.2, length * 0.85), caption.end - 0.05) * 100) / 100;
};

const samples = [];
if (every === "time") {
  for (const time of times) samples.push({ t: Math.max(0, time), scene: null, chapter: null, cue: null, show: null });
} else {
  for (const scene of timeline.scenes) {
    if (only.size && !only.has(scene.id)) continue;
    const captions = scene.captions ?? [];
    if (every === "scene") {
      // Late in the scene's last caption: the diagram is complete but has not faded.
      const last = captions[captions.length - 1] ?? { start: scene.start, end: scene.end };
      const length = last.end - last.start;
      samples.push({ t: within({ start: last.start, end: last.start + Math.min(length * 0.8, Math.max(0.4, length - 0.5)) }), scene: scene.id, chapter: scene.chapter, cue: last.cue ?? null, show: last.show ?? null });
      continue;
    }
    for (const caption of captions) samples.push({ t: within(caption), scene: scene.id, chapter: scene.chapter, cue: caption.cue, show: caption.show });
  }
}
if (!samples.length) fail(every === "time" ? "Give at least one time: --times 4.5,12.25" : `There is nothing to render for ${epId}${only.size ? ` with --only ${[...only].join(",")}` : ""}.`);

// ── Where to put it ───────────────────────────────────────────────────────────

const episodeDir = path.join(ROOT, "out/stills", epId);
const existing = fs.existsSync(episodeDir) ? fs.readdirSync(episodeDir) : [];
const version = Math.max(0, ...existing.map((name) => Number(/^v(\d+)$/.exec(name)?.[1] ?? 0))) + 1;
const tag = option("--tag") ?? `v${version}`;
const outDir = path.join(episodeDir, tag);
// The same tag can be rendered again; what it held before is replaced, never mixed in.
fs.mkdirSync(outDir, { recursive: true });
for (const name of fs.readdirSync(outDir)) {
  if (/^(t\d|sheet-\d|manifest\.json$|review\.md$)/.test(name)) fs.rmSync(path.join(outDir, name), { force: true });
}

// ── Render ────────────────────────────────────────────────────────────────────

const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
const browser = await openBrowser("chrome");
const frames = [];
try {
  const composition = await selectComposition({ serveUrl, id: compositionId, puppeteerInstance: browser });
  const lastFrame = composition.durationInFrames - 1;
  // Two cues can land on the same frame; it is rendered once and listed for both.
  const rendered = new Map();
  const total = new Set(samples.map((sample) => Math.min(lastFrame, Math.max(0, Math.round(sample.t * composition.fps))))).size;
  for (const sample of samples) {
    const frame = Math.min(lastFrame, Math.max(0, Math.round(sample.t * composition.fps)));
    let file = rendered.get(frame);
    if (!file) {
      file = `t${sample.t.toFixed(2).padStart(7, "0")}.png`;
      await renderStill({ composition, serveUrl, frame, output: path.join(outDir, file), imageFormat: "png", scale, puppeteerInstance: browser });
      rendered.set(frame, file);
      if (rendered.size % 10 === 0 || rendered.size === total) console.error(`rendered ${rendered.size} of ${total} frames`);
    }
    const screen = screenOf(sample.cue);
    frames.push({
      file,
      t: sample.t,
      frame,
      scene: sample.scene,
      chapter: sample.chapter,
      cue: sample.cue,
      show: sample.show,
      ...(screen
        ? { screen: screen.id, category: screen.category, layout: screen.layout, idea: storyboard.cues.find((row) => row.cue === sample.cue)?.idea ?? null }
        : {}),
    });
  }
  var summary = { duration: composition.durationInFrames / composition.fps, fps: composition.fps };
} finally {
  await browser.close({ silent: true });
}

// ── Contact sheets and the manifest ───────────────────────────────────────────

const files = [...new Set(frames.map((frame) => frame.file))].sort();
const sheets = [];
if (perSheet > 0) {
  const columns = perSheet >= 6 ? 3 : perSheet >= 2 ? 2 : 1;
  const rows = Math.ceil(perSheet / columns);
  const count = Math.ceil(files.length / perSheet);
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-pattern_type",
    "glob",
    "-i",
    path.join(outDir, "t*.png"),
    "-vf",
    `scale=640:-2,tile=${columns}x${rows}:padding=8:margin=8:color=0x0F172A`,
    "-frames:v",
    String(count),
    path.join(outDir, "sheet-%02d.png"),
  ]);
  for (let i = 1; i <= count; i++) sheets.push(`sheet-${String(i).padStart(2, "0")}.png`);
}

const relative = (file) => path.relative(ROOT, path.join(outDir, file)).split(path.sep).join("/");
const manifest = { ep: epId, composition: compositionId, tag, created_at: new Date().toISOString(), every, ...summary, frames, sheets: sheets.map(relative) };
fs.writeFileSync(path.join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(JSON.stringify({ ep: epId, tag, every, frames: frames.length, rendered: files.length, scenes: new Set(frames.map((frame) => frame.scene).filter(Boolean)).size, dir: path.relative(ROOT, outDir).split(path.sep).join("/"), sheets, duration: summary.duration }));

// ── The review sheet ──────────────────────────────────────────────────────────

// With a storyboard, every frame gets its line: the cue, the category, the one idea the picture should
// carry, and an empty result for the reviewer to fill in against the design checklist.
if (storyboard) {
  const rows = frames.filter((frame) => frame.screen);
  const span = new Map();
  for (const scene of timeline.scenes) {
    for (const caption of scene.captions) {
      const id = screenOf(caption.cue)?.id;
      if (!id) continue;
      const current = span.get(id) ?? { from: caption.start, to: caption.end };
      span.set(id, { from: Math.min(current.from, caption.start), to: Math.max(current.to, caption.end) });
    }
  }
  const cell = (value) => String(value ?? "").replace(/\|/g, "\\|");
  const lines = [
    `# ${epId} · ${tag} · design review`,
    "",
    "One frame per cue, each checked against the one idea it should carry. The checklist is in the",
    "`professional-technical-video-design` skill (`references/quality-checklist.md`). Put `ok`, or the fix",
    "that is needed, in the last column. A serious issue stops the render: unreadable text, a clipped or",
    "overlapping element, a picture that contradicts the narration, more than one idea on a screen.",
    "",
    "| # | Cue | Cat. | The one idea | Frame | Result |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rows.map((frame, i) => `| ${i + 1} | ${cell(frame.cue)} | ${frame.category} | ${cell(frame.idea)} | ${frame.file} | |`),
    "",
    "## Screens",
    "",
    "Repeated layouts without a teaching purpose, and screens that could be combined, are listed here.",
    "",
    "| Screen | Scene | Cat. | Layout | Cues | On screen |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  const seen = new Set();
  for (const frame of rows) {
    if (seen.has(frame.screen)) continue;
    seen.add(frame.screen);
    const cues = rows.filter((row) => row.screen === frame.screen).map((row) => row.cue);
    const { from, to } = span.get(frame.screen) ?? { from: 0, to: 0 };
    lines.push(`| ${frame.screen} | ${frame.scene} | ${frame.category} | ${cell(frame.layout)} | ${cues.length} | ${(to - from).toFixed(0)} s |`);
  }
  fs.writeFileSync(path.join(outDir, "review.md"), `${lines.join("\n")}\n`);
}
