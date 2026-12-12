# Screen recipes and the component library

The layouts of the three categories, with the measurements that work at 1920×1080, and every component in
`src/components/` with its props. Read the section for the category a screen needs before writing it. Every
example named here is in use in `src/episodes/ep03/scenes/` (the first episode with a picture on every screen)
or `src/episodes/ep05/scenes/`.

## How a scene is put together

- One file per scene in `src/episodes/<ep>/scenes/`, registered by scene id in `Scenes.tsx`. The episode
  owns only its layout decisions and its data; every style comes from the tokens in `src/theme.ts`.
- A **screen** is a `<Screen>` inside a `Show` with `style={FILL}`. It starts when its idea starts and
  leaves (`out`) when the next screen's idea starts. Several cues can share one screen.
- Parts of a screen arrive with their own `Show` at `at("cue") + offset` — the offset is when the narration
  says the words. A `Show` that holds an absolutely positioned part gets `style={FILL}` too, or the part is
  positioned relative to the `Show` instead of the frame.
- The heading is the screen's one sentence. It does not follow the narration word by word. When the heading
  must change while the screen stays, place two of them with `TITLE` and cross-fade with `out` / `from`.

```tsx
<Show t={t} from={at("count")} out={at("norm")} style={FILL}>
  <Screen category="C" chapter={scene.chapter} title="Search the whole recording for the password" />
  <div style={{ position: "absolute", left: 96, top: 300, width: 1728 }}>
    <Window title="TERMINAL · THE TWO WIRETAP LOGS" meta="grep -c">…</Window>
  </div>
</Show>
```

How wide text is: monospace is exactly 0.6 em to a character (`monoWidth`). Inter at heading weight is about
0.5 em to a character of ordinary English, so a 56 px heading fits about 60 characters in the 1728 px frame
and 32 px body text about 100. Give a two-line heading or definition an explicit `<br />` at the phrase
boundary, so no line ends on an orphan.

## Category A — concept explanation

A heading, and one of the following under it. The picture starts at y ≈ 236 (one-line heading) or 296 (two).

| Recipe | What is on the screen | Seen in |
| --- | --- | --- |
| Statement | one or two sentences at 38–52 px, optionally one block under them | `protection`, `laptop` |
| Statement and blocks | a sentence, then a `Success` / `Warning` / `Takeaway` block, one idea each | `two-states`, `cloud-file` |
| Key points | at most three `Point`s, or three grey cards with an `01` numeral | `tested`, `nist-definition` |
| Quoted source | a `Quote`: who said it and when above the rule, the exact words at 40–48 px, at most four lines | `the-rule`, `rfc-purpose`, `mark-meaning`, `the-default` |
| Definitions | one to three `Definition` rows: the term, a rule, its plain meaning | `letter`, `the-rule` |
| Figure | one `Figure`: a number at 150–230 px and one caption | `norm`, `before-the-lock` |
| Comparison | two grey cards side by side, 844 px each, 40 px apart | `no-single-mark` |
| Summary | a heading with three terms, three points or three figures | `three-words`, `two-questions`, `left-behind` |
| Closing line | one sentence at 64–76 px, alone, in blue when it is the line the episode ends on | `before-the-lock` |
| Title card | a label and a title, centred vertically | `next-episode` |
| Source list | the closing screen: eight sources in two columns, 24 px titles and 22 px details | `sources` |

- A quote's words are not shown before they are read: `veiled` until the cue that reads them, with the
  source named as soon as the screen starts.
- A block is the last thing on a concept screen, not the first: the statement or source comes before it.
- Leave the lower third empty rather than filling it. An empty area is not a missing element.

## Category B — technical diagram

Labelled parts (`Node`), one kind of `Arrow`, `Tag` labels, `Marker` for where someone stands, and a `Table`
or `Steps` when the relationship is a comparison or a sequence.

| Recipe | What is on the screen | Seen in |
| --- | --- | --- |
| Lanes | one party on the left (x = 96, about 260 wide), three on the right (x = 1384, 440 wide), rows at y = 372 / 592 / 812; a tinted band for the ground they cross | `journeys` |
| Two parties | two `Node`s at x = 296 and x = 1324 (300 wide, y = 400), arrows between them at y = 424 / 522 / 588 | `tls-diagram` |
| Rows across states | column heads at y = 244 with a rule at 292; rows at y = 360 / 570 / 780: source (300) → arrow (416–1010) → destination (220) → what waits (524) | `three-journeys` |
| Comparison table | a `Table` from y = 244: a 56 px header stripe, rows 150 px tall, widths as a CSS grid (`"360px 300px 1fr"`) | `threat-table`, `three-columns`, `verdict` |
| Store and intruder | the protected thing as a 2 px navy box, the intruder as a red `Node` with a dashed red `Arrow` | `the-inside` |
| Numbered process | `Steps` in a 384 px column at x = 96; the current step in blue with a bar | `six-steps` |
| Timeline | `Node`s in a row joined by `Arrow`s, dates as `Tag`s above, top to bottom when there are more than four | — |

- Reading order is left to right or top to bottom. No line crosses another; if two would, split the diagram.
- A solid arrow is a path; a thick blue arrow is the protected path; a dashed red arrow is the attacker.
- Parts not yet introduced are `faded` (they show where the diagram is going), never hidden and never absent.
- Labels sit 24–56 px clear of the line they name (`labelDy`), and a label never sits on a tinted band.
- Break an architecture of more than about six parts into one screen per relationship.

## Category C — practical demonstration

A `Window` (terminal or dump), only the lines of the current step, the line being discussed marked, and one
statement of what to observe.

| Recipe | What is on the screen | Seen in |
| --- | --- | --- |
| Terminal and statements | a full-width `Window` at y = 236; `Point`s or one statement under it from y ≈ 556 | `site-rule`, `public-bucket` |
| Dump and aside | a 1230 px `Window` at x = 96 with `HexDump` lines at 26 px; one statement in a 454 px column at x = 1370 | `plain-line`, `secure-line` |
| Results | a `Window` with a grid: the command on the left, the result as a large coloured number on the right | `count` |
| Steps, terminal, observe | `Steps` at x = 96; a 1304 px `Window` at x = 520; "WHAT YOU ARE LOOKING AT" and one sentence at y = 712 | `six-steps` |
| Before, command, after | a sentence, a downward arrow with a `Tag`, the command in a `Window`, the arrow again, the bytes | `next-artifact` |
| File listing | a `Window` with a two-column grid: a header row, then names in mono and what each one is in grey, one row at a time | `files` |

- Code is 24–30 px. Check the longest line with `monoWidth` first; a line that does not fit wraps between
  its words (the `Terminal` does this itself) — the type is never made smaller.
- A line keeps its place until it appears (`reserve`, the default), so nothing jumps. When the later lines
  come much later, pass `reserve={false}` and let the window grow instead of showing an empty gap.
- Mark the line the narration is on (`markAt`, with `markOut` when the mark moves on). Colour a line's text
  by what it means for the data (`tone`), never by whether the command succeeded.
- One step on screen at a time. The previous step's lines leave when the next step's command starts.
- The window's `meta` says what kind of thing it is: `RECORDED 11 DEC 2026` for a real session.
- State what to observe in one sentence, at 34 px, under the window.

## Pictures on every screen

Every screen draws at least one picture from `src/components/Art.tsx` — the rule and the library are in the
skill and [image-library.md](image-library.md). Four arrangements carry most screens (all of them in
`src/episodes/ep03/scenes/`):

| Arrangement | Measurements | Use it for |
| --- | --- | --- |
| **One subject** | 440–560 px, at x ≈ 150, y ≈ 270; one sentence at the right or under | the hook; a statement screen |
| **A pair** | `pictureRow(2, 380, 560)` or `(2, 460, 520)`; an `Arrow` with the step's picture over it (`Step` in ep03's `parts.tsx`) | before and after; encryption and decryption |
| **A row of three or four** | `pictureRow(3, 300, 330)`, `(3, 320, 384)`, `(4, 260, 208)`; an `Arrow` between neighbours, a `Caption` under each | what happened, in order |
| **A sign over a subject** | the sign at a third of the subject's size, on its lower corner — or the same `x`, `y`, `size` for `ban` | no key; a wrong file; seen but not understood |

- The caption of a picture is a `Caption`: two to six words, a box of its own centred under the picture,
  wider than the picture (80 px each side) so a longer phrase stays on one line. A row's captions are boxes
  that do not meet: with a pitch of `size + gap`, a box may be up to that wide.
- A picture that changes colour when the narration reaches it keeps its place: `tone={t >= at ? "info" : "muted"}`.
- A window, a dump or a quote beside pictures keeps its own top; the pictures of a demonstration sit under
  the window (y ≈ 460–690), their captions under them (y ≈ 760–830), never beside the window's text.
- A picture never hides another, and a text block never shares a box with one: a hand-placed element is
  checked against every box already on the screen before it is rendered.

## The components

### `Screen.tsx` — the frame, text, arrival

| Export | Props | Use |
| --- | --- | --- |
| `Screen` | `category: "A" \| "B" \| "C"`, `chapter`, `title?`, `titleSize? = 56`, `prose?` | the frame of every screen: label at y = 56, heading at y = 98; `prose` marks a screen whose subject is a document, which the word budget excuses |
| `TITLE` | — | the heading's place, for a heading the scene places itself |
| `FILL`, `OVERLAY` | — | `position: absolute; inset: 0` for a block or an SVG layer |
| `text` | `size = 32`, `colour = charcoal`, `weight = 400` | sans text |
| `heading` | `size = 56`, `weight = 600` | navy heading, tight leading |
| `mono` | `size = 26`, `colour = charcoal`, `weight = 400` | monospace, spaces and breaks kept |
| `Show` | `t`, `from`, `out?`, `dist? = 10`, `style?` | arrives at `from` in 0.34 s; gone 0.3 s after `out` |
| `stageAt` | `t`, `starts: number[]` | index of the last start reached, −1 before the first |

### `Blocks.tsx` — the things a concept screen is made of

| Export | Props | Use |
| --- | --- | --- |
| `Takeaway` | `label? = "KEY TAKEAWAY"`, `size? = 32`, `style?` | blue: the one thing to remember |
| `Warning` | `label? = "WARNING"`, … | red: exposed, insecure, a caution |
| `Success` | `label? = "SECURE"`, … | green: protected, it worked |
| `Banner` | `tone? = "info"`, `label?`, … | the shape behind the three |
| `Point` | `n?`, `tone? = "info"`, `style?` | a numbered key point, 34 px |
| `Definition` | `term`, `style?` | a term (380 px) and its plain meaning |
| `Quote` | `title`, `meta?`, `size? = 42`, `veiled?`, `style?` | a source's exact words |
| `Figure` | `value`, `caption`, `tone? = "info"`, `size? = 150`, `captionSize? = 32`, `style?` | a number and what it counts |
| `Highlight` | `t`, `from`, `tone? = "info"` | a phrase that lights up when the narration reaches it |
| `Tone`, `TONES` | `"plain" \| "info" \| "warning" \| "success"` | `{ ink, tint, soft, bar }` for each role |

### `Diagram.tsx` — labelled parts and their relationships

| Export | Props |
| --- | --- |
| `Node` | `x`, `y`, `w`, `h? = 100`, `title`, `sub?`, `size? = 24`, `tone?`, `faded?`, `style?` |
| `Arrow` | `x1`, `x2`, `y`, `progress`, `colour?`, `width? = 3`, `dashed?`, `label?`, `labelColour?`, `labelDy? = -56` |
| `Marker` | `x`, `y`, `tone? = "warning"`, `diameter? = 28`, `ring?` |
| `Tag` | `x`, `top`, `width?`, `tone?`, `align?: "left" \| "center"`, `style?` |
| `Steps` | `items: string[]`, `current`, `style?` |
| `Table` | `t`, `columns`, `widths` (a CSS grid), `rows: { at, cells, tone?, toneAt? }[]`, `rowHeight? = 150` |

### `Code.tsx` — terminals, dumps, listings

| Export | Props |
| --- | --- |
| `Window` | `title`, `meta?`, `tone?`, `style?`, `bodyStyle?` |
| `Terminal` | `t`, `lines: { at, kind: "cmd" \| "out" \| "note", text, tone?, markAt?, markOut?, markTone? }[]`, `size? = 26`, `reserve? = true` |
| `HexDump` | `lines: { offset, hex, text }[]`, `size? = 26`, `marks?: Record<string, [number, number]>` |

### `Art.tsx` — the pictures every screen draws

| Export | Props | Use |
| --- | --- | --- |
| `Art` | `name`, `x?` (the centre of the frame), `y = 0`, `size = 320`, `tone? = "plain"`, `open?`, `mark?`, `turn?`, `flip?`, `style?`, `children?` | one picture of the library, a square; `open` opens the `lock` (0–1), `mark` grows a changed byte on `file` and `cipher` (0–1) |
| `Pic` | `Art`'s props and `t`, `from`, `out?` | a picture that arrives and leaves, with the system's fade and rise |
| `Caption` | `x`, `top`, `width`, `tone?`, `size? = 24` | a picture's caption: centred in its box, 24 px, 600, in the picture's colour |
| `pictureRow` | `count`, `size`, `gap` | `{ lefts, centres }` of a centred row in the 96…1824 band; the pitch is `size + gap` |
| `ArtTone` | `"plain" \| "info" \| "warning" \| "success" \| "muted"` | the role of the thing shown; `muted` is grey, for what is not there yet |

`src/components/Inspector.tsx` is the retired ep01's (`Pane`, `Callout`, `WireLine`, `SeqArrow`, `Lattice`). It
is kept so that reference still compiles. `Window` replaces `Pane`, the blocks replace `Callout`, and the
canvas is plain white: do not use it in a new screen.

## Adding a component

When two scenes would need the same new thing, or one layout recurs:

1. Build it in `src/components/` from the tokens only — no hex colour, no size, no font that is not in
   `src/theme.ts`. Every part is a pure function of time, so any frame renders on its own.
2. Give it a one-line comment that says what it is for, and type every defaulted parameter.
3. Use it in a scene, then add its row to the table above and, if it makes a new layout, a recipe.
4. A new colour role or type size is a change to the standard: it needs Suren's word, and a line in the
   skill's *Decisions*.
