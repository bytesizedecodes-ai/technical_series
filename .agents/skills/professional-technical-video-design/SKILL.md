---
name: professional-technical-video-design
description: The global visual design standard for every screen of every course and episode of this video platform — storyboards, scene design, screen generation, visual edits and the pre-render quality check. Use whenever a screen, scene, storyboard, diagram, terminal, layout or frame is designed, written, changed or reviewed, in any episode or course, and whenever someone asks whether the videos look professional, readable or consistent.
when_to_use: Use before writing or changing any scene (Scenes.tsx, scenes/*.tsx), when writing or revising an episode's storyboard.json, when reviewing stills or the master, and when a shared component in src/components or a token in src/theme.ts is added or changed.
---

# Professional Technical Video Design

The design standard of the platform. It turns a narration into screens that look like engineering training
material made by an experienced presentation designer: minimal, professional, clean, consistent, technically
accurate, readable at 1080p — and nothing like a generated slide deck. It applies to every course, every
episode and every project built on this repository.

The standard is more than this document. Three things carry it, and they are kept in agreement:

- **The tokens and components in code** — `src/theme.ts` and `src/components/` — so a screen cannot drift far
  from the standard by accident.
- **The storyboard** — `src/episodes/<ep>/storyboard.json` — one row per cue: its screen, its category and
  the one idea it carries.
- **The quality gate** — `npm run typecheck` (it runs `scripts/design-check.mjs`) and the frame review
  against [references/quality-checklist.md](references/quality-checklist.md).

Production — research, narration, rendering, the upload package — is the ten specialised skills under
`.agents/skills/`, routed by the `technical-video` skill. This skill owns what the viewer sees. Layouts,
measurements and every component's props are in
[references/screen-recipes.md](references/screen-recipes.md); read it when writing scenes.

## What a professional screen is

Judge every screen as a presentation designer would, before any rule below:

- **It teaches one thing.** A viewer can say what the screen was about after one glance.
- **It can be read without pausing.** At normal speed, on a phone, the heading and the key element are read
  before the picture changes.
- **It would not embarrass an engineer.** Names, commands, numbers and diagrams are right, and copied from a
  real artifact whenever one exists.
- **It is quiet.** White space, one accent of colour where the meaning is, and nothing else. If an element
  does not teach, it is decoration and it goes.
- **It shows before it says.** Every screen carries at least one picture drawn in code from the series
  library, and few words: a viewer who reads nothing still sees what the screen is about.

What makes output look generated, and is therefore banned: grids, dot patterns, textured or glowing
backgrounds, decorative gradients, tiny type everywhere, paragraphs on a screen, every element in its own
card, emoji and cartoon icons (the library's line pictures are not cartoons: one line weight and the five
colour roles), pill badges, bouncy pop-ins, watermarks, neon "hacker" styling, several accent colours with no
meaning, and the same slide layout repeated whatever the content.

## The frame every screen sits in

Set once in `src/theme.ts` (`C`, `T`, `L`, `F`); scenes never write a hex colour or a size of their own.

**Canvas.** Plain white `#FFFFFF`. Light grey `#F4F6F9` for terminal and code bodies and table header stripes.
No grid, texture, gradient or glow.

**Margins.** 96 px on each side, so content occupies x = 96 … 1824. Section label at y = 56 (the chapter, in
blue); the heading at y = 98; the picture starts at y ≈ 236 under a one-line heading, ≈ 296 under two lines,
and ends by y = 1000. A 4 px progress bar sits at the very bottom and nothing else is on every screen.

**Type.** Inter for everything except code; IBM Plex Mono for commands, bytes, addresses and protocol names.

| Role | px at 1920×1080 | Used for |
| --- | --- | --- |
| `T.display` | 76 | one number, or one short line that is the whole message |
| `T.h1` | 56 (48–64) | the heading of a screen: one sentence, at most two lines |
| `T.h2` | 40 (36–44) | a secondary heading; a quoted source |
| `T.body` | 32 (28–36) | body text |
| `T.label` | 24 (24–30) | diagram labels, window titles, table headers, captions |
| `T.code` | 26 (24–30) | terminal and code |
| `T.small` | 22 | the floor: source citations and footnotes only |

Never shrink type to fit more on a screen — simplify the screen. A terminal line longer than its window wraps
at a space, as a terminal wraps it. The mono face is 0.6 em to a character: `monoWidth(text, size)` says
whether a line fits before it is shown.

**Colour is meaning.** Five roles, and nothing else appears on screen:

| Role | Token | Means |
| --- | --- | --- |
| Navy (primary) | `C.navy` | headings, the thing itself |
| Charcoal (secondary) | `C.charcoal`, `C.body` | body text; `C.muted` for secondary text; `C.line` for rules |
| Blue | `C.accent` (+`Tint`, `Soft`, `Ink`) | information: the element the narration is on, the active step |
| Red | `C.danger` (+`Tint`, `Soft`, `Ink`) | warning, an exposed or insecure state, the attacker |
| Green | `C.success` (+`Tint`, `Soft`, `Ink`) | a protected or successful state |

Green only when the data is protected; red when it is exposed. A `200 OK` for a file anyone can fetch is not
a success: it stays neutral and the warning beside it carries the red.

## The three screen categories

Every screen declares one category on its `<Screen category="A" | "B" | "C">` and in the storyboard.

**A — Concept explanation.** One concept, clearly. A large heading, a short explanation, at most three key
points or one quoted source, and — where the episode has one — a single takeaway, warning or success block.
Much white space. For "what is X", definitions, laws and standards in their own words, figures.

**B — Technical diagram.** Relationships, architecture, workflow. Labelled parts, one kind of arrow, few
crossing lines, reading left to right or top to bottom. A solid arrow is a path; a dashed red arrow is the
attacker. Keep a diagram to about six parts: break a larger architecture into several screens, one idea each.
A three-column comparison is a diagram too (`Table`), as is a numbered process (`Steps`).

**C — Practical demonstration.** A real operation. A large terminal or dump window, the lines of the current
step only, the important command or output highlighted, and one statement of what to observe. Never code too
small to read, and never the whole scrollback when one step is being taught.

Let the subject decide the number of screens and the mix of categories; never assume an episode needs a given
number. An episode that explains, draws and demonstrates (ep05: 39 screens, 35 cues of concept, 17 of diagram,
23 of demonstration) is healthy; forty identical statement screens are not.

## Every screen carries a picture

Suren's rule (2026-12-12, on the first build of Course 1 · Episode 1 — "i see too much fo words, no images
reused int he screns… images shuld be created and re used across the 4 coruses we palnned… images creation is
must for easy understanding"): image creation is mandatory, and the pictures are one library shared by all
four courses.

- **Every screen draws at least one picture.** The picture is the subject of the screen; the words name it.
  A screen of words alone is not built, whatever its category.
- **The pictures are drawn in code** — SVG in React, in `src/components/Art.tsx` — from the design tokens:
  the same navy line, the same five colour roles as everything else. Suren's word on the method (the same
  day): "i dont want you to crate images using mcp… simple computer image can be generate din html screen u
  create right". So: no image-generation tool or model, no photographs, no icon packs mixed in (three Lucide
  outlines are redrawn to the library's line weight), no emoji.
- **One library, reused.** A thing has one picture in the whole series: the locked file is always `cipher`,
  the key always `key`, the attacker always `person` in red. A later course uses the pictures it has and
  adds what it needs; it never redraws a thing that already has a picture. The list, with what each picture
  means, is [references/image-library.md](references/image-library.md); `npm run art` renders all of them to
  `docs/artwork/image-library.png` — look at that sheet before adding a picture.
- **Colour is meaning here too.** `tone` is the role of the thing shown: `info` (blue) for what the narration
  is on, `warning` (red) for an exposed or broken thing, `success` (green) for a protected one, `muted` (grey)
  for a part that is not there yet or has been left behind, `plain` (navy) otherwise.
- **Few words.** The episode's own words on a screen — heading, captions, labels, one sentence — come to at
  most **40**. What a real artifact holds is not counted and is not replaced by a picture: a command, its
  output, a file's bytes and a quoted source stay exactly as recorded (`Window`, `Dump`, `Quote`, `Gloss`). A
  screen whose subject is a document — a source list, a quoted passage — is marked `prose` and is exempt. The
  design check counts, screen by screen (`node scripts/screen-words.mjs <ep>` prints the counts).
- **Captions name pictures.** A caption is two to six words, centred under its picture (`Caption`), in the
  picture's colour role. It never sits on a picture and never runs to the frame's edge: check both in the
  review frames.

**Placing pictures.** `<Art name x y size tone>` is one picture (a square; `x` defaults to the centre of the
frame). `<Pic t from out …>` is a picture that arrives, with the system's fade and rise. `pictureRow(count,
size, gap)` gives the `lefts` and `centres` of a centred row in the 96…1824 band. Between two pictures of a
row, an `Arrow` from `left + size + 24` to the next `left − 24`, with the picture of the step over it. A
picture that is not in a row is placed by hand, and its caption is given a box that clears every other
element. Three sizes carry most screens: 240–320 for a row, 380–480 for a pair, 560+ for one subject.

**Adding a picture** (only when the library has none for the thing):

1. Draw it in the 240 × 240 box with the `pen` helpers (`box`, `disc`, `dot`, `bar`, `line`, `shape`), line
   weight 9, outlines in `p.ink` and surfaces in `p.fill` — never a hex colour of its own.
2. Register it in `ART` with a one-line comment, and give it a line in `references/image-library.md`.
3. `npm run art`, and look at it on the sheet beside the others: it must read at 120 px and weigh what they
   weigh.
4. Name it in the storyboard row of every screen that draws it (`art`); the design check refuses a picture
   a screen draws but its row does not list, and a listed name that is not in the library.

## One idea per screen

1. No paragraphs. A heading is one sentence; an explanation is one or two short lines.
2. A complex explanation becomes several screens, not one dense one.
3. Reveal progressively: a part arrives when the narration reaches it, not before — unless it is context the
   viewer needs to follow ("Do not display content before it is introduced").
4. At most three key points on a concept screen. A fourth means a second screen.
5. Space between elements; nothing important near an edge.
6. A list that grows cue by cue is pinned with a fixed top, never vertically centred: a centred list moves
   the lines being read.
7. The first cue of a scene must not open on a half-empty frame: the heading and the screen's main object are
   there from the start, and the parts arrive.

## The picture follows the narration

For every cue, know the narration segment it supports and its one learning objective — that is the storyboard:

```json
{ "cue": "count", "screen": "count", "idea": "The password appears once on the plain line, zero times on the secure one." }
```

- Show only what that segment is about. If the idea in the storyboard is not the one thing visible in the
  frame, one of them is wrong.
- Highlight the part the narration names, at the moment it names it: reveals are timed `at("cue") + offset`,
  where the offset is when the phrase is spoken (roughly 2.6 words per second at the approved pace).
- A screen stays while the idea stays; a new screen starts only when the idea changes. Do not change the
  picture to fill time, and do not keep a screen alive with text nobody is saying.
- Every landmark of a cue lands before 85% of it: review frames are cut there, and a reveal timed later is
  invisible in review.
- A screen that is on for under five seconds is a flash; the design check refuses it.

## Technical accuracy on screen

Accuracy outranks appearance.

- **Copied, never typed.** Wire dumps, command lines, outputs, file listings and quotations come from the
  recorded artifact through a data module (`src/episodes/<ep>/wire.ts`) or the real file, and the copy is
  proved against the source. A quote on screen is the source's exact wording, with who said it and when
  (`Quote`); if the narration paraphrases it, that is fine — the screen keeps the original.
- **Recorded or illustrated, labelled.** A terminal that shows a real session says so (`meta="RECORDED 11 DEC
  2026"`). A drawing that stands for real output (an address bar, a store) is a diagram, not a capture: never
  dress an illustration up as a recording.
- **Never change the meaning of the narration** to make a picture neater, and never invent a command, an
  output, a number or a diagram that suggests something the sources do not say.
- **Distinguish** encryption, hashing, encoding, authentication and signatures; keep protocol, algorithm and
  parameter names exact; spell a term on screen as the captions spell it.
- **Ambiguity is flagged, not resolved on screen.** If a concept is unclear in the script, say so at the gate
  instead of drawing an explanation.
- **Nothing personal.** No screen, in any episode, names the owner, the repository behind these films, a path
  inside it, a local path or a site address: a film carries nothing about the person or the project that made
  it. A file listing shows file names, never where they are kept. The design check reads every string and
  every piece of JSX text in a scene and fails on any of them.

## One visual language: the component library

Build screens from `src/components/`; do not write a new style for one scene. All components share the tokens,
so typography, colours, spacing and hierarchy are consistent across every episode by construction.

| For | Use |
| --- | --- |
| The frame, heading, text, a block that arrives and leaves | `Screen`, `TITLE`, `text`, `heading`, `mono`, `Show`, `stageAt` (`Screen.tsx`) |
| Key takeaway, warning, success | `Takeaway` (blue), `Warning` (red), `Success` (green) (`Blocks.tsx`) |
| Key points, definitions, quoted sources, a number | `Point`, `Definition`, `Quote`, `Figure`, `Highlight` (`Blocks.tsx`) |
| Diagram parts | `Node`, `Arrow`, `Marker`, `Tag`, `Steps`, `Table` (`Diagram.tsx`) |
| Terminal, code, dumps | `Window`, `Terminal`, `HexDump` (`Code.tsx`) |
| The pictures every screen carries | `Art`, `Pic`, `Caption`, `pictureRow` (`Art.tsx`) — the library is [references/image-library.md](references/image-library.md) |

A timeline is a row of `Node`s joined by `Arrow`s with the dates as `Tag`s; a summary screen is a heading with
three `Point`s, `Definition`s or figures. `src/components/Inspector.tsx` belongs to the retired ep01: its
`Pane` and `Callout` are superseded by `Window` and the blocks, and it is not for new screens.

When a need is not met, add a component to `src/components/` — built from the tokens, documented in
`references/screen-recipes.md`, and used by at least one scene — instead of a one-off in an episode. An
episode owns only its layout decisions and its data, in `scenes/*.tsx` (one file per scene, registered in
`Scenes.tsx`).

## The quality gate

Before any full render (the full checklist and the scoring: [references/quality-checklist.md](references/quality-checklist.md)):

1. `npm run typecheck` — the TypeScript check and `scripts/design-check.mjs`: no type below the floor, every
   cue has a storyboard row with a category and one short idea, the storyboard's screens match the `<Screen>`
   blocks in the code, no screen flashes, every screen draws a picture its storyboard row lists from the
   library, and no screen carries more than 40 words of the episode's own. Four things it cannot see, so the
   frames check them instead: it counts literal `<Screen>` tags (a pair written as a loop is one), it reads
   strings, not pixels — text placed in a bare `div` of a scene has no type style and sits below the floor
   without the check noticing (the shared components style what they are given; `Table` styles a plain cell
   as body text) — it does not see a caption lying across a picture, and it does not see words that come from
   a scene's own lists. An episode's storyboard may say `"pictures": false` only when that episode was made
   before pictures were required and Suren has not asked for it to be recreated.
2. `npm run still -- <ep> --tag v<N>` — one frame per cue, with `review.md`: each frame beside its one idea.
   Look at every frame and fill the result column. Then `--tag v<N>-extra --times …` for both halves of every
   scene change and the closing seconds.
3. Fix, render the stills once more to confirm, render. **Two rounds, no more** (Suren, 2026-12-11: "ur taking
   too much time"): one full pass, one to confirm the fixes; he reviews the finished film.

A serious issue stops the render: text below the floor or unreadable, a clipped, overlapping or empty element,
a picture that contradicts the narration, two ideas fighting on one screen, a wrong command or number. Minor
issues are counted and reported with the film.

## Applying the standard to an episode

**A new episode** (its narration and timeline exist):

1. Read the script cue by cue. For each cue write the one idea the picture must carry, and group consecutive
   cues that share an idea into screens. That is `storyboard.json`.
2. Give each screen its category and a layout from `references/screen-recipes.md`. Vary layouts between
   neighbours; the same layout twice in a row needs a teaching reason (a recall, a before and after).
3. Choose each screen's pictures from `references/image-library.md` and list them in its storyboard row
   (`art`): the pictures are decided with the screen, before any scene code.
4. Build each scene from the components, timing every reveal with `at("cue")`. Start from the newest episode's
   `Explainer.tsx` and `Scenes.tsx` (Course 1 · Episode 1, `ep03`, is the first made with a picture on every
   screen).
5. Pass the quality gate.

**An existing episode** (including one made before this standard):

1. Inspect its script, storyboard if any, scenes and review frames. Do not assume it needs the same number of
   screens, and do not touch its narration — that is Suren's approved text.
2. Write or rewrite its storyboard, then rebuild its screens on the components, cue by cue, preserving the
   technical meaning of every line that was on screen.
3. Keep the previous master and frames until the new one is approved (copy them out of `out/` first).
4. Do not rework other episodes because one was reworked: each needs Suren's word.

## Decisions this standard made (2026-12-11)

Suren brought this brief as feedback on the first build of Course 1 · Episode 0 and asked for the episode to be
recreated with it. Where the brief met an earlier rule of this repository, the brief won:

- **Background.** The lattice (graph-paper) canvas approved earlier that day is retired: "avoid grid
  backgrounds". `Lattice` remains in `Inspector.tsx` only so old code still compiles.
- **Type.** IBM Plex Sans is replaced by Inter (the brief's first preference) for screens; IBM Plex Mono stays
  for code; Urbanist stays for the thumbnail, which is Suren's own template and does not change.
- **Colour.** "Two accents only" (cobalt, crimson) became five roles with green for the secure state.
- **Density.** The first build's 17–22 px mono labels and stacked numbered notes are replaced by the scale
  and the one-idea rule above.

## Decisions of 2026-12-12: pictures are mandatory

On the first build of Course 1 · Episode 1 Suren kept the narration and the content and asked for the screens
to be recreated: "i see too much fo words, no images reused int he screns... images shuld be created and re
used across the 4 coruses we palnned ..psl do it , put in skill, images creation is must for easy
understanding". When pictures were first made with an image-generation tool he stopped it: "i dont want you
to crate images using mcp...simple computer image can be generate din html screen u create right..".

- **A picture on every screen**, and at most 40 of the episode's own words beside it. The ban on "cartoon
  icons" stands: the pictures are line drawings in the series' own line and colours.
- **Drawn in code, in one library** (`src/components/Art.tsx`), reused across the four courses. Never an image
  model, a photograph or a stock icon set.
- **Real artifacts are not replaced.** A command, an output, a file's bytes and a quoted source stay as
  recorded; the picture carries the idea, the artifact carries the evidence.
- **Each earlier episode is recreated only at Suren's word.** Episode 0 (`ep05`) keeps its screens; its
  storyboard says `"pictures": false` until he asks.
