// Child process of the "stills" job: renders one review frame per scene from the episode's
// composition and tiles them into a contact sheet. Kept out of the server process so the
// headless browser and the Remotion bundle never share memory with Patchbay itself.
//
//   node stills-worker.ts <repo root> <episode id> <composition id> <output directory> <worker file>
//
// Prints one JSON line on stdout when done.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

type Timeline = {
  duration: number;
  fps: number;
  scenes: { id: string; chapter: string; start: number; end: number; captions: { cue: string; start: number; end: number }[] }[];
};

const [root, epId, compositionId, outDir] = process.argv.slice(2);
if (!root || !epId || !compositionId || !outDir) {
  console.error("usage: stills-worker.ts <repo root> <episode id> <composition id> <output directory>");
  process.exit(2);
}

const timeline = JSON.parse(fs.readFileSync(path.join(root, "src/episodes", epId, "timeline.json"), "utf8")) as Timeline;

// Sample each scene late in its last caption, when the diagram is complete but has not faded.
const samples = timeline.scenes.map((scene) => {
  const last = scene.captions[scene.captions.length - 1] ?? { start: scene.start, end: scene.end };
  const t = last.start + Math.min((last.end - last.start) * 0.8, Math.max(0.4, last.end - last.start - 0.5));
  return { t: Math.round(t * 100) / 100, scene: scene.id, chapter: scene.chapter };
});

fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browser = await openBrowser("chrome");
const frames: string[] = [];
try {
  const composition = await selectComposition({ serveUrl, id: compositionId, puppeteerInstance: browser });
  for (const sample of samples) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(sample.t * composition.fps));
    const output = path.join(outDir, `t${sample.t.toFixed(2).padStart(7, "0")}.png`);
    await renderStill({ composition, serveUrl, frame, output, imageFormat: "png", scale: 0.5, puppeteerInstance: browser });
    frames.push(path.relative(root, output).split(path.sep).join("/"));
  }
} finally {
  await browser.close({ silent: true });
}

const columns = samples.length <= 4 ? 2 : 3;
const rows = Math.ceil(samples.length / columns);
const sheet = path.join(outDir, "sheet.png");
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
  "1",
  "-update",
  "1",
  sheet,
]);

console.log(
  JSON.stringify({
    ok: true,
    composition_id: compositionId,
    duration: timeline.duration,
    frames,
    sheet: path.relative(root, sheet).split(path.sep).join("/"),
    samples: samples.map((sample, i) => ({ ...sample, frame: frames[i] })),
  }),
);
