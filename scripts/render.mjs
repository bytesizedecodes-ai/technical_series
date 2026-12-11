import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildThumbnail, thumbnailSpec } from "./thumbnail.mjs";

// Renders one episode's master and puts its captions and its YouTube thumbnail beside it:
//
//   node scripts/render.mjs ep03                  → out/ep03-<slug>.mp4, out/ep03-<slug>.srt and out/ep03-thumbnail.png
//   node scripts/render.mjs ep03 --slug my-name
//
// The slug comes from --slug, then the episode's meta.json, then its title in script.json. ep01 keeps
// the file name it was published under.

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const [epId, ...rest] = process.argv.slice(2);
if (!/^ep\d+$/.test(epId ?? "")) {
  console.error("usage: node scripts/render.mjs <ep> [--slug name]");
  process.exit(2);
}

const option = (name) => {
  const at = rest.indexOf(name);
  return at >= 0 ? rest[at + 1] : undefined;
};
const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};
const slugify = (value) =>
  String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

const composition = epId === "ep01" ? "Explainer" : epId;
const episodeDir = path.join(ROOT, "src/episodes", epId);
const script = readJson(path.join(episodeDir, "script.json"));
const slug = slugify(option("--slug") ?? readJson(path.join(episodeDir, "meta.json"))?.slug ?? script?.title) || (epId === "ep01" ? "session-cookie" : "episode");
const video = path.join(ROOT, "out", `${epId}-${slug}.mp4`);

// The thumbnail is checked before the long render, so an episode without a thumbnail title stops here.
const thumbnailProps = thumbnailSpec(epId);

execFileSync(path.join(ROOT, "node_modules", ".bin", "remotion"), ["render", "src/index.ts", composition, video, "--overwrite"], { cwd: ROOT, stdio: "inherit" });

let captions = null;
const srt = path.join(ROOT, "build", epId, "captions.srt");
if (fs.existsSync(srt)) {
  captions = video.replace(/\.mp4$/, ".srt");
  fs.copyFileSync(srt, captions);
}

const relative = (file) => path.relative(ROOT, file).split(path.sep).join("/");
console.log(JSON.stringify({ ep: epId, composition, video: relative(video), srt: captions ? relative(captions) : null }));
console.log(JSON.stringify({ ep: epId, thumbnail: await buildThumbnail(epId, thumbnailProps) }));
