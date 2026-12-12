---
name: technical-visual-storyboard
description: Convert approved narration cues into a cue-by-cue visual plan, choosing concept, technical-diagram or practical-demonstration screens with one clear visual idea per screen. Use after narration and timeline generation, before building Remotion scenes.
---

# Technical Visual Storyboard

## Objective
Translate what the viewer hears into a visual explanation that improves comprehension. A storyboard is not a list of decorative images or a literal transcription of narration.

## Activation
Use after the script has passed Gate 1 and narration/timeline are available. It must precede scene implementation.

## Required inputs
- approved script and narration cue identifiers;
- `timeline.json`;
- `build/<ep>/episode-brief.md`;
- `build/<ep>/sources.md`;
- mandatory `professional-technical-video-design/SKILL.md`;
- its screen recipes and quality checklist;
- existing storyboard schema and examples;
- `AGENTS.md`.

## Workflow

### 1. Read for meaning
For each cue, identify:
- what the narration is teaching;
- what the viewer must notice;
- what relationship, sequence or distinction matters;
- whether a visual materially improves understanding.

Do not assume every sentence requires a new screen. Combine related cues where the same visual idea remains clear.

### 2. Select screen category
Use the project's established categories:
- **A — Concept explanation:** define, compare or clarify an idea.
- **B — Technical diagram:** show architecture, sequence, protocol, data flow or relationships.
- **C — Practical demonstration:** show a real command, code sample, terminal output or operational procedure.

Choose the category that best serves the learning goal. Do not use a category merely for variety.

### 3. Define one primary idea
Every screen must have one dominant instructional idea. State it in one concise sentence.
If a screen needs several unrelated messages, split it or simplify it.

### 4. Specify visual evidence
For diagrams and demonstrations:
- name the actors, components, boundaries, inputs and outputs;
- describe direction and sequence accurately;
- identify labels that are essential;
- distinguish real technical artifacts from illustrative abstractions;
- map the visual to the source-backed technical explanation.

Do not invent protocol steps, packet fields, commands or outputs.

### 5. Plan timing and motion
- Use narration cue timing from `timeline.json`.
- Specify what enters, changes or moves and why.
- Prefer purposeful, restrained motion.
- Avoid motion that distracts from technical relationships.
- Do not create flashing or rapid repetitive effects.
- Keep key information visible long enough to read.

### 6. Vary visual composition thoughtfully
Use the approved design language while varying geometry and relevant artifacts across scenes and episodes. Do not repeat the same layout mechanically. Variation must support the content, not become decoration.

### 7. Validate against the design standard
Apply the professional design skill and its screen recipes. Preserve its canvas, typography, colour roles, margins, banned visuals and component rules. Do not create a parallel design system.

### 8. Produce the storyboard
Use the exact repository schema. Every narration cue must be accounted for, including cues intentionally sharing a screen. Identify screen ID, cue ID, category and primary idea, plus the supported visual/motion notes.

## Output contract
Create `src/episodes/<ep>/storyboard.json` using the existing schema. Include:
- one row per narration cue;
- screen identifier;
- category A/B/C;
- one primary idea;
- relevant screen recipe or component;
- timing/motion notes in supported fields.

If the schema cannot represent a necessary note, put it in a companion planning note rather than adding unsupported JSON properties.

## Quality checklist
- [ ] Every cue is represented.
- [ ] Every screen has one clear primary idea.
- [ ] Category is appropriate.
- [ ] Visual explains rather than merely repeats narration.
- [ ] Technical flow and relationships are correct.
- [ ] Demonstrations are real or clearly labelled illustrative.
- [ ] Timing follows the narration timeline.
- [ ] Motion is purposeful and restrained.
- [ ] Approved visual design rules are followed.
- [ ] Composition varies without breaking visual identity.

## Boundaries
- Do not rewrite approved narration.
- Do not build or edit Remotion scene code.
- Do not invent new screen categories or visual styles.
- Do not use generated photorealistic B-roll or synthetic personas.
- Do not approve scenes; hand off to the scene-builder and then visual review.
