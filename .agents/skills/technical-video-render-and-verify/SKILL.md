---
name: technical-video-render-and-verify
description: Render the approved episode master and perform technical, audio, caption, thumbnail, privacy and final-frame verification using the repository's established pipeline. Use only after Gate 2 scene approval.
when_to_use: Use in Pass 3, only after Suren has approved the scenes at Gate 2, to run `npm run render -- <ep>`, verify the encoded film, its captions and its thumbnail with the commands in references/render-validation.md, and report the measurements for Gate 3.
---

# Technical Video Render and Verify

## Objective
Produce the final YouTube-ready master and verify the encoded deliverables, not merely the source composition. Report measurable results and unresolved defects before Gate 3.

**The commands and the thresholds are fixed** — [references/render-validation.md](references/render-validation.md)
and [references/audio-validation.md](references/audio-validation.md): every check below with the command that
runs it and the value it must meet, each run against the ep05 master on 2026-12-12. The expectations are
`AGENTS.md`'s (its pre-delivery checklist) and the same ones Patchbay re-runs on demand from
`patchbay/server/verify.ts`. Until that date these instructions lived in the `technical-video` skill.

## Activation
Use only after the user explicitly approves the scenes at Gate 2. If approval is not explicit in the current workflow record, stop and ask.

## Required inputs
- approved scenes and storyboard;
- current script, timeline and narration;
- current review report and Gate 2 approval;
- `AGENTS.md` pre-delivery checklist;
- existing render scripts and project configuration.

## Workflow

### 1. Pre-render checks
- Confirm Gate 2 approval.
- Run `npm run typecheck` — the TypeScript check and the design check (`scripts/design-check.mjs`: the type floor, the storyboard, screens that match the code, no screen that flashes, nothing personal). Resolve failures before rendering.
- Confirm the final sequence's duration and closing-screen hold: the last scene's `Sequence` runs to `Math.ceil(EP.duration * fps)`, so the closing `PRIMARY SOURCES & SPECIFICATIONS` screen holds cleanly to the fade.
- Confirm the expected assets and captions exist — the narration track, `timeline.json`, `build/<ep>/captions.srt`.
- Check that no personal or repository information appears in narration, screens, captions or metadata.

### 2. Render with the approved pipeline
`npm run render -- <ep>` (`scripts/render.mjs`) renders the film into the episode's upload folder —
`out/course-<level>/<module>.episode<number>/<slug>.mp4`, named by `scripts/deliver.mjs` — copies the captions
beside it as `<slug>.srt`, copies `build/<ep>/youtube/package.md` there, and makes `thumbnail.png` there again. It checks the thumbnail title before it
starts the long render, so a missing one stops the run at once with the line to add. The slug comes from
`--slug`, then `meta.json`, then the script's title.

Start the upload package while the film renders (`youtube-publishing-and-monetization`), so Suren's review of
the film is the only thing left before he uploads. Do not create a parallel FFmpeg/Remotion workflow or change codec settings without approval.

### 3. Verify encoded video
Run the `ffprobe` command in the reference and read the actual values:
- 1920×1080;
- H.264 video;
- yuv420p pixel format;
- 30 fps;
- AAC audio;
- 48 kHz stereo.

Report actual values. Do not report expected values as measured results.

### 4. Verify audio
- Measure integrated loudness with the reference's `ffmpeg … ebur128=peak=true` command.
- The expectation is near −16 LUFS (Patchbay passes within ±1.5 LUFS) and a true peak of at most −1.0 dBFS; report the measured values and any meaningful deviation.
- Check for clipping, silence, abrupt cuts and missing narration.
- Run the reference's caption-energy script: the RMS of every caption window of `timeline.json` in the encoded film, with −45 dBFS as the silence threshold.
- Investigate false positives such as intentional pauses; do not conceal failed windows. When every window fails at once, suspect the check before the film.

### 5. Verify captions
- Confirm SRT exists and is paired with the correct master.
- Check cue order, timestamps, overlaps, empty captions and obvious transcription mismatch.
- Compare caption windows with the actual audio/timeline.
- Do not claim perfect transcription solely because the file parses.

### 6. Inspect final encoded frames
- Extract a 2×2 frame sheet directly from the final MP4 with the reference's command: three frames from the body and one a second before the end, at a fresh filename.
- Inspect it for encoding artefacts, clipping, layout shifts, missing fonts, visual corruption and closing-screen defects.
- Inspect additional frames if the contact sheet reveals a risk.
- Confirm the final sequence extends cleanly to the intended fade/closing screen: the sheet's last frame is the `PRIMARY SOURCES & SPECIFICATIONS` screen.

### 7. Verify thumbnail and package assets
- Confirm the thumbnail is a 3840×2160 PNG under 50 MB (the reference's `ffprobe` line).
- Confirm it differs from `docs/artwork/thumbnail-template.png` only in the course number, the title lines and the episode number, and that its title is legible at about 320 px wide (`youtube-thumbnail-and-title`'s review).
- Confirm film, SRT, thumbnail and YouTube package paths are correct.

### 8. Produce verification report
Report actual command results, measured metrics, output paths, narration provenance and source references. Clearly distinguish pass, warning and failure.

## Output contract
Use the existing project output paths and names:
- the upload folder `out/course-<level>/<module>.episode<number>/` (`scripts/deliver.mjs` names it):
  `<slug>.mp4`, `<slug>.srt`, `thumbnail.png`, `package.md`;
- `build/<ep>/youtube/package.md`, written beside this skill by `youtube-publishing-and-monetization`.

The verification report is given **in chat**, for Gate 3; the repository has no report file. Do not invent file
paths. Confirm each output exists before reporting it.

## The Gate 3 report
With the measured values, never the expected ones:

1. **The exact file paths** — the film, the captions, the thumbnail, the package.
2. **The verification numbers** — streams, loudness, true peak, caption windows, the frame sheet.
3. **The narration source**, honestly: cloned voice, human takes, or which cues of each, as the last voice
   build reported them. Never describe cloned narration as a human recording.
4. **The primary sources.**
5. **The master review:** the verification numbers are green; the closing frame is the primary-sources block;
   the audio is what it claims to be; no placeholder and nothing personal is left in the captions, on screen
   or in the description; the upload package is complete.
6. **What remains Suren's:** whether he ticks YouTube's altered-content box, the visibility and the publish
   time — and the upload itself. He watches and approves the master at Gate 3, then uploads it himself.

## Quality checklist
- [ ] Gate 2 approval confirmed.
- [ ] Typecheck/design check passes.
- [ ] Final composition and closing hold verified.
- [ ] Encoded resolution, codec, pixel format and frame rate measured.
- [ ] Audio codec, sample rate and channels measured.
- [ ] Integrated loudness measured and reported.
- [ ] True peak measured and reported.
- [ ] Caption-window audio-energy check completed.
- [ ] The film's duration matches the timeline.
- [ ] SRT reviewed for timing and content.
- [ ] Final MP4 frame sheet extracted and inspected, its last frame the sources screen.
- [ ] Thumbnail dimensions and size verified.
- [ ] No personal or repository information present.
- [ ] All deliverables exist at reported paths.
- [ ] Narration source and primary sources reported.

## Boundaries
- Do not render before Gate 2 approval.
- Do not silently alter approved script, voice or scenes to make checks pass.
- Do not conceal failed metrics or substitute expected values for measured ones.
- Do not upload to YouTube; publishing remains a human action.
- Do not approve the final master on the user's behalf.
