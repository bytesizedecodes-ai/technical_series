# Storyboard rules

## Cue coverage
Every narration cue must map to a screen. Multiple consecutive cues may share a screen if they communicate the same visual idea. A screen may not silently omit a cue.

## Required reasoning per screen
- What is the viewer learning?
- What should the viewer look at?
- What relationship or change should be visible?
- Why is this visual better than leaving the narration alone?

## Diagram accuracy
- Label roles consistently.
- Use arrows only where direction or sequence is meaningful.
- Show trust boundaries and system boundaries when relevant.
- Do not imply concurrency, causality or data movement that the narration does not support.
- Mark simplified models as simplified.

## Practical demonstrations
Use authentic commands, code and outputs where possible. If output is illustrative, label it as illustrative. Do not invent a real-world result.

## Timing
- A reveal is timed `at("cue") + offset`, the offset being when the narration says the words — about 2.6 words per second at the approved pace.
- Every landmark of a cue lands before 85% of it: the review frames are cut there.
- A screen that is on for under five seconds is a flash; the design check refuses it.
- The first cue of a scene must not open on a half-empty frame: the heading and the screen's main object are there from the start, and the parts arrive.

## Across episodes
Scene geometry and the real artifacts differ from the previous episode of the same course, so YouTube never reads the series as templated (the monetization reference of `youtube-publishing-and-monetization`); the visual language stays identical. The thumbnail frame is the one thing that must not vary.
