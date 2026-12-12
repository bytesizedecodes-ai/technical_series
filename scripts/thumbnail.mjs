import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { episodeMeta, uploadDir } from "./deliver.mjs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

// Renders one episode's YouTube thumbnail from the series template (src/Thumbnail.tsx):
//
//   node scripts/thumbnail.mjs ep03              → thumbnail.png in the episode's upload folder
//                                                  (out/course-1/00.episode1/thumbnail.png; scripts/deliver.mjs names it)
//
// Only three things differ from episode to episode — the course number, the title lines and the episode
// number — and all three are read from src/episodes/<ep>/meta.json. `npm run render` calls the same build
// after the film, so an episode never ships without its thumbnail.

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const COMPOSITION = "Thumbnail";
/** YouTube asks for 3840×2160 (16:9), JPG or PNG, and keeps desktop uploads under 50 MB: support.google.com/youtube/answer/72431 */
const SCALE = 3;
const WIDTH = 1280 * SCALE;
const HEIGHT = 720 * SCALE;
const MAX_BYTES = 50 * 1024 * 1024;
const MAX_LINES = 3;

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

/** How many courses the series has, from the `Course N — Title` headings of its curriculum file. */
const courseCount = (course) => {
  let text = "";
  try {
    text = fs.readFileSync(path.join(ROOT, "docs/curriculum", `${course}.md`), "utf8");
  } catch {}
  return new Set([...text.matchAll(/^##\s.*\bCourse\s+(\d+)\s+—/gm)].map((match) => Number(match[1]))).size;
};

/** meta.json → what a thumbnail changes: the course, the episode number and the title lines. Throws with the fix when one is missing. */
export function thumbnailSpec(epId) {
  const file = `src/episodes/${epId}/meta.json`;
  const meta = readJson(path.join(ROOT, file));
  if (!Number.isInteger(meta?.level) || !Number.isInteger(meta?.number)) {
    throw new Error(`${epId} has no course and episode number in ${file} ("level" and "number"), so its thumbnail cannot say where it sits.`);
  }
  const authored = meta.thumbnail;
  const lines = (Array.isArray(authored) ? authored : typeof authored === "string" ? [authored] : []).map((line) => String(line).trim().toUpperCase()).filter(Boolean);
  if (!lines.length) {
    throw new Error(`${epId} has no thumbnail title. Add one to ${file} — "thumbnail": ["FIRST LINE", "SECOND LINE"] — one to three short lines of about 14 characters; the last line is the blue one.`);
  }
  if (lines.length > MAX_LINES) throw new Error(`The thumbnail title of ${epId} has ${lines.length} lines; the template has room for ${MAX_LINES}.`);
  const courses = courseCount(meta.course);
  return { course: meta.level, courses: courses || meta.level, episode: meta.number, lines };
}

/** Width and height of a PNG, from its header alone. */
const pngSize = (file) => {
  const head = Buffer.alloc(24);
  const fd = fs.openSync(file, "r");
  try {
    fs.readSync(fd, head, 0, 24, 0);
  } finally {
    fs.closeSync(fd);
  }
  return head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? { width: head.readUInt32BE(16), height: head.readUInt32BE(20) } : {};
};

/** Typesets the thumbnail of one episode and checks that the file is what YouTube takes. */
export async function buildThumbnail(epId, spec) {
  const file = `${uploadDir(episodeMeta(epId))}/thumbnail.png`;
  const output = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
  const browser = await openBrowser("chrome");
  try {
    const composition = await selectComposition({ serveUrl, id: COMPOSITION, inputProps: spec, puppeteerInstance: browser });
    await renderStill({ composition, serveUrl, output, inputProps: spec, imageFormat: "png", scale: SCALE, puppeteerInstance: browser });
  } finally {
    await browser.close({ silent: true });
  }
  const { width, height } = pngSize(output);
  const { size } = fs.statSync(output);
  if (width !== WIDTH || height !== HEIGHT || size >= MAX_BYTES) {
    throw new Error(`${file} came out ${width}×${height} and ${size} bytes; YouTube takes ${WIDTH}×${HEIGHT} under 50 MB.`);
  }
  return { file, width, height, bytes: size };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const epId = process.argv[2];
  if (!/^ep\d+$/.test(epId ?? "")) {
    console.error("usage: node scripts/thumbnail.mjs <ep>");
    process.exit(2);
  }
  try {
    const spec = thumbnailSpec(epId);
    const made = await buildThumbnail(epId, spec);
    console.log(JSON.stringify({ ep: epId, ...made, course: spec.course, episode: spec.episode, title: spec.lines }));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
