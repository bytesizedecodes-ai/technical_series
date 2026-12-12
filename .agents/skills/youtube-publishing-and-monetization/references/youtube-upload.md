# The YouTube Upload Package (checked 2026-12-11)

Every episode is delivered with everything YouTube Studio asks for, so uploading is copying and
clicking — never writing. Three files and one document, and nothing is reported done until all four are
there.

This file is the series' own package structure and it is authoritative here. It was checked against
YouTube Help on 2026-12-11; the limits and settings are time-sensitive, so re-check them when an upload is
prepared.

## The files

| To upload | File | Made by | Must be |
| --- | --- | --- | --- |
| The video | the upload folder's `<slug>.mp4` — `out/course-<level>/<module>.episode<number>/` | `npm run render -- <ep>` | 1920×1080, 30 fps, H.264 + AAC 48 kHz stereo, −16 LUFS (the pre-delivery checks in `AGENTS.md`; the commands in `technical-video-render-and-verify`) |
| The thumbnail | the upload folder's `thumbnail.png` | `npm run thumbnail -- <ep>` (also run by `npm run render`) | 3840×2160 PNG under 50 MB, from the series template — [thumbnail-template.md](../../youtube-thumbnail-and-title/references/thumbnail-template.md) |
| The captions | the upload folder's `<slug>.srt` | `npm run render -- <ep>` | Uploaded as subtitles; never burned into the picture |

## The document: `build/<ep>/youtube/package.md`

Written in the render pass — start it while the master renders, so Suren's review of the film is the
only thing left before he uploads; re-check it against his feedback. One section per
field of Studio's details page, in this order, each ready to copy:

1. **Title** — the one to use, then two alternatives. YouTube's limit is 100 characters; stay under 60
   so that nothing is cut off in search and suggested videos. The one to use is the title approved at
   Gate 2, unless Suren asks for alternatives.
2. **Description** — YouTube's limit is 5,000 characters, so stay under it: the episode's thesis in two
   or three lines; **Chapters**, one per scene with times from `timeline.json`, the first at 0:00; the
   **knowledge check** (three questions, per the curriculum's method); the episode's **terms** in plain
   words, because the film's bridge cue promises them there; the primary sources at the end. It names no
   repository, no site address and nothing else about the owner: a viewer-facing link goes in only when
   Suren gives it for that episode.
3. **Tags** — 8 to 12.
4. **Thumbnail** — the upload folder's `thumbnail.png` and its title lines.
5. **Studio settings** — the table below, filled in for this episode.

## The Studio settings

| Field | What the package says |
| --- | --- |
| Thumbnail | the file above |
| Playlist | the episode's course playlist (*Course 1 — Cryptography Foundations*, …) |
| Audience | *No, it's not made for kids* — required |
| Age restriction | none |
| Altered content | **Suren's decision, stated honestly.** The package says whether the narration is his cloned voice or his own recordings; whether he ticks the box is his call. |
| Automatic chapters | off — the package supplies its own |
| Tags | from the package |
| Language and captions | English; the `.srt` is uploaded |
| License and distribution | Standard YouTube License; embedding allowed |
| Category | Science & Technology, unless Suren says Education |
| Comments | on |

Visibility (public, unlisted, scheduled, premiere) and the publish time are Suren's.

Sources: YouTube Help — *Add custom thumbnails* (`support.google.com/youtube/answer/72431`) and *Edit
video settings* (`support.google.com/youtube/answer/57404`), both checked on 2026-12-11. Custom
thumbnails need a verified account, and YouTube limits how many thumbnails a channel can upload a day.

## Accuracy rules
- The package describes the final encoded cut, not an earlier script version. Its paths are the three
  files above; each one exists before it is named.
- Chapters use the times of the `timeline.json` the master was built from. They are never estimated from
  the script's word count; if the narration is rebuilt after the package was written, they are regenerated.
- The narration source in the package is what the last voice build reported (cloned voice, human takes, or
  which cues of each) — never an assumption.
- Do not invent URLs, sources, settings or claims, and do not include a repository path, a local-machine
  detail, the owner's identity or a link Suren has not given for this episode.
- Settings that need the owner's choice are marked as his, not filled in.
- The skill prepares the package; Suren uploads and publishes.
