// Rehearsal: the real server and the real render jobs, with scripted agents, in a scratch copy of the
// repository. It walks the whole pipeline — every sign-off, the run log, the stills, the render —
// without touching a real episode or spending a single agent token.
//
//   node patchbay/server/rehearsal.ts             → http://127.0.0.1:4180
//   node patchbay/server/rehearsal.ts --keep      → leaves the scratch copy behind when it stops
//
// The scripted agents answer a second or two after each step starts, the way a real run would, and
// the critic sends the script back once so the automatic fix round can be watched as well.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Server } from "node:http";
import { fileURLToPath } from "node:url";
import { DEFAULT_SETTINGS, type Config } from "./config.ts";
import { Store } from "./db.ts";
import { Hub } from "./events.ts";
import { Engine } from "./engine.ts";
import type { AgentRunner, GatewayStatus, HermesEvent, HermesOutcome, RunHandle, RunOptions } from "./hermes.ts";
import { createApp } from "./http.ts";

/** The real repository: the folder that contains patchbay/. */
const REPO = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const EP = "ep02";

/** Everything the pipeline needs from the real repository. node_modules and the narration model are linked, not copied. */
const COPY = ["src", "scripts", "public/fonts", "package.json", "tsconfig.json", "remotion.config.ts", "AGENTS.md"];
const LINK: [string, string][] = [
  ["node_modules", "node_modules"],
  ["build/model-cache", "build/model-cache"],
];

// ── What the scripted agents produce ───────────────────────────────────────────

const fenced = (value: unknown) => `\nHere is my report.\n\n\`\`\`json\n${JSON.stringify(value, null, 2)}\n\`\`\`\n`;

const PITCHES = {
  status: "done",
  summary: "I checked the NIST post-quantum standards, the IETF drafts and two vendor rollouts before choosing. Four mechanisms are both current and showable.",
  pitches: [
    {
      title: "Harvest now, decrypt later",
      thesis: "Recorded ciphertext becomes plaintext once a cryptographically relevant quantum computer exists, so keys in use today are already at risk.",
      why_now: "NIST published IR 8547, its migration roadmap, and browsers started hybrid key exchange in 2025–2026.",
      artifacts: ["A TLS 1.3 ClientHello with the X25519MLKEM768 key share", "A cabinet of recorded sessions with a countdown", "A lattice of ML-KEM encapsulation keys"],
      sources: ["https://csrc.nist.gov/pubs/ir/8547/ipd", "https://csrc.nist.gov/pubs/fips/203/final"],
      risk: "The quantum computer is hypothetical; the episode must stay concrete about what is being protected today.",
    },
    {
      title: "Why your browser now sends two keys",
      thesis: "A hybrid key exchange combines X25519 with ML-KEM so the connection holds unless both schemes are broken.",
      why_now: "Chrome and Cloudflare enabled X25519MLKEM768 by default.",
      artifacts: ["A hybrid ClientHello key_share list", "A decision ladder: either key survives", "A latency comparison table"],
      sources: ["https://blog.cloudflare.com/post-quantum-for-all/", "https://www.ietf.org/archive/id/draft-ietf-tls-ecdhe-mlkem-01.html"],
      risk: "Easily drifts into lattices; the episode must explain the handshake, not the math.",
    },
    {
      title: "The signature that has to last ten years",
      thesis: "ML-DSA replaces the signatures in code signing and firmware, where a key cannot be rotated.",
      why_now: "FIPS 204 was finalised in August 2024; firmware vendors are now shipping it.",
      artifacts: ["A firmware manifest with an ML-DSA signature", "A key lifetime timeline", "A verification log"],
      sources: ["https://csrc.nist.gov/pubs/fips/204/final"],
      risk: "Less visual than key exchange; needs a strong artifact.",
    },
    {
      title: "Shor versus Grover",
      thesis: "Shor's algorithm breaks RSA and ECC outright, while Grover's only halves symmetric security.",
      why_now: "NIST deprecating RSA and ECDSA in 2030 makes the distinction urgent.",
      artifacts: ["A complexity table: algorithm against scheme", "A security-margin bar chart", "A timeline of NIST milestones"],
      sources: ["https://csrc.nist.gov/pubs/ir/8547/ipd"],
      risk: "Abstract; the most likely to become a lecture.",
    },
  ],
};

const SPEC = {
  status: "done",
  summary: "A concrete episode about one mechanism: recorded ciphertext outliving the keys that protect it. It earns its place because the fix is being deployed in browsers right now.",
  title: "Harvest now, decrypt later",
  slug: "harvest-now-decrypt-later",
  thesis: "An attacker who records your TLS traffic today can decrypt it the day a quantum computer arrives, so the keys have to change before the machine does.",
  audience: "Developers who use TLS every day and have never opened a key exchange.",
  target_seconds: 480,
  chapters: [
    { id: "hook", chapter: "01 / CIPHERTEXT ON A SHELF", purpose: "Show that today's traffic is already being recorded and kept.", artifacts: ["A rack of recorded sessions"] },
    { id: "bearer", chapter: "02 / THE ATTACK", purpose: "Name the attack and its one requirement: patience.", artifacts: ["A timeline with a long gap"] },
    { id: "xss", chapter: "03 / SHOR'S ALGORITHM", purpose: "Explain what breaks and what survives.", artifacts: ["A complexity table"] },
    { id: "aitm", chapter: "04 / ML-KEM", purpose: "Show the replacement key exchange and the hybrid handshake.", artifacts: ["A hybrid ClientHello"] },
    { id: "infostealer", chapter: "05 / SIGNATURES", purpose: "Extend the problem to signatures that cannot be rotated.", artifacts: ["A firmware manifest"] },
    { id: "dbsc", chapter: "06 / INVENTORY", purpose: "Show the migration plan NIST asks for.", artifacts: ["A key inventory table"] },
    { id: "closing", chapter: "07 / SUMMARY & SOURCES", purpose: "Close on the thesis and list the sources.", artifacts: ["PRIMARY SOURCES & SPECIFICATIONS block"] },
  ],
  signature_artifacts: ["A hybrid ClientHello key_share list", "A timeline from recorded session to decrypted plaintext", "A key inventory table"],
  repetition_check: "ep01 is about stealing a session cookie in the browser; this one is about the key exchange underneath and never shows a cookie.",
};

/** The same scene and cue ids as ep01, so ep01's scene components can stand in for the builder's work. */
const LINES: Record<string, [string, string?]> = {
  login: ["Every TLS connection you make today is recorded somewhere: at an exchange, in a tap, on a disk."],
  header: ["The record is ciphertext, so it looks harmless, and it is kept because it is cheap to keep."],
  thesis: ["A cryptographically relevant quantum computer turns that archive into plaintext."],
  replay: ["The attack has a name: harvest now, decrypt later."],
  nomfa: ["The attacker does not need to break anything today, only to wait."],
  script: ["Shor's algorithm factors the RSA moduli and solves the discrete logarithms behind key exchange.", "Shor's algorithm factors the R S A moduli and solves the discrete logarithms behind key exchange."],
  httponly: ["AES and SHA-256 stay sound; Grover's search only halves their security margin.", "A E S and S H A two fifty-six stay sound; Grover's search only halves their security margin."],
  https: ["FIPS 203 standardises ML-KEM, a key exchange built on lattices rather than on factoring.", "FIPS two-oh-three standardises em-el-kem, a key exchange built on lattices rather than on factoring."],
  proxy: ["A hybrid handshake combines it with X25519, so the connection holds unless both schemes fall.", "A hybrid handshake combines it with X twenty-five thousand five hundred nineteen, so the connection holds unless both schemes fall."],
  passkey: ["Chrome and Cloudflare already negotiate it under the name X25519MLKEM768.", "Chrome and Cloudflare already negotiate it under the name X twenty-five thousand five hundred nineteen em-el-kem seven sixty-eight."],
  sqlite: ["FIPS 204 and 205 standardise the replacements for signatures: ML-DSA and SLH-DSA.", "FIPS two-oh-four and two-oh-five standardise the replacements for signatures: em-el-D-S-A and S-L-H-D-S-A."],
  abe: ["Signatures matter most for firmware, where a key has to stay secret for years."],
  inject: ["Whoever records a public key today can already prepare a forgery for later."],
  register: ["The first job is an inventory: find every place a key lives and how long it must stay secret."],
  tpm: ["NIST asks for exactly that in IR 8547, its roadmap for migrating to post-quantum cryptography.", "NIST asks for exactly that in I R eighty-five forty-seven, its roadmap for migrating to post-quantum cryptography."],
  reject: ["Data that must stay confidential for ten years is already late."],
  close: ["Harvest now, decrypt later turns patience into a weapon; the defence is to change the keys before the wait pays off."],
};

const SOURCES = `# Sources — Harvest now, decrypt later (ep02)

Checked 2026-12-09. One entry per source: the URL, the claim it supports, the date it was checked.

| # | Source | Claim it supports | Checked |
| --- | --- | --- | --- |
| 1 | https://csrc.nist.gov/pubs/fips/203/final — FIPS 203, *ML-KEM* | FIPS 203 standardises ML-KEM. | 2026-12-09 |
| 2 | https://csrc.nist.gov/pubs/fips/204/final — FIPS 204, *ML-DSA* | FIPS 204 standardises ML-DSA. | 2026-12-09 |
| 3 | https://csrc.nist.gov/pubs/fips/205/final — FIPS 205, *SLH-DSA* | FIPS 205 standardises SLH-DSA. | 2026-12-09 |
| 4 | https://csrc.nist.gov/pubs/ir/8547/ipd — NIST IR 8547 (initial public draft) | The transition roadmap and the inventory it asks for. | 2026-12-09 |
| 5 | https://www.ietf.org/archive/id/draft-ietf-tls-ecdhe-mlkem-01.html — draft-ietf-tls-ecdhe-mlkem | X25519MLKEM768 is the hybrid key exchange name. | 2026-12-09 |
`;

const PACKAGE = `# YouTube package — Harvest now, decrypt later

## Titles
1. Harvest now, decrypt later: why today's TLS traffic is already at risk
2. A quantum computer can read this tomorrow: the TLS migration, explained
3. Why your browser now sends two keys

Recommended: **Why your browser now sends two keys** — it names something the viewer can check in their own browser today and promises a mechanism, not a threat.

## Description
Every TLS connection you make today may be recorded and kept, because storing ciphertext is cheap. It looks harmless now. A cryptographically relevant quantum computer changes that: Shor's algorithm breaks the key exchange those records were protected with, so anything recorded today is plaintext the day the machine arrives. This episode walks the whole path, from a recorded session on a shelf to the decrypted result, and then through the defence already shipping in browsers: ML-KEM, the lattice-based key exchange standardised as FIPS 203, combined with X25519 in a hybrid handshake so the connection survives unless both schemes fall. It closes on signatures that cannot be rotated and on the inventory NIST asks every operator to start today.

Primary sources:
- https://csrc.nist.gov/pubs/fips/203/final
- https://csrc.nist.gov/pubs/fips/204/final
- https://csrc.nist.gov/pubs/fips/205/final
- https://csrc.nist.gov/pubs/ir/8547/ipd
- https://www.ietf.org/archive/id/draft-ietf-tls-ecdhe-mlkem-01.html

## Chapters
00:00 Ciphertext on a shelf
00:19 The attack
00:31 Shor's algorithm
00:49 ML-KEM
01:12 Signatures
01:36 Inventory
02:03 Summary & sources

## Tags
post-quantum cryptography, harvest now decrypt later, ML-KEM, FIPS 203, TLS 1.3, Shor's algorithm, hybrid key exchange, X25519MLKEM768, NIST, cybersecurity explained
`;

const writeScript = (root: string, fixNote = "") => {
  const dir = path.join(root, "src/episodes", EP);
  const build = path.join(root, "build", EP);
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(build, { recursive: true });
  const reference = JSON.parse(fs.readFileSync(path.join(root, "src/episodes/ep01/script.json"), "utf8")) as { scenes: { id: string; chapter: string; pre?: number; hold?: number; gap?: number; captions: { cue: string; pause?: number }[] }[] };
  const chapters: Record<string, string> = Object.fromEntries(SPEC.chapters.map((c) => [c.id, c.chapter]));
  const scenes = reference.scenes.map((scene) => ({
    id: scene.id,
    chapter: chapters[scene.id] ?? scene.chapter,
    ...(scene.pre != null ? { pre: scene.pre } : {}),
    ...(scene.hold != null ? { hold: scene.hold } : {}),
    ...(scene.gap != null ? { gap: scene.gap } : {}),
    captions: scene.captions.map((caption) => {
      const [show, say] = LINES[caption.cue];
      const line = fixNote && caption.cue === "thesis" ? `${show} That is why the migration has started already.` : show;
      return { cue: caption.cue, say: say ?? line, show: line, ...(caption.pause != null ? { pause: caption.pause } : {}) };
    }),
  }));
  fs.writeFileSync(path.join(dir, "script.json"), JSON.stringify({ id: EP, title: SPEC.title, voice: "af_heart", speed: 0.86, leadIn: 1, tail: 3, scenes }, null, 2) + "\n");
  fs.writeFileSync(path.join(build, "sources.md"), SOURCES);
};

const scriptReport = { status: "done", summary: "The script argues one mechanism in seven scenes; five primary sources stand behind its claims.", files: [`build/${EP}/sources.md`, `src/episodes/${EP}/script.json`], source_count: 5, cue_count: 17, pronunciation_notes: ["sqlite: says FIPS two-oh-four so the version is not read as a number"], open_questions: [] };

const buildScenes = (root: string) => {
  const dir = path.join(root, "src/episodes", EP);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(root, "src/episodes/ep01/Scenes.tsx"), path.join(dir, "Scenes.tsx"));
  fs.copyFileSync(path.join(root, "src/episodes/ep01/Explainer.tsx"), path.join(dir, "Explainer.tsx"));
  const rootTsx = path.join(root, "src/Root.tsx");
  let source = fs.readFileSync(rootTsx, "utf8");
  if (!source.includes('id="ep02"')) {
    source = source.replace(/\)\s*=>\s*\(\s*<Composition([\s\S]*?)\/>\s*\);/, `) => (\n  <>\n    <Composition$1/>\n    <Ep02 />\n  </>\n  );`);
    fs.writeFileSync(rootTsx, `${source}\nimport { EP_META as EP02_META, Explainer as ExplainerEP02 } from "./episodes/ep02/Explainer";\n\nexport const Ep02: FC = () => (\n  <Composition id="ep02" component={ExplainerEP02} durationInFrames={EP02_META.frames} fps={EP02_META.fps} width={1920} height={1080} />\n);\n`);
  }
};

// ── The scripted runner ────────────────────────────────────────────────────────

type Beat = { pause?: number; say?: string; call?: [string, string]; result?: string; output?: string; fail?: string; write?: (root: string) => void };

/** One beat per thing an agent would do, with a pause between them so the run can be watched. */
type Script = (options: RunOptions, root: string, times: number) => { beats: Beat[]; reply: string };

const read = (file: string, head: string): Beat[] => [
  { pause: 900, say: `Reading ${file}.` },
  { pause: 600, call: ["read_file", file], output: head },
];

const search = (query: string, ...hits: string[]): Beat[] => [
  { pause: 700, call: ["web_search", query] },
  { pause: 500, result: hits.map((hit, i) => `${i + 1}. ${hit}`).join("\n") },
];

const fetchPage = (url: string, finding: string): Beat[] => [
  { pause: 800, call: ["web_fetch", url] },
  { pause: 500, result: `# ${new URL(url).hostname}\n\n${finding}` },
];

const stills = (prompt: string) => [...new Set(prompt.match(/out\/stills\/[\w./-]+\.png/g) ?? [])].filter((file) => !file.endsWith("sheet.png"));

const SCRIPTS: Record<string, Script> = {
  pitch: () => ({
    beats: [
      { pause: 1500, say: "I'll check what actually changed in post-quantum cryptography in the last year before pitching anything." },
      ...search("post-quantum key exchange browser default 2026", "https://blog.cloudflare.com/post-quantum-for-all/", "https://www.chromium.org/…", "https://csrc.nist.gov/pubs/ir/8547/ipd"),
      ...fetchPage("https://csrc.nist.gov/pubs/ir/8547/ipd", "NIST IR 8547 lays out the migration milestones and the inventory each operator must start."),
      ...fetchPage("https://csrc.nist.gov/pubs/fips/203/final", "FIPS 203 specifies ML-KEM, a module-lattice-based key encapsulation mechanism."),
      { pause: 700, say: "Four mechanisms are current, showable, and backed by a primary source." },
    ],
    reply: fenced(PITCHES),
  }),

  spec: () => ({
    beats: [
      { pause: 1400, say: "Turning the chosen topic into a brief, and checking it against the one episode that already exists." },
      ...read("src/episodes/ep01/script.json", '{ "id": "ep01", "title": "How an attacker steals a session cookie", …'),
      ...fetchPage("https://csrc.nist.gov/pubs/fips/203/final", "ML-KEM is standardised; hybrid use with X25519 is specified in the TLS draft."),
      { pause: 600, say: "Seven chapters, one mechanism, and none of ep01's material." },
    ],
    reply: fenced(SPEC),
  }),

  script: (options, root) => {
    const fixing = options.resume;
    return {
      beats: fixing
        ? [
            { pause: 1300, say: "The critic is right about the thesis line: it states the consequence but not the response. One sentence fixes it." },
            { pause: 700, write: (dir) => writeScript(dir, "fix") },
            { pause: 600, call: ["terminal", `npm run voice -- ${EP} --check`], output: `thesis\n  text: That is why the migration has started already.\n  say : That is why the migration has started already.` },
          ]
        : [
            { pause: 1600, say: "Verifying the claims first, then writing the narration against the approved chapters." },
            ...fetchPage("https://csrc.nist.gov/pubs/fips/203/final", "FIPS 203: ML-KEM. Dated August 2024."),
            ...fetchPage("https://www.ietf.org/archive/id/draft-ietf-tls-ecdhe-mlkem-01.html", "X25519MLKEM768 is the code point for the hybrid group."),
            { pause: 700, write: (dir) => writeScript(dir) },
            { pause: 600, call: ["terminal", `npm run voice -- ${EP} --check`], output: "sqlite\n  text: FIPS 204 and 205 standardises…\n  say : FIPS two-oh-four and two-oh-five standardises…\n✓ 17 cues, phonemes readable" },
            { pause: 500, call: ["terminal", `npm run voice -- ${EP} --script`], output: `Voiceover sheet -> build/${EP}/voiceover-script.md` },
          ],
      reply: fenced(fixing ? { ...scriptReport, summary: "The thesis line now ends with the response as well as the consequence." } : scriptReport),
    };
  },

  script_review: (_options, _root, times) => ({
    beats: [
      { pause: 1500, say: "Checking each claim against the source that sources.md cites for it." },
      ...read(`src/episodes/${EP}/script.json`, '{ "id": "ep02", …'),
      ...fetchPage("https://csrc.nist.gov/pubs/fips/203/final", "ML-KEM is the standardised mechanism."),
      { pause: 600, say: times === 0 ? "One line overstates what the source says." : "The thesis line is fixed; the rest held up." },
    ],
    reply: fenced(
      times === 0
        ? { verdict: "changes_requested", summary: "The facts are sound, but the thesis line leaves the viewer with no way out; the brief promised the defence.", findings: [{ severity: "major", where: `cue thesis (src/episodes/${EP}/script.json)`, issue: "States the consequence only; the approved thesis ends with the response.", fix: "End the cue with the response, in one clause." }, { severity: "minor", where: "cue tpm", issue: "Long sentence.", fix: "Optional: split at the comma." }] }
        : { verdict: "pass", summary: "Every claim matches its primary source, and the structure argues one thesis.", findings: [{ severity: "minor", where: "cue tpm", issue: "Long sentence.", fix: "Optional: split at the comma." }] },
    ),
  }),

  scenes: (_options, root) => ({
    beats: [
      { pause: 1800, say: "Reading the reference episode and the shared primitives before drawing anything." },
      ...read("src/episodes/ep01/Scenes.tsx", "import { Pane, SeqArrow, TokenMark, WireLine } from \"../../components/Inspector\";"),
      ...read("src/components/Inspector.tsx", "export const Pane: React.FC<…>"),
      ...read("src/theme.ts", "export const C = { canvas: \"#ECEFF3\", … }"),
      { pause: 900, say: "Seven scenes, each a different geometry: a session rack, a long timeline, a table, a hybrid ClientHello." },
      { pause: 800, write: buildScenes },
      { pause: 900, call: ["terminal", "npm run typecheck"], output: "(no output)" },
      { pause: 700, call: ["terminal", `node_modules/.bin/remotion still src/index.ts ${EP} out/stills/${EP}/builder-1.png --frame=300`], output: "Rendered out/stills/ep02/builder-1.png" },
    ],
    reply: fenced({ status: "done", summary: "Each scene shows the subject's real instrument: a recorded-session rack, a waiting timeline, a complexity table, a hybrid ClientHello.", composition_id: EP, files: [`src/episodes/${EP}/Scenes.tsx`, `src/episodes/${EP}/Explainer.tsx`, "src/Root.tsx"], typecheck: "pass", scene_count: 7, preview_stills: [`out/stills/${EP}/builder-1.png`], open_questions: [] }),
  }),

  scenes_review: (options) => ({
    beats: [
      { pause: 1500, say: "Looking at every review frame before reading a line of the code." },
      ...stills(options.prompt).flatMap((file, i) => (i % 2 ? [{ pause: 350, call: ["view_image", file] as [string, string] }, { pause: 350, result: `${file}: 960×540, pane borders hairline, labels complete` }] : [{ pause: 450, call: ["view_image", file] as [string, string] }, { pause: 450, result: `${file}: 960×540, cobalt for the active path only` }])),
      { pause: 800, say: "No clipped labels, and the palette holds in all seven frames." },
    ],
    reply: fenced({ verdict: "pass", summary: "Text is complete in every frame, the layouts differ from scene to scene, and only the two accents appear.", findings: [{ severity: "minor", where: "scene xss, frame 4", issue: "The lower third is empty for about a second.", fix: "Optional: start the table fade earlier." }], images_viewed: true }),
  }),

  package: (options) => ({
    beats: [
      { pause: 1500, say: "Auditing the master from the frames Patchbay extracted, then writing the package." },
      ...(options.prompt.match(/out\/verify\/[\w./-]+\.png/g) ?? []).slice(0, 3).flatMap((file) => [{ pause: 700, call: ["view_image", file] as [string, string] }, { pause: 400, result: `${file}: viewed` }]),
      { pause: 800, write: (root) => {
        fs.mkdirSync(path.join(root, "build", EP, "youtube"), { recursive: true });
        fs.writeFileSync(path.join(root, "build", EP, "youtube", "package.md"), PACKAGE);
      } },
    ],
    reply: fenced({ status: "done", summary: "The master passes every measured check and the closing frame lists all five sources.", file: `build/${EP}/youtube/package.md`, recommended_title: "Why your browser now sends two keys", tags: PACKAGE.split("## Tags\n")[1].trim().split(", "), audit: [{ check: "Closing frame lists every source", result: "pass", note: "All five URLs present." }, { check: "Chapters match timeline.json", result: "pass", note: "Seven chapters, times taken from the timeline." }], open_questions: [] }),
  }),
};

class RehearsalRunner implements AgentRunner {
  calls: RunOptions[] = [];
  #times = new Map<string, number>();

  async listGateways(): Promise<GatewayStatus[]> {
    return Object.keys(DEFAULT_SETTINGS.toolsets).map((profile) => ({ profile, running: true }));
  }

  run(options: RunOptions): RunHandle {
    this.calls.push(options);
    const step = options.sessionName.split(":")[2];
    const times = this.#times.get(step) ?? 0;
    this.#times.set(step, times + 1);
    const { beats, reply } = (SCRIPTS[step] ?? (() => ({ beats: [], reply: fenced({ status: "done", summary: "Nothing to do.", files: [], notes: [], open_questions: [] }) })))(options, options.cwd, times);
    let cancelled = false;
    let timer: NodeJS.Timeout | null = null;
    let resolve!: (outcome: HermesOutcome) => void;
    const done = new Promise<HermesOutcome>((settle) => {
      resolve = settle;
    });
    const finish = (exitCode: number, error: string | null = null) =>
      resolve({
        ok: exitCode === 0,
        cancelled: exitCode === 130,
        exitCode,
        sessionId: options.sessionName,
        text: exitCode === 0 ? reply : "",
        error,
        tokens: { input: 800 + beats.length * 340 + times * 900, output: 120 + reply.length / 6, cached: Math.round((800 + beats.length * 340 + times * 900) * 0.9) },
        durationMs: beats.length * 700,
      });
    const stepThrough = (index: number) => {
      if (cancelled) return finish(130, "Cancelled.");
      if (index >= beats.length) return finish(0);
      const beat = beats[index];
      try {
        this.perform(options, beat);
      } catch (error) {
        options.onEvent({ type: "text", text: `Could not finish: ${(error as Error).message}` });
        return finish(1, (error as Error).message);
      }
      timer = setTimeout(() => stepThrough(index + 1), beat.pause ?? 500);
    };
    options.onEvent({ type: "init", session_id: options.sessionName, model: "rehearsal/scripted" });
    stepThrough(0);
    return {
      pid: process.pid,
      sessionId: () => options.sessionName,
      done,
      cancel: async () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
        finish(130, "Cancelled.");
      },
    };
  }

  perform(options: RunOptions, beat: Beat) {
    if (beat.say) options.onEvent({ type: "text", text: beat.say });
    if (beat.call) {
      options.onEvent({ type: "tool_use", name: beat.call[0], input: toolInput(beat.call[0], beat.call[1]) });
      if (beat.write) beat.write(options.cwd);
      options.onEvent({ type: "tool_result", name: beat.call[0], output: beat.fail ?? beat.output ?? "ok", duration_ms: 120 + Math.round(Math.random() * 600), is_error: Boolean(beat.fail) });
    } else if (beat.write) {
      beat.write(options.cwd);
    } else if (beat.result) {
      options.onEvent({ type: "tool_result", name: "result", output: beat.result });
    }
  }
}

/** What the tool call would have been given: a search query, a file path, a command. */
const toolInput = (name: string, value: string): Record<string, unknown> =>
  name === "terminal" || name === "bash" ? { command: value } : name === "web_search" ? { query: value } : name === "web_fetch" ? { url: value } : { path: value };

// ── The scratch repository and the server ──────────────────────────────────────

function prepare(scratch: string) {
  fs.mkdirSync(scratch, { recursive: true });
  for (const item of COPY) {
    const from = path.join(REPO, item);
    const to = path.join(scratch, item);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.cpSync(from, to, { recursive: true });
  }
  for (const [from, to] of LINK) {
    const target = path.join(scratch, to);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (!fs.existsSync(target)) fs.symlinkSync(path.join(REPO, from), target, "dir");
  }
  for (const dir of ["out", "voice"]) fs.mkdirSync(path.join(scratch, dir), { recursive: true });
}

async function listen(server: Server, port: number, host: string): Promise<number> {
  for (let candidate = port; candidate < port + 10; candidate += 1) {
    const bound = await new Promise<boolean>((resolve) => {
      const onError = () => {
        server.off("listening", onListening);
        resolve(false);
      };
      const onListening = () => {
        server.off("error", onError);
        resolve(true);
      };
      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(candidate, host);
    });
    if (bound) return candidate;
  }
  throw new Error(`No free port from ${port} to ${port + 9}.`);
}

async function main() {
  const keep = process.argv.includes("--keep");
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "patchbay-rehearsal-"));
  prepare(scratch);
  const dataDir = path.join(scratch, "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const cfg: Config = {
    root: scratch,
    dataDir,
    host: "127.0.0.1",
    port: Number(process.env.PATCHBAY_REHEARSAL_PORT) || 4180,
    hermesBin: "hermes",
    settings: { ...DEFAULT_SETTINGS, toolsets: { ...DEFAULT_SETTINGS.toolsets } },
    settingsPath: path.join(dataDir, "settings.json"),
  };
  const store = new Store(path.join(dataDir, "patchbay.db"));
  const hub = new Hub();
  const engine = new Engine(cfg, store, hub, new RehearsalRunner());
  engine.importExisting();
  const server = createApp(cfg, engine, hub);
  const port = await listen(server, cfg.port, cfg.host);
  console.log(`\n  Patchbay rehearsal — scripted agents, real render jobs\n  http://${cfg.host}:${port}\n  Scratch copy: ${scratch}\n`);

  let stopping = false;
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    console.log("\n  Stopping the rehearsal…");
    await engine.shutdown();
    server.close();
    store.close();
    if (keep) console.log(`  The scratch copy stays at ${scratch}`);
    else fs.rmSync(scratch, { recursive: true, force: true });
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((error: Error) => {
  console.error(`The rehearsal could not start: ${error.message}`);
  process.exit(1);
});
