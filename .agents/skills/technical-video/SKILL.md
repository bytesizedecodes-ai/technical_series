---
name: technical-video
description: Create, revise, voiceover-merge, and render monetizable YouTube technical explainer videos in this Remotion project without AI slop, each delivered with its typeset thumbnail and its YouTube upload package.
when_to_use: Use whenever the user asks to create a new video/episode, write a technical video script, generate narration with the cloned voice, merge human voiceover recordings, redesign scenes, make or change an episode's thumbnail, write the YouTube package, or render/verify a YouTube video in this repository.
---

# Technical Video Production (YouTube-Ready, Anti-Slop)

Build code-rendered 1080p technical explainers on AI and cybersecurity with this repository's Remotion +
ffmpeg + local narration pipeline. **ZCode does every pass, prompted by Suren in the ZCode app.** Patchbay
is only a viewer of the files (see `patchbay/README.md`); it never starts work, and approvals happen in
chat, from Suren, at the three gates: **the script**, **the scenes**, and **the master**. Nothing starts
the next pass before its gate is approved, and nobody's say-so — not ZCode's own judgement, not "the
next step" — counts as approval. Every episode must read as authentic engineering education that passes
YouTube's monetization standards (read [references/youtube-monetization.md](references/youtube-monetization.md)
before writing scripts or planning new episodes).

**What the viewer sees is the `professional-technical-video-design` skill**
(`.agents/skills/professional-technical-video-design/`): the design standard for every screen — read it before any
storyboard or scene. This skill is how an episode is researched, voiced, built, rendered and delivered.

## Environment & Tooling Guardrails

- The repo runs on Node + `ffmpeg`, plus the local narration engine: `uv` with the pinned Python
  environment in `tools/qwen-tts/` (mlx-audio, model Qwen3-TTS-12Hz-1.7B-Base-8bit, weights cached in
  `~/.cache/huggingface`). Nothing else is installed globally without Suren's explicit approval (this
  Mac has system Python 3.9 only, untouched; `ffmpeg` has no `drawtext` filter).
- Never use `video-agent-kit` speech/observation tools; use this repo's `scripts/build-voice.mjs`,
  `scripts/stills.mjs`, and `npm run render`.
- Never edit anything under `patchbay/` while making an episode.

## The three passes

**Pass 1 — Research** produces `build/<ep>/sources.md` + `src/episodes/<ep>/script.json` and ends at
the script gate. **Pass 2 — Build** produces the narration, scenes, review stills and (after the
scenes gate) the master. **Pass 3 — Review** audits each pass's output before its gate: script review,
screens review, master review with the YouTube package. The per-pass checklists below are the minimum
a pass must satisfy before it reports done.

## Pass 1 — Research: sources and script

### `build/<ep>/sources.md`
- First line `# <ep> — <title>`; third line the course reference, e.g. `Course 2 · Module B · Episode 9 (C2 · 9)`,
  so the viewer can place the episode in the curriculum; then one section per beat with **Claim →
  primary source (URL + publication date) → what it supports**.
- Source priority: NIST/CSRC, IETF RFCs, NSA/CISA/NCSC advisories, then vendor security blogs
  (Google, Cloudflare, Microsoft), then peer-reviewed papers. If a claim survives only on a
  secondary source, say so in the file.
- Every episode ends with an on-screen `PRIMARY SOURCES & SPECIFICATIONS` block built from this file.

### `src/episodes/<ep>/script.json`
- Structure follows the 12-minute recipe in `docs/curriculum/README.md` (hook → stakes → mechanism →
  proof → takeaway → bridge), about 70 cues at ten seconds per cue, one cue = one complete
  spoken thought.
- **The hook chain:** the first cue is the opener hook (one of the eight types in the curriculum's
  method, declared in the brief), and it callbacks to the previous episode's closing hook. The beat
  before the sources **closes by teasing the next episode's artifact in one sentence** — the series
  plays as one continuing story. No recap tables, no "subscribe" pleas.
- Keep `say` (spoken pronunciation: "four-oh-one", "ML-KEM" → "em-el-kem") separate from `show`
  (exact `.srt` caption text). The narration speaks `say ?? show`.
- **Set `"speed": 0.86`.** That is the pace of the ep03 narration Suren approved on 2026-12-11, about
  160 words per minute. With no `speed` the clone speaks at about 188 words per minute — 18% faster than
  the voice he approved. ep05 was first built without it, and the narration, the scenes and every review
  frame had to be redone. Change the number only when Suren asks for a different pace, and change this
  line with it. Keep `pause`/`hold` generous on complex beats.
- **Cue ids are unique across the whole episode,** not only inside a scene: recordings
  (`voice/<ep>/<cue>.m4a`), review frames and notes are all keyed by cue id, and nothing in the build
  catches a repeat (ep05 had two `three` cues until the later ones became `step-one` … `step-six`).
- **Word budget:** about 150 words per minute of film at the approved pace (ep05: 1,781 words → 11:44;
  ep03: 1,515 → 10:11). A length in `sources.md` is marked as an estimate and replaced by the measured
  figure after the first build — ep05's estimate said 13 minutes for a film of 11:44.
- **Nothing personal, in any episode.** Narration, screens, captions and the description never name
  Suren, the repository behind these films, its owner or organisation, a path inside it, a local path or
  a website address; a viewer-facing link goes into the description only when he gives it for that
  episode. The bridge cue points at the video's description, which then holds the sources and the
  episode's terms. `npm run typecheck` fails on any of these, and on a placeholder, in a script, a
  storyboard, the built narration or a scene. Whatever is promised must exist when the film is rendered.
- **Term check** (enforced in review): every technical term resolves to an earlier episode in the
  curriculum's glossary, or is introduced here with a plain definition at first use; new terms get a
  glossary row.
- **Evidence classification:** every claim is one of four kinds, stated honestly — a demonstrated
  attack, a theoretical weakness, a research finding, or a policy recommendation. Never say a scheme
  is broken without a demonstrated attack; never present a research result as exploitation; separate
  an incident's date from an advisory's date.
- **Standards status:** say whether an algorithm is a final FIPS, a draft, or selected but not yet
  standardized (FN-DSA and HQC as of 2026). Never present an in-development scheme as finished.
- **Commands may run ahead of the teaching:** a real command may use terms not yet defined (the first
  `openssl` line of episode 1 names AES, CBC and PBKDF2 before any is taught) — say so on screen,
  and revisit every such term in its own episode.
- **The thumbnail title is written with the script**, in `src/episodes/<ep>/meta.json`:
  `"thumbnail": ["WHAT IS", "CRYPTOGRAPHY?"]` — one to three short lines of about 14 characters, the
  last one the keyword. It is a thumbnail title, not the episode title (those are too long for the
  frame): the two or three words a viewer should take away from a picture 320 px wide. Rules and review:
  [references/thumbnail-template.md](references/thumbnail-template.md). Render it with
  `npm run thumbnail -- <ep>` and show it beside the script.

## Pass 2 — Build: narration, scenes, stills

### Narration (the cloned voice)
- `npm run voice -- <ep>` speaks every uncached cue with **Qwen3-TTS 1.7B (MLX) in Suren's cloned
  voice** — reference recording `voice/reference/suren-reference.wav` + exact transcript
  `suren-reference.txt`. Missing either → the build tells you how to add it and stops; it never
  falls back to another voice.
- Real recordings in `voice/<ep>/` (per-cue `<cue>.m4a` or per-scene `scene-<id>.m4a`) always replace
  the clone for their cue or scene, and are merged with rumble cleanup, edge trimming and −16 LUFS
  normalisation, exactly as before.
- `npm run voice -- <ep> --check` prints what each cue will say — eyeball pronunciation spellings in
  `say` before synthesizing; `--script` exports the human reading sheet.
- Before delivery: every cue line in the build log must read sane durations (0.5–15 s); a cue that
  came out far too short or long is re-spoken (reword the `say` text, not the caption).
- **Pace check, every build:** words ÷ spoken caption seconds ≈ 160 per minute (ep03 159, ep05 161). A
  figure near 188 means `speed` is missing from script.json.
- `speed` is a stretch laid over cached speech, so a pace change rebuilds in seconds, with no
  synthesis. If the scenes are already written, the narration has moved under them: multiply every
  cue-relative reveal offset (`at("cue") + k`) by old speed ÷ new speed, re-render the stills, and
  compare each caption's frame with the one reviewed before (ep05: 124 offsets, 75 frames, all ≥ 0.998).
- ZCode cannot hear the track. Say so at every gate, and name what to listen for: the pace, and every
  spelled-out term (`say` respellings, placeholders, names).

### Scenes (the picture)
- **The look of every screen is the `professional-technical-video-design` skill** — read it before writing
  a storyboard or a scene. It owns the white canvas, Inter and IBM Plex Mono, the type scale, the five colour
  roles, the three screen categories, one idea per screen, the shared components in `src/components/`, the
  storyboard and the quality gate. Nothing here repeats it; this section is only how an episode is wired.
- **The storyboard comes first:** `src/episodes/<ep>/storyboard.json`, one row per cue — its screen, the
  screen's category and the one idea the picture carries (`references/screen-recipes.md` of the design skill).
- **How an episode is wired:** start from the newest episode's `Explainer.tsx` and `Scenes.tsx` (ep05): one
  file per scene under `scenes/`, registered in `Scenes.tsx`. A scene starts `pre` seconds before its first
  cue. At a change the outgoing scene fades out over the first 0.22 s of the overlap and the incoming one
  fades in over the last 0.22 s, with bare canvas between — nothing may rely on both being visible. `Show`
  hides its child from `out` + 0.3 s. The wrapper fades the last scene out over its final 0.35 s and runs it
  to `Math.ceil(EP.duration * fps)`, so the sources screen holds to the fade.
- **A `Show` that holds an absolutely positioned part needs `style={FILL}`**, or the part must be positioned
  relative to the `Show`: a transformed block is the containing block of what it holds.
- **Mono type is 0.6 em per character** (`monoWidth`): work out the width before showing a long line. A
  terminal line that does not fit wraps between its words and is never made smaller.
- A defaulted parameter needs its type written (`colour: string`), and an unused name fails `npm run typecheck`.
- **On-screen artifacts are copied, never typed.** ep05's wire dumps, quotations and script lines come from
  the recorded logs and the real files through `src/episodes/ep05/wire.ts`, and the generator proves the
  copy (bytes re-assembled, printable column compared, byte counts). Make each check fit the artifact: the
  last line of a dump is short.

### Thumbnail (typeset from the series template)
- Every episode's thumbnail is the same typography-only frame — Suren's template,
  `docs/artwork/thumbnail-template.png` — with three things changed: the course number, the title lines
  and the episode number, all read from `src/episodes/<ep>/meta.json`. `npm run thumbnail -- <ep>` writes
  `out/<ep>-thumbnail.png` (3840×2160 PNG, what YouTube asks for); `npm run render` makes it again with
  the film and refuses to start while the title is missing. Patchbay shows it in the Package tab.
- It is typeset in code (`src/Thumbnail.tsx`), never made with an image model and never by pasting text
  on the reference PNG. No illustrations, faces, icons, glow, gradients, logos or backgrounds. Scenes
  must vary from episode to episode; the thumbnail frame must not. The whole rule, the frame's
  measurements and the review checklist: [references/thumbnail-template.md](references/thumbnail-template.md).

### Stills, render, verify
1. `npm run typecheck` — the TypeScript check and the design check (`scripts/design-check.mjs`: the type floor,
   the storyboard, screens that match the code, no screen that flashes, nothing personal in any script or scene).
2. `npm run still -- <ep> --tag v<N>` renders one review frame per cue plus contact sheets into
   `out/stills/<ep>/<tag>/` with a `manifest.json`; look at every frame at a fresh filename before
   any full render. Fix clipping, indentation (`whiteSpace: "pre"`), alignment, dead whitespace.
   - With a storyboard the run also writes `review.md`: every frame beside its category and the one idea it
     should carry, with a result column to fill against the design skill's quality checklist.
   - Each frame is cut at **85% of its caption** (minimum 0.2 s). A reveal timed later than that is
     invisible in review, so time every landmark of a cue before 85% of it — or you will "fix" what is
     not broken.
   - `node scripts/stills.mjs <ep> --tag <tag>-extra --times a,b,c --sheet 0` renders exact moments:
     use it for both halves of every scene change and the last seconds. A tag is replaced, never merged,
     so the moments need their own tag. Keep only the final round in `out/stills/<ep>/`.
   - **Two rounds, no more.** Suren, 2026-12-11, during ep05's sixth round: "ur taking too much time,
     pls fix asap". One full pass, one to confirm the fixes, then render — he reviews the finished film
     and gives feedback. No side investigation or refactor that the episode does not need to finish.
3. `npm run render -- <ep>` produces `out/<ep>-<slug>.mp4` + `.srt` + `out/<ep>-thumbnail.png`. Start
   the upload package while the film renders, so his review is the only thing left.
4. Verify the encoded master: `ffprobe` (1920×1080 h264 yuv420p 30fps, aac 48 kHz stereo), ebur128
   near −16 LUFS (`ebur128=peak=true` for the true peak), every caption window has audio energy, and a
   2×2 sheet from the MP4 at a fresh filename. Patchbay re-runs the same checks on demand from
   `server/verify.ts`.
5. Verify the thumbnail: a 3840×2160 PNG under 50 MB, nothing different from the template but the three
   variable fields, and the title legible at about 320 px wide.

## Pass 3 — Review (the checklists)

Run as an independent pass before each gate; findings go back to the pass that made the work.

**Script review** — every claim traced to a source in `sources.md` with dates; evidence
classification honest; term check passes; hooks (opener + closing hook to the next episode) present;
cue budget inside 10–15 minutes; audience level respected; nothing personal — no name, repository, path
or address; nothing promised that the episode does not deliver; `"speed"` set; no cue id repeated; the
thumbnail title is short, true to the episode and spelled as the captions spell it.

**Screens review** — every frame inspected against the design skill's quality checklist
(`references/quality-checklist.md`: readability, consistency, technical quality, storytelling, overall
presentation; serious issues stop the render), with the episode's `review.md` filled in; artifacts real (no
mock-ups, each copied from its file); captions match `show`; every landmark timed before 85% of its cue.

**Master review** — verification numbers green; the closing frame is the primary-sources block; the
audio is what it claims (cloned voice or human); no placeholder and nothing personal left in the captions, on screen or in the description; then
the YouTube upload package, complete against
[references/youtube-upload.md](references/youtube-upload.md): the film, its captions, its thumbnail and
`build/<ep>/youtube/package.md` (title, description with sources and chapters, tags, the Studio settings)
— and the disclosure question is Suren's, not ZCode's.

## Adding a New Episode (`ep02`, `ep03`, …)
1. Create `src/episodes/<ep>/script.json`, `storyboard.json`, `Scenes.tsx`, `Explainer.tsx` and `scenes/`,
   starting from the newest episode's files (ep05): the script header carries `"speed": 0.86`; the scenes are
   built from the shared components in `src/components/` (`Screen`, `Show`, `Takeaway`, `Quote`, `Node`,
   `Arrow`, `Table`, `Window`, `Terminal`) and from nothing else.
2. Register the composition in `src/Root.tsx` under the episode id.
3. The retired ep01 (archived in git history and `~/Documents/technical-series-archive/`) remains a
   reference for protocol content; its `Inspector.tsx` primitives are superseded and are not for new
   screens. A need the components do not meet is a new component in `src/components/`, never a one-off
   style in a scene (the design skill's *Adding a component*).
4. `src/episodes/<ep>/meta.json` places the episode in a course exactly (course, level, number,
   youtube_url) and carries the thumbnail title (`thumbnail`); `npm run thumbnail` and `npm run render`
   both stop without it. Without meta.json the script's title is matched against the curriculum tables.

## What Went Wrong on Episode 0 (ep05, 11 December 2026) — do not repeat

ep05 was the first episode built end to end with this skill. Every mistake below is now a rule in the
section named. Most of the day went into them, not into the episode.

- **Pace.** The script had no `speed`, so the narration came out 18% faster than the voice Suren had
  approved. It was noticed only after the scenes were written, so the narration was rebuilt and all
  124 cue-relative reveals re-timed. → Set `"speed": 0.86`; check the pace on every build; decide the
  pace before the scenes exist. (*Script*, *Narration*)
- **Length.** The dossier said "about 13 minutes, estimated" for a film of 11:48. → Budget 150 words a
  minute; replace the estimate with the measured figure. (*Script*)
- **Cue ids.** Two cues shared the id `three`, and nothing in the build noticed. → Unique across the
  episode. (*Script*)
- **Personal and project information.** The bridge cue spoke a `[SITE]` address, and the film named the
  public repository and a path inside it. Suren: "it should not carry any information about me or about
  this project repo" — two cues had to be re-spoken and the film re-rendered. → Nothing personal in any
  episode; the design check reads every string. (*Script*, *Stills, render, verify*)
- **Time.** Six rounds of frame review, each followed by small layout fixes, until Suren stopped it
  ("ur taking too much time"). → Two rounds, then render; he reviews the film. (*Stills, render, verify*)
- **Review frames.** Reveals were timed past 85% of their cue and looked missing in the frames. → Time
  every landmark before 85% of its cue. (*Stills, render, verify*)
- **Layout.** Early cues opened on half-empty frames; a label dropped below its mono line; a growing
  list shifted as it grew; a script listing wrapped and orphaned words; a highlight was too faint to
  see (it now has an underline too). → The layout rules in *Scenes*.
- **Artifact checks.** The wire-dump generator was checked with a rule the artifact could not meet (16
  printable characters on a short last line), and a text column was sliced one character short. →
  Prove the copy against the real file; make each check fit the artifact. (*Scenes*)
- **Tooling.** Long inline `node -e '…'` scripts broke on zsh quoting; a `.mjs` one-off had no
  `require`; an edit tool refused a file a script had just rewritten; the caption-energy check decoded
  raw audio as text and reported 75 of 75 windows silent. → The notes below.

- **Design.** The first ep05 screens were built at 17–22 px with stacked numbered notes, on the lattice
  canvas, with no written plan of what each cue's picture should carry. Suren brought a professional design
  brief and asked for the episode to be recreated: every scene was rebuilt on the design system. → The
  storyboard first; the design skill's scale, categories and components; its quality gate before every
  render. (*Scenes*, *Stills, render, verify*)

**Tooling notes (all hit on ep05):**
- A long one-off script goes in a file (`node /tmp/<ep>-review/apply.js`), never inline `node -e '…'`
  in zsh: apostrophes and `&` break the quoting. A CommonJS one-off needs a `.js` name — `.mjs` is an
  ES module and has no `require`.
- After a script rewrites a source file, read that file again before using an edit tool on it.
- Raw audio from ffmpeg is bytes: read it as bytes. When a check fails on every item at once, suspect
  the check before the film.
