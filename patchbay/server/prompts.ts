// Prompts sent to the Hermes profiles, and the structured reports they send back.
// Every prompt ends with a JSON contract: Patchbay never has to guess what an agent did.
import { scopeFor, type StepDef } from "./pipeline.ts";

export type Pitch = {
  title: string;
  thesis: string;
  why_now: string;
  artifacts: string[];
  sources: string[];
  risk: string;
};

export type Chapter = { id: string; chapter: string; purpose: string; artifacts: string[] };

export type Spec = {
  title: string;
  slug: string;
  thesis: string;
  audience: string;
  target_seconds: number;
  chapters: Chapter[];
  signature_artifacts: string[];
  repetition_check: string;
};

export type Finding = { severity: "blocker" | "major" | "minor"; where: string; issue: string; fix: string };

export type Review = { verdict: "pass" | "changes_requested"; summary: string; findings: Finding[]; images_viewed?: boolean };

export type DoneReport = {
  status: "done" | "blocked";
  summary: string;
  files: string[];
  notes: string[];
  open_questions: string[];
  [key: string]: unknown;
};

const COMMON_RULES = (scope: string[]) => `
## Ground rules
- Follow this repository's AGENTS.md and the \`technical-video\` skill exactly as in any other session.
- ${
  scope.length
    ? `Create or modify files only under: ${scope.map((s) => `\`${s}\``).join(", ")}.`
    : "Do not create or modify any file. Your whole answer is your final message."
} Never touch another episode's files, and never edit anything under \`patchbay/\`.
- Nobody reads your reply except Patchbay and the channel owner. Do not wait for answers or ask questions in prose; if something blocks you, report it as shown below.
- Do not use kanban tools or try to contact other agents. There is no board and nobody to hand off to: when this step is done, stop.`;

const finishWith = (schema: string) => `
## How to finish
Your final message must end with exactly one JSON code block (fenced with \`\`\`json) and nothing after it. Keep every string free of unescaped quotes and newlines:
\`\`\`json
${schema}
\`\`\``;

const existingEpisodes = (episodes: { id: string; title: string; thesis: string | null | undefined }[]) =>
  episodes.length
    ? episodes.map((e) => `- ${e.id}: ${e.title}${e.thesis ? ` — ${e.thesis}` : ""}`).join("\n")
    : "(none yet)";

export type PromptInput = {
  step: StepDef;
  epId: string;
  epTitle: string;
  seed?: string | null;
  spec?: Spec | null;
  selectedPitch?: Pitch | null;
  brief?: string | null;
  episodes: { id: string; title: string; thesis: string | null | undefined }[];
  compositionId?: string | null;
  script?: DoneReport | null;
  render?: Record<string, unknown> | null;
  defaultSeconds?: number;
};

export function buildPrompt(input: PromptInput): string {
  const { step, epId } = input;
  const scope = scopeFor(step.id, epId);
  const head = `You are the \`${step.profile}\` profile of the team that produces the Technical Series YouTube channel in this repository. Patchbay, the channel's production console, is running you for ONE step of ONE episode. It tracks the pipeline; you do the work of this step and then stop.

EPISODE: ${epId} — ${input.epTitle}
STEP: ${step.title}`;

  let body = "";
  if (step.id === "pitch") {
    body = `
## What the operator asked for
${input.seed?.trim() || "(no seed given — pick the most important current development in AI or cybersecurity)"}

## Episodes that already exist (do not repeat them)
${existingEpisodes(input.episodes)}

## Your job
Pitch four distinct episode topics that fit the request. Prefer a concrete mechanism with a development behind it and primary sources you can cite. Check what is actually current: search, and confirm each pitch's load-bearing fact and date at its primary source (specs, advisories, vendor engineering blogs, official docs). For each pitch name the real artifacts that would be shown on screen — an HTTP wire dump, a DevTools console, a protocol ladder, a code diff, a database row — never "a diagram" or "an animation".

This is a pitch, not the script. Its reader compares four topics and picks one, so keep every field short: \`thesis\` is one sentence, \`why_now\` and \`risk\` are two each, every artifact is one line, and a pitch has at most four artifacts and six sources. Confirming a pitch takes a handful of tool calls; the full verification, the captures and the size tables belong to the script step, so finish this step in about fifteen tool calls.

${finishWith(`{
  "status": "done",
  "summary": "One or two sentences on what you looked at.",
  "pitches": [
    {
      "title": "Working title",
      "thesis": "One sentence about the concrete mechanism the episode explains",
      "why_now": "Two sentences: what changed recently and when",
      "artifacts": ["On-screen artifact 1", "On-screen artifact 2", "On-screen artifact 3"],
      "sources": ["https://primary-source.example/…"],
      "risk": "Two sentences on what could make this episode weak or hard"
    }
  ]
}`)}`;
  } else if (step.id === "spec") {
    const source = input.selectedPitch
      ? `## Topic chosen by the operator
- Title: ${input.selectedPitch.title}
- Thesis: ${input.selectedPitch.thesis}
- Why now: ${input.selectedPitch.why_now}
- Candidate artifacts: ${input.selectedPitch.artifacts.join("; ")}
- Known risk: ${input.selectedPitch.risk}
- Starting sources: ${input.selectedPitch.sources.join(" ")}

Build on this. Verify the thesis against the sources before committing to it and sharpen it if the evidence says otherwise.`
      : `## Brief from the operator
${input.brief?.trim() ?? ""}`;

    body = `
${source}

## Episodes that already exist (this one must differ in topic and in layout)
${existingEpisodes(input.episodes)}

## Your job
Turn this into the episode brief. The episode id is fixed: \`${epId}\` (Patchbay has already reserved it; use it in \`id\`). Write \`target_seconds\` as a number (about ${input.defaultSeconds ?? 720} unless the topic clearly needs less or more). Plan 6 to 9 chapters; each \`chapter\` label follows the house style \`01 / SET-COOKIE\` (index, slash, short uppercase name); each \`id\` is a short lowercase slug used later as the scene id. The last chapter closes on the thesis and lists verifiable primary sources on screen. In \`repetition_check\`, say in one or two sentences how this episode differs from the existing ones.

${finishWith(`{
  "status": "done",
  "summary": "Two sentences: what the episode is and why it is worth making.",
  "title": "Working title, plain and specific",
  "slug": "kebab-case-slug-used-for-output-files",
  "thesis": "One sentence: the mechanism the viewer will understand",
  "audience": "Who this is for and what they already know",
  "target_seconds": ${input.defaultSeconds ?? 720},
  "chapters": [
    { "id": "hook", "chapter": "01 / NAME", "purpose": "What this chapter establishes", "artifacts": ["What is on screen"] }
  ],
  "signature_artifacts": ["The two or three visuals that make this episode recognisable"],
  "repetition_check": "How it differs from earlier episodes"
}`)}`;
  } else if (step.id === "script") {
    const spec = input.spec;
    body = `
## Approved brief (the operator has signed this off — do not change the thesis)
- Title: ${spec?.title ?? input.epTitle}
- Thesis: ${spec?.thesis ?? "(missing)"}
- Audience: ${spec?.audience ?? "(unspecified)"}
- Target length: about ${spec?.target_seconds ?? input.defaultSeconds ?? 720} seconds of narration
- Signature artifacts: ${(spec?.signature_artifacts ?? []).join("; ") || "(none listed)"}
- Chapters:
${(spec?.chapters ?? []).map((c, i) => `  ${i + 1}. ${c.chapter} (${c.id}) — ${c.purpose}. On screen: ${c.artifacts.join("; ") || "researcher's choice"}`).join("\n")}

## Episodes that already exist (do not repeat their angle or their framing)
${existingEpisodes(input.episodes)}

## Your job
1. Verify first. Every protocol name, HTTP header, file path, version number and date that the script will state must be checked against a primary source (W3C/IETF specs, vendor security blogs, official docs, CVEs, NIST). Reject unsourced statistics and textbook filler.
2. Write \`${scope[0]}/sources.md\`: one entry per source with its URL, the exact claim it supports, and the date you checked it.
3. Write \`${scope[1]}/script.json\`. Read \`${scopeFor("script", "ep01")[1]}/script.json\` first and mirror its structure exactly: top-level \`id\`, \`title\`, \`voice\` ("af_heart"), \`speed\` (0.86), \`leadIn\`, \`tail\`, and one entry per approved chapter in \`scenes\` with \`id\`, \`chapter\`, optional \`pre\`/\`hold\`/\`gap\`, and \`captions\`. One cue is one complete spoken sentence: \`say\` is the pronunciation, \`show\` is the caption text. Write around the mechanism, never as a listicle, with no canned hook, recap table or subscribe plea. The last scene (\`closing\`) states the thesis once more; its sources are drawn on screen later from sources.md.
4. Run \`npm run voice -- ${epId} --check\` and read every phoneme line. Fix mispronounced acronyms, version numbers and jargon by changing \`say\` only.
5. Run \`npm run voice -- ${epId} --script\` to export the recording sheet.

${finishWith(`{
  "status": "done",
  "summary": "What the script argues and anything the operator should know before reading it.",
  "files": ["build/${epId}/sources.md", "src/episodes/${epId}/script.json"],
  "source_count": 0,
  "cue_count": 0,
  "pronunciation_notes": ["cue: say-form and why"],
  "open_questions": []
}`)}`;
  } else if (step.id === "scenes") {
    body = `
## Episode brief
- Title: ${input.spec?.title ?? input.epTitle}
- Thesis: ${input.spec?.thesis ?? "(missing)"}
- Signature artifacts: ${(input.spec?.signature_artifacts ?? []).join("; ") || "(none listed)"}

## Narration (already written and approved)
${input.script?.summary ?? ""}
- Script: \`${scopeFor("script", epId)[1]}/script.json\` — ${String(input.script?.cue_count ?? "?")} cues.
- Timeline: \`${scope[0]}/timeline.json\` — the start and end of every caption and scene. Scenes start animations with \`at("cue")\`.

## Earlier episodes (their scenes are at src/episodes/<id>/Scenes.tsx; vary from every one of them)
${existingEpisodes(input.episodes)}

## Your job
1. Read \`src/episodes/ep01/Explainer.tsx\`, \`src/episodes/ep01/Scenes.tsx\`, \`src/components/Inspector.tsx\` and \`src/theme.ts\`. Build \`${scope[0]}/Explainer.tsx\` and \`${scope[0]}/Scenes.tsx\` on the same pattern and primitives: the DevTools / protocol-inspector look, cool neutral canvas, hairline white panes, IBM Plex Sans and Mono, and only the two accents (cobalt for the active or normal path, crimson for attack or failure).
2. Draw the subject's real artifacts: wire dumps, consoles, sequence ladders, packet captures, code diffs, database rows. No dot grids, pastel shadowed cards, cartoon or emoji icons, floating pills, green "Fix:" boxes, bouncy pop-ins or burned-in subtitle boxes.
3. Vary the geometry from scene to scene and from ep01 (asymmetric split, side-by-side comparison, three-lane ladder, data table, protocol flow, stark typographic close). End with the on-screen \`PRIMARY SOURCES & SPECIFICATIONS\` block listing every source in sources.md.
4. Extend the final scene's \`Sequence\` to \`Math.ceil(EP.duration * fps)\` so the closing frame holds to the fade.
5. Register the composition in \`src/Root.tsx\` with id exactly \`${epId}\` (1920×1080, 30 fps), leaving the existing ep01 registration untouched. Do not edit \`package.json\`.
6. \`npm run typecheck\` must pass. Preview frames with \`node_modules/.bin/remotion still src/index.ts ${epId} out/stills/${epId}/builder-<n>.png --frame=<frame>\` and look at them; fix clipping, indentation, alignment and dead whitespace. Never run \`scripts/stills.mjs\` — it overwrites ep01's contact sheet.

${finishWith(`{
  "status": "done",
  "summary": "The visual approach in two sentences, one layout decision per group of scenes.",
  "composition_id": "${epId}",
  "files": ["src/episodes/${epId}/Scenes.tsx", "src/episodes/${epId}/Explainer.tsx", "src/Root.tsx"],
  "typecheck": "pass",
  "scene_count": 0,
  "preview_stills": ["out/stills/${epId}/builder-1.png"],
  "open_questions": []
}`)}`;
  } else if (step.id === "package") {
    const render = input.render ?? {};
    body = `
## Final master (already rendered and verified by Patchbay)
- Video: \`${String(render.video ?? "")}\`
- Captions: \`${String(render.srt ?? "")}\`
- Narration: ${String(render.human_cues ?? "?")} human cues, ${String(render.tts_cues ?? "?")} draft TTS cues
- Duration: ${Number(render.duration ?? 0).toFixed(1)} s
- Verification sheet: \`${String(render.sheet ?? "")}\` (2×2 frames from the encoded file)
- Closing frame: \`${String(render.closing_frame ?? "")}\`
- Extracted frames: ${(render.frames as string[] | undefined)?.join(", ") ?? ""}

## Sources
- Script: \`${scopeFor("script", epId)[1]}/script.json\`
- Sources: \`${scopeFor("script", epId)[0]}/sources.md\`
- Timeline (chapter start times): \`${scopeFor("script", epId)[1]}/timeline.json\`

## Your job
Audit the master with your own eyes: view the verification sheet, the closing frame and the extracted frames. Confirm the closing frame lists every source in sources.md, and that nothing in the frames is clipped or off-palette. You never modify the video, the scenes or the script.

Then write \`${scope[0]}/youtube/package.md\` with:
- three title options under 60 characters, specific and non-clickbait, each on its own line starting with a number, followed by one line naming the one you recommend and why;
- a description of 120 to 180 words in the creator's voice that ends with a "Primary sources" list of every URL from sources.md;
- chapters as \`MM:SS Title\` lines, one per scene, with times taken from timeline.json;
- 8 to 12 tags on one comma-separated line.

${finishWith(`{
  "status": "done",
  "summary": "The state of the master and the package in two sentences.",
  "file": "build/${epId}/youtube/package.md",
  "recommended_title": "The title you recommend",
  "tags": ["tag"],
  "audit": [{ "check": "What you checked", "result": "pass", "note": "What you saw" }],
  "open_questions": []
}`)}`;
  } else {
    body = `\n${finishWith(`{ "status": "done", "summary": "", "files": [], "notes": [], "open_questions": [] }`)}`;
  }

  return `${head}\n${COMMON_RULES(scope)}\n${body}`;
}

/** A later turn of the same thread: the work came back with notes, or a run was cut off. */
export function buildFixPrompt(input: { step: StepDef; epId: string; notes: string[]; extra?: string | null; from: "critic" | "operator"; interrupted?: boolean }) {
  const who = input.from === "operator" ? "the channel owner" : "the critic";
  const lead = input.interrupted
    ? `came back after a run that was cut off before it finished. Look at what is already on disk, finish whatever is missing, and re-run this step's checks.`
    : `came back with changes requested by ${who}.`;
  const notes = input.notes.map((note, i) => `${i + 1}. ${note}`).join("\n");
  return `Patchbay: the work you did in this step (EPISODE ${input.epId}, STEP ${input.step.title}) ${lead}
${notes ? `\n## Notes — address every one of them\n${notes}\n` : ""}${input.extra ? `\n${input.extra}\n` : ""}
Apply the changes. Keep everything else intact, re-run whatever checks this step requires (typecheck, phonemes, preview frames), and do not widen the scope: only the files this step is allowed to touch. Finish with exactly one \`\`\`json code block in the same report format as before, with \`"status"\` set to "done" or "blocked".`;
}

/** Review prompts for the critic. The critic never edits; it reports findings. */
export function buildReviewPrompt(input: { step: StepDef; epId: string; subject: Record<string, unknown>; typecheck?: string }) {
  const common = `You are the \`critic\` profile of the team that produces the Technical Series YouTube channel in this repository. Patchbay, the channel's production console, has sent you one artifact of EPISODE ${input.epId} for an independent review. You review; you never edit any file. Verify with your own tool calls — open the sources, run the checks, view the images — instead of trusting what the report claims.

${finishWith(`{
  "verdict": "pass" or "changes_requested",
  "summary": "Two sentences: overall judgement and the most important reason.",
  "findings": [
    { "severity": "blocker" or "major" or "minor", "where": "file, cue, scene or frame", "issue": "What is wrong", "fix": "The exact change to make" }
  ]
}`)}
Report "changes_requested" only for a blocker or a major finding; minor findings go in the list with verdict "pass". Cite the specific file, cue, scene or frame for every finding.`;

  if (input.step.id === "script_review") {
    return `## What you are reviewing
- Script: \`src/episodes/${input.epId}/script.json\`
- Sources: \`build/${input.epId}/sources.md\`
- Recording sheet: \`build/${input.epId}/voiceover-script.md\`

## Check
1. Facts: for every claim, header, version number and date in the script, open the primary source that sources.md cites for it and confirm it says so. A claim without a source, or contradicted by it, is a blocker.
2. Structure: no listicle, canned hook, recap table or subscribe plea; every cue is one complete, speakable sentence; the episode argues one thesis.
3. House rules: draft speed and voice as the project requires; \`say\` and \`show\` differ only where pronunciation needs it.
4. Repetition: compare the topic and angle with \`src/episodes/ep01/script.json\`; flag overlap with earlier episodes as major.

${common}`;
  }
  return `## What you are reviewing
- Scenes: \`src/episodes/${input.epId}/Scenes.tsx\` and \`Explainer.tsx\`, registered in \`src/Root.tsx\`
- Review stills rendered by Patchbay from the composition: ${(input.subject.stills as string[] | undefined)?.join(", ") ?? "(none)"} — view every one of them
- Contact sheet: ${String(input.subject.sheet ?? "(none)")}
- Typecheck: ${input.typecheck === "pass" ? "passed" : "NOT passed — a failure is a blocker"}

## Check
1. Picture: in every still, text is complete and unclipped, monospace indentation is preserved, arrows and labels line up, and no region is dead whitespace. A clipped or overlapping label is a blocker.
2. Authenticity: each scene draws the subject's real instrument (wire dump, console, ladder, diff, rows). A generic card, dot grid, emoji icon, floating pill or shadowed pastel card is a major finding.
3. Palette: cool neutral canvas, hairline white panes, IBM Plex, and only cobalt (active or normal path) and crimson (attack or failure) as chromatic accents. Any other hue is a blocker.
4. Variety: layouts differ from scene to scene and from ep01's sheet when present at \`out/stills/v2-mp4-verify.png\`. A layout copied scene after scene is a major finding.

If you could not view the images, set \`"images_viewed"\` to false and say so in the summary; do not guess about the picture.

${common}`;
}

// ── Report parsing ─────────────────────────────────────────────────────────────

/** Pull the last JSON object out of an agent's reply: a fenced block if there is one, else a balanced object. */
export function extractJson(text: string): Record<string, unknown> | null {
  const fenced = [...text.matchAll(/```(?:json)?\s*\n([\s\S]*?)```/g)]
    .map((match) => match[1])
    .filter((body) => body.trim().startsWith("{"));
  for (const body of fenced.reverse()) {
    const parsed = tryObject(body);
    if (parsed) return parsed;
  }
  // No usable fence: walk balanced braces from the end of the reply.
  const starts: number[] = [];
  for (let i = text.length - 1; i >= 0; i--) if (text[i] === "{") starts.push(i);
  for (const start of starts.reverse()) {
    const end = matchingBrace(text, start);
    if (end < 0) continue;
    const parsed = tryObject(text.slice(start, end + 1));
    if (parsed) return parsed;
  }
  return null;
}

function tryObject(body: string): Record<string, unknown> | null {
  try {
    const value = JSON.parse(body.trim());
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function matchingBrace(text: string, start: number): number {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") i++;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

const str = (value: unknown): string => (typeof value === "string" ? value.trim() : value == null ? "" : String(value));
const strList = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(str).filter(Boolean) : typeof value === "string" && value.trim() ? [value.trim()] : [];

export const parseDoneReport = (text: string): DoneReport => {
  const raw = extractJson(text);
  if (!raw) {
    return {
      status: "done",
      summary: text.trim().slice(0, 1500) || "(The agent finished without a report.)",
      files: [],
      notes: ["The final message had no JSON report block, so this summary is the raw reply."],
      open_questions: [],
    };
  }
  return {
    ...raw,
    status: raw.status === "blocked" ? "blocked" : "done",
    summary: str(raw.summary) || "(no summary)",
    files: strList(raw.files),
    notes: strList(raw.notes),
    open_questions: strList(raw.open_questions),
  };
};

export const parsePitches = (report: DoneReport): Pitch[] =>
  (Array.isArray(report.pitches) ? report.pitches : []).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const p = item as Record<string, unknown>;
    const title = str(p.title);
    const thesis = str(p.thesis);
    if (!title || !thesis) return [];
    return [{
      title,
      thesis,
      why_now: str(p.why_now),
      artifacts: strList(p.artifacts),
      sources: strList(p.sources),
      risk: str(p.risk),
    }];
  });

/** Keep only a safe file-name slug: lower-case letters, digits and single hyphens. */
export const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

export const parseSpec = (report: DoneReport, fallbackTitle: string): Spec => ({
  title: str(report.title) || fallbackTitle,
  slug: slugify(str(report.slug) || str(report.title)) || "episode",
  thesis: str(report.thesis),
  audience: str(report.audience),
  target_seconds: Math.min(3600, Math.max(60, Math.round(Number(report.target_seconds) || 720))),
  chapters: (Array.isArray(report.chapters) ? report.chapters : []).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const c = item as Record<string, unknown>;
    const chapter = str(c.chapter);
    if (!chapter) return [];
    return [{ id: str(c.id) || slugify(chapter.replace(/^\d+\s*\/\s*/, "")) || `scene`, chapter, purpose: str(c.purpose), artifacts: strList(c.artifacts) }];
  }),
  signature_artifacts: strList(report.signature_artifacts),
  repetition_check: str(report.repetition_check),
});

export const parseReview = (text: string): Review => {
  const raw = extractJson(text);
  if (!raw) {
    return { verdict: "pass", summary: text.trim().slice(0, 1500) || "(The critic finished without a verdict.)", findings: [] };
  }
  const findings = (Array.isArray(raw.findings) ? raw.findings : []).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const f = item as Record<string, unknown>;
    const issue = str(f.issue);
    if (!issue) return [];
    const severity: Finding["severity"] = f.severity === "blocker" || f.severity === "major" ? f.severity : "minor";
    return [{ severity, where: str(f.where), issue, fix: str(f.fix) }];
  });
  // The findings decide: a blocker or a major finding is a requested change even if the critic wrote "pass".
  const review: Review = {
    verdict: findings.some((f) => f.severity !== "minor") ? "changes_requested" : "pass",
    summary: str(raw.summary) || "(no summary)",
    findings,
  };
  // Only present when the critic said so explicitly: an absent flag is not the same as a "false".
  if (typeof raw.images_viewed === "boolean") review.images_viewed = raw.images_viewed;
  return review;
};

/** Findings worth acting on: a blocker or a major one. */
export const actionable = (review: Review) => review.findings.filter((f) => f.severity !== "minor");

export const notesFromFindings = (findings: Finding[]) =>
  findings.map((f) => `[${f.severity}] ${f.where ? `${f.where}: ` : ""}${f.issue}${f.fix ? ` — Fix: ${f.fix}` : ""}`);
