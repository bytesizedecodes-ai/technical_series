import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deliverFiles, uploadSet } from "./deliver.mjs";
import { buildThumbnail, thumbnailSpec } from "./thumbnail.mjs";

// Renders one episode's master into its upload folder (scripts/deliver.mjs names it), with its captions,
// its YouTube thumbnail and a copy of its upload package beside it:
//
//   node scripts/render.mjs ep03                  → out/course-1/00.episode1/<slug>.mp4, <slug>.srt, thumbnail.png, package.md
//   node scripts/render.mjs ep03 --slug my-name
//
// The slug comes from --slug, then the episode's meta.json, then its title in script.json.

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

async function main() {
  // Both are read before the long render: an episode with no place in a course, or without a thumbnail
  // title, stops here.
  const set = uploadSet(epId, { slug: option("--slug") });
  const thumbnailProps = thumbnailSpec(epId);
  const composition = epId === "ep01" ? "Explainer" : epId;

  fs.mkdirSync(set.dir, { recursive: true });
  execFileSync(path.join(ROOT, "node_modules", ".bin", "remotion"), ["render", "src/index.ts", composition, set.video, "--overwrite"], { cwd: ROOT, stdio: "inherit" });

  const relative = (file) => path.relative(ROOT, file).split(path.sep).join("/");
  const copied = deliverFiles(epId, set);
  console.log(JSON.stringify({ ep: epId, composition, dir: set.relative, video: relative(set.video), srt: copied.srt ? relative(set.srt) : null }));
  console.log(JSON.stringify({ ep: epId, thumbnail: await buildThumbnail(epId, thumbnailProps) }));
  console.log(JSON.stringify({ ep: epId, package: copied.package ? relative(set.package) : null }));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
