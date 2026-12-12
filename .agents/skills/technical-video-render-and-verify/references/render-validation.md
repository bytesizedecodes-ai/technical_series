# Render validation reference

## Video stream
| Property | Current project expectation | Record |
|---|---|---|
| Resolution | 1920×1080 | Actual ffprobe result |
| Codec | H.264 | Actual ffprobe result |
| Pixel format | yuv420p | Actual ffprobe result |
| Frame rate | 30 fps | Actual ffprobe result |

## Audio stream
| Property | Current project expectation | Record |
|---|---|---|
| Codec | AAC | Actual ffprobe result |
| Sample rate | 48 kHz | Actual ffprobe result |
| Channels | Stereo | Actual ffprobe result |
| Integrated loudness | Near -16 LUFS | Actual ebur128 result |

## Additional checks
- Caption-window audio energy against timeline.
- 2×2 frame sheet extracted from encoded MP4.
- Closing screen holds through fade.
- Thumbnail is 3840×2160 PNG and under 50 MB.

These are project-specific expectations. `AGENTS.md` and current render scripts are authoritative if the pipeline is deliberately changed.
