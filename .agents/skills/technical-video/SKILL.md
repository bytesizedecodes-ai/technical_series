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
- Omit `speed` so the cloned voice speaks at its natural pace; generous `pause`/`hold` on complex beats.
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
  came out far too short or long is respeoken (reword the `say` text, not the caption).

### Scenes (zero AI slop)
- Ground visuals in the subject's real instruments — wire dumps, DevTools, sequence ladders, SQLite
  rows, terminal traces, packet captures, code diffs (`src/components/Inspector.tsx`).
- Banned: dot grids, pastel shadowed SaaS cards, emoji/cartoon SVGs, floating pill badges, channel
  watermarks, green "Fix:" boxes, bouncy pop-ins, burned-in subtitle boxes (upload `.srt` to YouTube
  CC instead), warm-cream serif broadsheets, neon hacker clichés.
- Palette: canvas `#ECEFF3`, panes `#FFFFFF` with 1px `#CBD5E1` and 6px radius, IBM Plex Sans + Mono,
  two accents only (`#1D4ED8` active/protocol, `#C81E1E` attack/error).
- Vary scene geometry across beats and episodes so YouTube never flags the series as templated. Extend
  the final scene to `Math.ceil(EP.duration * fps)` so the sources screen holds to the fade.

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
3. `npm run render -- <ep>` produces `out/<ep>-<slug>.mp4` + `.srt` + `out/<ep>-thumbnail.png`.
4. Verify the encoded master: `ffprobe` (1920×1080 h264 yuv420p 30fps, aac 48 kHz stereo), ebur128
   near −16 LUFS, every caption window has audio energy, and a 2×2 sheet from the MP4 at a fresh
   filename. Patchbay re-runs the same checks on demand from `server/verify.ts`.
5. Verify the thumbnail: a 3840×2160 PNG under 50 MB, nothing different from the template but the three
   variable fields, and the title legible at about 320 px wide.

## Pass 3 — Review (the checklists)

Run as an independent pass before each gate; findings go back to the pass that made the work.

**Script review** — every claim traced to a source in `sources.md` with dates; evidence
classification honest; term check passes; hooks (opener + closing hook to the next episode) present;
cue budget inside 10–15 minutes; audience level respected; nothing promised that the episode does
not deliver; the thumbnail title is short, true to the episode and spelled as the captions spell it.

**Screens review** — every frame inspected: no clipping, no misaligned arrows, palette compliant,
geometry varied from previous episodes, artifacts real (no mock-ups), captions match `show`.

**Master review** — verification numbers green; the closing frame is the primary-sources block; the
audio is what it claims (cloned voice or human); then the YouTube upload package, complete against
[references/youtube-upload.md](references/youtube-upload.md): the film, its captions, its thumbnail and
`build/<ep>/youtube/package.md` (title, description with sources and chapters, tags, the Studio settings)
— and the disclosure question is Suren's, not ZCode's.

## Adding a New Episode (`ep02`, `ep03`, …)
1. Create `src/episodes/<ep>/script.json`, `Scenes.tsx`, and `Explainer.tsx`.
2. Register the composition in `src/Root.tsx` under the episode id.
3. The retired ep01 (archived in git history and `~/Documents/technical-series-archive/`) remains the
   pattern reference for protocol scenes; share UI primitives through `src/components/Inspector.tsx`
   and `src/theme.ts`.
4. `src/episodes/<ep>/meta.json` places the episode in a course exactly (course, level, number,
   youtube_url) and carries the thumbnail title (`thumbnail`); `npm run thumbnail` and `npm run render`
   both stop without it. Without meta.json the script's title is matched against the curriculum tables.
