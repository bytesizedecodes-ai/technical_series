# Audio validation

## Listen and measure
- Listen to the opening, representative middle sections, transitions and ending.
- Check for clipping, clicks, abrupt joins, missing words and unnatural pauses.
- Measure integrated loudness with the repository's established `ffmpeg -af ebur128` process.
- Check audio energy during each caption window using the timeline.
- Investigate silent windows rather than assuming they are intentional.

## Interpretation
A loudness target is a delivery consistency check, not a reason to damage dynamics through excessive compression. Report the actual measurement and any deviation. Distinguish a genuine silence from a low-energy speech segment or measurement limitation.
