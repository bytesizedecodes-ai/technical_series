# How an episode is wired

The code facts of a finished episode, read from `src/episodes/ep05/Explainer.tsx`, `Scenes.tsx`,
`src/components/Screen.tsx`, `src/episode.ts` and `tsconfig.json` on 2026-12-12. ep05 is the reference
episode: start from its files. If the code and this page disagree, the code is right — fix the page.

The look of every screen is the `professional-technical-video-design` skill's; nothing here repeats it.

## The files

- `src/episodes/<ep>/Explainer.tsx` — the Remotion wrapper: the white canvas, the `<Audio>`, one `<Sequence>`
  per scene, the progress bar. It exports `EP` (the timeline) and `EP_META` (fps and frame count) for `Root.tsx`.
- `src/episodes/<ep>/Scenes.tsx` — the registry, `SCENES: Record<string, ComponentType<SceneProps>>`, one
  entry per scene id of `script.json`.
- `src/episodes/<ep>/scenes/<Scene>.tsx` — one file per scene.
- `src/Root.tsx` — the composition, registered under the episode id: `1920x1080`, `30 fps`,
  `durationInFrames = EP_META.frames`.

## Scene timing

- A scene's props: `scene` (its row of the timeline), `t` (seconds since the scene started), `at(cue)` (the
  scene-local second at which a caption starts) and `end` (when its last caption ends).
- A scene starts `pre` seconds before its first cue; the first scene starts at 0.
- Reveals are timed `at("cue") + offset`, so a changed narration moves the picture with it.
- **Every landmark of a cue lands before 85% of it** — the review frames are cut there.
- **The cross-fade.** Neighbouring scenes overlap: the outgoing scene fades out over the first 0.22 s of the
  overlap and the incoming one fades in over its last 0.22 s, with bare canvas between. Nothing may rely on
  both being visible.
- **The close.** The last scene runs to `Math.ceil(EP.duration * fps)` and fades out over its final 0.35 s,
  so the sources screen holds to the fade.

## `Show` and positioning

- `Show` arrives at `from` in 0.34 s and hides its child from `out` + 0.3 s.
- **A `Show` that holds an absolutely positioned part needs `style={FILL}`**, or the part must be positioned
  relative to the `Show`: a transformed block is the containing block of what it holds.
- A screen is a `<Screen>` inside a `Show` with `style={FILL}`. Its `category` is declared, never drawn: the
  design check counts the `<Screen>` blocks, and they must equal the storyboard's screens. It counts the
  literal tags in the source, so two screens produced by one loop count as one: write every screen out.
- **Painting order.** An absolutely positioned tint — a highlight behind bytes — paints over text that is in
  normal flow. The text it marks goes in a wrapper of its own (`position: "relative"`) after the tints
  (Episode 1: every screen with marked bytes showed the tint and hid the bytes).

## Widths

Mono type is 0.6 em per character: `monoWidth(text, size)` says whether a line fits before it is shown. A
terminal line that does not fit wraps between its words and is never made smaller. For scale: a full-width
window holds about 95 mono characters at 26 or 28 px, and not at 30 px (Episode 1's lock command).

## Highlights on a command

When a highlight names the *n*-th word of a command line, count the words from the command string itself
(`split(" ")`), never by eye: Episode 1's highlights sat one word off in three places.

## TypeScript

`tsconfig.json` is `strict` with `noUnusedLocals`: a defaulted parameter needs its type written
(`colour: string`), and an unused name fails `npm run typecheck`.

## On-screen artifacts are copied, never typed

The rule is the design skill's (*Technical accuracy on screen*); this is how it is done here.

- Wire dumps, command lines, outputs, file listings and quotations come from the recorded artifact through a
  data module (`src/episodes/<ep>/wire.ts`) or from the real file. ep05's `wire.ts` says in its first lines
  which recorded logs it was copied from.
- The generator that writes the module proves the copy: the bytes are re-assembled and compared, the printable
  column is compared, the byte counts are checked. **Make each check fit the artifact** — the last line of a
  dump is short. Episode 0 checked a generator with a rule the artifact could not meet (16 printable
  characters on a short last line), and a text column was sliced one character short.
- When a check fails on every item at once, suspect the check before the film.

## If the narration's pace changes

`speed` is `technical-voice-production`'s. If it changes after the scenes exist, the narration has moved under
them: multiply every cue-relative reveal offset (`at("cue") + k`) by old speed ÷ new speed, re-render the
stills, and compare each caption's frame with the one reviewed before (Episode 0: 124 offsets, 75 frames, all
≥ 0.998).

## Tooling notes

All were hit on Episode 0; the stories are in the lessons log
(`technical-video/references/episode-0-lessons.md`; Episode 1's is `episode-1-lessons.md` beside it).

- A long one-off script goes in a file (`node /tmp/<ep>-review/apply.js`), never inline `node -e '…'` in zsh:
  apostrophes, `&` and backticks break the quoting. A CommonJS one-off needs a `.js` name — `.mjs` is an ES module and
  has no `require`.
- After a script rewrites a source file, read that file again before using an edit tool on it.
- Raw audio from ffmpeg is bytes: read it as bytes.
