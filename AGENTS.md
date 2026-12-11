# Technical Series — Project Context

Code-rendered 1080p YouTube technical explainer videos on AI and cybersecurity, built with Remotion 4,
local **Qwen3-TTS 1.7B narration in Suren's own cloned voice** (the reference recording lives in
`voice/reference/`, private), and `ffmpeg`. Every episode is delivered with its whole YouTube upload
set: the film, its captions, a thumbnail typeset from the series template, and the package.

Before researching, scripting, designing scenes, or rendering an episode, read and follow:
- `.agents/skills/technical-video/SKILL.md` (also linked as the `technical-video` skill)
- `.agents/skills/technical-video/references/youtube-monetization.md`
- `.agents/skills/technical-video/references/thumbnail-template.md` (the one thumbnail frame every episode uses)
- `.agents/skills/technical-video/references/youtube-upload.md` (what each episode needs for YouTube Studio)
- `docs/curriculum/README.md` (the teaching method; `cryptography.md` is the episode slate)

## Style Boundary (Do Not Mix Legacy Brand Rules)

Older ByteSized Decodes styling in global memory (dot-grid `#D8D8D8`, warm off-white `#F8F8F8`, dusty
blue `#7192CC`, story-hook cards, Nano Banana image prompts) does **not** apply in this repo.

Use this repo's DevTools / protocol-inspector visual system (`src/theme.ts`, `src/components/Inspector.tsx`):
- **Canvas:** near-white graph paper — `#FBFCFE` with light lattice lines `#DFE5F3` in `96px` squares
  (`Lattice` in `src/components/Inspector.tsx`; approved by Suren on 2026-12-11). White panes `#FFFFFF`,
  chrome `#F5F7FA`, code `#F8FAFC`, `IBM Plex Sans` + `IBM Plex Mono`.
- **Alerts carry colour, not borders:** alert and callout text uses the tinted fill and coloured text
  with **no border strokes** (`Callout` in `Inspector.tsx`; Suren, 2026-12-11). Inspector window panes
  keep their crisp 1px rules — only alert/callout boxes go borderless.
- **Two chromatic accents only:** `#1D4ED8` (cobalt — active session/protocol/normal path) and `#C81E1E`
  (crimson — attack/interception/failure).
- **Banned visuals:** dot grids (the approved background is the square lattice above, not dots), shadowed pastel cards, cartoon/emoji SVGs, floating pill badges, channel
  watermarks (no confirmed channel name yet), green "Fix:" boxes, bouncy pop-ins, burned-in subtitle
  boxes (upload `.srt` to YouTube CC instead).
- **Anti-repetition:** vary scene geometry and real subject artifacts across scenes and episodes so
  YouTube never flags episodes as generic or template-based.
- **Thumbnails are typography only** (Suren's template, 2026-12-11: `docs/artwork/thumbnail-template.png`):
  near-white `#F4F5F7` paper, navy `#09203C` and blue `#043174` capitals in **Urbanist** (thumbnails only
  — episodes keep IBM Plex), two rules, two badges. No illustrations, faces, icons, glow, gradients,
  logos or backgrounds, and never an image model: it is typeset in code (`src/Thumbnail.tsx`) and only
  the course number, the title lines and the episode number change. Anti-repetition is for scenes; the
  thumbnail frame stays identical.

## Repo Layout

- `src/episodes/<ep>/script.json` — scene-by-scene narration (`say` for spoken pronunciation vs `show`
  for `.srt` captions). Every script sets `"speed": 0.86`: the pace of the narration Suren approved
  (about 160 words per minute; the clone's un-set pace is 18% faster and has never been approved).
- `src/episodes/<ep>/Scenes.tsx` & `Explainer.tsx` — Remotion scenes synced via `at("cue")` from generated
  `timeline.json`.
- `src/Root.tsx` — Remotion composition registration (`1920x1080`, `30 fps`); every episode registers
  its composition here under its own id when its scenes are built.
- `src/episodes/<ep>/meta.json` — where the episode sits (`course`, `level`, `number`) and its thumbnail
  title (`thumbnail`: one to three short lines).
- `src/Thumbnail.tsx` — the series thumbnail, the one composition every episode shares (`Thumbnail` in
  `src/Root.tsx`); `scripts/thumbnail.mjs` feeds it from `meta.json`. Fonts are listed in
  `src/fonts.json` and copied into `public/fonts` by `npm run fonts`.
- `src/components/Inspector.tsx`, `src/components/Overlay.tsx`, `src/theme.ts`, `src/anim.ts` — shared
  protocol-inspector primitives and motion helpers. The retired ep01 (archived 2026-12-11 to
  `~/Documents/technical-series-archive/` and in git history) remains the pattern reference for
  protocol scenes.
- `voice/reference/` — Suren's voice-clone reference recording + exact transcript (private, not committed).
- `voice/<ep>/` — drop folder for real human takes (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, `.ogg`;
  per-cue `<cue>.m4a` or per-scene `scene-<sceneId>.m4a`); a take replaces the clone for its cue.
- `build/<ep>/` — `sources.md`, `voiceover-script.md`, `captions.srt`, `youtube/package.md`; narration
  chunks and the draft track are regenerated and not committed.
- `out/` — what is uploaded to YouTube (`<ep>-<slug>.mp4`, `<ep>-<slug>.srt`, `<ep>-thumbnail.png`) and
  `stills/` review frames per render (`<ep>/<tag>/manifest.json`).
- `docs/artwork/` — the thumbnail template every episode's thumbnail follows, and artwork plates.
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
| Build narration + `timeline.json` + `.srt` (cloned voice + human takes) | `npm run voice -- <ep>` |
| Render one review frame per cue + contact sheets + manifest | `npm run still -- <ep> --tag <tag>` |
| Open interactive Remotion preview | `npm run studio` |
| TypeScript check | `npm run typecheck` |
| Render the YouTube thumbnail (`out/<ep>-thumbnail.png`, 3840x2160 PNG) | `npm run thumbnail -- <ep>` |
| Render final MP4 + copy `.srt` + make the thumbnail | `npm run render -- <ep>` |
| Start Patchbay (the viewer) | `cd patchbay && npm start` → `http://127.0.0.1:4173` |
| Patchbay tests and type check | `cd patchbay && npm test` · `cd patchbay && npm run typecheck` |

## Environment Guardrails

- Node + `ffmpeg` + the approved `uv`/`tools/qwen-tts` narration engine; nothing else global
  (no Homebrew formulas) without explicit approval. System Python 3.9 untouched; `ffmpeg` has no
  `drawtext` filter (all text/graphics render in Remotion).
- Do not use paid Z.ai web search/reader tools; use free keyless web search/fetch or `curl`.
- Do not generate photorealistic AI B-roll or synthetic personas; every episode uses code-rendered
  diagrams, and the narration voice is **Suren's own cloned voice** generated locally. A real human
  take in `voice/<ep>/` always replaces the clone. Reports always state the narration source honestly
  (cloned voice vs human), and whether Suren discloses AI voiceover on YouTube is his call.
- Never edit anything under `patchbay/` while making an episode.

## Pre-Delivery Verification Checklist

1. `npm run typecheck` passes cleanly.
2. Inspect the review frames of the current tag (`out/stills/<ep>/<tag>/`, copied to a fresh filename
   to avoid stale image caching) for clipping, indentation (`whiteSpace: "pre"`), alignment, and dead
   whitespace before rendering full video.
3. Final scene's `Sequence` extends to `Math.ceil(EP.duration * fps)` so the closing
   `PRIMARY SOURCES & SPECIFICATIONS` screen holds cleanly to the fade.
4. Verify the encoded MP4:
   - `ffprobe`: `1920x1080`, `h264`, `yuv420p`, `30 fps`, `aac` `48 kHz` stereo.
   - `ffmpeg -af ebur128`: integrated loudness near `-16 LUFS`.
   - Audio-vs-timeline RMS check confirming every caption window has active audio energy.
   - 2x2 frame sheet extracted directly from the final MP4 and visually inspected.
5. Thumbnail `out/<ep>-thumbnail.png`: 3840x2160 PNG under 50 MB; differs from
   `docs/artwork/thumbnail-template.png` only in the course number, the title lines and the episode
   number; its title is legible at about 320 px wide.
6. Report exact file paths (film, captions, thumbnail, package), verification metrics, the narration
   source (cloned voice or human takes), and primary sources.

## How Episodes Get Made — the ZCode workflow

There is no agent team. ZCode does every pass, prompted by Suren in the ZCode app; Patchbay is only a
viewer. An episode moves through **three passes** with a gate after each, and every approval happens in
chat, from Suren — never from a file state, a step being next, or ZCode's own judgement:

1. **Research pass** — verify primary sources, write `build/<ep>/sources.md` +
   `src/episodes/<ep>/script.json` and the thumbnail title in `src/episodes/<ep>/meta.json`, run
   `npm run voice -- <ep> --check` and `npm run thumbnail -- <ep>`. The review checklist audits
   claims against sources, the term check, the hook chain, and the thumbnail. **Gate: Suren approves
   the script and the thumbnail.**
2. **Build pass** — `npm run voice -- <ep>`, write scenes, `npm run typecheck`, `npm run still -- <ep>
   --tag <N>`, and present the frames. **Gate: Suren approves the scenes** (and drops real takes into
   `voice/<ep>/` whenever ready — every build merges what is there).
3. **Render pass** — `npm run render -- <ep>`, the full verification (ffprobe / ebur128 / caption-window
   energy / 2×2 sheet / thumbnail), and the YouTube upload package (film, captions, thumbnail,
   `build/<ep>/youtube/package.md` — the checklist is in the skill). **Gate: Suren watches the master
   and approves**; he uploads the `.mp4`, the `.srt`, the thumbnail and the package's text to YouTube
   Studio himself.

The full per-pass checklists, the evidence-classification rules, the hook chain and the term check live
in `.agents/skills/technical-video/SKILL.md`; the teaching rules live in `docs/curriculum/README.md`.
There is no task board: the files on disk are the record, and Patchbay shows them.
