import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { diffSnapshots, isClean, snapshot } from "../server/scopeGuard.ts";
import { tempRepo } from "./helpers.ts";

const write = (root: string, rel: string, text: string) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};

test("tracks source, per-episode build files and top-level config, but not generated output", () => {
  const { root, cleanup } = tempRepo();
  try {
    write(root, "src/episodes/ep02/Scenes.tsx", "export const A = 1;");
    write(root, "src/episodes/ep02/nested/deep/thing.ts", "export const B = 2;");
    write(root, "build/ep02/sources.md", "# Sources");
    write(root, "build/ep02/youtube/package.md", "# Package");
    write(root, "build/ep02/chunks/abc.f32", "audio");
    write(root, "build/ep02/narration-raw.wav", "audio");
    write(root, "build/model-cache/onnx-community/Kokoro-82M-v1.0-ONNX/config.json", "{}");
    write(root, "public/audio/ep02/narration.wav", "audio");
    write(root, "package-lock.json", "{}");
    const files = [...snapshot(root).keys()].sort();
    assert.ok(files.includes("src/episodes/ep02/Scenes.tsx"));
    assert.ok(files.includes("src/episodes/ep02/nested/deep/thing.ts"), "source trees are walked all the way down");
    assert.ok(files.includes("build/ep02/sources.md"));
    assert.ok(files.includes("build/ep02/youtube/package.md"));
    assert.ok(files.includes("src/Root.tsx") && files.includes("package.json"), "top-level files are tracked");
    for (const skipped of ["build/ep02/chunks/abc.f32", "build/ep02/narration-raw.wav", "build/model-cache/onnx-community/Kokoro-82M-v1.0-ONNX/config.json", "public/audio/ep02/narration.wav", "package-lock.json"]) {
      assert.ok(!files.includes(skipped), skipped);
    }
  } finally {
    cleanup();
  }
});

test("reports added, modified and removed files, and which ones left the step's scope", () => {
  const { root, cleanup } = tempRepo();
  try {
    const before = snapshot(root);
    write(root, "src/episodes/ep02/script.json", "{}");
    write(root, "src/episodes/ep02/notes.md", "new");
    write(root, "README.md", "oops");
    fs.unlinkSync(path.join(root, "src/episodes/ep01/timeline.json"));
    fs.appendFileSync(path.join(root, "src/Root.tsx"), "\n// more\n");
    const change = diffSnapshots(before, snapshot(root), ["src/episodes/ep02"]);
    assert.deepEqual(change.added, ["README.md", "src/episodes/ep02/notes.md", "src/episodes/ep02/script.json"]);
    assert.deepEqual(change.modified, ["src/Root.tsx"]);
    assert.deepEqual(change.removed, ["src/episodes/ep01/timeline.json"]);
    assert.deepEqual(change.out_of_scope, ["README.md", "src/Root.tsx", "src/episodes/ep01/timeline.json"]);
    assert.equal(isClean(change), false);
    assert.equal(isClean(diffSnapshots(snapshot(root), snapshot(root), [])), true);
  } finally {
    cleanup();
  }
});
