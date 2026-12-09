// The pipeline Patchbay runs for every episode, and — most importantly — where a human signs off.
//
// Agents do the creative work (research, scenes, packaging); the critic reviews it automatically
// and only brings it to you once it has passed, or after the fix rounds run out; deterministic
// work (narration build, stills, render, verification) is done by Patchbay itself so nothing
// depends on an agent claiming it ran a command. Nothing advances past a gate without you.

export type StepDef = {
  id: string;
  kind: "agent" | "review" | "job" | "gate";
  /** Short label for the tracker. */
  label: string;
  /** Panel heading, in the channel's inspector style. */
  title: string;
  profile?: string;
  /** review: the step being reviewed. gate: the step being signed off. */
  target?: string;
  /** gate: what you verify before signing off. */
  checklist?: string[];
  /** gate: where "Request changes" can send the work. */
  fixTargets?: { step: string; label: string }[];
  /** agent: repository path prefixes the agent may create or modify. */
  scope?: string[];
  /** Skipped when the operator supplies the input directly. */
  optional?: boolean;
};

export type Stage = { id: string; label: string; steps: string[] };

const ep = (id: string) => `src/episodes/${id}`;

export const STEPS: StepDef[] = [
  {
    id: "pitch",
    kind: "agent",
    profile: "brainstormer",
    label: "Pitches",
    title: "00 / TOPIC PITCHES",
    optional: true,
    scope: [],
  },
  {
    id: "spec",
    kind: "agent",
    profile: "orchestrator",
    label: "Brief",
    title: "01 / EPISODE BRIEF",
    scope: [],
  },
  {
    id: "brief",
    kind: "gate",
    label: "Sign-off: brief",
    title: "SIGN-OFF 1 / BRIEF",
    target: "spec",
    checklist: [
      "The thesis names one concrete mechanism, not a broad topic.",
      "Every chapter earns its place, and the target length fits them.",
      "The signature artifacts are things that can really be put on screen: a wire dump, a console, a diff.",
      "It does not repeat an earlier episode's topic or layout.",
    ],
    fixTargets: [
      { step: "spec", label: "Revise the brief" },
      { step: "pitch", label: "Ask for new topic pitches" },
    ],
  },
  {
    id: "script",
    kind: "agent",
    profile: "researcher",
    label: "Script",
    title: "02 / RESEARCH & SCRIPT",
    scope: ["build/%EP%", "src/episodes/%EP%"],
  },
  {
    id: "script_review",
    kind: "review",
    profile: "critic",
    label: "Critic",
    title: "02 / CRITIC REVIEW",
    target: "script",
  },
  {
    id: "script_signoff",
    kind: "gate",
    label: "Sign-off: script",
    title: "SIGN-OFF 2 / SCRIPT",
    target: "script",
    checklist: [
      "Read the narration aloud once: every sentence is a complete thought and the pace feels calm.",
      "Each factual claim, version number and date matches its primary source in sources.md.",
      "There is no canned hook, listicle structure, recap table or subscribe plea.",
      "Pronunciation notes read correctly for acronyms, versions and jargon.",
    ],
    fixTargets: [{ step: "script", label: "Send notes to the researcher" }],
  },
  { id: "voice_draft", kind: "job", label: "Draft narration", title: "03 / DRAFT NARRATION" },
  {
    id: "scenes",
    kind: "agent",
    profile: "builder",
    label: "Scenes",
    title: "04 / SCENE BUILD",
    scope: ["src/episodes/%EP%", "src/Root.tsx", "out/stills/%EP%"],
  },
  { id: "stills", kind: "job", label: "Stills", title: "05 / REVIEW STILLS" },
  {
    id: "scenes_review",
    kind: "review",
    profile: "critic",
    label: "Critic",
    title: "05 / CRITIC REVIEW",
    target: "scenes",
  },
  {
    id: "visuals_signoff",
    kind: "gate",
    label: "Sign-off: visuals",
    title: "SIGN-OFF 3 / VISUALS & VOICE",
    target: "scenes",
    checklist: [
      "Every frame is sharp: no clipped or overlapping text, no misaligned arrows, no dead whitespace.",
      "Each scene shows the subject's real instrument — a wire dump, a console, a code diff — not generic cards.",
      "Layouts vary from scene to scene and from earlier episodes.",
      "Voiceover: your recordings for this episode are in its voice folder (see coverage below), or you accept draft TTS for this render.",
    ],
    fixTargets: [{ step: "scenes", label: "Send notes to the builder" }],
  },
  { id: "render", kind: "job", label: "Render", title: "06 / FINAL RENDER & VERIFY" },
  {
    id: "package",
    kind: "agent",
    profile: "critic",
    label: "Package",
    title: "07 / YOUTUBE PACKAGE",
    scope: ["build/%EP%"],
  },
  {
    id: "final_signoff",
    kind: "gate",
    label: "Sign-off: master",
    title: "SIGN-OFF 4 / MASTER & PACKAGE",
    target: "render",
    checklist: [
      "Watch the film once: the narration and the picture stay in sync to the last frame.",
      "Specification and loudness pass: 1920×1080, 30 fps, AAC 48 kHz stereo, about −16 LUFS, audio in every caption window.",
      "The closing PRIMARY SOURCES frame lists every source used.",
      "Title, description, chapters and tags are accurate and not clickbait.",
    ],
    fixTargets: [
      { step: "package", label: "Revise the package" },
      { step: "scenes", label: "Rebuild the video" },
    ],
  },
];

/** How the tracker groups steps. */
export const STAGES: Stage[] = [
  { id: "brief", label: "Brief", steps: ["pitch", "spec", "brief"] },
  { id: "script", label: "Script", steps: ["script", "script_review", "script_signoff", "voice_draft"] },
  { id: "scenes", label: "Scenes", steps: ["scenes", "stills", "scenes_review", "visuals_signoff"] },
  { id: "render", label: "Render", steps: ["render"] },
  { id: "package", label: "Package", steps: ["package", "final_signoff"] },
];

export const ROLES: Record<string, string> = {
  brainstormer: "Pitches topics from breaking AI and security news",
  orchestrator: "Turns a topic into an episode brief",
  researcher: "Verifies primary sources and writes the script",
  builder: "Builds Remotion scenes and registers the composition",
  critic: "Independent reviewer; writes the YouTube package",
};

export const stepDef = (id: string): StepDef => {
  const def = STEPS.find((step) => step.id === id);
  if (!def) throw new Error(`Unknown pipeline step: ${id}`);
  return def;
};

export const stepIndex = (id: string) => STEPS.findIndex((step) => step.id === id);
export const nextStepId = (id: string): string | null => {
  const index = stepIndex(id);
  return index >= 0 && index + 1 < STEPS.length ? STEPS[index + 1].id : null;
};

/** Repository prefixes an agent of `stepId` may write to, with the episode id filled in. */
export const scopeFor = (stepId: string, epId: string): string[] =>
  (stepDef(stepId).scope ?? []).map((prefix) => prefix.replaceAll("%EP%", epId));

export const isGate = (id: string) => stepDef(id).kind === "gate";
export const LAST_STEP = STEPS[STEPS.length - 1].id;
