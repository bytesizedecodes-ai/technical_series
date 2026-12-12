# Audio validation

## Listen and measure
- Listen to the opening, representative middle sections, transitions and ending. **ZCode cannot hear the
  track** — say so in the report, and name what to listen for: the pace, and every spelled-out term.
- Check for clipping, clicks, abrupt joins, missing words and unnatural pauses.
- Measure integrated loudness with the reference's `ebur128=peak=true` command
  ([render-validation.md](render-validation.md)).
- Check the audio energy of each caption window against the timeline, with the caption-energy script in the
  same reference.

## The thresholds
They are Patchbay's own (`patchbay/server/verify.ts`), which re-runs these checks on demand:

| Check | Expected | ep05's master, 2026-12-12 |
| --- | --- | --- |
| Integrated loudness | near −16 LUFS; a pass within ±1.5 LUFS | −16.0 LUFS |
| True peak | at most −1.0 dBFS | −4.1 dBFS |
| Each caption window | RMS above −45 dBFS (16 kHz mono PCM) | 61 of 61 |

## Interpretation
A loudness target is a delivery consistency check, not a reason to damage dynamics through excessive compression. Report the actual measurement and any deviation. Distinguish a genuine silence from a low-energy speech segment or measurement limitation.

Investigate silent windows rather than assuming they are intentional, and never conceal a failed window. When
every window fails at once, suspect the check before the film: raw audio from ffmpeg is bytes and must be read
as bytes — Episode 0's check read it as text and reported 75 of 75 windows silent.
