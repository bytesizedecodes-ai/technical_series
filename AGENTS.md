# Technical Series — Project Context

Code-rendered 1080p YouTube technical explainer videos on AI and cybersecurity, built with Remotion 4,
local **Qwen3-TTS 1.7B narration in Suren's own cloned voice** (the reference recording lives in
`voice/reference/`, private), and `ffmpeg`. Every episode is delivered with its whole YouTube upload
set: the film, its captions, a thumbnail typeset from the series template, and the package.

Before researching, scripting, designing scenes, or rendering an episode, read and follow:
- `.agents/skills/technical-video/SKILL.md` (also linked as the `technical-video` skill): the workflow map — which of the ten specialised skills owns each step
- `.agents/skills/professional-technical-video-design/SKILL.md` (the design standard for every screen; mandatory before scenes or storyboards)
- the specialised skill for the step at hand, named in *How Episodes Get Made* below
- `.agents/skills/youtube-publishing-and-monetization/references/youtube-monetization.md`
- `.agents/skills/youtube-thumbnail-and-title/references/thumbnail-template.md` (the one thumbnail frame every episode uses)
- `.agents/skills/youtube-publishing-and-monetization/references/youtube-upload.md` (what each episode needs for YouTube Studio)
- `docs/curriculum/README.md` (the teaching method; `cryptography.md` is the six-level episode slate)
- `docs/curriculum/source-library.md` (the approved explanation sources by level) and
  `docs/curriculum/prerequisite-audit.md` (how the slate was derived and what is deferred)

## Visual Design Standard (Do Not Mix Legacy Brand Rules)

Every screen follows the skill `.agents/skills/professional-technical-video-design/SKILL.md`. The standard in
one place (the code that carries it is `src/theme.ts` and `src/components/`):

- **Canvas:** plain white `#FFFFFF` — no grid, texture, gradient, glow or pattern. Light grey `#F4F6F9` for
  terminal and code bodies.
- **Type:** **Inter** for everything except code; **IBM Plex Mono** for commands, bytes and addresses. Scale
  at 1920×1080: heading 56 px, secondary 40, body 32, labels 24, code 26; nothing below 22 px. Never shrink
  type to fit more on a screen — simplify the screen.
- **Colour is meaning — five roles, no others:** navy (headings), charcoal (body text), blue `#1D4ED8`
  (information highlight), red `#C81E1E` (warning, exposed, the attacker), green `#15803D` (secure, success).
- **Frame:** 96 px side margins; section label at y = 56, heading at y = 98; 8 px corner radius, 1–1.5 px rules.
- **Every screen:** one primary idea, in one of three categories — **A** concept explanation, **B** technical
  diagram, **C** practical demonstration — built from the shared components and declared in the episode's
  `storyboard.json`.
- **Every screen carries a picture** (Suren's word, 2026-12-12: "too much of words, no images reused in the
  screens… images should be created and reused across the 4 courses we planned… images creation is must for
  easy understanding"; the plan is now six levels). At least one picture drawn **in code** — SVG in React, from the one library
  `src/components/Art.tsx`, the series' own line and five colour roles — and at most 40 of the episode's own
  words beside it. One thing has one picture in the whole series. Never an image-generation tool or model
  ("i dont want you to create images using mcp"), never a photograph or a stock icon set. What a real
  artifact holds — a command, its output, a file's bytes, a quoted source — stays exactly as recorded and is
  not replaced by a picture. The list of pictures is
  `.agents/skills/professional-technical-video-design/references/image-library.md`.
- **Banned visuals:** grid and dot backgrounds, textured or glowing surfaces, decorative gradients, shadowed
  pastel cards, cartoon/emoji SVGs (the library's line pictures are neither), floating pill badges, channel
  watermarks (no confirmed channel name yet), bouncy pop-ins, burned-in subtitle boxes (upload `.srt` to
  YouTube CC instead), neon hacker clichés, photorealistic AI B-roll, any image made by a generator.
- **Anti-repetition:** scene geometry, layouts and real subject artifacts vary across scenes and episodes so
  YouTube never flags the series as templated; the visual *language* (type, colour, components) stays identical.
- **Thumbnails are typography only** (Suren's template, 2026-12-11: `docs/artwork/thumbnail-template.png`):
  near-white `#F4F5F7` paper, navy `#09203C` and blue `#043174` capitals in **Urbanist** (thumbnails only
  — episodes use Inter), two rules, two badges. No illustrations, faces, icons, glow, gradients,
  logos or backgrounds, and never an image model: it is typeset in code (`src/Thumbnail.tsx`) and only
  the course number, the title lines and the episode number change. Anti-repetition is for scenes; the
  thumbnail frame stays identical.
- **Decisions of 2026-12-11:** the lattice (graph-paper) canvas Suren approved that morning, "two chromatic
  accents only", and IBM Plex Sans for screens were retired the same night, when he brought the professional
  design brief ("avoid grid backgrounds") and asked for Course 1 · Episode 0 to be recreated with it. The
  record is the design skill's *Decisions* section; changing any of them is his word.
- **Decisions of 2026-12-12:** every screen carries a picture drawn in code from one shared library, with
  at most 40 of the episode's own words — asked for on the first master of Course 1 · Episode 1, which was
  then recreated (44 screens; Episode 0 keeps its screens until he asks for it). The record is the design
  skill's *Decisions of 2026-12-12*.

Older ByteSized Decodes styling in global memory (dot-grid `#D8D8D8`, warm off-white `#F8F8F8`, dusty
blue `#7192CC`, story-hook cards, Nano Banana image prompts) does **not** apply in this repo.

## Curriculum — Six Progressive Levels

The programme in `docs/curriculum/` has six levels, taught in order. Each level is one **course** in
the production pipeline, so `meta.json`'s `course`/`level`, the thumbnail's course number and the
upload folder `out/course-<level>/` still carry the level number. The slate reference `C1 · 4` means
Course 1 (Level 1), episode 4.

| Level | Name | Episodes |
|---|---|---|
| 1 | Beginner — Cryptography Fundamentals | 27 |
| 2 | Beginner to Intermediate — Public-Key Cryptography | 18 |
| 3 | Intermediate — Cryptographic Engineering | 33 |
| 4 | PQC Foundations — Understanding the Quantum Threat | 16 |
| 5 | Advanced PQC — Post-Quantum Algorithms | 22 |
| 6 | Advanced Engineering — Real-World PQC Implementation and Migration | 23 |

Every episode follows the seven-move method and the nine-step concept ladder in
`docs/curriculum/README.md`: a real problem, an analogy, a visual mechanism, the real mechanism,
gradual mathematics, a practical demonstration where appropriate, the industry connection, the
limitations, and a knowledge check in the description. The mathematics is taught in small numbers
before notation; lattices are drawn before LWE and Module-LWE are named. Every episode declares the
episodes and arithmetic it needs, and the term rules forbid using a term before the episode that
introduces it. Research starts from the approved source library for the episode's level, and every
core claim is verified against a standard or primary document.

## Repo Layout

- `src/episodes/<ep>/script.json` — scene-by-scene narration (`say` for spoken pronunciation vs `show`
  for `.srt` captions). Every script sets `"speed": 0.86`: the pace of the narration Suren approved
  (about 160 words per minute; the clone's un-set pace is 18% faster and has never been approved).
- `src/episodes/<ep>/storyboard.json` — the storyboard: every cue with its screen, the screen's category
  (A/B/C), the one idea the picture carries and the pictures it draws (`art`). Written before the scenes;
  checked by the design check.
- `src/episodes/<ep>/Scenes.tsx` & `Explainer.tsx` — the scene registry and the Remotion wrapper; the scenes
  themselves are one file each in `src/episodes/<ep>/scenes/`, synced via `at("cue")` from generated
  `timeline.json`.
- `src/Root.tsx` — Remotion composition registration (`1920x1080`, `30 fps`); every episode registers
  its composition here under its own id when its scenes are built.
- `src/episodes/<ep>/meta.json` — where the episode sits (`course`, `level`, `number`) and its thumbnail
  title (`thumbnail`: one to three short lines).
- `src/Thumbnail.tsx` — the series thumbnail, the one composition every episode shares (`Thumbnail` in
  `src/Root.tsx`); `scripts/thumbnail.mjs` feeds it from `meta.json`. Fonts are listed in
  `src/fonts.json` and copied into `public/fonts` by `npm run fonts`.
- `src/theme.ts` — the design tokens: the five colour roles, the type scale, the frame measurements and the
  two typefaces. `src/components/` — the design system every screen is built from: `Screen.tsx` (frame,
  text, arrival), `Blocks.tsx` (takeaway, warning, success, points, definitions, quotes, figures),
  `Diagram.tsx` (nodes, arrows, markers, steps, tables), `Code.tsx` (terminal, dumps, listings),
  `Art.tsx` (the picture library every screen draws from, with `Pic`, `Caption` and `pictureRow`),
  `Overlay.tsx` (the progress bar), `anim.ts` (motion helpers). `Inspector.tsx` belongs to the retired
  ep01 (archived 2026-12-11 to `~/Documents/technical-series-archive/` and in git history) and is not for
  new screens.
- `voice/reference/` — Suren's voice-clone reference recording + exact transcript (private, not committed).
- `voice/<ep>/` — drop folder for real human takes (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, `.ogg`;
  per-cue `<cue>.m4a` or per-scene `scene-<sceneId>.m4a`); a take replaces the clone for its cue.
- `build/<ep>/` — `episode-brief.md`, `sources.md`, `voiceover-script.md`, `captions.srt`,
  `youtube/package.md`; narration chunks and the draft track are regenerated and not committed.
- `out/course-<level>/<module>.episode<number>/` — what is uploaded to YouTube, one folder per episode
  inside its course's (Suren's layout, 2026-12-12): `<slug>.mp4`, `<slug>.srt`, `thumbnail.png` and a copy
  of the package. `scripts/deliver.mjs` names the folder from `meta.json` and the course plan (Module A is
  00); `npm run render` writes here and `npm run deliver -- <ep>` (re)copies captions and package. And
  `out/stills/` review frames per render (`<ep>/<tag>/manifest.json` and, from the storyboard, `review.md`).
- `docs/artwork/` — the thumbnail template every episode's thumbnail follows, artwork plates, and
  `image-library.png`, the sheet of every picture in the library (`npm run art`, from `src/ArtSheet.tsx`).
- `patchbay/` — Patchbay, the local read-only viewer for everything this repo makes (screens, videos,
  courses, pitches; see `patchbay/README.md`, `patchbay/DEVELOPING.md` is the map of its code). It never
  starts work and never writes to the repository; `patchbay/data/` is not committed.
- `tools/qwen-tts/` — the local narration engine (mlx-audio via uv; `batch.py` speaks a batch of cues
  with one model load). `.venv` is not committed.

## Commands

| Task | Command |
| --- | --- |
| Export human recording sheet | `npm run voice -- <ep> --script` |
| Print what each cue will say (pronunciation check) | `npm run voice -- <ep> --check` |
| Check a script by rule (pace setting, cue ids, later-episode terms, the bridge cue) and, once built, the narration's pace | `npm run script -- <ep>` |
| Check the six-level slate (headings, counts, prerequisites, duplicate terms, sources) | `npm run curriculum` |
| Build narration + `timeline.json` + `.srt` (cloned voice + human takes) | `npm run voice -- <ep>` |
| Render one review frame per cue + contact sheets + manifest + `review.md` | `npm run still -- <ep> --tag <tag>` |
| Render every picture of the library onto one sheet (`docs/artwork/image-library.png`) | `npm run art` |
| List each screen's own words and the pictures it draws | `node scripts/screen-words.mjs <ep>` |
| Open interactive Remotion preview | `npm run studio` |
| TypeScript check + the design check (type floor, storyboard, no flashing screen, a picture on every screen, the word budget, nothing personal) | `npm run typecheck` |
| Render the YouTube thumbnail (3840x2160 PNG, into the episode's upload folder) | `npm run thumbnail -- <ep>` |
| Render final MP4 + copy `.srt` + make the thumbnail (all into the episode's upload folder) | `npm run render -- <ep>` |
| Copy captions + package into the episode's upload folder and list what is there | `npm run deliver -- <ep>` |
| Start Patchbay (the viewer) | `cd patchbay && npm start` → `http://127.0.0.1:4173` |
| Patchbay tests and type check | `cd patchbay && npm test` · `cd patchbay && npm run typecheck` |

## Environment Guardrails

- Node + `ffmpeg` + the approved `uv`/`tools/qwen-tts` narration engine; nothing else global
  (no Homebrew formulas) without explicit approval. System Python 3.9 untouched; `ffmpeg` has no
  `drawtext` filter (all text/graphics render in Remotion).
- Never use the `video-agent-kit` speech or observation tools; narration, review frames and renders go
  through this repository's commands (`npm run voice`, `npm run still`, `npm run render`).
- Do not use paid Z.ai web search/reader tools; use free keyless web search/fetch or `curl`.
- Do not generate photorealistic AI B-roll or synthetic personas; every episode uses code-rendered
  diagrams, and the narration voice is **Suren's own cloned voice** generated locally. A real human
  take in `voice/<ep>/` always replaces the clone. Reports always state the narration source honestly
  (cloned voice vs human), and whether Suren discloses AI voiceover on YouTube is his call.
- Never edit anything under `patchbay/` while making an episode.
- **Nothing personal in the film.** No episode's narration, screens, captions or YouTube description
  name Suren, the repository behind these films, its owner or organisation, a path inside it, a local
  path or a website address; a viewer-facing link goes in only when he gives it for that episode. His
  word (2026-12-11, after Episode 0's first masters showed the repository): "it should not carry any
  information about me or about this project repo or anything about me". `npm run typecheck` fails on
  any of them, and on a placeholder, in a script, a storyboard, the built narration or a scene.

## Pre-Delivery Verification Checklist

The commands that run items 4 and 5, with their thresholds, are in the `technical-video-render-and-verify`
skill; the review of item 2 is `technical-video-visual-review`'s.

1. `npm run typecheck` passes cleanly — the TypeScript check and the design check (type floor,
   storyboard, no flashing screen, a picture on every screen, the word budget, nothing personal).
2. Inspect the review frames of the current tag (`out/stills/<ep>/<tag>/`, copied to a fresh filename
   to avoid stale image caching), frame by frame against `review.md` and the design skill's quality
   checklist: readability, consistency, technical accuracy, storytelling, one idea per screen, a picture on
   every screen and no caption across a picture; then the early state of each cue, the scene changes and the
   closing seconds of the `-extra` tag. Two rounds, no more, before the full render.
3. Final scene's `Sequence` extends to `Math.ceil(EP.duration * fps)` so the closing
   `PRIMARY SOURCES & SPECIFICATIONS` screen holds cleanly to the fade.
4. Verify the encoded MP4:
   - `ffprobe`: `1920x1080`, `h264`, `yuv420p`, `30 fps`, `aac` `48 kHz` stereo.
   - `ffmpeg -af ebur128`: integrated loudness near `-16 LUFS`.
   - Audio-vs-timeline RMS check confirming every caption window has active audio energy.
   - 2x2 frame sheet extracted directly from the final MP4 and visually inspected.
5. Thumbnail `thumbnail.png` in the episode's upload folder (`out/course-<level>/<module>.episode<N>/`):
   3840x2160 PNG under 50 MB; differs from
   `docs/artwork/thumbnail-template.png` only in the course number, the title lines and the episode
   number; its title is legible at about 320 px wide.
6. Report exact file paths (film, captions, thumbnail, package), verification metrics, the narration
   source (cloned voice or human takes), and primary sources.

## How Episodes Get Made — the ZCode workflow

There is no agent team. ZCode does every pass, prompted by Suren in the ZCode app; Patchbay is only a
viewer. An episode moves through **three passes**, with Suren's gate after the second and the third, and
every approval happens in chat, from Suren — never from a file state, a step being next, or ZCode's own
judgement. The script has no gate (his word, 2026-12-12: ZCode validates and fixes it, and he trusts
that); its review is automatic and is described under the research pass.

1. **Research pass** — plan the episode (`technical-episode-planning`), verify primary sources
   (`technical-research-and-fact-checking`), write `build/<ep>/episode-brief.md`,
   `build/<ep>/sources.md` and `src/episodes/<ep>/script.json` (`technical-instructional-script`), and
   the thumbnail title in `src/episodes/<ep>/meta.json` (`youtube-thumbnail-and-title`); run
   `npm run voice -- <ep> --check` and `npm run thumbnail -- <ep>`. **The script review then runs
   without a gate**: `npm run script -- <ep>` (the pace setting, cue ids, terms that belong to a later
   episode, the bridge cue), and an independent read of the script against the review checklist
   (`technical-instructional-script`) — claims against sources, the term check, the hook chain, the
   knowledge check, the thumbnail title. Every finding is fixed before Pass 2 starts; the findings and
   the fixes are recorded in the brief and reported to Suren with the scenes.
2. **Build pass** — `npm run voice -- <ep>` (`technical-voice-production`), write the storyboard
   (`storyboard.json`, `technical-visual-storyboard`), build the scenes from the shared components
   (`technical-remotion-scene-builder`), `npm run typecheck`, `npm run still -- <ep> --tag <N>` and
   review the frames (`technical-video-visual-review`), and present them with the thumbnail image and
   the proposed YouTube title.
   **Gate: Suren approves the scenes, the thumbnail and the YouTube title** (and drops real takes into
   `voice/<ep>/` whenever ready — every build merges what is there).
3. **Render pass** — `npm run render -- <ep>` and the full verification (ffprobe / ebur128 / caption-window
   energy / 2×2 sheet / thumbnail) (`technical-video-render-and-verify`), and the YouTube upload package
   (`build/<ep>/youtube/package.md` — `youtube-publishing-and-monetization`). The render puts the film,
   its captions, the thumbnail and a copy of the package in the episode's **upload folder**
   (`out/course-<level>/<module>.episode<number>/`, named by `scripts/deliver.mjs`; `npm run deliver -- <ep>`
   re-copies captions and package after a change) — the four files Suren uploads to YouTube Studio.
   **Gate: Suren watches the master
   and approves**; he uploads the `.mp4`, the `.srt`, the thumbnail and the package's text to YouTube
   Studio himself.

Each pass's instructions and checklists live in its skill: the evidence-classification rules in
`technical-research-and-fact-checking`, the script review (the hook chain and the term check) in
`technical-instructional-script`. The teaching rules live in `docs/curriculum/README.md`; what every screen
must look like lives in `.agents/skills/professional-technical-video-design/SKILL.md`; the lessons of past
episodes live in `.agents/skills/technical-video/references/` (`episode-0-lessons.md`,
`episode-1-lessons.md`). No skill approves its own output or skips a gate. There is no task board: the files
on disk are the record, and Patchbay shows them.
