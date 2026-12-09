// Scope guard: hashes the repository's source files before and after an agent run and reports
// what changed, flagging anything outside the step's allowed paths. The repository is not under
// version control, so this is the only record of what an agent touched.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type ChangeSet = { added: string[]; modified: string[]; removed: string[]; out_of_scope: string[] };

const MAX_BYTES = 4 * 1024 * 1024;

/** Directories walked, and the file extensions tracked in each. `depth` is how far to descend. */
const TREES: [dir: string, extensions: Set<string>, depth: number][] = [
  ["src", new Set([".ts", ".tsx", ".json", ".css"]), Infinity],
  ["scripts", new Set([".mjs", ".js", ".ts", ".json"]), Infinity],
  [".agents", new Set([".md", ".json", ".yaml", ".yml"]), Infinity],
  // Per-episode sources, captions and the YouTube package — not the narration chunks or the model cache.
  ["build", new Set([".md", ".srt", ".json", ".txt"]), 3],
];
/** Never walked: large generated output. */
const SKIP = new Set(["chunks", "model-cache"]);

const topLevelFiles = (root: string) =>
  fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .filter((name) => !/^(package-lock\.json|\.DS_Store)$/.test(name));

function walk(root: string, dir: string, extensions: Set<string>, depth: number, out: Map<string, string>) {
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
      if (depth > 1) walk(root, rel, extensions, depth - 1, out);
    } else if (entry.isFile() && extensions.has(path.extname(entry.name))) {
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
  for (const [dir, extensions, depth] of TREES) walk(root, dir, extensions, depth, out);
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
