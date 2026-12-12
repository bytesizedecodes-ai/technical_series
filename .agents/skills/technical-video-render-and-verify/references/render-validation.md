# Render validation reference

The checks the encoded deliverables must pass, each with the command that runs it. The expectations are the
project's — `AGENTS.md`'s pre-delivery checklist — and are the same ones Patchbay re-runs on demand from
`patchbay/server/verify.ts`. Every command below was run against the ep05 master on 2026-12-12; its result is
in the last column. `AGENTS.md` and the render scripts are authoritative if the pipeline is deliberately
changed.

Run them from the repository root. A long one-off script goes in a file, never inline `node -e '…'` in zsh.
Write every output to a **fresh filename** (`/tmp/<ep>-review/…`): the same path can show an older, cached image.
The film and its thumbnail live in the episode's **upload folder** — `out/course-<level>/<module>.episode<number>/`,
named by `scripts/deliver.mjs` (`npm run deliver -- <ep>` prints it); below it is written `<dir>`, so the film is
`<dir>/<slug>.mp4`.

## 1. The video and audio streams

```
ffprobe -v error -print_format json -show_streams -show_format <dir>/<slug>.mp4
```

| Property | Expected | ep05, 2026-12-12 |
| --- | --- | --- |
| Resolution | 1920×1080 | 1920×1080 |
| Video codec | h264 | h264 |
| Pixel format | yuv420p | yuv420p |
| Frame rate | 30 fps (`30/1`) | 30/1 |
| Audio codec | aac | aac |
| Sample rate | 48000 | 48000 |
| Channels | 2 (stereo) | 2 |
| Duration | within 1.5 s of `timeline.json` | 443.605 s (timeline 443.586 s) |

## 2. Loudness and true peak

```
ffmpeg -nostats -i <dir>/<slug>.mp4 -filter_complex ebur128=peak=true -f null - 2>&1 | grep -A14 Summary:
```

| Property | Expected | ep05 |
| --- | --- | --- |
| Integrated loudness | near −16 LUFS; Patchbay passes within ±1.5 LUFS | −16.0 LUFS |
| True peak | at most −1.0 dBFS | −4.1 dBFS |
| Loudness range | reported; no limit | 4.4 LU |

The voice build normalises the narration track to −16 LUFS, and the encoded ep05 film measures −16.0. (An
earlier ep05 master, built before the normaliser was made three-step, measured −17.0.) Report the measured
value, never the expected one.

A film near −17 means the **track** is short, not the encoding: measure `public/audio/<ep>/narration.wav`
the same way. ep03 was first built with a single `loudnorm` pass and measured −17.3 in the track and in the
film; with the build's three-step normalisation (`technical-voice-production`) the same film measures −16.0
LUFS at a true peak of −3.9 dBFS. The fix is a rebuilt narration and a second render, never a gain on the film.

## 3. Audio in every caption window

Every caption in `timeline.json` must have audio in the encoded film. Save this as a `.js` file (CommonJS: it
uses `require`) and run it — same method and threshold as Patchbay's `verify.ts`:

```js
// Caption-window energy: every caption in timeline.json must have audio in the encoded MP4.
//   node /tmp/<ep>-review/caption-energy.js <dir>/<slug>.mp4 src/episodes/<ep>/timeline.json
// Same method and threshold as patchbay/server/verify.ts: 16 kHz mono s16le PCM, RMS below -45 dBFS = silent.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const [video, timelineFile] = process.argv.slice(2);
const RATE = 16000, MIN_DBFS = -45;
const { scenes, duration } = JSON.parse(fs.readFileSync(timelineFile, "utf8"));
const bytes = execFileSync("ffmpeg", ["-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", String(RATE), "-f", "s16le", "-"], { maxBuffer: 1 << 30 });
const pcm = new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const rmsDbfs = (from, to) => {
  let sum = 0;
  for (let i = Math.max(0, from); i < Math.min(pcm.length, to); i++) sum += pcm[i] * pcm[i];
  const n = Math.max(1, Math.min(pcm.length, to) - Math.max(0, from));
  const rms = Math.sqrt(sum / n) / 32768;
  return rms > 0 ? 20 * Math.log10(rms) : -Infinity;
};
const rows = scenes.flatMap((s) => s.captions).map((c) => ({ cue: c.cue, start: c.start, end: c.end, db: rmsDbfs(Math.floor(c.start * RATE), Math.ceil(c.end * RATE)) }));
const silent = rows.filter((r) => r.db < MIN_DBFS);
console.log(`${rows.length} caption windows · ${rows.length - silent.length} with audio · ${silent.length} silent · audio ${(pcm.length / RATE).toFixed(1)} s · timeline ${duration} s`);
for (const r of silent) console.log(`  SILENT ${r.cue} ${r.start.toFixed(2)}-${r.end.toFixed(2)} s ${Number.isFinite(r.db) ? r.db.toFixed(1) : "-inf"} dBFS`);
process.exit(silent.length ? 1 : 0);
```

It printed `61 caption windows · 61 with audio · 0 silent · audio 443.6 s · timeline 443.586 s` for ep05 and
exits 1 when a window is silent. Investigate every silent window rather than assuming it is intentional. When
**all** windows fail at once, suspect the check before the film: Episode 0's check decoded raw audio as text
and reported 75 of 75 windows silent.

## 4. Frames from the encoded master

A 2×2 sheet straight from the MP4: three frames from the body (18 %, 46 % and 74 % — the fractions Patchbay
uses) and one **a second before the end**, so the sheet shows whether the closing sources screen holds. The
frame numbers are `Math.round(f × duration × 30) − 1` for the three and `Math.round((duration − 1) × 30)` for
the last, with the duration from `timeline.json`:

```
node -p "[0.18,0.46,0.74].map(f=>Math.round(f*443.586*30)-1).concat(Math.round((443.586-1)*30)).join(' ')"
ffmpeg -y -loglevel error -i <dir>/<slug>.mp4 -vf "select='eq(n\,2394)+eq(n\,6120)+eq(n\,9847)+eq(n\,13278)',scale=960:-2,tile=2x2:padding=10:margin=10:color=0x0F172A" -frames:v 1 -update 1 /tmp/<ep>-review/sheet-<fresh>.png
```

The numbers shown are ep05's (`2394 6120 9847 13278`); put another episode's in their place. Inspect the sheet
for encoding artefacts, clipping, layout shifts, missing fonts and corruption, and confirm that the last frame
is the `PRIMARY SOURCES & SPECIFICATIONS` screen — and, since every screen carries a picture, that each frame
on the sheet shows one. Extract more frames if the sheet reveals a risk.

## 5. The thumbnail

```
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,codec_name -of csv=p=0 <dir>/thumbnail.png
```

It must print `png,3840,2160` (ep05 did), and the file must be under 50 MB (ep05: 431,041 bytes). `npm run
thumbnail` and `npm run render` already stop when the file is not that size. What else a thumbnail must meet —
nothing different from the template but the three variable fields, the title legible at about 320 px wide — is
`youtube-thumbnail-and-title`'s review.

## 6. Read by hand, not measured

- The closing frame is the primary-sources block, and it holds to the fade.
- No placeholder and nothing personal is left in the captions, on screen or in the description. `npm run
  typecheck` covers the script, the storyboard, the timeline and the scenes; the description (`package.md`) is
  read by hand.
- The audio is what it claims to be — cloned voice, human takes, or which cues of each. **ZCode cannot hear
  the track**; say so, and name what to listen for.
