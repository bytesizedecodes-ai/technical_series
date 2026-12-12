---
name: technical-voice-production
description: Generate and validate episode narration using the repository's approved local Qwen3-TTS voice workflow, merging available human takes cue by cue. Its two check commands run in Pass 1; synthesis in Pass 2, after the script review.
when_to_use: In Pass 1 for its two checks only — `npm run voice -- <ep> --check` (what each cue will say) and `--script` (the reading sheet); in Pass 2, after the script review, for the narration itself (`npm run voice -- <ep>`), again whenever human recordings arrive in voice/<ep>/ or the narration needs correction, and whenever the pace is questioned. references/qwen-configuration.md is the authority for the engine's configuration.
---

# Technical Voice Production

## Objective
Produce clear, consistent narration from the reviewed cue-based script, using the existing local voice engine and human-take replacement workflow. Preserve the owner's approved voice configuration, privacy and project guardrails.

**The engine, the reference, the recipe (how the clone speaks), the pace and the commands are fixed, and they
are written out in [references/qwen-configuration.md](references/qwen-configuration.md)** — checked against
`scripts/build-voice.mjs` and `tools/qwen-tts/batch.py` on 2026-12-12. That reference is the authority for
the Qwen-specific configuration; this page is the procedure. Until that date these instructions lived in the
`technical-video` skill.

## Activation
- **In Pass 1**, only the two checks: `npm run voice -- <ep> --check` (what each cue will say) and
  `npm run voice -- <ep> --script` (the human reading sheet). They synthesise nothing.
- **In Pass 2, after the script review has passed** (`npm run script -- <ep>` prints `PROBLEMS: none`), the
  narration itself: `npm run voice -- <ep>`.
- Re-run it whenever human recordings are added to `voice/<ep>/` or the narration needs correction.
  A successful build never starts the next pass: Gate 2 and Gate 3 are Suren's (`AGENTS.md`).

## Required inputs
- the reviewed `src/episodes/<ep>/script.json` — `npm run script -- <ep>` passes on it (its schema is `technical-instructional-script`'s);
- the narration engine in `tools/qwen-tts/`, driven by `scripts/build-voice.mjs` — its configuration is in [references/qwen-configuration.md](references/qwen-configuration.md);
- the private reference recording `voice/reference/suren-reference.wav` and its exact transcript `voice/reference/suren-reference.txt`;
- available human takes in `voice/<ep>/`;
- `AGENTS.md`.

Never expose, copy into generated output, commit or transmit private voice reference material. `voice/` is in `.gitignore` for that reason.

## Workflow

### 1. Preflight
- Confirm the script uses the expected schema and sets `"speed": 0.86` in its header. The pronunciation check
  runs on the draft in Pass 1; the narration itself is built only from the script that has passed the script
  review (`npm run script -- <ep>`).
- Run the pronunciation check: `npm run voice -- <ep> --check` prints what each cue will say (`say`, falling
  back to `show`) and synthesises nothing. Read every spelled-out term — `say` respellings, placeholders,
  names — before anything is spoken. `npm run voice -- <ep> --script` exports the human reading sheet
  `build/<ep>/voiceover-script.md`.
- Identify acronyms, names, symbols, numbers and terms likely to be mispronounced.
- Compare against [references/pronunciation-guide.md](references/pronunciation-guide.md) and previous approved episodes.
- Report ambiguous pronunciations rather than guessing silently.

### 2. Inspect human takes
- Supported formats are `.m4a`, `.wav`, `.mp3`, `.aac`, `.flac` and `.ogg`. Two names work: **per cue**,
  `voice/<ep>/<cue>.m4a` (the tightest sync — best for animation), and **per scene**,
  `voice/<ep>/scene-<sceneId>.m4a` (one continuous take — the fastest to record). A per-scene take replaces
  the clone for *every* cue of that scene, even where a per-cue take exists; its cues share it by word count.
- Match each take to its cue or scene.
- Check whether the recording is intelligible, complete and appropriate.
- Human takes replace the cloned voice for their corresponding cue; do not blend or overwrite them without instruction.
- Do not delete source recordings.

### 3. Generate narration
- `npm run voice -- <ep>` speaks every uncached cue with **Qwen3-TTS 1.7B (MLX) in Suren's cloned voice**,
  through `uv run --project tools/qwen-tts python tools/qwen-tts/batch.py`: one model load, one batch. The
  model (`mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit`), its fallback, the cache and everything else the
  engine does are in [references/qwen-configuration.md](references/qwen-configuration.md).
- The voice is the clone of Suren's reference recording, `voice/reference/suren-reference.wav` with the exact
  words in `suren-reference.txt`. **Missing either, the build says how to add them and stops; it never falls
  back to another voice.**
- **Since 2026-12-12 that reference is the take Suren uploaded that day** — 37 seconds of his own reading,
  with every word he said in the `.txt` and nothing he did not say (the bracketed performance directions in
  his script are not spoken). His word: it is the voice for every recording hereafter. To change the voice,
  replace that pair; the build re-speaks every cue by itself. A new transcript is checked against its audio
  before it is trusted (2026-12-12: a local transcription, word for word).
- **How it speaks is his recipe, brought with that take:** the sampling (`temperature 0.72`, `top_p 0.90`,
  `top_k 40`, `repetition_penalty 1.1`, English), a cue of about 25 words as one piece and a longer one cut
  at its sentence breaks, and 0.18 s of silence between a cue's pieces. Between cues the script's own pauses
  stand: they carry the teaching pace. The numbers, and why the recipe stops there, are in the configuration
  reference.
- **Speed.** `"speed": 0.86` is the pace of the narration Suren approved on 2026-12-11 (an earlier episode
  build, since archived) — about 160 words per minute. Without it the clone speaks at about 188 words per
  minute, 18% faster than the voice he approved. Never change it to force a target runtime, and only when he
  asks for a different pace. On the reference of 2026-12-12 the build keeps that meaning with `VOICE_PACE`
  (the configuration reference's *Pace*): the voice talks faster, and the film's pace does not move with it. Decide the
  pace before the scenes exist: `speed` is a stretch laid over cached speech, so a later change moves the
  narration under finished scenes (step 6).
- The reference recording and every take are private: never commit them, never send voice data to an external
  service, never install another TTS engine or change the model without Suren's explicit approval. Never use
  the `video-agent-kit` speech tools (`AGENTS.md`); narration goes through this command only.

### 4. Merge and align
- The same command does the merge: human takes (cleaned with a high-pass at 80 Hz, edge-trimmed, 50 ms of
  air on each side) replace the clone cue by cue, and the whole track is normalised to −16 LUFS at 48 kHz
  stereo.
- Preserve cue order and identifiers.
- `npm run voice -- <ep>` writes four things: `public/audio/<ep>/narration.wav` (the track),
  `src/episodes/<ep>/timeline.json` (when every caption and scene starts and ends — what the scenes are timed
  with), `build/<ep>/captions.srt` (the subtitles to upload) and `build/<ep>/voiceover-script.md`. Every
  caption's audio length decides when the next one starts, so the picture never drifts from the voice.
- Do not silently alter the spoken wording. A pronunciation fix changes the `say` spelling and nothing else:
  make it, rebuild, and record it in the brief's review section, which Suren reads with the scenes. A change
  in what is said is `technical-instructional-script`'s.

### 5. Validate audio
**ZCode cannot hear the track.** Say so at every gate, and name what to listen for: the pace, and every
spelled-out term (`say` respellings, placeholders, names). The checks below are the ones it can run:

- **Every cue line in the build log reads a sane duration (0.5–15 s).** A cue that came out far too short or
  far too long is re-spoken: reword the `say` text, not the caption.
- **Pace check, every build:** `npm run script -- <ep>` prints the words of the spoken text (`say ?? show`) ÷
  the spoken caption seconds, and fails the episode when it is not about **160 per minute** (ep05 161.1,
  ep03 157.1). A figure near 188 means `speed` is missing from `script.json`.
- **Provenance:** the build's last line gives the counts — `75 cues (0 human, 75 cloned)` — and each cue
  line says `[HUMAN]` or `[CLONE]`. They must match the takes actually in `voice/<ep>/`.
- Also check: missing, duplicated or silent cues; clipped words and abrupt joins; pronunciation of technical
  terms; consistent perceived loudness and speaking pace; unnatural pauses or cue boundaries; audio duration
  and timeline alignment; correct use of human takes.

Do not apply aggressive processing that changes the speaker's natural character. Use only the repository's established audio processing. On the finished master, loudness and the caption windows are `technical-video-render-and-verify`'s checks.

### 6. If the pace changes after the scenes exist
`speed` is a stretch laid over cached speech, so a pace change rebuilds the narration in seconds, with no
synthesis. But the narration has then moved under the scenes: multiply every cue-relative reveal offset
(`at("cue") + k`) by old speed ÷ new speed, re-render the stills, and compare each caption's frame with the
one reviewed before (Episode 0: 124 offsets, 75 frames, all ≥ 0.998). The scenes are
`technical-remotion-scene-builder`'s; the frames are `technical-video-visual-review`'s.

### 7. Report provenance
State accurately which cues use cloned narration and which use human recordings. Never describe cloned narration as a human recording.

## Output contract
Use the existing repository commands and paths to produce:
- `public/audio/<ep>/narration.wav` — the assembled narration, −16 LUFS at 48 kHz stereo;
- `src/episodes/<ep>/timeline.json`;
- `build/<ep>/captions.srt`;
- `build/<ep>/voiceover-script.md`;
- the per-cue chunks in `build/<ep>/chunks/` — regenerated, never committed.

The voice validation report is given **in chat** — the cue counts, the pace figure, the cues to re-speak and
what to listen for — not written to a file. Do not create a competing audio pipeline or change expected output names.

## Quality checklist
- [ ] Script is approved and unchanged.
- [ ] Pronunciation check completed.
- [ ] Approved local model and voice configuration used.
- [ ] Approved speed retained.
- [ ] `"speed": 0.86` is in the script header: the pace is about 160 words per minute, not 188.
- [ ] Every cue's duration is sane (0.5–15 s).
- [ ] "ZCode cannot hear the track" was said at the gate, with what to listen for.
- [ ] Human takes correctly replace matching cues.
- [ ] No cue is missing, duplicated or silent.
- [ ] Audio is intelligible and free of clipping.
- [ ] Timeline and captions correspond to the spoken content.
- [ ] Narration provenance is reported honestly.
- [ ] Private voice reference material remains private and uncommitted.

## Boundaries
- Do not research or rewrite the episode.
- Do not modify visual design or scenes.
- Do not upload voice recordings to external services.
- Do not commit private reference recordings or credentials.
- Do not change the model, voice, speed or generation configuration without approval.
- Do not treat successful audio generation as approval of the narration.
- Do not start the storyboard, the scenes or the render on the strength of a successful build: Gate 2 and
  Gate 3 are Suren's (`AGENTS.md`).
