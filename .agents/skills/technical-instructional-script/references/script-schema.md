# The `script.json` schema

The exact shape `scripts/build-voice.mjs` reads (through `npm run voice -- <ep>`). Nothing else is read: a
field not listed here does nothing. Start a new episode from the newest episode's file.

```json
{
  "id": "ep05",
  "title": "How Cryptography Protects the Digital World — the Problem Before the Math",
  "speed": 0.86,
  "leadIn": 1,
  "tail": 3,
  "scenes": [
    {
      "id": "hook",
      "chapter": "01 / THREE THINGS",
      "pre": 0,
      "gap": 0.65,
      "hold": 1.2,
      "captions": [
        { "cue": "three", "say": "…", "show": "…", "pause": 0.3 }
      ]
    }
  ]
}
```

## The fields

| Level | Field | Meaning | Default in the build |
| --- | --- | --- | --- |
| Script | `id` | the episode id; copied into `timeline.json` | — |
| Script | `title` | the episode title: the head of the reading sheet, and the master's file name when `meta.json` has no `slug` | — |
| Script | `speed` | the narration pace — a time-stretch laid over the clone's cached speech | unset = 1 = the clone's natural pace, about 188 words per minute. **Always write `0.86`** |
| Script | `leadIn` | seconds of silence before the first caption | 0 |
| Script | `tail` | seconds kept after the last scene's gap, so the sources screen holds | none: without it the film's duration is not a number (ep03 and ep05 use 3) |
| Scene | `id` | must equal the key of the scene's component in `Scenes.tsx`; a per-scene take is `voice/<ep>/scene-<id>.m4a` | — |
| Scene | `chapter` | the section label on screen, at the top left of every screen of the scene | — |
| Scene | `pre` | seconds the scene's picture starts before its first caption | 0 |
| Scene | `gap` | the silence after the scene's last caption and its `hold` | 0.9 |
| Scene | `hold` | extra silence before the gap, for the last reveal to settle | 0 |
| Caption | `cue` | the cue id — **unique across the whole episode**; a take named `voice/<ep>/<cue>.m4a` replaces the clone for this cue | — |
| Caption | `say` | what the voice reads | — |
| Caption | `show` | the caption text, for the `.srt` | falls back to `say` |
| Caption | `pause` | the silence after this caption (not after the scene's last one) | 0.35 |

A leftover `"voice"` field in an old script (from the removed Kokoro engine) is ignored.

## What the build makes of it

- The narration speaks `say` when it is given, otherwise `show`. The captions show `show`, otherwise `say`.
- Every clip's real audio length decides when the next one starts, so the picture never drifts from the voice.
- The first scene starts at 0; each later scene starts `pre` seconds before its first caption; a scene ends
  after its last caption's `hold` and `gap`.
- `src/episodes/<ep>/timeline.json` is written as
  `{ id, title, fps: 30, audio, duration, scenes: [{ id, chapter, start, end, captions: [{ cue, show, start, end }] }] }`.
  It is what `at("cue")` reads in the scenes.

## Rules the checks enforce

- `npm run typecheck` (through `scripts/design-check.mjs`) fails on the owner's name, the repository, a
  home-directory path or a path inside this project — in `say`, in `show` or in the scene label — and on a
  placeholder (any `[UPPERCASE]` word such as `[SITE]`) in what is shown.
- `npm run script` (`scripts/check-script.mjs`) fails on a missing `"speed": 0.86`, a repeated cue id, a
  term that belongs to a later episode of the glossary, a missing bridge cue, an absolute safety claim,
  "imagine" or a site address; with a built narration it also fails on a pace far from 160 words per minute.
- The rest of the term rules of `docs/curriculum/README.md` — a new term defined at first use, a glossary
  row for it, a recurring term reusing the glossary definition — is the independent read's half of the script
  review ([script-quality-checklist.md](script-quality-checklist.md)).
