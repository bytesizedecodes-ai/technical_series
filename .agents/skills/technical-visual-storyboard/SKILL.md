---
name: technical-visual-storyboard
description: Convert built narration cues into a cue-by-cue visual plan, choosing concept, technical-diagram or practical-demonstration screens with one clear visual idea per screen. Use after narration and timeline generation, before building Remotion scenes.
when_to_use: Use in Pass 2, after the script review and after `npm run voice` has written timeline.json, to write src/episodes/<ep>/storyboard.json — always before any scene is built. The design rules it must follow are professional-technical-video-design's; this skill owns the procedure and the file's exact shape.
---

# Technical Visual Storyboard

## Objective
Translate what the viewer hears into a visual explanation that improves comprehension. A storyboard is not a list of decorative images or a literal transcription of narration.

**Every visual rule is `professional-technical-video-design`'s** — [its SKILL.md](../professional-technical-video-design/SKILL.md),
its [references/screen-recipes.md](../professional-technical-video-design/references/screen-recipes.md) and its
[references/quality-checklist.md](../professional-technical-video-design/references/quality-checklist.md). The canvas, the type, the five
colour roles, the three categories, one idea per screen, the banned visuals: this page repeats none of them,
it only says how the storyboard is written. **The storyboard comes first.** Episode 0's first screens were built
with no written plan of what each cue's picture should carry, and every scene had to be rebuilt: no scene is
written before `storyboard.json` exists.

## Activation
Use after the script has passed the script review and narration/timeline are available. It must precede scene implementation.

## Required inputs
- the reviewed script and narration cue identifiers;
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
Use the project's established categories — as the design skill defines them (its *The three screen categories* is the authority; these lines are only a reminder):
- **A — Concept explanation:** define, compare or clarify an idea.
- **B — Technical diagram:** show architecture, sequence, protocol, data flow or relationships. A three-column comparison (`Table`) and a numbered process (`Steps`) are diagrams too.
- **C — Practical demonstration:** show a real command, code sample, terminal output or operational procedure.

Choose the category that best serves the learning goal. Do not use a category merely for variety. Let the subject decide the number of screens and the mix — never assume an episode needs a given number (ep05, a healthy mix: 39 screens for 75 cues, 35 of concept, 17 of diagram, 23 of demonstration).

### 3. Define one primary idea
Every screen must have one dominant instructional idea. State it in one concise sentence — the design check allows the idea **16 words at most**.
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
- The design skill's timing rules apply and are checked in review: a reveal is timed `at("cue") + offset`, the
  offset being when the narration says the words (roughly 2.6 words per second at the approved pace); **every
  landmark of a cue lands before 85% of it** (the review frames are cut there, so a later reveal is invisible
  in review); a screen on for under five seconds is a flash and the design check refuses it.

### 6. Vary visual composition thoughtfully
Use the approved design language while varying geometry and relevant artifacts across scenes and episodes. Do not repeat the same layout mechanically. Variation must support the content, not become decoration. Scene geometry differs from the previous episode of the same course: it is what keeps YouTube from reading the series as templated (the monetization reference of `youtube-publishing-and-monetization`), while the visual language stays identical.

### 7. Validate against the design standard
Apply the professional design skill and its screen recipes. Preserve its canvas, typography, colour roles, margins, banned visuals and component rules. Do not create a parallel design system.

### 8. Produce the storyboard
Use the exact repository schema. Every narration cue must be accounted for, including cues intentionally sharing a screen. Identify screen ID, cue ID, category and primary idea, plus the supported visual/motion notes.

## The storyboard file

`src/episodes/<ep>/storyboard.json` has exactly this shape (ep05 is the reference):

```json
{
  "ep": "ep05",
  "note": "One sentence saying what the file is.",
  "screens": [
    { "id": "count", "scene": "wiretap", "category": "C", "layout": "terminal · two results", "title": "Search the whole recording for the password" }
  ],
  "cues": [
    { "cue": "count", "screen": "count", "idea": "The password appears once on the plain line, zero times on the secure one." }
  ]
}
```

- `screens` — one entry per screen: its `id`; the `scene` it belongs to (a scene id in `script.json`); its
  `category`, `A`, `B` or `C`; a free-text `layout` naming the recipe in the design skill's screen-recipes
  terms; and the screen's `title`, its one-sentence heading.
- `cues` — **one row per narration cue**: the cue id, the screen it belongs to, and the one `idea` the picture
  carries at that cue. Consecutive cues may share a screen; no cue is left without a row.

`npm run typecheck` (`scripts/design-check.mjs`) fails the episode when:
- a cue has no row, a row names a screen that is not declared, or a row's cue is not a cue in `script.json`;
- an idea is empty or longer than **16 words**;
- a screen has no category `A`, `B` or `C`, or is declared for a scene that does not exist;
- the scenes declare a different number of `<Screen>` blocks than the storyboard has screens (once the scenes exist);
- a screen is on for less than **five seconds** — a flash;
- a `title`, `idea` or `layout` carries something personal or a placeholder.

## Output contract
Create `src/episodes/<ep>/storyboard.json` in the exact shape under *The storyboard file*: a `screens` list (id, scene, category, layout, title) and a `cues` list with one row per narration cue (cue, screen, idea). The `layout` names the screen recipe; timing and motion notes the schema cannot hold go in a companion planning note, never in an unsupported JSON property.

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
- Do not approve scenes; hand off to the scene-builder and then visual review (`technical-remotion-scene-builder`, then `technical-video-visual-review`). Gate 2 is Suren's (`AGENTS.md`).
