# Developing Patchbay

For whoever changes Patchbay. It is the map of the code, the rules that must not be broken, and how to
verify a change. Read this first, then `README.md`, the repository's `AGENTS.md`, and
`.agents/skills/technical-video/SKILL.md`.

Patchbay is one Node process — an HTTP server that scans the repository on start and on file changes and
serves a read model — and a single-page app of plain ES modules. The server and the tests need nothing
beyond Node itself (`node:http`, `node:test`) plus the repository's `ffmpeg`. The one place with npm
packages is the interface's stylesheet, which is built with Tailwind CSS 4 from shadcn/ui's base; the
browser also loads `tailwind-merge` out of `node_modules` as `/vendor/tailwind-merge.js`.

## Rules of the house

- **Dependencies: none for the server, a short list for the stylesheet.** The server and the tests use
  only Node's own modules; do not add a package to them. The interface is compiled from `web/styles.css`
  with Tailwind CSS 4, which is where `package.json` has its packages: `tailwindcss`, `@tailwindcss/cli`,
  `tw-animate-css` and `shadcn` are build tools, and `tailwind-merge` is the one module the browser loads
  (it is shadcn's `cn`). Suren agreed to exactly these. Any other package, global package or Homebrew
  formula needs his agreement again — `tools/qwen-tts` (the narration engine) was agreed separately.
- **TypeScript runs on Node's own type stripping.** That rules out syntax that needs a transform: no
  parameter properties, no enums (a test checks this). Imports in `server/` and `test/` spell out the
  `.ts` extension; modules in `web/` spell out `.js`. Type checking is `npm run typecheck`, and
  `test/syntax.test.ts` also checks that the web modules only use names they import.
- **Patchbay never starts work.** It reads the repository and shows it. ZCode makes every file, from
  Suren's prompts in the ZCode app. Nothing in the viewer writes to the repository, and nothing in it
  advances a stage or treats "the next step" as approval — approvals happen in chat, from Suren.
- **The console looks like the videos.** Same DevTools / protocol-inspector system as `src/theme.ts`:
  cool neutral canvas, white panes, hairline borders, IBM Plex Sans and Mono, and only two accents
  (cobalt for the active path, crimson for what needs attention or failed). Icons are drawn as SVG in
  `web/dom.js`, never emoji. Motion only where it explains something, and none under
  `prefers-reduced-motion`.
- **The components are shadcn/ui's.** A button, badge, card, tab, dialog, alert, field, table or panel
  comes from `web/components.js`: never a hand-rolled one, and never a string of utilities written in a
  view. Those functions carry the class strings of shadcn's registry verbatim (the `new-york-v4` style).
  A component takes its props object first — pass `{}` before the children (a test guards this, because
  `Card(CardHeader(...))` silently swallowed the header). Their token *values* are the channel's
  palette, declared once in `:root` at the top of `web/styles.css`. Radix is replaced by the platform's
  own elements (`<dialog>`, `<details>`, native inputs). A piece that is Patchbay's own (the workbench
  layout, the player, the frame viewer) is a semantic class in `web/styles.css`, written on the tokens
  with `@apply`.
- **`patchbay/data/` is Suren's record.** The old production database stays there unread; the viewer
  writes only a server log there. Not committed.

## Map of the code

| File | What it is for |
| --- | --- |
| `server/index.ts` | Entry point: loads config, starts the watcher and the server, opens the browser. |
| `server/config.ts` | Resolves the repository root and host/port from the environment (`PATCHBAY_ROOT`, `PATCHBAY_HOST`, `PATCHBAY_PORT`, `PATCHBAY_NO_OPEN`). |
| `server/catalog.ts` | The read model. Scans courses, pitches and every episode: what exists, its status flags, frames, videos, the thumbnail (its size read from the PNG header, checked against what YouTube takes), voice coverage, research extras, changes list, signature. |
| `server/curriculum.ts` | Parses `docs/curriculum/*.md` into course → levels → modules → episode rows (the `# / Title / Hook / On-screen artifact / Introduces` tables). |
| `server/watch.ts` | Re-scans about every 2 s; publishes through `onChange` when the signature changed. |
| `server/http.ts` | The read-only API (`/api/state`, `/api/episodes`, `/api/courses`, `/api/pitches`, `/api/activity`, `/api/files` with byte ranges, `/api/events`), localhost-only; serves the web folder and `/vendor/tailwind-merge.js`; tests substitute a scripted `Measure`. |
| `server/verify.ts` | Measures an encoded master: `ffprobe`, ebur128 loudness, per-caption-window audio energy, the 2×2 sheet extractor. ZCode runs the same checks before delivery. |
| `server/events.ts`, `server/exec.ts` | The publish/subscribe hub behind the event stream; a small wrapper around `child_process`. |
| `web/app.js`, `web/api.js`, `web/dom.js`, `web/ui.js` | Routing and refresh, API calls, element and icon helpers, shared pieces (badges, file rows, the lightbox, markdown). |
| `web/player.js`, `web/viewer.js` | The video player (cue timeline, chapters, captions toggle, A–B loop, speed) and the full-size frame viewer (zoom, pan, keyboard, per-frame notes). |
| `web/notes.js`, `web/status.js`, `web/prompts.js` | Frame notes kept in `localStorage` and turned into one prompt; live status dots; the "Ask ZCode" prompt suggestions. |
| `web/components.js` | shadcn/ui's components as functions over `h()`: Button, Badge, Card, Tabs, Dialog, Alert, Field with Input/Textarea/Select, Checkbox and Switch, Table, Breadcrumb, Empty, Accordion, Progress, Separator — and `cn`. |
| `web/views/*.js` | One module per page: `home`, `courses`, `course`, `episodes`, `episode` (composing the tabs), `episode-screens`, `episode-video`, `episode-script`, `episode-files`, `method`, `pitches`, `activity`. |
| `web/styles.css` → `web/app.css` | The stylesheet source: the tokens, Tailwind, shadcn's base, and Patchbay's own pieces. `npm run build:css` compiles it; `app.css` is committed so the server works when started directly, and `npm start` rebuilds it first. |
| `test/*.test.ts` | `node:test` files over a fixture repository (`test/fixtures.ts`): catalog, curriculum, the API, syntax guards (type stripping, imports, component props, no-Hermes), verification. |

## Data

There is no database. The repository is the whole record, and the catalog is derived from it on every
scan. What the pages show is what is on disk right now; the watcher notices changes about every two
seconds and pushes a `change` event, so a page redraws while ZCode is still writing files.

## How to change things

- **What the catalog reports.** Change `server/catalog.ts` (or `curriculum.ts`), then cover it in
  `test/catalog.test.ts` — the fixture repository in `test/fixtures.ts` mirrors the real repo's
  conventions, so a new convention means a new fixture file and a new assertion.
- **A route.** Add it in `server/http.ts` under the GET-only guard, and cover it in `test/http.test.ts`.
- **Something on screen.** Add it to the right view module, built from the components in
  `web/components.js`. After changing a class run `npm run build:css`, then look at the page at 1440,
  768 and 390 px wide: no sideways scrolling, and the states that matter — loading, empty, populated,
  and the error box (`[data-slot="empty"][role="alert"]`) never shown for good data.
- **A prompt suggestion.** Edit `web/prompts.js`. Suggestions are copy-paste text for Suren to paste
  into ZCode; the viewer never sends anything.

## How to verify

```
cd patchbay && npm test            # 44 tests: catalog, curriculum, the API, syntax guards, verification
cd patchbay && npm run typecheck
```

- **Tests** run against a fixture repository in a temp folder; the verification tests measure the real
  delivered master (`out/course-1/00.episode1/what-is-cryptography.mp4`) when it is there, and skip that
  part when it is not.
- **The web check for names used without importing them** (a component forgotten from an import list) is
  automated inside `test/syntax.test.ts`: it spawns the repository's `tsc` over `web/` and fails on
  TS2304/TS2305/TS2552/TS2724/TS2729/TS2307 errors other than `vendor/tailwind-merge`. To see the raw
  output yourself:
  `npx tsc --noEmit --allowJs --checkJs --target es2022 --module esnext --moduleResolution bundler --lib es2022,dom,dom.iterable --skipLibCheck patchbay/web/app.js patchbay web/views/*.js | grep TS2304`
- **The browser.** Look at the change at 1440, 768 and 390 pixels wide. No sideways scrolling, nothing
  clipped, the player seeks, the frame viewer zooms and steps.

## Known limits

- One repository per server (`PATCHBAY_ROOT`); the server is localhost-only.
- The measure cache lives only while the server runs and per film identity (size:mtime).
- Notes on frames live in the browser's `localStorage`, keyed `ep:tag`; clearing site data loses them
  (they are designed to be copied into ZCode before that matters).
- The player serves the film with byte ranges; a `.srt` beside it is used by the captions toggle, and the
  one in `build/<ep>/captions.srt` is the draft-track timing.
- The viewer reads files that a render is still writing; a half-written frame is shown as broken until
  the next change event redraws the page.

Ideas and open items live in `ROADMAP.md`.
