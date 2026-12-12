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
- **Missing either, the build prints how to add them and exits. It never falls back to another voice.** Its
  own instruction: record about a minute of natural speech, then
  `ffmpeg -i recording.m4a -ac 1 -ar 24000 -c:a pcm_s16le voice/reference/suren-reference.wav`, and write the
  exact words of the recording into the `.txt`.
- A fingerprint of the reference audio (the first 12 hex characters of its SHA-256) is part of the cache key,
  so a new reference re-speaks every cue instead of the cache quietly keeping the old voice.
- `voice/` is in `.gitignore`. Never commit, copy into generated output, or transmit the reference or any
  take; never send voice data to an external service. Never use the `video-agent-kit` speech tools —
  narration goes through `npm run voice` only (`AGENTS.md`).

## Commands

| Task | Command | Writes |
| --- | --- | --- |
| What each cue will say (no synthesis) | `npm run voice -- <ep> --check` | nothing — it prints `say ?? show` for every cue |
| The human reading sheet | `npm run voice -- <ep> --script` | `build/<ep>/voiceover-script.md` |
| Build the narration | `npm run voice -- <ep>` | `public/audio/<ep>/narration.wav` (−16 LUFS, 48 kHz stereo), `src/episodes/<ep>/timeline.json`, `build/<ep>/captions.srt`, `build/<ep>/voiceover-script.md`, chunks under `build/<ep>/chunks/` |

The build needs `uv` (`brew install uv`); it says so and stops when `uv` is missing. `--check` and `--script`
run in Pass 1; the build runs after Gate 1.

## The cache

- Each cue's raw speech is cached as `build/<ep>/chunks/<hash>.f32`, keyed by
  `qwen3-1.7b|<reference fingerprint>|raw|<text>` — **the voice and the text only, never the speed.** So a
  pace change re-times the narration in seconds, with no synthesis; only a changed `say` or a new reference
  makes the engine speak again.
- Clips cached before pace was separated from the key (keyed with the speed they were finished at) are still
  read, so an old cache is not wasted.
- A chunk is used only if it decodes to between 0.2 and 30 seconds.
- The chunks and the draft track (`build/<ep>/narration-raw.wav`) are regenerated and never committed.

## Pace

- `script.json` → `speed`. Unset means `1`, the clone's natural pace — **about 188 words per minute**.
- **Set `0.86`.** It is the pace of the ep03 narration Suren approved on 2026-12-11, about 160 words per
  minute; the natural pace is 18% faster than the voice he approved. Change it only when he asks for a
  different pace. Episode 0 was first built without it, and the narration, the scenes and every review frame
  had to be redone.
- The speed is a time-stretch (ffmpeg `atempo`) laid over the cached speech after its edges are trimmed, so
  the timbre stays the clone's.
- The narration is about **160 words per minute of speech** and about **150 words per minute of film** (the
  gaps and holds take the rest): ep05 1,781 words → 11:44, ep03 1,515 → 10:11.

**The pace check, every build.** A long one-off script goes in a file, never inline `node -e '…'` in zsh:

```js
// Narration pace of a built episode — the "pace check, every build".
//   node /tmp/<ep>-review/pace.js src/episodes/<ep>/script.json src/episodes/<ep>/timeline.json
// Words are counted in the spoken text (say, falling back to show); the seconds are the caption windows.
const fs = require("node:fs");
const [scriptFile, timelineFile] = process.argv.slice(2);
const script = JSON.parse(fs.readFileSync(scriptFile, "utf8"));
const { scenes, duration } = JSON.parse(fs.readFileSync(timelineFile, "utf8"));
const caps = scenes.flatMap((s) => s.captions);
const words = script.scenes.flatMap((s) => s.captions).reduce((n, c) => n + (c.say ?? c.show).trim().split(/\s+/).length, 0);
const spoken = caps.reduce((n, c) => n + (c.end - c.start), 0);
const short = caps.filter((c) => c.end - c.start < 0.5 || c.end - c.start > 15);
console.log(`${script.id}: speed ${script.speed ?? 1} · ${caps.length} cues · ${words} words · spoken ${spoken.toFixed(1)} s`);
console.log(`  ${(words / spoken * 60).toFixed(1)} words per minute of speech (about 160 is the approved pace; about 188 means speed is missing)`);
console.log(`  ${(words / duration * 60).toFixed(0)} words per minute of film · film ${duration.toFixed(1)} s`);
for (const c of short) console.log(`  RE-SPEAK ${c.cue}: ${(c.end - c.start).toFixed(2)} s`);
```

It reports, it does not pass or fail: on 2026-12-12 it printed 161.6 for ep05 and 158.9 for ep03. About 188
means `speed` is missing. The `RE-SPEAK` lines are the cues outside the sane 0.5–15 s: reword their `say`,
not their caption.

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
- The whole track is normalised in one pass — `loudnorm=I=-16:TP=-1.5:LRA=11` — and exported at 48 kHz
  stereo for YouTube.

## Timing the build derives

- Each caption's real audio length decides when the next starts. A cue's `pause` (default 0.35 s) follows it
  unless it is the scene's last.
- A scene's picture starts `pre` seconds (default 0) before its first caption; the first scene starts at 0.
  A scene ends after its last caption, plus `hold` (default 0) and `gap` (default 0.9 s).
- `leadIn` (default 0) is the silence before the first caption; `tail` is kept after the last scene's gap so
  the sources screen holds.
- The build prints one line per cue — scene, cue, `[HUMAN]` or `[CLONE]`, duration, caption — and ends with
  the counts: `75 cues (0 human, 75 cloned), 9 scenes, 704.1 s`.
