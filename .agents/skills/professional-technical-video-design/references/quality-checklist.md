# The quality checklist — every episode, before the final render

Two halves. The mechanical half runs by itself; the visual half is a person — or ZCode with the frames open —
looking at every frame with this page beside it. An episode passes when the mechanical half is clean and no
frame has a serious issue.

## The mechanical half — `npm run typecheck`

`scripts/design-check.mjs` runs after the TypeScript check and fails the command when an episode with scenes:

- puts text on screen below the type scale's floor (22 px),
- has a cue without a storyboard row, a row without a declared screen or an idea of at most 16 words,
- declares a different number of screens in its scenes (`<Screen>`) and in its storyboard,
- has a screen that is on for less than five seconds,
- has a screen that draws no picture from the library, draws one its storyboard row does not list in `art`,
  or lists one that is not in the library,
- has a screen that carries more than 40 words of the episode's own (what a real artifact holds is not
  counted; a `prose` screen is exempt).

It prints one line per episode with the count of screens, the cues per category, the pictures drawn and the
most words on one screen (`node scripts/screen-words.mjs <ep>` lists them screen by screen). Fix what it
lists before rendering a single frame: every problem it finds would otherwise be found seventy-five times in
the frames.

## The visual half — the frames

`npm run still -- <ep> --tag v<N>` renders one frame per cue and writes `review.md` beside the contact
sheets: a table with every frame, its category and the one idea it should carry, and an empty result column.
Work through it sheet by sheet, every frame, and write `ok` or the fix. Then render the moments between cues
with `--tag v<N>-extra --times …`: both halves of every scene change, the first second of the film, and the
closing seconds.

### 1. Readability

- [ ] Every word on the screen can be read at 1080p without pausing; nothing is below 22 px.
- [ ] Diagram labels are 24 px or more, and every part of the diagram has one.
- [ ] Nothing is clipped at an edge, overlapped by another element, or wrapped so that one word is orphaned.
- [ ] There is white space around the key element; the screen does not look full.

### 2. Consistency

- [ ] The same typefaces, the type scale and the margins as every other screen of the episode.
- [ ] Colour is used with the same meaning as everywhere else: blue for information, red for exposed or
      warning, green for protected or success — and there is no other colour.
- [ ] Rules, corner radii and spacing match the shared components; nothing was styled by hand.
- [ ] Diagrams of the same kind are drawn the same way (one arrow style, labels on the same side).

### 3. Technical quality

- [ ] Every term, command, output, header, number and date is exact and matches its recorded artifact or
      source; nothing was retyped from memory.
- [ ] The diagram is true: the arrows go where the protocol or the architecture goes.
- [ ] What is shown agrees with what is said in that cue, and with the caption.
- [ ] A recorded session says so; an illustration is not dressed up as a recording.
- [ ] Encryption, hashing, encoding, authentication and signatures are not confused with each other.

### 4. Storytelling

- [ ] The frame carries the one idea in its storyboard row, and that idea is visible at a glance.
- [ ] Nothing on the frame was introduced before the narration reached it, except clear context.
- [ ] Everything the narration has reached so far in this cue is already on the frame.
- [ ] The screen changed because the idea changed, not to fill time.

### 5. Overall presentation

- [ ] It would pass as the work of a presentation designer: quiet, aligned, deliberate.
- [ ] Nothing is there only as decoration.
- [ ] It does not look like a generated slide deck (see the list in the skill).
- [ ] The screen matches the rest of the episode, and its layout differs from its neighbours unless there
      is a teaching reason (a recall, a before and after).

### 6. Pictures

- [ ] Every screen carries at least one picture from the library, and the picture is the subject of the
      screen; the words only name it.
- [ ] Each picture's colour is its meaning: blue what the narration is on, red an exposed thing, green a
      protected one, grey what is not there yet.
- [ ] No caption lies across a picture or runs to the frame's edge; a picture that needs one has a caption of
      two to six words, centred under it.
- [ ] A sign laid over another picture (a ban over a key, a cross over a file) sits on its corner and leaves
      the subject readable; a picture never hides another one.
- [ ] The same thing has the same picture as everywhere else in the series; nothing was drawn for one scene.
- [ ] The screen could be understood with the sound off: picture, caption, and at most one sentence.

### Across frames, once the table is done

- [ ] Two neighbouring screens do not show the same information twice.
- [ ] No layout repeats three times in a row without a teaching purpose (the *Screens* table in `review.md`
      lists each screen, its layout and how long it is on).
- [ ] Screens that could be one screen without losing clarity are one screen; screens carrying two ideas are
      two.
- [ ] The categories are mixed as the subject needs; the episode is not one long statement.
- [ ] Every scene change is a clean cross-fade, and the closing sources screen holds to the end.

## Severity

**Serious — stop and fix before the render:** unreadable or undersized text; a clipped, overlapping or missing
element; an empty or half-empty frame at the start of a scene; a picture that contradicts the narration; two
ideas fighting on one screen; a wrong command, number or name; colour used against its meaning; a screen with
no picture, a caption lying across a picture, or a picture hidden behind another one.

**Minor — fix if the fix is small, otherwise report it with the film:** a wrap that could break more elegantly;
a gap that could be shared out better; a label that could sit a few pixels clearer.

## The score

Count the frames in the result column of `review.md`:

- **clean** — no issue at all;
- **minor** — minor issues only;
- **serious** — at least one serious issue.

The episode's design score is `clean ÷ frames`, reported with the counts and the list of minor issues
(ep05, 2026-12-11, two rounds: 75 frames, 1 serious — a scene opening on a heading alone, fixed — and 6 minor,
1 of them fixed, so 70 clean, 5 minor, 0 serious after the fixes: score 0.93). The score is a record for the
next episode to beat, not a target to reach by loosening a check: a single serious frame fails the episode
whatever the score says.

## The two-round rule

One full pass over every frame, one pass to confirm the fixes, then render — Suren, 2026-12-11, during the
first build of Course 1 · Episode 0: "ur taking too much time". He reviews the finished film and gives his
feedback there. A fix found after the second round is small and local, and is confirmed on a frame cut from
the master, not with a third round.

## After his feedback

Whatever he corrects about the look of the film is a lesson about this standard: add it to the *Decisions*
section of the skill if it changes a rule, or to the lessons log
(`technical-video/references/episode-0-lessons.md`) if it was a slip.
