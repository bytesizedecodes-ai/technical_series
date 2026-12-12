---
name: youtube-thumbnail-and-title
description: Create accurate, compelling YouTube episode titles and thumbnail text while preserving the approved series thumbnail template. Use in Pass 1, after the episode topic and teaching scope are known; both are approved with the scenes at Gate 2.
when_to_use: Use in Pass 1, while the script is written, to choose the thumbnail title lines in src/episodes/<ep>/meta.json, render them with `npm run thumbnail -- <ep>` and propose the YouTube title — both are approved with the scenes at Gate 2; and whenever a thumbnail or title is revised or reviewed. The frame itself never changes: references/thumbnail-template.md is its authority.
---

# YouTube Thumbnail and Title

## Objective
Create a truthful, clear and compelling title/thumbnail pairing that communicates the episode's value without exaggeration. Preserve the established series thumbnail design exactly.

**The template is fixed and this repository already implements it.** The authority for the frame, the three
things that change, the measurements, the commands and the review checklist is
[references/thumbnail-template.md](references/thumbnail-template.md) (it lived in the `technical-video` skill
until 2026-12-12). `src/Thumbnail.tsx` draws it and `scripts/thumbnail.mjs` feeds it from `meta.json`.
Nothing on this page relaxes a rule there.

## Activation
Use when preparing the episode title and thumbnail in Pass 1, and when revising them for Gate 2 or after Suren's word. This skill may be invoked independently to review metadata, but must not change the global thumbnail design.

## Required inputs
- `build/<ep>/episode-brief.md`, and the episode's row in `docs/curriculum/cryptography.md` (title, hook, artifact);
- the script as drafted — the thumbnail title is written with the script, must be true to it and is spelled
  as its captions spell it;
- `src/episodes/<ep>/meta.json` (its fields are in the output contract below);
- `docs/artwork/thumbnail-template.png`, the reference picture;
- [references/thumbnail-template.md](references/thumbnail-template.md) and
  [references/title-guidelines.md](references/title-guidelines.md);
- `AGENTS.md`.

## Three different titles — do not confuse them

| Title | Where it lives | Set by |
| --- | --- | --- |
| The episode title | `src/episodes/<ep>/script.json` → `title` (also the fallback name of the master file) | `technical-instructional-script`; for the slate's episodes it is the slate row's title |
| The thumbnail title | `src/episodes/<ep>/meta.json` → `thumbnail`: one to three short lines | this skill; approved at Gate 2 |
| The YouTube upload title | `build/<ep>/youtube/package.md`, section 1: the one to use and two alternatives, under 60 characters | proposed here beside the thumbnail and recorded in the brief, approved with the scenes at Gate 2, written into the package by `youtube-publishing-and-monetization` in Pass 3 |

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

Choose one recommended title and explain briefly why it best represents the episode. Measure every title's
length (`.length`) and print it beside the title: under 60 characters is counted, never counted by eye —
Episode 1's three counts were each off by one.

### 3. Create thumbnail wording
- Use the existing template and its exact layout rules.
- Keep wording short and legible at small display sizes.
- The title and thumbnail should complement, not simply duplicate, each other.
- Change exactly the three fields the template allows: the course number, the title lines and the episode number.
- Do not add illustrations, faces, icons, logos, gradients, decorative backgrounds or generated imagery where the established template prohibits them.
- The numbers, all from the reference: one to three lines in capitals, **about 14 characters on the longest
  line** — the title takes the largest size at which its longest line fits, so shorten, never shrink; the
  last line is the blue one and carries the keyword; break the lines where a viewer would breathe and never
  leave one short word alone on a line. **It is a thumbnail title, not the episode title**: episode titles
  are too long for the frame.
- The thumbnail is **typeset in code, never made with an image model**, and the reference PNG is never used
  as a background to paste text on: a misspelled thumbnail is the most visible mistake a channel can make.
- The anti-repetition rule is for scenes: scene geometry must vary from episode to episode, the thumbnail
  frame must not. A viewer should recognise the series from the thumbnail alone.

### 4. Validate the pairing
Check that:
- title and thumbnail describe the same episode;
- wording is understandable to the target audience;
- no technical ambiguity or false promise is introduced;
- thumbnail text fits the existing template without reducing type size;
- the result remains recognisably part of the series.

### 5. Render using the existing pipeline
Use the repository's established command and schema. Do not create an alternative thumbnail renderer or modify shared template code for a single episode.

- `npm run thumbnail -- <ep>` writes `thumbnail.png` into the episode's upload folder
  (`out/course-<level>/<module>.episode<number>/`, named by `scripts/deliver.mjs`) — a 3840×2160 PNG, the size YouTube asks for.
- `npm run render -- <ep>` makes it again after the film, and stops at once, before the long render, when
  the thumbnail title is missing.
- The Gate 2 report shows it with the scenes (`AGENTS.md`); Suren approves it there.

## Output contract
- `src/episodes/<ep>/meta.json`: write `thumbnail` (and `slug`, when a file name of its own is wanted);
  `course`, `level` and `number` must already be there. **No other field is added — there is no title
  field, and nothing reads one.** The file's fields:

  | Field | Read by | For |
  | --- | --- | --- |
  | `course` | `scripts/thumbnail.mjs` | the curriculum file whose `Course N — …` headings give the course list |
  | `level`, `number` | `scripts/thumbnail.mjs` | the `COURSE N` and `EPISODE NN` badges |
  | `thumbnail` | `scripts/thumbnail.mjs` | the title lines: one to three, the last one blue |
  | `slug` | `scripts/render.mjs` | the master's file name; without it the script's title is used |
  | `youtube_url` | Patchbay | set by Suren's word after he uploads; marks the episode published |

  `npm run thumbnail` and `npm run render` both stop when `level`, `number` or `thumbnail` is missing.
  Patchbay places an episode by `meta.json`; without it, it matches the script's title against the plan,
  then the course reference on the third line of `sources.md`.
- `thumbnail.png` in the episode's upload folder, rendered with `npm run thumbnail -- <ep>`.
- In the brief's *Episode identity*: the recommended YouTube title with its alternatives, marked as
  proposed. The Gate 2 report shows the thumbnail image, its wording and that title; when Suren approves
  them there, the title is carried into the package in Pass 3.
- Preserve the existing template and file naming conventions.

## Quality checklist
- [ ] Title accurately reflects the actual learning outcomes.
- [ ] No clickbait or unsupported promise.
- [ ] Thumbnail wording is concise and legible.
- [ ] Title and thumbnail complement one another.
- [ ] Existing template, typography and colour rules are unchanged.
- [ ] No image-generation or decorative additions violate project rules.
- [ ] Thumbnail is reviewed at small display size.
- [ ] Gate 2 approval is obtained before treating title/thumbnail as final.

The frame's own checklist — looked at full size and at about 320 px wide, nothing different from
`docs/artwork/thumbnail-template.png` but the three fields, the numbers matching `meta.json` and the
curriculum row, a 3840×2160 PNG under 50 MB — is the *Review* section of
[references/thumbnail-template.md](references/thumbnail-template.md). Run it before the thumbnail is
presented at Gate 2, and again on the file `npm run render` makes (`technical-video-render-and-verify`).

## Boundaries
- Do not redesign the series thumbnail.
- Do not change global design tokens or `src/Thumbnail.tsx` unless explicitly approved.
- Do not generate or source an illustrative image for the thumbnail.
- Do not claim YouTube search ranking or performance outcomes can be guaranteed.
- Do not approve the title or thumbnail on the user's behalf.
