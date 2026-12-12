---
name: technical-video-visual-review
description: Independently review the latest episode frames against the approved storyboard, technical research and mandatory design standard. Identify actionable visual and technical communication defects before Gate 2 approval.
---

# Technical Video Visual Review

## Objective
Provide an independent quality review of rendered review frames. Determine whether the visuals are readable, technically faithful, pedagogically useful and consistent with the series design standard.

This review is separate from technical research fact-checking. It evaluates what the screen communicates and whether it matches the approved evidence and narration.

## Activation
Use after scene implementation and review-frame generation, before Gate 2 approval. Re-run after fixes using a fresh still-render tag.

## Required inputs
- latest review stills and manifest;
- storyboard;
- approved script and timeline;
- research claim ledger and source notes;
- mandatory design skill and its quality checklist;
- `AGENTS.md`.

Inspect the latest files from the current render tag. Never judge from stale cached frames or an older render.

## Review workflow

### 1. Confirm review set
- Verify episode and tag.
- Confirm one frame per cue or the exact expected frame coverage.
- Read `review.md` and manifest.
- Confirm that stills correspond to the current scene build.
- If frames are missing or stale, request a fresh still render.

### 2. Review each frame
Assess:
- **Readability:** type size, contrast, line length and viewing distance.
- **Hierarchy:** clear heading, focus and supporting information.
- **Accuracy:** diagram labels, arrows, sequence, roles and technical relationships.
- **Pedagogy:** one primary idea and a useful visual explanation.
- **Consistency:** typography, colour roles, margins, spacing and component use.
- **Composition:** balance, empty space and non-repetitive but coherent layouts.
- **Timing/motion implications:** whether the screen can be understood and whether motion is likely to clarify rather than distract.
- **Privacy/guardrails:** no personal identity, local paths, repository details, secrets or prohibited material.

### 3. Compare to narration and storyboard
Check that:
- the visual supports the cue's actual meaning;
- no key qualification is visually contradicted;
- a simplified diagram does not imply an incorrect protocol or security property;
- visual emphasis is placed on the right information;
- cue transitions do not cause confusing jumps.

### 4. Classify findings
Use:
- **Blocker:** wrong technical meaning, privacy leak, unreadable essential content, missing screen/cue or violation of mandatory design rule.
- **Major:** significant comprehension, layout or consistency defect.
- **Minor:** polish issue that does not materially impair understanding.
- **Observation:** optional improvement, not required for approval.

For each finding include frame/cue ID, what is wrong, why it matters and a concrete correction.

### 5. Limit review rounds
Follow the project rule of no more than two visual review/fix rounds before final render, unless the user explicitly authorises more. Do not lower the quality bar to fit the round limit; escalate unresolved blockers.

### 6. Report readiness
State whether there are blockers, major issues and minor issues. The user alone decides whether Gate 2 is approved.

## Output contract
Create or update `out/stills/<ep>/<tag>/review.md` or the repository's established review report with:
- review tag and frame set;
- summary;
- findings by severity;
- cue/frame references;
- specific corrections;
- re-review status;
- unresolved risks.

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
- [ ] Human Gate 2 approval remains pending until explicitly given.

## Boundaries
- Do not rewrite narration or change research conclusions.
- Do not silently redesign scenes.
- Do not modify the design standard to excuse a defect.
- Do not approve scenes on the user's behalf.
- Do not review stale frames as if they were current.
