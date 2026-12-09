---
name: technical-video
description: Create, revise, voiceover-merge, and render monetizable YouTube technical explainer videos in this Remotion project without AI slop.
when_to_use: Use whenever the user asks to create a new video/episode, write a technical video script, slow down or merge human voiceover recordings, redesign scenes, or render/verify a YouTube video in this repository.
---

# Technical Video Production (YouTube-Ready, Anti-Slop)

Build code-rendered 1080p technical explainers on AI and cybersecurity using this project's Remotion + ffmpeg + local narration pipeline. Every episode must read as authentic engineering education that passes YouTube's latest monetization standards (read [references/youtube-monetization.md](references/youtube-monetization.md) before writing scripts or planning new episodes).

## Environment & Tooling Guardrails

- Stay inside Node + `ffmpeg` already installed in this repo; never install system-wide packages or Homebrew formulas without explicit user approval (this Mac has system Python 3.9 only, and `ffmpeg` has no `drawtext` filter).
- Never use `video-agent-kit` speech/observation tools unless confirmed active; use this repo's `scripts/build-voice.mjs`, `scripts/stills.mjs`, and `npm run render`.

## End-to-End Episode Workflow

### 1. Research Primary Sources First
- Verify every protocol name, HTTP header, file path, version number, and date via WebSearch against primary sources (W3C/IETF specs, vendor security blogs, official docs, CVEs) before writing a line of script.
- Reject vague textbook filler, outdated clichés (e.g., "don't use café Wi-Fi" without modern context), and unsourced stats. Every episode ends with an on-screen `PRIMARY SOURCES & SPECIFICATIONS` block.

### 2. Author `src/episodes/<ep>/script.json`
- Structure around a concrete mechanism and a clear thesis — never "First / Second / Third" listicles, canned hooks, recap tables, or "Subscribe for more" CTAs.
- Write complete, natural spoken sentences (one cue = one complete thought) so prosody flows smoothly instead of breaking mid-sentence.
- Set default draft speed to `0.86` (calm ~150–160 wpm) with generous pauses (`pause` on turns, `hold` after complex diagrams) unless the user requests a different pace.
- Keep `say` (spoken pronunciation, e.g., `"four-oh-one"`, `"info stealers"`, `"Chrome one forty-six"`) separate from `show` (exact `.srt` caption text, e.g., `"401"`, `"infostealers"`, `"Chrome 146"`).

### 3. Human Voiceover First (TTS for Drafts Only)
- Run `npm run voice -- <ep> --script` to export `build/<ep>/voiceover-script.md` — a clean reading sheet showing exact filenames for the user to record in Voice Memos / Audacity.
- **Merging user recordings:** the user drops audio files (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, `.ogg`) into `voice/<ep>/`:
  - Per-cue (tightest animation sync): `voice/<ep>/<cue>.m4a`
  - Per-scene (one continuous take): `voice/<ep>/scene-<sceneId>.m4a`
  - Mixed mode works: recorded cues use human audio; missing cues fall back to local Kokoro TTS (`af_heart`, the only Grade-A voice in Kokoro-82M).
- Before building a TTS draft, always run `npm run voice -- <ep> --check` and inspect every phoneme line for mispronounced acronyms, versions, or jargon.
- Run `npm run voice -- <ep>` to clean desk rumble (`highpass=f=80`), trim silence, normalise to −16 LUFS / 48 kHz stereo (`public/audio/<ep>/narration.wav`), generate `build/<ep>/captions.srt`, and write `src/episodes/<ep>/timeline.json`.

### 4. Design Subject-Authentic Visuals (Zero AI Slop)
- Ground visuals in the subject's real instruments and artifacts — HTTP/2 wire dumps, DevTools Console, sequence ladders, SQLite rows, terminal traces, model tensor/attention matrices, packet captures, or code diffs (`src/components/Inspector.tsx`).
- **Avoid all AI-slop defaults:**
  - No dot-grid backgrounds, pastel shadowed SaaS cards, emoji/cartoon SVG icons, floating pill badges, placeholder channel watermarks, green "Fix:" boxes, bouncy pop-ins, or burned-in white subtitle boxes (upload `captions.srt` to YouTube CC instead).
  - Do not fall back to generic AI aesthetics (warm-cream serif broadsheets or neon-green-on-black hacker clichés).
  - Keep a disciplined palette: cool neutral workbench canvas (`#ECEFF3`), crisp hairline panes (`#FFFFFF`, 1px `#CBD5E1` border, 6px radius), IBM Plex Sans + IBM Plex Mono, and at most **two** functional accents (`#1D4ED8` protocol/active, `#C81E1E` attack/error).
- **Prevent YouTube "Generic or Repetitive" flags across episodes:** vary scene layouts within an episode (asymmetric split, side-by-side comparison, 3-lane sequence diagram, data table, protocol flow, stark typographic close) and tailor visual artifacts to each new topic rather than cloning one slide template.
- Extend the final scene's `Sequence` duration to `Math.ceil(EP.duration * fps)` so the closing sources screen holds cleanly to the end fade.

### 5. Review Stills, Render, and Verify
1. Run `npm run typecheck`.
2. Render a contact sheet across key timestamps:
   ```bash
   node scripts/stills.mjs <t1> <t2> ... --scale 0.5 --sheet
   cp out/stills/sheet.png out/stills/review-<unique-tag>.png
   ```
   Always copy to a **fresh filename** before inspecting with the Read tool (re-reading an overwritten path can show a stale cached image). Fix any text clipping, indentation (`whiteSpace: "pre"`), arrow misalignment, or dead whitespace before rendering.
3. Render the MP4 and copy captions: `npm run render` (or `npx remotion render src/index.ts <CompId> out/<slug>.mp4`).
4. Verify the **actual encoded MP4**:
   - `ffprobe`: 1920×1080, `h264`, `yuv420p`, 30 fps, `aac` 48 kHz stereo.
   - `ffmpeg -af ebur128`: integrated loudness near −16 LUFS.
   - Audio-vs-timeline RMS alignment check: confirm every caption window in `timeline.json` has active audio energy.
   - Extract a 2×2 verification sheet directly from the final MP4 to a fresh filename and view it with the Read tool.
5. Report exact file links, verification metrics, whether audio is human or TTS draft, and primary sources.

## Adding a New Episode (`ep02`, `ep03`, …)
1. Create `src/episodes/<ep>/script.json`, `Scenes.tsx`, and `Explainer.tsx`.
2. Register a new `<Composition>` in `src/Root.tsx` (or update the target composition/render script in `package.json`).
3. Keep `src/episodes/ep01` as a working reference; share reusable protocol UI primitives through `src/components/Inspector.tsx` and `src/theme.ts`.
