---
name: technical-remotion-scene-builder
description: Implement the technical storyboard as code-rendered Remotion scenes using the repository's shared components and design system. Use after storyboard preparation and before scene review.
when_to_use: Use in Pass 2, after timeline.json and storyboard.json exist, to build src/episodes/<ep>/scenes/*.tsx, Scenes.tsx, Explainer.tsx and the Root.tsx registration from the shared components — and to add a new episode's files. The look of every screen is professional-technical-video-design's; this skill owns how an episode is wired in code.
---

# Technical Remotion Scene Builder

## Objective
Implement the approved storyboard as accurate, readable and well-timed Remotion scenes. Build from the repository's shared components rather than introducing one-off visual systems.

**What a screen looks like is `professional-technical-video-design`'s** — [its SKILL.md](../professional-technical-video-design/SKILL.md),
its [references/screen-recipes.md](../professional-technical-video-design/references/screen-recipes.md) and its
[references/quality-checklist.md](../professional-technical-video-design/references/quality-checklist.md). Read it before writing a scene.
This page and [references/episode-wiring.md](references/episode-wiring.md) own the other half: how an episode
is wired in Remotion, its TypeScript conventions, its copied artifacts and how a new episode's files are
made. Those instructions lived in the `technical-video` skill until 2026-12-12.

## Activation
Use after:
- the script review has passed (`npm run script -- <ep>` prints `PROBLEMS: none`);
- narration and `timeline.json` generation;
- storyboard completion.

Scene work is presented for Gate 2 approval. Never treat code compilation as approval.

## Required inputs
- `storyboard.json`;
- the reviewed script and `timeline.json`;
- `professional-technical-video-design/SKILL.md`;
- the design skill's [references/screen-recipes.md](../professional-technical-video-design/references/screen-recipes.md) and [references/quality-checklist.md](../professional-technical-video-design/references/quality-checklist.md);
- `src/theme.ts` and `src/components/`;
- nearby episode implementation patterns;
- `AGENTS.md` and repository development commands.

## Workflow

### 1. Inspect before coding
- Read the existing episode structure and shared components.
- Confirm component APIs and animation helpers from source code.
- Inspect the exact storyboard schema and cue identifiers.
- Identify reusable components before proposing a new component.
- Do not assume APIs based on memory or examples from another repository.

### 2. Map storyboard to components
Use existing components for:
- screen frame and typography;
- takeaways, warnings, definitions, figures and quotations;
- diagrams, nodes, arrows, markers, steps and tables;
- code, terminal and listing displays;
- progress and motion helpers.

If a genuinely reusable component is missing, propose it as a shared component and explain why it is needed. Do not create an episode-specific duplicate without reason.

### 3. Implement scenes
- Create **one scene file per scene** under `src/episodes/<ep>/scenes/`, registered by scene id in `Scenes.tsx`; a scene file holds as many screens (`<Screen>` inside a `Show`) as its cues need.
- Synchronise scene timing with `at("cue")` and the generated `timeline.json`. The wiring values — a scene's `pre`, the 0.22 s cross-fades, `Show`'s 0.3 s, the last scene running to `Math.ceil(EP.duration * fps)` — are in [references/episode-wiring.md](references/episode-wiring.md).
- Register scenes and composition using existing patterns (`Scenes.tsx`, `Explainer.tsx`, `src/Root.tsx`).
- Ensure all essential text is readable at 1920×1080.
- The frame, the type scale, the five colour roles, the two typefaces (Inter; IBM Plex Mono for code, commands, bytes and addresses) and the permitted backgrounds and effects are the design skill's, and the tokens in `src/theme.ts` carry them: a scene never writes a hex colour or a font size of its own.

### 4. Implement motion with purpose
- Motion should reveal sequence, causality, state change or focus.
- Prefer restrained transitions and clear holds.
- Avoid bouncy pop-ins, flashing, decorative movement and constant motion.
- Ensure a screen remains understandable when paused.
- Respect cue timing and the narration's natural pace.

### 5. Protect technical accuracy
- Build diagrams from the approved storyboard and research.
- Preserve actor roles, arrow direction, protocol sequence, labels and trust boundaries.
- Do not simplify in a way that changes the technical meaning.
- If the storyboard is ambiguous or appears wrong, stop and request clarification rather than inventing a mechanism.
- **On-screen artifacts are copied, never typed.** Wire dumps, command lines, outputs, file listings and quotations come from the recorded artifact through a data module (`src/episodes/<ep>/wire.ts`) or the real file, and the copy is proved against the source; each proof is written to fit the artifact. How it is done is in [references/episode-wiring.md](references/episode-wiring.md). (Episode 0: a check the artifact could not meet, and a column sliced one character short.)
- The layout habits Episode 0 paid for, all rules of the design skill (*One idea per screen* and the screen recipes): the first cue of a scene must not open on a half-empty frame — the heading and the main object are there from the start; a list that grows cue by cue is pinned with a fixed top, never vertically centred; a label never drops below its mono line; a script listing never wraps into an orphaned word; a highlight too faint to see gets an underline too.
- **Every screen carries a picture** from the series library (`src/components/Art.tsx`; the list is the design skill's [references/image-library.md](../professional-technical-video-design/references/image-library.md)), exactly the ones its storyboard row lists in `art`: `<Pic t from name x y size tone>` for a picture that arrives, `<Art …>` for one that is there from the start, `pictureRow(count, size, gap)` for a centred row, a `Caption` of two to six words centred under a picture, an `Arrow` between the pictures of a row. A picture never hides another one (a sign laid over its subject is the one exception, at the same `x`, `y` and `size`), and a caption never lies across a picture: both were found in the frame review of Episode 1's recreation. The words beside the pictures come to at most 40 of the episode's own on a screen; a real artifact — a command, an output, a file's bytes, a quoted source — stays as recorded in its `Window`, `Dump`, `Quote` or `Gloss`. A picture the library lacks is added to the library first (the design skill's *Adding a picture*), never drawn inside a scene, and never made with an image model or an image tool.
- The habits Episode 1 paid for, in [references/episode-wiring.md](references/episode-wiring.md): a tint goes under the text it marks, never over it; every screen is written out, because the design check counts literal `<Screen>` tags; the *n*-th word of a command is counted from the string; two headings that change at the same position do it one after the other, not together at a scene change; a component's options are read from its source (`Tag` has no right alignment, `Arrow` has no off-centre label) before a scene relies on them.

### 6. Validate implementation
Run `npm run typecheck` — the TypeScript check and the design check. Resolve all its errors before a single frame is rendered.
Generate review stills with `npm run still -- <ep> --tag v<N>`; the procedure — the 85 % cut, the `-extra` tag, fresh filenames — is `technical-video-visual-review`'s.
Do not use stale screenshots as evidence of the latest build: read every frame at a fresh filename, because the same path can show an older image.

### 7. Prepare Gate 2 review
Provide the episode preview/review frames and a concise report:
- screens built;
- cue coverage;
- checks run;
- known issues;
- changes from storyboard, with reasons;
- the script review's record from the brief (section 11): its findings, its fixes, what is open;
- the thumbnail image (`thumbnail.png` in the episode's upload folder) and the proposed YouTube title — since the script gate was
  retired on 2026-12-12, Gate 2 is where Suren first sees both.

Say that ZCode cannot hear the track, and what to listen for.

## Output contract
Use the established episode files:
- `src/episodes/<ep>/scenes/`;
- `Scenes.tsx`;
- `Explainer.tsx`;
- `src/Root.tsx` composition registration;
- review stills and manifest under `out/stills/<ep>/<tag>/`.

Do not change unrelated episodes or shared design rules unless explicitly approved.

## Adding a new episode
1. Create `src/episodes/<ep>/`'s `Scenes.tsx`, `Explainer.tsx` and `scenes/` from the newest episode's files
   (ep03, the first with a picture on every screen) — `script.json`, `timeline.json` and `storyboard.json`
   already exist from Pass 1 and the start of Pass 2. The scenes are built from the shared components in
   `src/components/` (`Screen`, `Show`, `Pic`, `Caption`, `Takeaway`, `Quote`, `Node`, `Arrow`, `Table`,
   `Window`, `Terminal`) and from nothing else.
2. Register the composition in `src/Root.tsx` under the episode id — `1920x1080`, `30 fps`, its length from the
   episode's own metadata.
3. `src/episodes/<ep>/meta.json` places the episode in a course (`course`, `level`, `number`) and carries the
   thumbnail title; `npm run thumbnail` and `npm run render` both stop without it (`youtube-thumbnail-and-title`).
4. A need the components do not meet is a new component in `src/components/`, never a one-off style in a scene
   (the design skill's *Adding a component*).
5. The retired ep01 (archived in git history and `~/Documents/technical-series-archive/`) remains a reference
   for protocol content; its `Inspector.tsx` primitives are superseded and are not for new screens.

## Quality checklist
- [ ] Every storyboard screen is implemented.
- [ ] All cue IDs and timing references resolve.
- [ ] Shared components are used appropriately.
- [ ] Typecheck and design check pass.
- [ ] Type floor and frame margins are respected.
- [ ] Diagrams preserve technical meaning.
- [ ] No prohibited visuals or personal/repository information appear.
- [ ] Motion is purposeful and non-flashing.
- [ ] Latest review stills are generated and inspected.
- [ ] Every screen carries a picture from the library, listed in its storyboard row, and no caption lies across one.
- [ ] The last scene's `Sequence` runs to `Math.ceil(EP.duration * fps)`, so the sources screen holds to the fade.
- [ ] Every defaulted parameter has its type written, and `npm run typecheck` reports no unused name.
- [ ] On-screen artifacts are copied from the recorded files, and each copy is proved.
- [ ] Gate 2 review is presented to the user.

## Boundaries
- Do not alter the script, the narration or the storyboard to make a screen easier: a change in what is said
  goes back to `technical-instructional-script` and into the brief's review record.
- Do not change global design tokens or thumbnail template.
- Do not add external dependencies or modify Patchbay.
- Do not use AI-generated B-roll or synthetic personas.
- Do not render/publish the final master as a substitute for Gate 2.
- Do not approve your own scenes.
