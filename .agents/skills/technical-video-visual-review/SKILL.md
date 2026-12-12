---
name: technical-video-visual-review
description: Independently review the latest episode frames against the approved storyboard, technical research and mandatory design standard. Identify actionable visual and technical communication defects before Gate 2 approval.
when_to_use: Use in Pass 2, after the scenes are built and `npm run still` has rendered a fresh tag, to look at every frame against the design skill's quality checklist and report for Gate 2 — at most two rounds before the render. Also to check a master's frames after a late fix.
---

# Technical Video Visual Review

## Objective
Provide an independent quality review of rendered review frames. Determine whether the visuals are readable, technically faithful, pedagogically useful and consistent with the series design standard.

This review is separate from technical research fact-checking. It evaluates what the screen communicates and whether it matches the approved evidence and narration.

**The checklist and the severity scale are the design skill's** —
[`professional-technical-video-design/references/quality-checklist.md`](../professional-technical-video-design/references/quality-checklist.md):
readability, consistency, technical quality, storytelling, overall presentation, and the score. This page owns
the procedure — how the frames are rendered, what is looked at and how the result is reported. Until 2026-12-12
that procedure lived in the `technical-video` skill.

## Activation
Use after scene implementation and review-frame generation, before Gate 2 approval. Re-run after fixes using a fresh still-render tag.

## Required inputs
- latest review stills and manifest;
- storyboard;
- the reviewed script and timeline;
- research claim ledger and source notes;
- the design skill and its quality checklist;
- `AGENTS.md`.

Inspect the latest files from the current render tag. Never judge from stale cached frames or an older render.

## Review workflow

### 1. Render and confirm the review set
- First `npm run typecheck` — the TypeScript check and the design check (`scripts/design-check.mjs`: the type
  floor, the storyboard, screens that match the code, no screen that flashes, nothing personal). Fix what it
  lists before rendering a single frame: every problem it finds would otherwise be found seventy-five times in
  the frames.
- `npm run still -- <ep> --tag v<N>` renders one review frame per cue, the contact sheets, `manifest.json`
  and — with a storyboard — `review.md`, into `out/stills/<ep>/<tag>/`.
- Each frame is cut at **85% of its caption** (at least 0.2 s). A reveal timed later than that is invisible in
  review, so every landmark of a cue is timed before 85% of it — otherwise you will "fix" what is not broken.
- `node scripts/stills.mjs <ep> --tag <tag>-extra --times a,b,c` renders exact moments: **every cue at 15 %**
  (the early state of each screen — the per-cue frame shows only its end), both halves of every scene change,
  and the closing seconds. `--times` takes seconds **from the start of the film**, the caption times in
  `timeline.json`; `at("cue")` inside a scene is from the start of its scene, and adding the two samples the
  wrong moments (Episode 1's recreation: 117 frames rendered again).
- **Name a frame from `manifest.json` before judging it.** The `-extra` contact sheet is laid out in the order
  the times were passed, and a cell is easy to attribute to the wrong second (Episode 1: a normal cross-fade
  was taken for an overlap until the manifest showed which moment the cell was).
- **A tag is replaced, never merged**: the extra moments need their own tag, and re-rendering a tag replaces
  what it held.
- **Look at every frame at a fresh filename** before any full render: the same path can show an older, cached image.
- Keep only the final round in `out/stills/<ep>/`.
- Verify episode and tag; confirm one frame per cue; read `manifest.json`. If frames are missing or stale,
  render a fresh tag.

### 2. Review each frame
Assess:
- **Readability:** type size, contrast, line length and viewing distance.
- **Hierarchy:** clear heading, focus and supporting information.
- **Accuracy:** diagram labels, arrows, sequence, roles and technical relationships.
- **Pedagogy:** one primary idea and a useful visual explanation.
- **Consistency:** typography, colour roles, margins, spacing and component use.
- **Composition:** balance, empty space and non-repetitive but coherent layouts.
- **Pictures:** every screen carries at least one from the library, and it is the subject of the screen; its
  colour is its meaning; no caption lies across a picture or runs to the frame's edge; no picture hides
  another; the screen can be understood with the sound off. The design check counts pictures and words — it
  cannot see a caption on a picture, or words a scene takes from its own lists.
- **Timing/motion implications:** whether the screen can be understood and whether motion is likely to clarify rather than distract.
- **Privacy/guardrails:** no personal identity, local paths, repository details, secrets or prohibited material.

Work through the design skill's checklist sheet by sheet, on every frame listed in `review.md`, and write `ok`
or the fix in its Result column. Fix clipping, indentation (mono text keeps its spaces: `whiteSpace: "pre"`),
alignment and dead whitespace.

### 3. Compare to narration and storyboard
Check that:
- the visual supports the cue's actual meaning;
- no key qualification is visually contradicted;
- a simplified diagram does not imply an incorrect protocol or security property;
- visual emphasis is placed on the right information;
- cue transitions do not cause confusing jumps.

### 4. Classify findings
Use the design skill's severity — one vocabulary for the whole series (its checklist's *Severity* is the
authority):
- **Serious — stop and fix before the render:** unreadable or undersized text; a clipped, overlapping or
  missing element; an empty or half-empty frame at the start of a scene; a picture that contradicts the
  narration; two ideas fighting on one screen; a wrong command, number or name; colour used against its
  meaning; a screen with no picture, a caption lying across a picture, or a picture hidden behind another. A
  privacy leak, a missing screen or cue, or a broken mandatory design rule is serious too.
- **Minor — fix if the fix is small, otherwise report it with the film:** a wrap that could break more
  elegantly; a gap that could be shared out better; a label that could sit a few pixels clearer.

An optional improvement that is not needed for approval is an observation, listed apart from the findings.

For each finding include frame/cue ID, what is wrong, why it matters and a concrete correction. A single
serious frame fails the episode whatever the score says.

### 5. Limit review rounds
**Two rounds, no more** — one full pass over every frame, one to confirm the fixes, then render. Suren,
2026-12-11, during Episode 0's sixth round: "ur taking too much time". He reviews the finished film and gives
his feedback there. A fix found after the second round is small and local, and is confirmed on a frame cut
from the master, not with a third round. More rounds need his explicit word. Do not lower the quality bar to
fit the round limit: a serious issue still stops the render — escalate it. No side investigation or refactor
that the episode does not need to finish.

### 6. Report readiness
State whether there are serious issues and minor issues. The user alone decides whether Gate 2 is approved.

## Output contract
- `out/stills/<ep>/<tag>/review.md` is **generated by `npm run still`**: a table of every frame with its
  category, its one idea and an empty Result column, then a *Screens* table. Fill in the Result column — `ok`,
  or the fix needed — and nothing else. The next stills run of the same tag regenerates the file, and a
  `--times` run writes none.
- The findings report goes **in chat**, for Gate 2: the tag and frame set; the counts — clean, minor, serious —
  and the score (`clean ÷ frames`, a record for the next episode to beat, never a target reached by loosening a
  check); each finding with its cue or frame and the correction made; what was changed from the storyboard and
  why; the unresolved risks; and the reminder that ZCode cannot hear the track, with what to listen for.

## Quality checklist
- [ ] Latest frames and manifest verified.
- [ ] Every expected cue/frame reviewed.
- [ ] Readability checked at actual video scale.
- [ ] Technical meaning checked against storyboard/research.
- [ ] One-idea-per-screen rule checked.
- [ ] Design standard checked.
- [ ] Privacy and prohibited-visual checks completed.
- [ ] Findings are actionable and severity-labelled.
- [ ] No more than two review rounds used without permission.
- [ ] Every landmark was timed before 85% of its cue (or the frame shows why it looks missing).
- [ ] The `-extra` tag covers the early state of every cue, every scene change and the closing seconds; the sources screen holds to the end.
- [ ] Every screen carries a picture from the library, in its colour role, with no caption across it.
- [ ] Artifacts are real — each copied from its recorded file, none a mock-up — and the captions on screen match `show`.
- [ ] Human Gate 2 approval remains pending until explicitly given.

## Boundaries
- Do not rewrite narration or change research conclusions.
- Do not silently redesign scenes.
- Do not modify the design standard to excuse a defect.
- Do not approve scenes on the user's behalf.
- Do not review stale frames as if they were current.
