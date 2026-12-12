---
name: technical-episode-planning
description: Plan an individual technical education episode by defining its audience, scope, learning outcomes, prerequisites, concept sequence, complexity, and research questions. Use before researching or scripting a new episode, or when revising an episode's instructional scope.
when_to_use: Use first in Pass 1, before any research or scripting, to write build/<ep>/episode-brief.md for a new episode; and when an episode's scope, prerequisites or length is questioned. It hands the brief to technical-research-and-fact-checking and writes nothing else.
---

# Technical Episode Planning

## Objective
Create a rigorous, teachable episode brief for a technical YouTube course. Decide **what the viewer should understand and be able to do**, not the exact narration or scene design.

This skill is reusable across cryptography, cybersecurity, AI, DevOps, SRE, networking, cloud, Linux, infrastructure and related technical subjects.

**In this repository three documents outrank this page**: `AGENTS.md` (the passes and the gates),
`docs/curriculum/README.md` (how an episode is taught — the hook method, the recipe, the term rules) and the
course slate `docs/curriculum/cryptography.md` (what each episode is). The brief copies from them and never
contradicts them.

## Activation
Use this skill when:
- starting a new episode;
- assessing whether an existing topic is too broad or too narrow;
- checking an episode against the level sequence;
- defining prerequisites, learning outcomes or scope;
- deciding whether a topic needs one episode or a multi-part treatment.

Do not use it to perform detailed source verification, write final narration, design screens, generate audio or render video. Hand those tasks to their respective skills.

## Required inputs
Use available repository context first:
- episode identifier, level and proposed topic;
- `docs/curriculum/cryptography.md` or the applicable course slate;
- `docs/curriculum/README.md`;
- relevant previous and following episode briefs/scripts, if available;
- project instructions in `AGENTS.md`.

If the topic or episode identifier is missing, ask one concise clarification. Do not invent an episode number or curriculum position.

## Workflow

### 1. Understand the level position
- Identify the level, episode number and neighbouring topics.
- Check for duplication, gaps, premature concepts and terminology already introduced.
- Preserve the approved curriculum unless the user explicitly requests a change.
- If a conflict or curriculum gap exists, describe it and recommend a resolution; do not silently rewrite the slate.
- In this repository the slate is `docs/curriculum/cryptography.md`: six progressive levels — Level 1
  Beginner, Level 2 Beginner to Intermediate, Level 3 Intermediate, Level 4 PQC Foundations, Level 5
  Advanced PQC and Level 6 Advanced Engineering — and every row already fixes the episode's **title**, its
  **hook type** (one of the eight in `docs/curriculum/README.md`), the **on-screen artifact**, the **terms it
  introduces** and the episodes/arithmetic it **needs**. Copy them into the brief; do not invent others.
  Write the reference as the slate does (`C1 · 4`, where the course number is the level). Check
  `docs/curriculum/prerequisite-audit.md` for the old-episode mapping and anything deliberately deferred.
- The rows are a chain. Record what the previous episode's closing tease promised — the first cue must call
  back to it without recapping — and which artifact this episode owes the next one.

### 2. Define the viewer
State:
- intended learner level — its level (1–6) in the slate; the audience table is section 0 of
  `docs/curriculum/README.md`;
- assumed technical background;
- what the viewer likely knows already;
- what must be explained from first principles.

Avoid assuming specialist knowledge that has not been introduced.

### 3. Define measurable learning outcomes
Create 3–5 outcomes using observable verbs such as explain, distinguish, trace, calculate, configure, interpret or evaluate.
Avoid vague outcomes such as “understand cybersecurity”.
Each outcome must be assessable from the planned explanation or example.

### 4. Establish scope
Create three explicit lists:
- **In scope:** concepts that must be taught.
- **Out of scope:** related concepts deliberately deferred.
- **Briefly mention:** useful context that must not become a detour.

Identify likely misconceptions and terms requiring careful definition.

List four kinds of term, the classification ep05's `sources.md` used and the script review checks:
- **introduces** — each gets a glossary row with this episode as its first episode;
- **names but does not teach** — handed to a later episode on air;
- **deliberately never spoken** — it belongs to a later episode;
- **glossed at first use** — ordinary words that need a plain meaning.

The glossary at the end of the slate is the source of truth: no term is used before its episode.

### 5. Build the concept dependency sequence
Order concepts from prerequisite to consequence. Explain why each concept must precede the next.
Identify any prerequisite that belongs in an earlier episode. Do not conceal missing prerequisites.

Declare the episode's **maths step** (the nine-step progression and maths policy in
`docs/curriculum/README.md` §1.3; the slate's *Needs* column and `prerequisite-audit.md`): which
arithmetic idea, if any, this episode first needs, taught with a small numerical example before any
notation — or "none" if it needs none. Never let an episode assume untaught maths.

### 6. Assess complexity and recommend duration
Duration is **dynamic, based on topic complexity**, not a fixed 12-minute requirement.

Estimate complexity using:
- number of distinct concepts and dependencies;
- mathematical or protocol depth;
- number of steps in the mechanism;
- number of misconceptions to resolve;
- need for worked examples or demonstrations;
- amount of prerequisite explanation;
- cognitive load and likely learner level.

Recommend a duration range and a target duration. Use the following as a planning guide, not a rigid rule:
- 5–8 minutes: one focused idea, low prerequisite burden;
- 8–12 minutes: several connected ideas with a simple example;
- 12–18 minutes: multi-stage mechanism, protocol flow or worked example;
- 18–25 minutes: advanced topic with substantial dependencies, proof, configuration or case study;
- above 25 minutes: consider splitting into coherent episodes unless the user wants a deep-dive.

Do not pad an episode to reach a duration. Do not omit necessary explanation merely to fit a target. The final duration is refined after the script is drafted and its spoken word count is estimated using the approved narration pace in project instructions. Preserve the configured voice speed; do not change it to force a duration.

**In this repository** — Suren's decision of 2026-12-12: episode length is dynamic for every episode, the
cryptography slate included, and the earlier fixed 10–15 minute target is retired (the record is in
`docs/curriculum/README.md`):
- Turn the target into words with the measured budget: at the approved narration pace the film carries about
  **150 spoken words per minute** (ep05: 1,091 words → 7:24; ep03: 1,266 → 8:43). The figure, and the pace
  behind it, belong to `technical-voice-production`.
- The target and the cue budget per beat go into the brief; the script review checks the script against them
  (`npm run script` prints the estimate, the independent read checks the cue budget).
- The recipe in `docs/curriculum/README.md` remains the reference budget for a 12-minute episode: the same
  beats in the same order, whatever the length.
- The narration pace (`"speed": 0.86`) is never changed to fit a duration.

### 7. Create research questions
Provide specific questions the research skill must answer:
- definitions and formal properties;
- how the mechanism works step by step;
- relevant standards/specifications and versions;
- security properties and limitations;
- real-world use and implementation caveats;
- known attacks, failure modes or misconceptions;
- which claims require careful qualification.

Separate essential questions from optional enrichment.

### 8. Recommend a teaching approach
Suggest a suitable explanation pattern, such as:
- problem → concept → mechanism → example → limitations → recap;
- threat → control → operation → failure mode;
- architecture → data flow → trust boundaries → operational implications.

This is a recommendation, not a final script or storyboard.

Two things are not recommended but declared:
- The **hook type**: one of the eight of `docs/curriculum/README.md` — Artifact, Failure, Contrast, News,
  Myth, Puzzle, Timeline, Tour — the slate row's choice unless Suren changes it. The script review rejects a
  first cue that is not one of them, so the brief is where it is declared.
- The **structure**: it is the curriculum's (hook, stakes, mechanism, proof, takeaway, bridge). The patterns
  above choose how the mechanism is taught; they do not replace it.

## Output contract
Create `build/<ep>/episode-brief.md` containing:

1. Episode identity and course position — the slate's course reference, the hook type, and the YouTube title
   as proposed beside the thumbnail (approved with the scenes at Gate 2)
2. Topic statement
3. Target audience and prerequisites
4. 3–5 measurable learning outcomes
5. In-scope / out-of-scope / briefly-mentioned concepts
6. Ordered concept dependency map
7. Key misconceptions and terminology risks
8. Complexity assessment with rationale
9. Recommended duration range and target
10. Essential and optional research questions
11. Suggested teaching approach
12. Open decisions or curriculum conflicts

In this repository the location is exactly `build/<ep>/episode-brief.md` — `AGENTS.md` lists it as a Pass 1
artifact — and the format is [references/episode-brief-template.md](references/episode-brief-template.md),
which carries this series' extra fields (the course reference, the hook type, the term plan, the chain, the
length target). If another repository uses a different established location or format, follow it and report
the deviation rather than creating a competing convention.

## Quality checklist
- [ ] The episode has a clear reason to exist in the level.
- [ ] It does not duplicate neighbouring episodes.
- [ ] Outcomes are observable and limited to 3–5.
- [ ] Scope is realistic for the recommended duration.
- [ ] Prerequisites are explicit.
- [ ] Concept order is pedagogically sound.
- [ ] Duration is justified by complexity, not habit.
- [ ] Research questions are specific and verifiable.
- [ ] No unsupported technical facts are presented as verified.
- [ ] The maths step is declared (the slate's *Needs* arithmetic, or "none") and the nine-step progression is planned,
      inside the recipe's beats.

## Boundaries and handoff
- Do not write `script.json`.
- Do not claim facts are verified; mark them as questions for research.
- Do not change slate entries or global design rules.
- Do not start voice, storyboard, scene or render work.
- Hand the brief to `technical-research-and-fact-checking`. The brief has no gate of its own: Suren reads it
  with the scenes at Gate 2, and the script review writes its record into its last section. An open decision
  or curriculum conflict listed in the brief is his to settle — ask before research goes far.
