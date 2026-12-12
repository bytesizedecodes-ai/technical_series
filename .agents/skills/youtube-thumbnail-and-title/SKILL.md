---
name: youtube-thumbnail-and-title
description: Create accurate, compelling YouTube episode titles and thumbnail text while preserving the approved series thumbnail template. Use during Gate 1 preparation after the episode topic and teaching scope are known.
---

# YouTube Thumbnail and Title

## Objective
Create a truthful, clear and compelling title/thumbnail pairing that communicates the episode's value without exaggeration. Preserve the established series thumbnail design exactly.

## Activation
Use when preparing or revising the episode title and thumbnail for Gate 1. This skill may be invoked independently to review metadata, but must not change the global thumbnail design.

## Required inputs
- episode brief;
- current curriculum and course identity;
- draft or approved script, if available;
- `src/episodes/<ep>/meta.json` schema;
- `docs/artwork/thumbnail-template.png`;
- `src/Thumbnail.tsx` and existing thumbnail instructions;
- `AGENTS.md` and existing thumbnail reference files.

## Workflow

### 1. Understand the episode promise
- Identify the central learning outcome and the most distinctive concept.
- Ensure the title accurately describes what the episode actually teaches.
- Avoid promising a tutorial, demonstration, certification outcome or advanced treatment unless it is present.

### 2. Create title options
Provide 3–5 concise options where useful. Prefer clear technical language and a specific viewer benefit.
Avoid:
- clickbait, fear-based claims and exaggerated certainty;
- keyword stuffing;
- vague titles such as “Everything About…”;
- claims that the episode makes a technology unbreakable, foolproof or completely secure.

Choose one recommended title and explain briefly why it best represents the episode.

### 3. Create thumbnail wording
- Use the existing template and its exact layout rules.
- Keep wording short and legible at small display sizes.
- The title and thumbnail should complement, not simply duplicate, each other.
- Change only fields the existing template allows, such as course number, title lines and episode number.
- Do not add illustrations, faces, icons, logos, gradients, decorative backgrounds or generated imagery where the established template prohibits them.

### 4. Validate the pairing
Check that:
- title and thumbnail describe the same episode;
- wording is understandable to the target audience;
- no technical ambiguity or false promise is introduced;
- thumbnail text fits the existing template without reducing type size;
- the result remains recognisably part of the series.

### 5. Render using the existing pipeline
Use the repository's established command and schema. Do not create an alternative thumbnail renderer or modify shared template code for a single episode.

## Output contract
- Update only the approved title fields in `src/episodes/<ep>/meta.json`.
- Render the thumbnail using the existing project command.
- Provide title alternatives, recommended title, thumbnail wording and a short validation note.
- Preserve the existing template and file naming conventions.

## Quality checklist
- [ ] Title accurately reflects the actual learning outcomes.
- [ ] No clickbait or unsupported promise.
- [ ] Thumbnail wording is concise and legible.
- [ ] Title and thumbnail complement one another.
- [ ] Existing template, typography and colour rules are unchanged.
- [ ] No image-generation or decorative additions violate project rules.
- [ ] Thumbnail is reviewed at small display size.
- [ ] Gate 1 approval is obtained before treating title/thumbnail as final.

## Boundaries
- Do not redesign the series thumbnail.
- Do not change global design tokens or `src/Thumbnail.tsx` unless explicitly approved.
- Do not generate or source an illustrative image for the thumbnail.
- Do not claim YouTube search ranking or performance outcomes can be guaranteed.
- Do not approve the title or thumbnail on the user's behalf.
