// Scope guard: hashes the repository's source files before and after an agent run and reports
// what changed, flagging anything outside the step's allowed paths. It works on the working tree
// as it is, so it holds whether or not the owner has committed anything.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type ChangeSet = { added: string[]; modified: string[]; removed: string[]; out_of_scope: string[] };

const MAX_BYTES = 4 * 1024 * 1024;

/** Directories walked and how far to descend. `only` restricts a tree to listed text types; without it, every file that is not a known binary is tracked. */
const TREES: [dir: string, only: Set<string> | null, depth: number][] = [
  ["src", null, Infinity],
  ["scripts", null, Infinity],
  [".agents", null, Infinity],
  // Per-episode sources, captions and the YouTube package — not the narration chunks or the model cache.
  ["build", new Set([".md", ".srt", ".json", ".txt"]), 3],
];
/** Binary and generated files that no agent step writes by hand. */
const BINARY = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4", ".webm", ".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg", ".woff", ".woff2", ".ttf", ".otf", ".onnx", ".lock"]);
/** Never walked: large generated output. */
const SKIP = new Set(["chunks", "model-cache"]);

const topLevelFiles = (root: string) =>
  fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .filter((name) => !/^(package-lock\.json|\.DS_Store)$/.test(name));

function walk(root: string, dir: string, only: Set<string> | null, depth: number, out: Map<string, string>) {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(path.join(root, dir), { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".") || SKIP.has(entry.name)) continue;
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (depth > 1) walk(root, rel, only, depth - 1, out);
    } else if (entry.isFile() && (only ? only.has(path.extname(entry.name)) : !BINARY.has(path.extname(entry.name).toLowerCase()))) {
      const abs = path.join(root, rel);
      try {
        const stat = fs.statSync(abs);
        if (stat.size > MAX_BYTES) continue;
        out.set(rel, createHash("sha1").update(fs.readFileSync(abs)).digest("hex"));
      } catch {
        // Unreadable file: not tracked.
      }
    }
  }
}

export function snapshot(root: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const [dir, only, depth] of TREES) walk(root, dir, only, depth, out);
  for (const name of topLevelFiles(root)) {
    try {
      out.set(name, createHash("sha1").update(fs.readFileSync(path.join(root, name))).digest("hex"));
    } catch {
      // Unreadable file: not tracked.
    }
  }
  return out;
}

export function diffSnapshots(before: Map<string, string>, after: Map<string, string>, allowed: string[]): ChangeSet {
  const change: ChangeSet = { added: [], modified: [], removed: [], out_of_scope: [] };
  const inScope = (file: string) => allowed.some((prefix) => file === prefix || file.startsWith(`${prefix}/`));
  for (const [file, hash] of after) {
    const prior = before.get(file);
    if (prior === undefined) change.added.push(file);
    else if (prior !== hash) change.modified.push(file);
  }
  for (const file of before.keys()) if (!after.has(file)) change.removed.push(file);
  for (const file of [...change.added, ...change.modified, ...change.removed]) {
    if (!inScope(file)) change.out_of_scope.push(file);
  }
  for (const list of [change.added, change.modified, change.removed, change.out_of_scope]) list.sort();
  return change;
}

export const isClean = (change: ChangeSet) => !change.added.length && !change.modified.length && !change.removed.length;
