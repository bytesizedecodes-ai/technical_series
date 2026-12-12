# What Went Wrong on Episode 0 (ep05, 11 December 2026) — do not repeat

The lessons log of the series. ep05 was the first episode built end to end with the original `technical-video`
skill. Every mistake below became a rule in the skill named after its arrow; most of that day went into the
mistakes, not into the episode. The stories stay here so the reason for each rule is not lost — the rule itself
lives in the skill that owns it, and that is where it is changed.

## The lessons

- **Pace.** The script had no `speed`, so the narration came out 18% faster than the voice Suren had
  approved. It was noticed only after the scenes were written, so the narration was rebuilt and all
  124 cue-relative reveals re-timed. → Set `"speed": 0.86`; check the pace on every build; decide the
  pace before the scenes exist. (`technical-instructional-script`, `technical-voice-production`)
- **Length.** The dossier said "about 13 minutes, estimated" for a film of 11:48. → Budget 150 words a
  minute; replace the estimate with the measured figure. (`technical-instructional-script`)
- **Cue ids.** Two cues shared the id `three`, and nothing in the build noticed. → Unique across the
  episode. (`technical-instructional-script`)
- **Personal and project information.** The bridge cue spoke a `[SITE]` address, and the film named the
  public repository and a path inside it. Suren: "it should not carry any information about me or about
  this project repo" — two cues had to be re-spoken and the film re-rendered. → Nothing personal in any
  episode; the design check reads every string. (`AGENTS.md`;
  `technical-instructional-script`, `technical-video-render-and-verify`)
- **Time.** Six rounds of frame review, each followed by small layout fixes, until Suren stopped it
  ("ur taking too much time"). → Two rounds, then render; he reviews the film. (`technical-video-visual-review`)
- **Review frames.** Reveals were timed past 85% of their cue and looked missing in the frames. → Time
  every landmark before 85% of its cue. (`technical-video-visual-review`, `technical-visual-storyboard`)
- **Layout.** Early cues opened on half-empty frames; a label dropped below its mono line; a growing
  list shifted as it grew; a script listing wrapped and orphaned words; a highlight was too faint to
  see (it now has an underline too). → The layout rules in the design skill's *One idea per screen* and
  screen recipes, applied by `technical-remotion-scene-builder`.
- **Artifact checks.** The wire-dump generator was checked with a rule the artifact could not meet (16
  printable characters on a short last line), and a text column was sliced one character short. →
  Prove the copy against the real file; make each check fit the artifact. (`technical-remotion-scene-builder`)
- **Tooling.** Long inline `node -e '…'` scripts broke on zsh quoting; a `.mjs` one-off had no
  `require`; an edit tool refused a file a script had just rewritten; the caption-energy check decoded
  raw audio as text and reported 75 of 75 windows silent. → The tooling notes below.
- **Design.** The first ep05 screens were built at 17–22 px with stacked numbered notes, on the lattice
  canvas, with no written plan of what each cue's picture should carry. Suren brought a professional design
  brief and asked for the episode to be recreated: every scene was rebuilt on the design system. → The
  storyboard first; the design skill's scale, categories and components; its quality gate before every
  render. (`technical-visual-storyboard`, `technical-remotion-scene-builder`, `technical-video-visual-review`)

## Tooling notes (all hit on ep05)
- A long one-off script goes in a file (`node /tmp/<ep>-review/apply.js`), never inline `node -e '…'`
  in zsh: apostrophes and `&` break the quoting. A CommonJS one-off needs a `.js` name — `.mjs` is an ES module and has no `require`.
- After a script rewrites a source file, read that file again before using an edit tool on it.
- Raw audio from ffmpeg is bytes: read it as bytes. When a check fails on every item at once, suspect
  the check before the film.

## After each episode
Whatever Suren corrects about an episode is a lesson. Add it here **after his feedback on the film** — he
asked for that order — and put the rule it teaches in the skill that owns it, so an agent that opens only
that skill still meets the rule. A correction about the look of a screen is a lesson about the design
standard: it goes to that skill's *Decisions* if it changes a rule, or here if it was a slip.
