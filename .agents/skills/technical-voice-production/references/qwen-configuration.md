# Qwen voice workflow reference

The authority for the narration engine's configuration in this repository. Every line below was read from
`scripts/build-voice.mjs`, `tools/qwen-tts/batch.py`, `tools/qwen-tts/pyproject.toml` and `.gitignore` on
2026-12-12. If the code and this page disagree, the code is right: fix the page.

## The engine

- **Where:** `tools/qwen-tts/` — `pyproject.toml` (project `qwen-tts`, `requires-python = ">=3.11"`, one
  dependency, `mlx-audio>=0.3.0`), `uv.lock`, and `batch.py`, which loads the model once and speaks a batch
  of cues. `uv` creates `.venv` beside them; it is not committed.
- **How it is run:** never by hand. `npm run voice -- <ep>` (`scripts/build-voice.mjs`) writes
  `build/<ep>/chunks/jobs.json` and runs `uv run --project tools/qwen-tts python tools/qwen-tts/batch.py
  <jobs.json>` from the repository root. One model load per build, every uncached cue in one batch.
- **Model:** `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit` — the 8-bit conversion is the smallest that keeps
  1.7B quality. If it fails to load, `batch.py` tries the fallback
  `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16`. The environment variable `QWEN_TTS_MODEL` overrides the
  name; nothing else does.
- **Weights:** cached outside the repository, under `~/.cache/huggingface` (about 2 GB, downloaded on the
  first run).
- **Output of the engine:** raw mono float32 at 24 kHz, one `.f32` file per cue. The build trims, stretches
  and mixes; the engine only speaks.
- **System Python 3.9 is untouched** — `uv` supplies the 3.11 environment — and nothing is installed
  globally. No other TTS engine is used (Kokoro was removed; a leftover `"voice"` field in an old script does
  nothing).

## The voice reference — private

- `voice/reference/suren-reference.wav` — the reference recording, mono 24 kHz PCM — and
  `voice/reference/suren-reference.txt` — its exact words. The clone is only as good as these two files.
- **Since 2026-12-12 the reference is the take Suren uploaded that day.** His word: "i want the exact voice
  uploaded to be used … this is the one we need to use going forward for all recording". It is 37.25 s of his
  own reading, 104 words, in place of a 9.6 s take. Beside it, for the record:
  - `suren-uploaded-2026-12-12.mp3` — the upload, byte for byte. The `.wav` is that file decoded to mono
    24 kHz and nothing more: its level (−22.2 LUFS), its low end (no rumble) and its edges were measured and
    left alone.
  - `suren-reference-until-2026-12-12.wav` and `.txt` — the reference until that day. Nothing reads it.
- **The transcript holds what was said, not what was written to be said.** Suren's script carries performance
  directions — `[confident]`, `[curious, sharp]`, `[serious, dramatic pause]` — which the clone would read
  aloud; they are left out of the `.txt`, and every word he did say is kept, punctuation included. A
  transcript that does not match the audio is the first thing to check when a clone sounds wrong: 104 words
  in 37 s is 168 words a minute, and every pause in the audio fell where a sentence of his script ends.
- **Missing either, the build prints how to add them and exits. It never falls back to another voice.** Its
  own instruction: record about a minute of natural speech, then
  `ffmpeg -i recording.m4a -ac 1 -ar 24000 -c:a pcm_s16le voice/reference/suren-reference.wav`, and write the
  exact words of the recording into the `.txt`.
- A fingerprint of the reference audio (the first 12 hex characters of its SHA-256) is part of the cache key,
  so a new reference re-speaks every cue instead of the cache quietly keeping the old voice.
- `voice/` is in `.gitignore`. Never commit, copy into generated output, or transmit the reference or any
  take; never send voice data to an external service. Never use the `video-agent-kit` speech tools —
  narration goes through `npm run voice` only (`AGENTS.md`).

## How the clone speaks — Suren's recipe (2026-12-12)

He brought the recipe with the reference and asked for it on every recording. Where it met the course's own
timing the course kept its timing — "do what is best for the educational course, but i want the exact voice
uploaded to be used". The code is `GEN`, `CHUNK_WORDS`, `PIECE_MIN_WORDS` and `spokenPieces()` in
`scripts/build-voice.mjs`; the build writes `GEN` into the job file's `generation` block and the engine speaks
with it, so the two cannot disagree.

- **Sampling**, on every piece the engine generates: `temperature=0.72`, `top_p=0.90`, `top_k=40`,
  `repetition_penalty=1.1`, `lang_code="English"`. (The engine's own defaults are 0.9, 1.0, 50, 1.05 and
  `auto`.)
- **Pieces:** a cue is one piece while it is about 25 words. A longer cue is spoken at a sentence break — the
  most even one that leaves eight words or more on either side, never a fragment — and a side that is still
  long is cut again. A line with no such break (one 29-word sentence) is spoken whole. Episode 0's 61 cues
  are 65 pieces: four cues of 26–32 words are cut in two (16|16, 18|8, 9|18, 9|20).
- **The join:** a piece keeps 50 ms of air on each side and 0.08 s more is laid between two, so 0.18 s of
  silence falls between the sentences of one cue. The build prints `(2 pieces)` on such a cue.
- **Between cues the recipe does not reach.** The silence after a cue is the script's own `pause`, and a
  scene's `hold` and `gap`: authored per cue and reviewed, and the reason the film runs at about 150 words a
  minute while the speech runs at 160. A flat 0.18 s between every cue would take the teaching pauses out of
  every episode. That was read as against the course's interest and not done; it is Suren's call if he wants
  it.

## Commands

| Task | Command | Writes |
| --- | --- | --- |
| What each cue will say (no synthesis) | `npm run voice -- <ep> --check` | nothing — it prints `say ?? show` for every cue |
| The human reading sheet | `npm run voice -- <ep> --script` | `build/<ep>/voiceover-script.md` |
| Build the narration | `npm run voice -- <ep>` | `public/audio/<ep>/narration.wav` (−16 LUFS, 48 kHz stereo), `src/episodes/<ep>/timeline.json`, `build/<ep>/captions.srt`, `build/<ep>/voiceover-script.md`, chunks under `build/<ep>/chunks/` |

The build needs `uv` (`brew install uv`); it says so and stops when `uv` is missing. `--check` and `--script`
run in Pass 1; the build runs in Pass 2, after the script review (`npm run script -- <ep>`).

## The cache

- Each piece's raw speech is cached as `build/<ep>/chunks/<hash>.f32`, keyed by
  `qwen3-1.7b|<reference fingerprint>|<recipe>|raw|<text>` — **the voice, the recipe and the text only, never
  the speed.** So a pace change re-times the narration in seconds, with no synthesis; only a changed `say`, a
  new reference or a changed recipe makes the engine speak again.
- Clips cached before pace was separated from the key (keyed with the speed they were finished at) are still
  read, so an old cache is not wasted.
- A chunk is used only if it decodes to between 0.2 and 30 seconds.
- The chunks and the draft track (`build/<ep>/narration-raw.wav`) are regenerated and never committed.

## Pace

- `script.json` → `speed`. Unset means `1`, the clone's natural pace — **about 188 words per minute**.
- **Set `0.86`.** It is the pace of the narration Suren approved on 2026-12-11 (an earlier episode build,
  since archived), about 160 words per minute; the natural pace is 18% faster than the voice he approved.
  Change it only when he asks for a different pace. Episode 0 was first built without it, and the narration,
  the scenes and every review frame had to be redone.
- **`VOICE_PACE` keeps that meaning on the reference of 2026-12-12.** That take talks faster than the one
  the pace was set on: built with `speed` 0.86 and no calibration, its clone ran at 170.4 words a minute (a
  natural pace of 198, against 187 before). The build lays `VOICE_PACE = 187 / 198` under `speed`, so 0.86
  is again about 160 — measured at 161.1 on ep05's 61 cues, the figure the previous voice gave — and the
  film's teaching pace does not move when the voice does. The price is a deeper stretch (0.81 against
  0.86). If the voice sounds stretched to him, `VOICE_PACE = 1` gives the take's own brisker feel at 170
  words a minute; that is his call, and it was not taken. With a new reference: set it to 1, build once,
  read the pace `npm run script` prints, and set it to 187 over that figure.
- The speed is a time-stretch (ffmpeg `atempo`) laid over the cached speech after its edges are trimmed, so
  the timbre stays the clone's.
- The narration is about **160 words per minute of speech** and about **150 words per minute of film** (the
  gaps and holds take the rest): ep05 1,091 words → 7:24 (148 a minute of film); ep03 1,266 → 8:43.

**The pace check, every build:** `npm run script -- <ep>` (`scripts/check-script.mjs`). It prints the words
of the spoken text (`say ?? show`) ÷ the spoken caption seconds, and fails the episode when the figure is not
about 160 per minute. On 2026-12-12 it printed 161.1 for ep05 (170.4 before `VOICE_PACE` was set) and 157.1
for ep03 on the reference of 2026-12-12 (159.5 on the previous one). About 187 means `speed` is missing. It also lists the cues outside the sane 0.5–15 s (`RE-SPEAK`): reword their `say`, not their
caption. No one-off script is needed for it; a long one-off goes in a file, never inline `node -e '…'` in zsh.

**If the pace changes after the scenes exist**, the narration has moved under them: multiply every
cue-relative reveal offset (`at("cue") + k`) by old speed ÷ new speed, re-render the stills and compare each
caption's frame with the one reviewed before (Episode 0: 124 offsets, 75 frames, all ≥ 0.998).

## Human takes

- Folder `voice/<ep>/` (not committed). Formats `.wav`, `.m4a`, `.mp3`, `.aac`, `.flac`, `.ogg`.
- **Per cue** — `voice/<ep>/<cue>.m4a`: the tightest animation sync. **Per scene** —
  `voice/<ep>/scene-<sceneId>.m4a`: one continuous take, the fastest to record.
- **A human take always replaces the clone.** A per-scene take replaces it for every cue of that scene, even
  where a per-cue take exists; the scene's cues share the take in proportion to their word counts.
- Processing of a take: an 80 Hz high-pass (desk and air rumble), silence trimmed off the edges, 50 ms of air
  left on each side. Nothing else touches the voice.
- The whole track is normalised in three steps — a measuring `loudnorm=I=-16:TP=-1.5:LRA=11` pass, a second
  `loudnorm` pass with the measured values, then a measured trim behind an `alimiter` — and exported at 48 kHz
  stereo for YouTube. The build prints the result (`narration normalised: -16.0 LUFS integrated`); a single
  `loudnorm` pass landed at −17.3, in the track and in the film (Episode 1, 2026-12-12).

## Timing the build derives

- Each caption's real audio length decides when the next starts. A cue's `pause` (default 0.35 s) follows it
  unless it is the scene's last.
- A cue spoken in pieces is one caption on the timeline: its pieces are joined, with the recipe's 0.18 s
  between them, before the cue is placed.
- A scene's picture starts `pre` seconds (default 0) before its first caption; the first scene starts at 0.
  A scene ends after its last caption, plus `hold` (default 0) and `gap` (default 0.9 s).
- `leadIn` (default 0) is the silence before the first caption; `tail` is kept after the last scene's gap so
  the sources screen holds.
- The build prints one line per cue — scene, cue, `[HUMAN]` or `[CLONE]`, duration, caption — and ends with
  the counts: `75 cues (0 human, 75 cloned), 9 scenes, 704.1 s`.
