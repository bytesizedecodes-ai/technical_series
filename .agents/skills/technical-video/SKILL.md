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
  proof → takeaway → website bridge), about 70 cues at ten seconds per cue, one cue = one complete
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
- **Word budget:** about 150 words per minute of film at the approved pace (ep05: 1,790 words → 11:48;
  ep03: 1,526 → 10:16). A length in `sources.md` is marked as an estimate and replaced by the measured
  figure after the first build — ep05's estimate said 13 minutes for a film of 11:48.
- **Nothing spoken that is not true yet.** A web address, a repository path or "it is in the public
  repo" must be real when the film is rendered. If it cannot be, ask Suren for the value at the script
  gate and list it under *pre-publish items* in `sources.md` and in the upload package: a placeholder in
  the track costs a re-spoken cue and a full re-render later (ep05's bridge cue says `[SITE]`).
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

### Scenes (zero AI slop)
- Ground visuals in the subject's real instruments — wire dumps, DevTools, sequence ladders, SQLite
  rows, terminal traces, packet captures, code diffs (`src/components/Inspector.tsx`).
- Banned: dot grids, pastel shadowed SaaS cards, emoji/cartoon SVGs, floating pill badges, channel
  watermarks, green "Fix:" boxes, bouncy pop-ins, burned-in subtitle boxes (upload `.srt` to YouTube
  CC instead), warm-cream serif broadsheets, neon hacker clichés.
- Palette: the graph-paper canvas `#FBFCFE` with lattice lines `#DFE5F3` in 96 px squares (`Lattice`,
  Suren's approved background, 2026-12-11), panes `#FFFFFF` with 1px `#CBD5E1` and 6px radius, IBM Plex
  Sans + Mono, two accents only (`#1D4ED8` active/protocol, `#C81E1E` attack/error). Alerts and
  callouts carry their tint with no border. `src/theme.ts` is the truth; the flat `#ECEFF3` canvas and
  dot grids are retired.
- Vary scene geometry across beats and episodes so YouTube never flags the series as templated. Extend
  the final scene to `Math.ceil(EP.duration * fps)` so the sources screen holds to the fade.
- **How an episode is wired:** start from the newest episode's `Explainer.tsx` (ep05 keeps a
  `<Lattice />` under every scene, so the canvas does not flicker at a scene change). A scene starts
  `pre` seconds before its first cue. At a change the outgoing scene fades out over the first 0.22 s
  of the overlap and the incoming one fades in over the last 0.22 s, with bare lattice between — nothing
  may rely on both being visible. `Show` hides its child from `out` + 0.3 s. The wrapper fades the last
  scene out over its final 0.35 s.
- **A list that grows cue by cue must not be vertically centred** (`justifyContent: "center"`): each
  new line moves the ones being read. Fix the block's place with top padding instead.
- **Mono type is 0.6 em per character,** and a `Pane` body has 24 px of padding a side: work out
  `inner width ÷ (0.6 × size)` before showing a file listing, or a line wraps and orphans a word. Give
  two-line headlines and definitions an explicit `<br />` at the phrase boundary, and size a label and
  its mono line to fit on one line.
- `Pane`'s `bodyStyle` is its own prop, not part of `style`. A defaulted parameter needs its type
  written (`colour: string`), and an unused name fails `npm run typecheck`.
- **The first cue of a scene must not open on a half-empty frame.** ep05's repository cue showed a
  three-line header over an empty pane for seven seconds, until the script's first lines were shown.
- **On-screen artifacts are copied, never typed.** ep05's wire dumps, quotations and script lines come
  from the recorded logs and the real files through `src/episodes/ep05/wire.ts`, and the generator
  proves the copy (bytes re-assembled, printable column compared, byte counts). Make each check fit the
  artifact: the last line of a dump is short.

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
1. `npm run typecheck`.
2. `npm run still -- <ep> --tag v<N>` renders one review frame per cue plus contact sheets into
   `out/stills/<ep>/<tag>/` with a `manifest.json`; look at every frame at a fresh filename before
   any full render. Fix clipping, indentation (`whiteSpace: "pre"`), alignment, dead whitespace.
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
cue budget inside 10–15 minutes; audience level respected; nothing promised that the episode does
not deliver; `"speed"` set; no cue id repeated; the thumbnail title is short, true to the episode and
spelled as the captions spell it.

**Screens review** — every frame inspected: no clipping, no misaligned arrows, palette compliant,
geometry varied from previous episodes, artifacts real (no mock-ups, each copied from its file),
captions match `show`, no frame mostly empty, every landmark timed before 85% of its cue.

**Master review** — verification numbers green; the closing frame is the primary-sources block; the
audio is what it claims (cloned voice or human); no placeholder left in the captions or on screen; then
the YouTube upload package, complete against
[references/youtube-upload.md](references/youtube-upload.md): the film, its captions, its thumbnail and
`build/<ep>/youtube/package.md` (title, description with sources and chapters, tags, the Studio settings)
— and the disclosure question is Suren's, not ZCode's.

## Adding a New Episode (`ep02`, `ep03`, …)
1. Create `src/episodes/<ep>/script.json`, `Scenes.tsx`, and `Explainer.tsx`, starting from the newest
   episode's files (ep05): the script header carries `"speed": 0.86`, `Explainer.tsx` keeps the lattice
   under every scene, and `kit.tsx` holds the scene pieces (`Show`, `Hl`, `Terminal`, `Arrow`, `Rail`,
   `Band`, `Note`, `Gloss`).
2. Register the composition in `src/Root.tsx` under the episode id.
3. The retired ep01 (archived in git history and `~/Documents/technical-series-archive/`) remains the
   pattern reference for protocol scenes; share UI primitives through `src/components/Inspector.tsx`
   and `src/theme.ts`.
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
- **Placeholders.** The bridge cue speaks `[SITE]`, and the film says the lab is in the public
  repository before it was pushed. Both are still open on ep05. → Nothing spoken that is not true yet;
  ask at the script gate; list it as a pre-publish item. (*Script*, *Master review*)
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

**Tooling notes (all hit on ep05):**
- A long one-off script goes in a file (`node /tmp/<ep>-review/apply.js`), never inline `node -e '…'`
  in zsh: apostrophes and `&` break the quoting. A CommonJS one-off needs a `.js` name — `.mjs` is an
  ES module and has no `require`.
- After a script rewrites a source file, read that file again before using an edit tool on it.
- Raw audio from ffmpeg is bytes: read it as bytes. When a check fails on every item at once, suspect
  the check before the film.
