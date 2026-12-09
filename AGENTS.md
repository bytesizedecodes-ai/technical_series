# Technical Series — Project Context

Code-rendered 1080p YouTube technical explainer videos on AI and cybersecurity, built with Remotion 4, local Kokoro-82M (draft TTS only), and `ffmpeg`.

Before researching, scripting, designing scenes, or rendering an episode, read and follow:
- `.agents/skills/technical-video/SKILL.md` (also linked as the `technical-video` skill)
- `.agents/skills/technical-video/references/youtube-monetization.md`

## Style Boundary (Do Not Mix Legacy Brand Rules)

Older ByteSized Decodes styling in global memory (dot-grid `#D8D8D8`, warm off-white `#F8F8F8`, dusty blue `#7192CC`, story-hook cards, Nano Banana image prompts) does **not** apply in this repo.

Use this repo's DevTools / protocol-inspector visual system (`src/theme.ts`, `src/components/Inspector.tsx`):
- **Surfaces & typography:** cool neutral canvas `#ECEFF3`, white panes `#FFFFFF`, chrome `#F5F7FA`, code `#F8FAFC`, `1px solid #CBD5E1` borders, `6px` radius, `IBM Plex Sans` + `IBM Plex Mono`.
- **Two chromatic accents only:** `#1D4ED8` (cobalt — active session/protocol/normal path) and `#C81E1E` (crimson — attack/interception/failure).
- **Banned visuals:** dot grids, shadowed pastel cards, cartoon/emoji SVGs, floating pill badges, channel watermarks (no confirmed channel name yet), green "Fix:" boxes, bouncy pop-ins, burned-in subtitle boxes (upload `.srt` to YouTube CC instead).
- **Anti-repetition:** vary scene geometry and real subject artifacts across scenes and episodes so YouTube never flags episodes as generic or template-based.

## Repo Layout

- `src/episodes/<ep>/script.json` — scene-by-scene narration (`say` for spoken pronunciation vs `show` for `.srt` captions), default draft `speed: 0.86`, `voice: "af_heart"`.
- `src/episodes/<ep>/Scenes.tsx` & `Explainer.tsx` — Remotion scenes synced via `at("cue")` from generated `timeline.json`.
- `src/episodes/ep01/` — working reference episode ("How an attacker steals a session cookie").
- `src/Root.tsx` — Remotion composition registration (`1920x1080`, `30 fps`).
- `src/components/Inspector.tsx`, `src/components/Overlay.tsx`, `src/theme.ts`, `src/anim.ts` — shared protocol-inspector primitives and motion helpers.
- `voice/<ep>/` — drop folder for Suren's real human voiceover recordings (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, `.ogg`; per-cue `<cue>.m4a` or per-scene `scene-<sceneId>.m4a`; mixed human + Kokoro fallback works).
- `build/<ep>/` — generated `voiceover-script.md`, `captions.srt`, and local model cache.
- `out/` — rendered `.mp4`, `.srt`, and `stills/` contact sheets.

## Commands

| Task | Command |
| --- | --- |
| Export human recording sheet | `npm run voice -- <ep> --script` |
| Check Kokoro phonemes before TTS draft | `npm run voice -- <ep> --check` |
| Build narration track + `timeline.json` + `.srt` | `npm run voice -- <ep>` |
| Render contact sheet at timestamps (seconds) | `npm run still -- <t1> <t2> ... --scale 0.5 --sheet` |
| Open interactive Remotion preview | `npm run studio` |
| TypeScript check | `npm run typecheck` |
| Render final MP4 + copy `.srt` | `npm run render` (or `npx remotion render src/index.ts <CompId> out/<slug>.mp4`) |

## Environment Guardrails

- Use the existing Node + `ffmpeg` setup only; do not install global packages or Homebrew formulas without explicit approval.
- System Python on this Mac is 3.9 only; installed `ffmpeg` has **no `drawtext` filter** (all text/graphics render in Remotion).
- Do not use paid Z.ai web search/reader tools; use free keyless web search/fetch or `curl`.
- Do not generate photorealistic AI B-roll or synthetic personas; every published episode uses code-rendered diagrams + Suren's human voiceover + primary-source citations on the closing card.

## Pre-Delivery Verification Checklist

1. `npm run typecheck` passes cleanly.
2. Inspect contact sheets (`out/stills/sheet.png` copied to a fresh filename to avoid stale image caching) for clipping, indentation (`whiteSpace: "pre"`), alignment, and dead whitespace before rendering full video.
3. Final scene's `Sequence` extends to `Math.ceil(EP.duration * fps)` so the closing `PRIMARY SOURCES & SPECIFICATIONS` screen holds cleanly to the fade.
4. Verify the encoded MP4:
   - `ffprobe`: `1920x1080`, `h264`, `yuv420p`, `30 fps`, `aac` `48 kHz` stereo.
   - `ffmpeg -af ebur128`: integrated loudness near `-16 LUFS`.
   - Audio-vs-timeline RMS check confirming every caption window has active audio energy.
   - 2x2 frame sheet extracted directly from the final MP4 and visually inspected.
5. Report exact file paths, verification metrics, whether audio is human voiceover or TTS draft, and primary sources.

## Hermes Multi-Agent Workflow

This repository is worked on by a dedicated Hermes agent team. Hermes stores projects per agent, so each project agent carries `Technical-series` (this folder) in its own project list — there is no global agent-to-project membership.

### Specialist Roster

- **`orchestrator` (Producer / Suren's Point of Contact):** The agent Suren talks to for this project. Decides episode id (`epXX`), slug, thesis, signature artifacts, and target length up front, starts every stage by messaging the specialist (`message_agent`), and relays results between stages. *(The global `default` Hermes agent is reserved for Suren's general/cross-project use and casual discussion, not day-to-day episode production.)*
- **`researcher`:** Primary-source verification (`csrc.nist.gov`, `nist.gov`, `nsa.gov`, `cisa.gov`, `datatracker.ietf.org`, `eprint.iacr.org`, `arxiv.org`, `blog.cloudflare.com`, `blog.google`, `signal.org/blog`, `openquantumsafe.org`, `openssl.org`, `openssh.com`, official vendor advisories), `build/<ep>/sources.md`, `src/episodes/<ep>/script.json`, `build/<ep>/voiceover-script.md`, YouTube metadata, and episode/topic pitches when asked (checked against existing episodes in `src/episodes/` to avoid repetition).
- **`builder`:** Remotion `Scenes.tsx` / `Explainer.tsx` / `src/Root.tsx`, draft TTS timing, contact-sheet stills saved under `out/stills/`, human voiceover merge, final 1080p MP4 render, and encoded-MP4 verification.
- **`critic`:** Independent vision-enabled reviewer (never edits implementation files). Returns a verdict to `orchestrator`: numbered findings for rework, or a pass with the evidence and the checklist for Suren's gate.

### How Work Moves Between Agents

- `orchestrator` sends each specialist a brief (episode id, decisions, input paths, what to return). The specialist's final answer goes back to `orchestrator`, who passes it to the next stage or to `critic`.
- Handoffs are the files in this repo plus each specialist's written report. There is no task board: do not create or look for one.
- `critic` findings go back to the implementer through `orchestrator`, and `critic` re-checks every fix.

### 4-Stage Episode Workflow & Human Gates

1. **Stage 1 — Research & Script (`researcher` → `critic` → Human Gate 1):**
   - `researcher` verifies primary sources, writes `build/<ep>/sources.md` + `src/episodes/<ep>/script.json`, runs `--check` and `--script`, and reports back.
   - `critic` audits claims, dates, and the anti-slop rules and returns its verdict.
   - **Suren:** approves the script, or sends edits back through `orchestrator`.
2. **Stage 2 — Scene Build & Stills (`builder` → `critic` → Human Gate 2):**
   - `builder` runs draft TTS timing (`npm run voice -- <ep>`), writes scenes, runs `npm run typecheck`, renders a contact-sheet PNG to a fresh filename under `out/stills/`, and reports back. **No full MP4 render yet.**
   - `critic` inspects the screenshots with vision for clipping, AI slop, palette compliance, and layout variety across episodes.
   - **Suren:** approves the screenshots, drops real voice recordings into `voice/<ep>/`, and tells `orchestrator` to continue (or sends visual edits back).
3. **Stage 3 — Human Voice Merge & Final Render (`builder`):**
   - `builder` merges the human recordings from `voice/<ep>/` (confirming 0 TTS cues), renders the final 1080p MP4 + `.srt`, runs `ffprobe`/`ebur128`/RMS/2×2 frame verification, and reports back.
4. **Stage 4 — Final QA & YouTube Package (`critic` → Human Gate 3):**
   - `critic` audits the final MP4 verification sheet, 0-TTS confirmation, closing primary-source frame, and YouTube upload package (titles, chapters, primary-source description, thumbnail still).
   - **Suren:** watches the final MP4, manually uploads `.mp4` + `.srt` + description to YouTube Studio.

### Approvals and Human-in-the-Loop

Suren is building a local app for agent approvals, human approvals, and project status. It is not connected yet, so for now an approval counts only when Suren gives it himself in conversation with `orchestrator`. Agents never treat a specialist's say-so, a file on disk, or their own judgement as approval, and never start a stage before the gate in front of it is approved.
