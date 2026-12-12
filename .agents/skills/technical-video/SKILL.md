---
name: technical-video
description: The entry point and routing map for making a monetizable YouTube technical explainer in this Remotion project — which specialised skill runs in which pass, what each hands to the next, and where the recorded lessons of past episodes live. Use whenever the user asks to create a new video/episode or to continue, revise, voice, render or deliver one.
when_to_use: Use at the start of any episode request, new or in progress, to find which skill owns the next step and which gate is pending; then work from that skill. The production instructions themselves live in the ten specialised skills and in professional-technical-video-design — this page holds none of its own.
---

# Technical Video — the workflow map

Code-rendered 1080p technical explainers on AI and cybersecurity, built with this repository's Remotion +
ffmpeg + local narration pipeline. **ZCode does every pass, prompted by Suren in the ZCode app.** Patchbay is
only a viewer of the files (`patchbay/README.md`): it never starts work, and approvals happen in chat, from
Suren, at three gates — **the script and the thumbnail**, **the scenes**, **the master**. Nothing starts the
next pass before its gate is approved, and nobody's say-so — not ZCode's own judgement, not "the next step"
— counts as approval.

This skill is the router. It holds no production instruction of its own: if a line here and a specialised
skill disagree, the skill is right and this page is stale — fix the page.

## The authorities — read before any episode

| For | Read |
| --- | --- |
| The passes, the gates, the guardrails, the commands, the pre-delivery checklist | `AGENTS.md` |
| How an episode is taught — the hooks, the recipe, the term rules, the bridge | `docs/curriculum/README.md` (the slate: `docs/curriculum/cryptography.md`) |
| What every screen looks like — mandatory before a storyboard or a scene | `professional-technical-video-design` |
| The mistakes already made once, and why each rule exists | [references/episode-0-lessons.md](references/episode-0-lessons.md) |

## The three passes and their skills

| Pass | Step | Skill | Writes |
| --- | --- | --- | --- |
| 1 | Plan the episode | `technical-episode-planning` | `build/<ep>/episode-brief.md` |
| 1 | Research and verify | `technical-research-and-fact-checking` | `build/<ep>/sources.md` |
| 1 | Write the script | `technical-instructional-script` | `src/episodes/<ep>/script.json`; the pronunciation check |
| 1 | Thumbnail title and YouTube title | `youtube-thumbnail-and-title` | `meta.json` → `thumbnail`; `out/<ep>-thumbnail.png` |
| | **Gate 1 — Suren approves the script, the brief and the thumbnail** | | |
| 2 | Narration | `technical-voice-production` | the narration track, `timeline.json`, `captions.srt` |
| 2 | Storyboard | `technical-visual-storyboard` | `src/episodes/<ep>/storyboard.json` |
| 2 | Scenes | `technical-remotion-scene-builder` | `scenes/*.tsx`, `Scenes.tsx`, `Explainer.tsx`, the `Root.tsx` registration |
| 2 | Visual review | `technical-video-visual-review` | the review frames; `review.md` filled in |
| | **Gate 2 — Suren approves the scenes** | | |
| 3 | Render and verify | `technical-video-render-and-verify` | `out/<ep>-<slug>.mp4`, `.srt`, `out/<ep>-thumbnail.png`; the measurements |
| 3 | Upload package | `youtube-publishing-and-monetization` | `build/<ep>/youtube/package.md` |
| | **Gate 3 — Suren watches and approves the master, then uploads it himself** | | |

Each skill states what it takes as input, so the table is also the handoff chain: no step starts before the
file before it exists, and no skill approves its own output.

## Revising a finished episode
Find the step that owns the change and run from there — the brief or the script (Pass 1, then Gate 1 again
when narration changes), the narration, the storyboard, the scenes, the render. Do not rework other episodes
because one was reworked: each needs Suren's word.
