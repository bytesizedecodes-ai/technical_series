# Thumbnail Template (Suren's choice, 2026-12-11)

The reference: `docs/artwork/thumbnail-template.png`. Every episode's thumbnail is that picture with
**three things changed — the course number, the title lines and the episode number.** Nothing else moves:
not the layout, not the type, not the colours.

## The rule

- **Typeset, never generated.** The thumbnail is drawn in code from `src/Thumbnail.tsx`. It is never
  made with an image model, and the reference PNG is never used as a background to paste text on: an
  image model spells words wrongly, and a misspelled thumbnail is the most visible mistake a channel
  can make.
- **Minimalist, corporate, typography-led** — Suren's words for the direction: "without
  artificial-looking cyber graphics or decorative backgrounds". Paper, two rules, two badges, capitals.
  No illustrations, icons, locks, circuit boards, faces, photos, logos, glow, gradients or backgrounds.
- **The anti-repetition rule is for scenes, not for this.** Scene geometry must vary from episode to
  episode; the thumbnail frame must not. A viewer should recognise the series from the thumbnail alone.

## The frame (designed at 1280×720, rendered at 3840×2160)

| Element | Where | Type |
| --- | --- | --- |
| Series title — `CRYPTOGRAPHY &` / `POST-QUANTUM SECURITY` | top left | Urbanist 600, navy `#09203C` |
| `COURSE N` badge | top right | white Urbanist 800 on blue `#043174` |
| Course list — `COURSE 1 \| COURSE 2 \| …` | under the badge, right-aligned | Urbanist 600, navy; written smaller only where it would touch the series title |
| Title lines | between the rules | Urbanist 900; every line navy except the last, which is blue |
| `EPISODE NN` badge | bottom left | white Urbanist 800 on navy |
| `TECHNICAL SERIES` | bottom right | Urbanist 600, navy |
| The two rules | 157 px from the top and 120 px from the bottom | blue, 2.5 px |
| The paper | the whole frame | `#F4F5F7` |

Urbanist is the closest open-licensed face to the reference (its letters were measured against the
reference's own). It is used for thumbnails only — episodes use Inter and IBM Plex Mono, the standard of
the `professional-technical-video-design` skill. The course list is read from
the `Course N — …` headings of the episode's curriculum file, so it never disagrees with the curriculum.

## The three things that change

All three come from `src/episodes/<ep>/meta.json`:

```json
{
  "course": "cryptography",
  "level": 1,
  "number": 1,
  "thumbnail": ["WHAT IS", "CRYPTOGRAPHY?"]
}
```

- `level` becomes the `COURSE N` badge; `number` becomes the `EPISODE NN` badge (two digits).
- `thumbnail` becomes the title lines. **It is a thumbnail title, not the episode title**: the two or
  three words a viewer should take away when the picture is 320 px wide.
  - One to three lines, in capitals, **about 14 characters on the longest line.** The title takes the
    largest size at which its longest line fits the width, so every extra character makes every line
    smaller. Episode titles are too long for the frame (*What Is Cryptography? Locking a Message in
    Plain Sight* is 55 characters): shorten — do not shrink.
  - The last line is the blue one: put the keyword there (`WHAT IS` / `CRYPTOGRAPHY?`).
  - Break the lines yourself, where a viewer would breathe; never leave one short word alone on a line.
  - It must be true to the episode and spelled the way the captions spell it. The monetization rules on
    clickbait apply to the thumbnail first of all.

## Commands

| Task | Command | Result |
| --- | --- | --- |
| Render the thumbnail | `npm run thumbnail -- <ep>` | `thumbnail.png` in the episode's upload folder |
| Render the film | `npm run render -- <ep>` | the `.mp4`, the `.srt` **and** the thumbnail |

`npm run render` checks the thumbnail title before it starts the long render, so a missing one stops the
run at once with the line to add.

## What YouTube takes

`thumbnail.png` in the episode's upload folder — PNG, **3840 × 2160** (16:9), usually under 1 MB. YouTube's Help
(*Add custom thumbnails*, `support.google.com/youtube/answer/72431`, checked 2026-12-11): as large as
possible, 3840×2160 recommended for videos, minimum width 640 px, JPG or PNG, under 50 MB from a
desktop. Uploading a custom thumbnail needs a verified account.

## Review (before a thumbnail is approved)

- [ ] Looked at full size and at about 320 px wide (the size of a search result): the title reads at once.
- [ ] The title is at or near the template's size: no line much over 14 characters.
- [ ] Every word is spelled right and matches the episode's terms.
- [ ] Nothing differs from `docs/artwork/thumbnail-template.png` but the course number, the title lines
      and the episode number.
- [ ] Course and episode numbers match `meta.json` and the curriculum row.
- [ ] The file is a 3840×2160 PNG under 50 MB. Patchbay's Package tab shows it beside the film.

  ```
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height,codec_name -of csv=p=0 <upload folder>/thumbnail.png
  ```

  It prints `png,3840,2160` when the file is right.
