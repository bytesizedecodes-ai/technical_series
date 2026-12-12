---
name: technical-video-render-and-verify
description: Render the approved episode master and perform technical, audio, caption, thumbnail, privacy and final-frame verification using the repository's established pipeline. Use only after Gate 2 scene approval.
---

# Technical Video Render and Verify

## Objective
Produce the final YouTube-ready master and verify the encoded deliverables, not merely the source composition. Report measurable results and unresolved defects before Gate 3.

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
- Run the repository's TypeScript and design checks.
- Resolve failures before rendering.
- Confirm final sequence duration and closing-screen hold.
- Confirm expected assets and captions exist.
- Check that no personal or repository information appears in narration, screens, captions or metadata.

### 2. Render with the approved pipeline
Use the repository's established render command. Do not create a parallel FFmpeg/Remotion workflow or change codec settings without approval.

### 3. Verify encoded video
Use `ffprobe` or the repository's equivalent to verify the actual output:
- 1920×1080;
- H.264 video;
- yuv420p pixel format;
- 30 fps;
- AAC audio;
- 48 kHz stereo.

Report actual values. Do not report expected values as measured results.

### 4. Verify audio
- Measure integrated loudness using the established `ffmpeg -af ebur128` workflow.
- Target the project's current expectation near -16 LUFS; report measured value and any meaningful deviation.
- Check for clipping, silence, abrupt cuts and missing narration.
- Run the audio-versus-timeline RMS or equivalent check to confirm active audio energy across caption windows.
- Investigate false positives such as intentional pauses; do not conceal failed windows.

### 5. Verify captions
- Confirm SRT exists and is paired with the correct master.
- Check cue order, timestamps, overlaps, empty captions and obvious transcription mismatch.
- Compare caption windows with the actual audio/timeline.
- Do not claim perfect transcription solely because the file parses.

### 6. Inspect final encoded frames
- Extract a 2×2 frame sheet directly from the final MP4.
- Inspect it for encoding artefacts, clipping, layout shifts, missing fonts, visual corruption and closing-screen defects.
- Inspect additional frames if the contact sheet reveals a risk.
- Confirm the final sequence extends cleanly to the intended fade/closing screen.

### 7. Verify thumbnail and package assets
- Confirm the thumbnail is 3840×2160 PNG and under 50 MB.
- Compare it with the approved template; only permitted episode-specific text fields should differ.
- Confirm film, SRT, thumbnail and YouTube package paths are correct.

### 8. Produce verification report
Report actual command results, measured metrics, output paths, narration provenance and source references. Clearly distinguish pass, warning and failure.

## Output contract
Use the existing project output paths and names:
- `out/<ep>-<slug>.mp4`;
- `out/<ep>-<slug>.srt`;
- `out/<ep>-thumbnail.png`;
- `build/<ep>/render-report.md` (or the repository's established report path).

Do not invent file paths. Confirm each output exists before reporting it.

## Quality checklist
- [ ] Gate 2 approval confirmed.
- [ ] Typecheck/design check passes.
- [ ] Final composition and closing hold verified.
- [ ] Encoded resolution, codec, pixel format and frame rate measured.
- [ ] Audio codec, sample rate and channels measured.
- [ ] Integrated loudness measured and reported.
- [ ] Caption-window audio-energy check completed.
- [ ] SRT reviewed for timing and content.
- [ ] Final MP4 frame sheet extracted and inspected.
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
