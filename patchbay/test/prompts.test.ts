import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { stepDef, STEPS } from "../server/pipeline.ts";
import * as prompts from "../server/prompts.ts";
import { SPEC, PITCHES } from "./helpers.ts";

/** A reply whose final message is exactly one JSON code block. */
const json = (value: unknown) => `\`\`\`json\n${JSON.stringify(value)}\n\`\`\``;

test("extracts the last JSON object from a reply", () => {
  assert.deepEqual(prompts.extractJson('All done.\n```json\n{"status": "done", "summary": "x"}\n```\n'), { status: "done", summary: "x" });
  assert.deepEqual(prompts.extractJson('```json\n{"a": 1}\n```\nActually, corrected:\n```\n{"a": 2}\n```\n'), { a: 2 }, "a fenced block without the json tag still counts, and the last one wins");
  assert.deepEqual(prompts.extractJson('Result: {"status":"done","files":["a.md"]}'), { status: "done", files: ["a.md"] }, "no fence: the balanced object is found");
  assert.deepEqual(prompts.extractJson('{"summary": "braces { and } inside a string are fine", "nested": {"x": [1, {"y": 2}]}}'), {
    summary: "braces { and } inside a string are fine",
    nested: { x: [1, { y: 2 }] },
  });
  assert.equal(prompts.extractJson("```json\n[1, 2, 3]\n```"), null, "an array is not a report");
  assert.equal(prompts.extractJson("I could not finish the work."), null);
  assert.equal(prompts.extractJson('{"broken": '), null);
});

test("pitches survive a messy report", () => {
  const report = prompts.parseDoneReport(
    json({ status: "done", summary: "Four.", pitches: [{ title: "A", thesis: "a" }, { title: "", thesis: "no title" }, "junk", { title: "B", thesis: "b", artifacts: "one artifact", sources: ["https://x.example"] }] }),
  );
  assert.deepEqual(
    prompts.parsePitches(report).map((pitch) => [pitch.title, pitch.artifacts, pitch.sources]),
    [
      ["A", [], []],
      ["B", ["one artifact"], ["https://x.example"]],
    ],
  );
});

test("the brief is normalised: slug, length and chapters", () => {
  const spec = prompts.parseSpec(
    prompts.parseDoneReport(
      json({
        status: "done",
        title: "Passkeys, explained properly",
        slug: "Passkeys, Explained Properly!",
        thesis: "An origin-bound key stops phishing.",
        target_seconds: "cat",
        chapters: [{ id: "hook", chapter: "01 / ORIGIN", purpose: "p", artifacts: ["WebAuthn JSON"] }, { chapter: "02 / REPLAY" }, { purpose: "no chapter label" }],
      }),
    ),
    "Fallback",
  );
  assert.equal(spec.slug, "passkeys-explained-properly");
  assert.equal(spec.target_seconds, 720, "an unreadable length falls back to the default");
  assert.equal(spec.chapters.length, 2);
  assert.deepEqual(prompts.parseSpec(prompts.parseDoneReport(json({ target_seconds: 99_999 })), "Fallback").target_seconds, 3600);
  assert.deepEqual(prompts.parseSpec(prompts.parseDoneReport(json({ target_seconds: 5 })), "Fallback").target_seconds, 60);
  const bare = prompts.parseSpec(prompts.parseDoneReport("no report at all"), "Fallback title");
  assert.equal(bare.title, "Fallback title");
  assert.equal(bare.slug, "episode");
  assert.equal(prompts.slugify("  Héllo—World 2 "), "hello-world-2");
});

test("the critic's verdict follows its findings", () => {
  const verdict = (value: unknown) => prompts.parseReview(json(value));
  assert.deepEqual(verdict({ verdict: "pass", summary: "ok" }), { verdict: "pass", summary: "ok", findings: [] });
  assert.equal(verdict({ verdict: "changes_requested", findings: [{ severity: "major", issue: "wrong" }] }).verdict, "changes_requested");
  assert.equal(verdict({ verdict: "pass", findings: [{ severity: "blocker", issue: "a fact is contradicted" }] }).verdict, "changes_requested", "a blocker cannot hide behind a pass");
  assert.equal(verdict({ verdict: "pass", findings: [{ severity: "weird", issue: "nits" }] }).verdict, "pass", "unknown severities are minor");
  assert.deepEqual(
    verdict({ verdict: "pass", images_viewed: false, findings: [{ severity: "minor", where: "cue a", issue: "nit", fix: "tighten" }, { issue: "" }] }).findings,
    [{ severity: "minor", where: "cue a", issue: "nit", fix: "tighten" }],
  );
  assert.equal(verdict({ verdict: "pass", images_viewed: false }).images_viewed, false);
  assert.deepEqual(prompts.parseReview("I could not read the files."), { verdict: "pass", summary: "I could not read the files.", findings: [] });
});

test("a reply without a report is kept as its raw summary", () => {
  const report = prompts.parseDoneReport("I wrote the script and checked four sources.");
  assert.equal(report.summary, "I wrote the script and checked four sources.");
  assert.equal(report.notes.length, 1);
  const blocked = prompts.parseDoneReport(json({ status: "blocked", summary: "Need a decision", open_questions: ["Which RFC?"] }));
  assert.equal(blocked.status, "blocked");
  assert.deepEqual(blocked.open_questions, ["Which RFC?"]);
});

const input = (id: string, extra: Partial<prompts.PromptInput> = {}): prompts.PromptInput => ({
  step: stepDef(id),
  epId: "ep03",
  epTitle: "Passkeys",
  seed: "passkey phishing",
  spec: prompts.parseSpec(prompts.parseDoneReport(json(SPEC)), "t"),
  episodes: [{ id: "ep01", title: "Reference episode", thesis: "Session cookies are bearer tokens" }],
  ...extra,
});

test("every agent prompt names the episode, the scope and the JSON contract", () => {
  for (const step of STEPS.filter((s) => s.kind === "agent")) {
    const text = prompts.buildPrompt(input(step.id));
    assert.match(text, /EPISODE: ep03/, step.id);
    assert.match(text, /```json[\s\S]*```$/, `${step.id} ends with the JSON contract`);
    assert.match(text, /There is no board and nobody to hand off to/, step.id);
    assert.ok(text.length < 12_000, `${step.id} prompt stays short (${text.length} chars)`);
  }
  assert.match(prompts.buildPrompt(input("script")), /Create or modify files only under: `build\/ep03`, `src\/episodes\/ep03`/);
  assert.match(prompts.buildPrompt(input("script")), /01 \/ SET-COOKIE \(hook\)/, "the approved chapters are spelled out");
  assert.match(prompts.buildPrompt(input("script")), /Reference episode — Session cookies are bearer tokens/, "existing episodes are listed so it does not repeat them");
  assert.match(prompts.buildPrompt(input("pitch")), /Do not create or modify any file/);
  assert.match(prompts.buildPrompt(input("scenes")), /id exactly `ep03`/);
  assert.match(prompts.buildPrompt(input("scenes")), /Never run `scripts\/stills.mjs`/);
  assert.match(prompts.buildPrompt(input("package", { render: { video: "out/ep03-passkey-replay.mp4", srt: "out/ep03-passkey-replay.srt", duration: 246.8, human_cues: 0, tts_cues: 41 } })), /out\/ep03-passkey-replay\.mp4/);
  assert.match(prompts.buildPrompt(input("package", { render: { video: "out/ep03-passkey-replay.mp4", tts_cues: 41 } })), /41 draft TTS/);
  assert.doesNotMatch(prompts.buildPrompt(input("package")), /Kanban task execution protocol/);
});

test("the brief step works from a chosen pitch or from the operator's own words", () => {
  const fromPitch = prompts.buildPrompt(input("spec", { selectedPitch: PITCHES.pitches[1], brief: null }));
  assert.match(fromPitch, /Topic chosen by the operator[\s\S]*Passkey replay/);
  const own = prompts.buildPrompt(input("spec", { selectedPitch: null, brief: "How HttpOnly stops cookie theft" }));
  assert.match(own, /Brief from the operator\nHow HttpOnly stops cookie theft/);
});

test("a later turn says who sent the work back, or that it was cut off", () => {
  const step = stepDef("script");
  const fromCritic = prompts.buildFixPrompt({ step, epId: "ep03", notes: ["[major] cue a: unsourced", "[minor] cue b: long"], from: "critic" });
  assert.match(fromCritic, /changes requested by the critic/);
  assert.match(fromCritic, /\n1\. \[major\] cue a: unsourced\n2\. \[minor\] cue b: long/);
  const resumed = prompts.buildFixPrompt({ step, epId: "ep03", notes: [], extra: "The phoneme check timed out.", from: "operator", interrupted: true });
  assert.match(resumed, /cut off before it finished/);
  assert.match(resumed, /The phoneme check timed out\./);
  assert.doesNotMatch(resumed, /## Notes/);
  assert.match(resumed, /```json code block/);
});

test("review prompts point the critic at the files and tell it not to edit", () => {
  const script = prompts.buildReviewPrompt({ step: stepDef("script_review"), epId: "ep03", subject: {} });
  assert.match(script, /You review; you never edit any file/);
  assert.match(script, /src\/episodes\/ep03\/script\.json/);
  assert.match(script, /build\/ep03\/sources\.md/);
  const scenes = prompts.buildReviewPrompt({
    step: stepDef("scenes_review"),
    epId: "ep03",
    subject: { stills: ["out/stills/ep03/p-1/t001.png"], sheet: "out/stills/ep03/p-1/sheet.png" },
    typecheck: "pass",
  });
  assert.match(scenes, /out\/stills\/ep03\/p-1\/t001\.png/);
  assert.match(scenes, /Typecheck: passed/);
  assert.match(scenes, /images_viewed/);
  assert.match(prompts.buildReviewPrompt({ step: stepDef("scenes_review"), epId: "ep03", subject: {} }), /NOT passed — a failure is a blocker/);
});

test("findings become numbered notes with their fix", () => {
  assert.deepEqual(prompts.notesFromFindings([{ severity: "blocker", where: "cue b", issue: "Contradicted by the RFC", fix: "Rewrite the cue" }, { severity: "major", where: "", issue: "No source", fix: "" }]), [
    "[blocker] cue b: Contradicted by the RFC — Fix: Rewrite the cue",
    "[major] No source",
  ]);
});

test("the server runs on Node's own TypeScript stripping: no syntax that needs a transform", () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : entry.name.endsWith(".ts") ? [path.join(dir, entry.name)] : []));
  for (const file of [...walk(path.resolve(import.meta.dirname, "..", "server")), ...walk(import.meta.dirname)]) {
    const source = readFileSync(file, "utf8");
    assert.doesNotMatch(source, /constructor\s*\([^)]*\b(?:public|private|protected|readonly)\s+\w+\s*[:,)]/s, `${path.basename(file)}: parameter properties are not supported by type stripping`);
    assert.doesNotMatch(source, /^\s*(?:export\s+)?enum\s+\w+/m, `${path.basename(file)}: enums are not supported by type stripping`);
    assert.ok(statSync(file).isFile());
  }
});
