# Patchbay

A local, read-only viewer for the Technical Series repository. It shows what ZCode makes: the review
screens of each render, the videos with their player and delivery checks, the course plan and every
episode's research, script and sources, the pitch sets, and what changed on disk lately. It never starts
work and never writes to the repository — you prompt ZCode in its own app, ZCode makes the files, and
Patchbay shows them the moment they appear.

```
cd patchbay && npm start          → http://127.0.0.1:4173  (opens in your browser)
```

Node 22.18 or newer (Patchbay runs its TypeScript on Node's own type stripping) and the repository's
existing `ffmpeg` (for the film measurements). Run `npm install` in `patchbay/` once: the interface is
built on shadcn/ui, and that installs the tools that compile its stylesheet. The server itself uses only
Node's own modules, and `npm start` rebuilds the stylesheet first.

## Pages

| Page | Shows |
| --- | --- |
| **Home** | Progress per course (planned, started, rendered, published), what changed recently, what is next. |
| **Courses** | The curriculum: every course, its levels and modules as tables — title, hook, on-screen artifact, terms, and a status column that links to the episode. |
| **Episodes** | Every `epXX` on disk, including research-only folders. |
| **Episode** | A large viewport with an inspector rail beside it. Tabs: **Screens** (review frames by scene, with captions, a full-size viewer with zoom and per-frame notes), **Video** (a player with cue timeline, chapters, captions toggle, keyboard shortcuts, frame stepping and A–B loop, plus the delivery checks), **Script** (scenes and cues, with pronunciation and human coverage), **Sources**, **Voiceover** (your recordings, playback, what they cover), **Package** (the YouTube thumbnail and the package with copy buttons), **Files** (everything else, including research artifacts). |
| **Method** | `docs/curriculum/README.md`, the teaching and production method. |
| **Pitches** | Every pitch set with the chosen pitch marked. |
| **Activity** | Recent file changes, grouped by episode. |

Where an episode page would otherwise dead-end, the inspector rail offers **Ask ZCode** prompts you can
copy: what is missing is one click from the request that produces it.

## Voiceover

Narration is generated locally with **Qwen3-TTS 1.7B (MLX)** in Suren's own cloned voice — the reference
recording lives in `voice/reference/` (private, not committed). Your per-cue or per-scene recordings go
into `voice/<ep>/`, one file per cue named after the cue (`login.m4a`) or one take per scene
(`scene-hook.m4a`); the episode page shows which cues they cover. When a film is rendered, human takes
in `voice/<ep>/` replace the cloned-voice narration cue by cue.

## Tests

```
cd patchbay && npm test            # catalog, curriculum parser, the read-only API, live updates, film verification
cd patchbay && npm run typecheck
```

The verification tests measure the real delivered master (`out/course-1/00.episode1/what-is-cryptography.mp4`) when it is present.

## Where things live

- The repository is the whole record: `src/episodes/<ep>/` (script, scenes, timeline, meta),
  `build/<ep>/` (sources, captions, recording sheet, narration, YouTube package),
  `public/audio/<ep>/narration.wav`, `out/stills/<ep>/<tag>/` (review frames per render, with
  `manifest.json`), `out/course-<level>/<module>.episode<number>/` (each episode's upload set: the film, its captions,
  `thumbnail.png` and a copy of `package.md`; Patchbay's Upload-folder pane shows the folder), `out/stills/…`, `docs/` (curriculum, pitches).
- `patchbay/data/` — Patchbay's own log. The old production database stays there as a record; the viewer
  no longer opens it. Not committed.

## What Patchbay will not do

- Start work, write to the repository, or sign off anything. You approve stages by telling ZCode in chat.
- Read anything outside `out/`, `build/`, `src/episodes/`, `voice/`, `public/audio/` and `docs/` — not
  `.env`, not `package.json`, not the old database (the API refuses such paths; tests check that).
- Serve anything but `127.0.0.1`.
