# What Episode 1 Taught (ep03, 12 December 2026) — do not repeat

The second lessons log of the series; the first is [episode-0-lessons.md](episode-0-lessons.md). ep03 —
Course 1 · Episode 1, *What Is Cryptography? Locking a Message in Plain Sight* — was built from scratch as
the first test of the consolidated skills. Every lesson below became a rule in the skill named after its
arrow; the stories stay here so the reason for each rule is not lost — the rule itself lives in the skill
that owns it, and that is where it is changed.

## The lessons

- **The script gate did not hold.** The script was approved at a gate, and an independent read afterwards
  found seventeen problems — three of them accuracy problems: the unlock step said the two files were
  "swapped"; the narration put the secret phrase where the recorded command did not have it; the limit was
  stated as *no* check. Suren's word the same day: "i dont gate 1 approval for script , since ur valdiating
  and fxin it automatically i trust you". → There is no script gate. The review is automatic — `npm run
  script`, then an independent read — and every finding is fixed before Pass 2; the record is in the brief
  and is reported with the scenes at Gate 2. (`AGENTS.md`, `technical-instructional-script`)
- **Checks that lived outside the repository.** The term check and the pace check were one-off scripts under
  `/tmp`, rewritten for each episode and easy to skip. → `scripts/check-script.mjs`, run as `npm run script
  -- <ep>`: the pace setting, cue ids, later-episode terms read from the glossary, the bridge cue, and the
  measured pace once the narration is built. (`technical-instructional-script`, `technical-voice-production`)
- **Loudness.** The first master measured −17.3 LUFS against the −16 target. The encoding was not at fault:
  the narration track itself was short, because a single `loudnorm` pass lands about 1.3 LU low. → The build
  normalises in three steps and prints the result; a film near −17 means the track is short, and the
  narration is rebuilt. (`technical-voice-production`, `technical-video-render-and-verify`)
- **Tints over text.** In the first review round every screen with marked bytes showed the tint and hid the
  bytes: an absolutely positioned tint paints over text that is in normal flow. → The text goes in a
  positioned wrapper after the tints. (`technical-remotion-scene-builder`)
- **What the design check cannot see.** A pair of screens written as one loop counted as one; a table's
  plain-string cells rendered with no type style — below the floor — and the check passed. → Every screen is
  written out; the shared components style what they are given (`Table` now styles a plain cell); the frames
  check what the check cannot. (`professional-technical-video-design`, `technical-remotion-scene-builder`)
- **Component options assumed.** `Tag` has no right alignment and `Arrow` no off-centre label; both were
  assumed — TypeScript refused one, the frames showed the other. → A component's options are read from its
  source before a scene relies on them. (`technical-remotion-scene-builder`)
- **Highlights one word off.** Three highlights of a command sat on the word next to the one spoken.
  → The *n*-th word of a command is counted from the command string. (`technical-remotion-scene-builder`)
- **Mono capacity.** The lock command, 95 characters, wrapped at 30 px. → About 95 mono characters fit a
  full-width window at 26 or 28 px; `monoWidth` is measured before the line is shown.
  (`technical-remotion-scene-builder`)
- **Two headings at once.** At two scene changes a heading and its replacement were exposed together.
  → The second arrives after the first has gone. (`technical-remotion-scene-builder`)
- **A frame misnamed.** On an `-extra` contact sheet a normal cross-fade was taken for an overlap, until the
  manifest showed which second the cell was. → A frame is named from `manifest.json` before it is judged.
  (`technical-video-visual-review`)
- **The narration must be true of the artifact.** The first recording had the secret phrase in the middle of
  the command while a cue pointed at the end of it. → The experiment was recorded again rather than described
  differently; a lab whose point is a difference is run more than once, and the scenes copy the runs.
  (`technical-research-and-fact-checking`)
- **Stale figures.** After the review shortened the script (1,515 → 1,266 words), three skill pages still
  quoted the old length. → A measured figure quoted in a skill is updated everywhere it appears.

## The recreation of the same day: a picture on every screen

On the first master Suren kept the narration and the content and asked for all 44 screens to be made again:
"i see too much fo words, no images reused int he screns... images shuld be created and re used across the 4
coruses we palnned ..psl do it , put in skill, images creation is must for easy understanding". What that
recreation taught:

- **Words where pictures should be.** The screens were built from the design system and passed every check,
  and were still documents: paragraphs, cards, definitions. → Every screen carries at least one picture
  drawn in code, and at most 40 of the episode's own words. (`professional-technical-video-design`)
- **The method was corrected in the same breath.** The first pictures were made with an image-generation
  tool; Suren stopped it — "i dont want you to crate images using mcp...simple computer image can be generate
  din html screen u create right..". → One library of SVG drawings in `src/components/Art.tsx`, in the series'
  own line and colours; never an image model or tool. (`professional-technical-video-design`)
- **Positions assumed, not checked.** The first round found seven faults that no check sees: a sentence off
  the right edge; a caption across a picture; a second lock on a picture that already had one; two captions
  overlapping; a key hidden behind a picture; a text block running into a picture; a row with no picture for
  one of its steps. → Before rendering, every hand-placed box is checked against what already occupies it; a
  caption gets its own box, never a share of a picture's. (`technical-remotion-scene-builder`)
- **The per-cue frames show only the end of each cue.** They are cut at 85 %, so the early states of a screen
  — where a small picture stood alone, and a window stood empty for six seconds — were seen only in the
  `-extra` frames. → The extra tag samples every cue at 15 % as well as the scene changes and the closing
  seconds. (`technical-video-visual-review`)
- **`--times` takes absolute seconds.** `timeline.json` holds a caption's seconds from the start of the film;
  `at("cue")` inside a scene is from the start of its scene. A list that added the two sampled 117 wrong
  moments and had to be rendered again. (`technical-video-visual-review`)
- **A word count needs its own rules to be fair.** The first count charged a screen for the cue names in its
  timing calls, and for alternating lines that are never on screen together. → A string that is an argument
  is not a word; what a real artifact holds is not counted; a screen with alternating lines is kept under
  the budget with all of them counted. (`professional-technical-video-design`)

## Tooling notes (all hit on ep03)

- An inline `node -e` breaks on backticks as well as apostrophes: any script longer than a line goes in a file.
- A patch that replaces a whole block can reorder lines it did not mean to touch (two import lines were
  swapped and two asserts failed): change a block line by line, and read a file again after a script has
  rewritten it.
- A YouTube title's length is measured (`.length`), never counted by eye: three were off by one.

## After each episode

The order is Episode 0's: add a lesson **after Suren's feedback on the film**, and put the rule it teaches in
the skill that owns it. Each episode gets a file beside this one, and a line in the authorities table of
`technical-video`.
