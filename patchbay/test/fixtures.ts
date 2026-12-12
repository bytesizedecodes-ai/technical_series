// A small repository for the tests: the same kinds of file the real one has, a few lines each, in a
// folder that is thrown away afterwards.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export type Fixture = {
  root: string;
  write: (rel: string, content: string | Uint8Array) => void;
  /** Move a file's modification time forward, so the next scan sees a change (mtimes are counted in seconds). */
  touch: (rel: string, seconds?: number) => void;
  cleanup: () => void;
};

export const EP01_TITLE = "What Is Cryptography? Locking a Message in Plain Sight";

/** The first bytes of a PNG of this size: enough for its dimensions to be read, not enough to display it. */
export const PNG_HEADER = (width: number, height: number) => {
  const head = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(head, 0);
  head.writeUInt32BE(13, 8);
  head.write("IHDR", 12, "latin1");
  head.writeUInt32BE(width, 16);
  head.writeUInt32BE(height, 20);
  return head;
};

export const SCRIPT = {
  id: "ep01",
  title: EP01_TITLE,
  voice: "af_heart",
  speed: 0.86,
  scenes: [
    { id: "hook", chapter: "01 / SET-COOKIE", captions: [{ cue: "login", say: "After you log in", show: "After you log in.", pause: 0.3 }, { cue: "header", show: "One header beats your password." }] },
    { id: "bearer", chapter: "02 / BEARER", captions: [{ cue: "replay", show: "Copy the header." }] },
  ],
};

export const TIMELINE = {
  id: "ep01",
  title: EP01_TITLE,
  fps: 30,
  duration: 12.5,
  scenes: [
    { id: "hook", chapter: "01 / SET-COOKIE", start: 0, end: 8, captions: [{ cue: "login", show: "After you log in.", start: 1, end: 4.5 }, { cue: "header", show: "One header beats your password.", start: 7.1, end: 8 }] },
    { id: "bearer", chapter: "02 / BEARER", start: 8, end: 12.5, captions: [{ cue: "replay", show: "Copy the header.", start: 8.5, end: 11 }] },
  ],
};

export const COURSE = `# 🔐 Cryptography — Three-Course Curriculum

Every episode opens on a real artifact, as the method in \`README.md\` says. 🔒

A second paragraph.

## 🟦 Course 1 — Cryptography Foundations: From Zero to Post-Quantum (30)

### Module A — What Cryptography Is

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 1 | ${EP01_TITLE} | Artifact | A file encrypted with one OpenSSL command; the ciphertext | cryptography, plaintext, AES (named) |
| 2 | The Secret That Isn't Secret | Myth | \`sha256sum\` of an ISO \\| with a pipe | algorithm, NIST |

Between the tables: not an episode.

### Module B — Ciphers

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 3 | Anatomy of a Cipher | Contrast | The same file in CBC and GCM | cipher |

## 🟧 Course 2 — Applied Cryptography: Build, Break, Migrate

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 7 | AES | Tour | Wi-Fi settings | AES |

## Glossary — the terms the episodes introduce

| Term | First episode | Meaning |
|---|---|---|
| cryptography | C1 · 1 | The art of keeping a message secret |
`;

export const PITCHES = {
  title: "Cryptography, from nothing",
  created: "2026-12-10T10:00:00.000Z",
  seed: "cryptography for someone who has never touched it",
  chosen: 1,
  episode: "ep02",
  pitches: [
    { title: "What Is Cryptography?", thesis: "A lock anyone can inspect.", why_now: "Every browser uses it.", artifacts: ["An encrypted file"], sources: ["https://csrc.nist.gov/glossary"], risk: "Familiarity is assumed by most explainers." },
    { title: "The Secret That Isn't Secret", thesis: "The method is public.", why_now: "Kerckhoffs in 1883.", artifacts: ["FIPS 197"], sources: ["https://nvlpubs.nist.gov/"], risk: "None." },
  ],
};

/** One second apart, in the order listed, so "what changed last" is never a tie. */
export function repository(): Fixture {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "patchbay-repo-"));
  let clock = Math.floor(Date.now() / 1000) - 3600;
  const write = (rel: string, content: string | Uint8Array) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    fs.utimesSync(file, clock, clock);
    clock += 1;
  };
  const touch = (rel: string, seconds = 60) => {
    const file = path.join(root, rel);
    const later = Math.floor(fs.statSync(file).mtimeMs / 1000) + seconds;
    fs.utimesSync(file, later, later);
  };
  const json = (rel: string, value: unknown) => write(rel, `${JSON.stringify(value, null, 2)}\n`);

  write("docs/curriculum/README.md", "# Teaching & Production Method\n\nFoundations live in Beginner.\n");
  write("docs/curriculum/cryptography.md", COURSE);
  json("docs/pitches/ep02-notes.json", PITCHES);
  write("docs/pitches/broken.json", "{ not json");
  write("src/Root.tsx", 'export const Root = () => <><Composition id="Explainer" /><Composition id="ep04" /></>;\n');

  json("src/episodes/ep01/script.json", SCRIPT);
  json("src/episodes/ep01/meta.json", { course: "cryptography", level: 1, number: 1, slug: "session-cookie", thumbnail: ["WHAT IS", "CRYPTOGRAPHY?"] });
  json("src/episodes/ep01/timeline.json", TIMELINE);
  write("src/episodes/ep01/Scenes.tsx", "export const Scenes = [];\n");
  write("src/episodes/ep01/Explainer.tsx", "export const Explainer = () => null;\n");
  write("build/ep01/sources.md", `# ep01 — ${EP01_TITLE}\n\nCourse 2 · Module A · Episode 7 (\`C2 · 7\`)\n\n## Claims\n`);
  write("build/ep01/narration-raw.wav", "RIFF....");
  write("build/ep01/phoneme-check.txt", "all phonemes known\n");
  write("build/ep01/captions.srt", "1\n00:00:01,000 --> 00:00:04,500\nAfter you log in.\n");
  write("build/ep01/voiceover-script.md", "# Voiceover Recording Sheet\n");
  write("build/ep01/youtube/package.md", "# ep01\n\n## Chapters\n\n00:00 01 / SET-COOKIE\n00:08 02 / BEARER\n");
  // The upload folder of episode 1 (scripts/deliver.mjs): inside Course 1's folder, Module A counted as 00.
  write("out/course-1/00.episode1/session-cookie.mp4", "....mp4");
  write("out/course-1/00.episode1/session-cookie.srt", "1\n00:00:01,000 --> 00:00:04,500\nAfter you log in.\n");
  write("out/ep01-title-frame.png", "....png");
  write("out/course-1/00.episode1/thumbnail.png", PNG_HEADER(3840, 2160));
  write("out/course-1/00.episode1/package.md", "# ep01\n\n## Chapters\n\n00:00 01 / SET-COOKIE\n00:08 02 / BEARER\n");
  json("out/stills/ep01/v1/manifest.json", {
    ep: "ep01",
    composition: "Explainer",
    tag: "v1",
    every: "cue",
    duration: 12.5,
    fps: 30,
    frames: [
      { file: "t0001.00.png", t: 1, frame: 30, scene: "hook", chapter: "01 / SET-COOKIE", cue: "login", show: "After you log in." },
      { file: "t0007.10.png", t: 7.1, frame: 213, scene: "hook", chapter: "01 / SET-COOKIE", cue: "header", show: "One header beats your password." },
      { file: "t0008.50.png", t: 8.5, frame: 255, scene: "bearer", chapter: "02 / BEARER", cue: "replay", show: "Copy the header." },
      { file: "t0099.00.png", t: 99, frame: 2970, scene: "hook", cue: "gone", show: "A frame that is listed but was deleted." },
    ],
    sheets: ["sheet-01.png"],
  });
  for (const name of ["t0001.00.png", "t0007.10.png", "t0008.50.png", "sheet-01.png"]) write(`out/stills/ep01/v1/${name}`, "....png");

  write("build/ep04/artifacts/scan.png", "....png");
  write("build/ep04/notes.txt", "reading notes\n");
  write("out/ep09-teaser.mp4", "....mp4");

  // Files the browser must never be able to read.
  write(".env", "SECRET=1");
  write("package.json", '{"name":"repo"}\n');
  write("patchbay/data/patchbay.db", "old database");

  return { root, write, touch, cleanup: () => fs.rmSync(root, { recursive: true, force: true }) };
}
