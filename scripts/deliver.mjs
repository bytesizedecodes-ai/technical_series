import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Where an episode's upload set lives — Suren's layout of 2026-12-12. One folder per episode, inside its
// course's folder, holding everything that goes to YouTube:
//
//   out/course-<level>/<module>.episode<number>/<slug>.mp4    the film
//                                      <slug>.srt              its captions
//                                      thumbnail.png           the YouTube thumbnail
//                                      package.md              a copy of build/<ep>/youtube/package.md
//   e.g. out/course-1/00.episode1/what-is-cryptography.mp4
//
// The course and the episode number come from src/episodes/<ep>/meta.json. The module is where the course
// plan (docs/curriculum/<course>.md) puts the episode, counted from 00: Module A is 00, Module B is 01.
// Patchbay's server mirrors this rule (patchbay/server/catalog.ts, `uploadDir`); change both together.
//
//   node scripts/deliver.mjs ep03              copies the captions and the package into the folder and lists
//                                              what is there (npm run deliver -- ep03)

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const pad = (number) => String(number).padStart(2, "0");

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

const plain = (line) => line.replace(/\p{Extended_Pictographic}/gu, "").replace(/[\uFE0F\u200D]/g, "").trim();

/** Where the course plan puts an episode: the index of its module inside its course, counted from 00. 0 when the plan does not list it. */
export function moduleIndex(course, level, number) {
  let text = "";
  try {
    text = fs.readFileSync(path.join(ROOT, "docs/curriculum", `${course}.md`), "utf8");
  } catch {}
  let inCourse = false;
  let module = -1;
  for (const line of text.split("\n")) {
    if (/^##\s/.test(line)) {
      inCourse = new RegExp(`^##\\s+course\\s+${level}\\s*[—–-]`, "i").test(plain(line));
      module = -1;
      continue;
    }
    if (!inCourse) continue;
    if (/^###\s/.test(line)) module += 1;
    else if (/^\|\s*\d+\s*\|/.test(line)) {
      if (module < 0) module = 0; // episodes listed before the first module heading are its first module
      if (Number(/^\|\s*(\d+)\s*\|/.exec(line)[1]) === number) return module;
    }
  }
  return 0;
}

/** An episode's meta.json, with the three fields the folder is named from. Throws with the fix when one is missing. */
export function episodeMeta(epId) {
  const file = `src/episodes/${epId}/meta.json`;
  const meta = readJson(path.join(ROOT, file));
  if (!meta?.course || !Number.isInteger(meta.level) || !Number.isInteger(meta.number)) {
    throw new Error(`${epId} has no place in a course: ${file} needs "course" (the name of its curriculum file), "level" and "number", as the course plan gives them.`);
  }
  return meta;
}

/** The folder of an episode's upload set, relative to the repository: `out/course-1/00.episode1`. */
export const uploadDir = (meta) => `out/course-${meta.level}/${pad(moduleIndex(meta.course, meta.level, meta.number))}.episode${meta.number}`;

const slugify = (value) =>
  String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

/** Every file of an episode's upload set, by absolute path. The film's name is the slug: `--slug`, then meta.json, then the script's title. */
export function uploadSet(epId, { slug } = {}) {
  const meta = episodeMeta(epId);
  const script = readJson(path.join(ROOT, "src/episodes", epId, "script.json"));
  const dir = path.join(ROOT, uploadDir(meta));
  const name = slugify(slug) || slugify(meta.slug) || slugify(script?.title) || "episode";
  return { dir, relative: uploadDir(meta), meta, video: path.join(dir, `${name}.mp4`), srt: path.join(dir, `${name}.srt`), thumbnail: path.join(dir, "thumbnail.png"), package: path.join(dir, "package.md") };
}

/** Puts the captions and the upload package beside the film. Returns what was copied. */
export function deliverFiles(epId, set = uploadSet(epId)) {
  fs.mkdirSync(set.dir, { recursive: true });
  const copy = (from, to) => {
    if (!fs.existsSync(from)) return false;
    fs.copyFileSync(from, to);
    return true;
  };
  return {
    srt: copy(path.join(ROOT, "build", epId, "captions.srt"), set.srt),
    package: copy(path.join(ROOT, "build", epId, "youtube", "package.md"), set.package),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const epId = process.argv[2];
  if (!/^ep\d+$/.test(epId ?? "")) {
    console.error("usage: node scripts/deliver.mjs <ep>");
    process.exit(2);
  }
  try {
    const set = uploadSet(epId);
    const copied = deliverFiles(epId, set);
    const has = (file) => fs.existsSync(file);
    const size = (file) => {
      const bytes = fs.statSync(file).size;
      return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
    };
    const of = (file) => `${set.relative}/${path.basename(file)}`;
    console.log(JSON.stringify({ ep: epId, dir: set.relative, video: has(set.video) ? of(set.video) : null, srt: has(set.srt) ? of(set.srt) : null, thumbnail: has(set.thumbnail) ? of(set.thumbnail) : null, package: has(set.package) ? of(set.package) : null }));
    console.log(`${set.relative}/`);
    for (const [what, file] of [["the film", set.video], ["the captions", set.srt], ["the thumbnail", set.thumbnail], ["the upload package", set.package]]) {
      console.log(`  ${has(file) ? `${path.basename(file)}  (${size(file)})` : `${path.basename(file)}  — ${what} is not there yet`}`);
    }
    if (!copied.package) console.log(`  build/${epId}/youtube/package.md does not exist, so there was no package to copy.`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
