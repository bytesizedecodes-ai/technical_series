import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

// Renders single frames at given times (seconds), for reviewing a video without
// rendering all of it:
//
//   node scripts/stills.mjs 4.5 12.25 30 [--scale 0.5] [--sheet]
//
// --sheet  also tiles the frames into one overview image

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const scaleAt = args.indexOf("--scale");
const SCALE = scaleAt >= 0 ? Number(args[scaleAt + 1]) : 1;
// Every numeric argument is a time in seconds, except the value after --scale.
const times = args
  .filter((arg, i) => !(scaleAt >= 0 && i === scaleAt + 1) && !arg.startsWith("--") && !Number.isNaN(Number(arg)))
  .map(Number);

if (times.length === 0) {
  console.error("Give at least one time in seconds, e.g. node scripts/stills.mjs 4.5 12");
  process.exit(1);
}

const outDir = path.join(ROOT, "out/stills");
const framesDir = path.join(outDir, "frames");
await fs.rm(framesDir, { recursive: true, force: true });
await fs.mkdir(framesDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
const browser = await openBrowser("chrome");
try {
  const composition = await selectComposition({ serveUrl, id: "Explainer", puppeteerInstance: browser });
  for (const time of times) {
    const output = path.join(framesDir, `t${time.toFixed(2).padStart(6, "0")}.png`);
    await renderStill({ composition, serveUrl, frame: Math.min(composition.durationInFrames - 1, Math.round(time * composition.fps)), output, imageFormat: "png", scale: SCALE, puppeteerInstance: browser });
    console.log(path.relative(ROOT, output));
  }
} finally {
  await browser.close({ silent: true });
}

if (args.includes("--sheet")) {
  const columns = times.length <= 4 ? 2 : 3;
  const rows = Math.ceil(times.length / columns);
  const sheet = path.join(outDir, "sheet.png");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-pattern_type", "glob", "-i", path.join(framesDir, "*.png"), "-vf", `scale=640:-2,tile=${columns}x${rows}:padding=8:margin=8:color=0x16202b`, "-frames:v", "1", "-update", "1", sheet]);
  console.log(path.relative(ROOT, sheet));
}
