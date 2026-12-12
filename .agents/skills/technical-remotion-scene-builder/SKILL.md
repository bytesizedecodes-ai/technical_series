---
name: technical-remotion-scene-builder
description: Implement an approved technical storyboard as code-rendered Remotion scenes using the repository's shared components and design system. Use after storyboard preparation and before scene review.
---

# Technical Remotion Scene Builder

## Objective
Implement the approved storyboard as accurate, readable and well-timed Remotion scenes. Build from the repository's shared components rather than introducing one-off visual systems.

## Activation
Use after:
- Gate 1 script approval;
- narration and `timeline.json` generation;
- storyboard completion.

Scene work is presented for Gate 2 approval. Never treat code compilation as approval.

## Required inputs
- approved `storyboard.json`;
- approved script and `timeline.json`;
- `professional-technical-video-design/SKILL.md`;
- `screen-recipes.md` and quality checklist;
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
- Create one scene file per logical screen or scene, following the repository convention.
- Synchronise scene timing with `at("cue")` and generated `timeline.json`.
- Register scenes and composition using existing patterns.
- Keep text and diagrams within the approved frame and type scale.
- Ensure all essential text is readable at 1920×1080.
- Use the exact five semantic colour roles from the design system.
- Use Inter for screen text and IBM Plex Mono for code/commands/bytes/addresses as currently specified.
- Keep backgrounds and visual effects within the approved design standard.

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

### 6. Validate implementation
Run the repository's typecheck/design check. Resolve all relevant errors.
Generate review stills using the established command and a fresh tag.
Do not use stale screenshots as evidence of the latest build.

### 7. Prepare Gate 2 review
Provide the episode preview/review frames and a concise report:
- screens built;
- cue coverage;
- checks run;
- known issues;
- changes from storyboard, with reasons.

## Output contract
Use the established episode files:
- `src/episodes/<ep>/scenes/`;
- `Scenes.tsx`;
- `Explainer.tsx`;
- `src/Root.tsx` composition registration;
- review stills and manifest under `out/stills/<ep>/<tag>/`.

Do not change unrelated episodes or shared design rules unless explicitly approved.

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
- [ ] Gate 2 review is presented to the user.

## Boundaries
- Do not alter approved script, voice or storyboard without permission.
- Do not change global design tokens or thumbnail template.
- Do not add external dependencies or modify Patchbay.
- Do not use AI-generated B-roll or synthetic personas.
- Do not render/publish the final master as a substitute for Gate 2.
- Do not approve your own scenes.
