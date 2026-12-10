# Developing Patchbay

For whoever changes Patchbay — a person, or the `patchbay` profile in Hermes. It is the map of the code, the
rules that must not be broken, and how to verify a change without spending Suren's tokens. Read this first,
then `README.md`, the repository's `AGENTS.md`, and `.agents/skills/technical-video/SKILL.md`.

Patchbay is one Node process: an HTTP server with a SQLite database that runs the episode pipeline, and a
single-page app of plain ES modules. It is about nine thousand lines. The server and the tests need nothing
beyond Node itself (`node:http`, `node:sqlite`, `node:test`) plus the repository's own `ffmpeg`, Remotion and
Kokoro setup. The one place with npm packages is the interface's stylesheet, which is built with Tailwind CSS
from shadcn/ui's base (see the first rule).

## Rules of the house

- **Dependencies: none for the server, a short list for the stylesheet.** The server and the tests use only
  Node's own modules; do not add a package to them. The interface is compiled from `web/styles.css` with
  Tailwind CSS 4, which is where `package.json` has its packages: `tailwindcss`, `@tailwindcss/cli`,
  `tw-animate-css` and `shadcn` are build tools, and `tailwind-merge` is the one module the browser loads
  (it is shadcn's `cn`). Suren agreed to exactly these. Any other package, global package or Homebrew
  formula needs his agreement again.
- **TypeScript runs on Node's own type stripping.** That rules out syntax that needs a transform: no
  parameter properties, no enums (a test checks this). Imports in `server/` and `test/` spell out the `.ts`
  extension; modules in `web/` spell out `.js`. Type checking is `npm run typecheck`, using the repository's
  existing `tsc`.
- **Only Suren signs off.** Never approve a gate, pick a topic, or mark an episode published through the
  engine except from his click in the browser. Code that advances an episode "because it is next" is a bug.
- **A real agent run costs money.** Tests and the rehearsal never talk to Hermes. Do not start a real run
  to try a change out unless Suren asks for it. Episode ids are never reused, so every episode created for a
  test also costs an id in his list.
- **`patchbay/data/` is Suren's record.** The app writes it; nobody edits it by hand, and it is not
  committed. Agents are refused under `patchbay/`.
- **A film that is on YouTube does not change.** `published` and `imported` episodes are never re-rendered
  or restarted; a later render would overwrite the file that was uploaded.
- **The console looks like the videos.** Same DevTools / protocol-inspector system as `src/theme.ts`: cool
  neutral canvas, white panes, hairline borders, IBM Plex Sans and Mono, and only two accents (cobalt for
  the active path, crimson for what needs attention or failed). Icons are drawn as SVG in `web/dom.js`, never
  emoji. Motion only where it explains something, and none under `prefers-reduced-motion`.
- **The components are shadcn/ui's.** A button, badge, card, tab, dialog, alert, field, table or panel on
  a page comes from `web/components.js`: never a hand-rolled one, and never a string of utilities written in
  a view. Those functions carry the class strings of shadcn's registry verbatim (the `new-york-v4` style,
  `https://ui.shadcn.com/r/styles/new-york-v4/<component>.json`), so to change a component, take the
  registry's current text rather than paraphrasing it. Their token *values* are the channel's palette,
  declared once in `:root` at the top of `web/styles.css`. Radix is replaced by the platform's own elements
  (`<dialog>`, `<details>`, native inputs), which is what those components render down to. A piece that is
  Patchbay's own (the stage tracker, the rack, the run log) is a semantic class in `web/styles.css`, written
  on the tokens with `@apply`.

## Map of the code

| File | What it is for |
| --- | --- |
| `server/index.ts` | Entry point: loads config, opens the store, starts the server and the browser. |
| `server/config.ts` | Resolves paths from the environment (`PATCHBAY_ROOT`, `PATCHBAY_DATA`, …), the settings and their defaults, where each episode's files live. |
| `server/db.ts` | `Store` over `node:sqlite`: the schema, and `ADDED_COLUMNS` for columns added later. |
| `server/pipeline.ts` | The line itself: the steps in order, which profile runs each, what it may write, where the gates are and what their checklists say. |
| `server/engine.ts` | The state machine. Starts runs, follows them, moves the episode, records decisions and tokens, merges voiceover, runs jobs. Everything that changes an episode goes through here. |
| `server/hermes.ts` | The only place that talks to Hermes: builds the command line, parses the CLI's stream (`parseStreamLine`, `StreamAssembly`), cancels a run at the gateway, lists gateways. |
| `server/prompts.ts` | What the agents are told: every prompt, the JSON report each must end with, and the parsers that read those reports back. |
| `server/scopeGuard.ts` | Hashes the repository's source files before and after an agent run and reports what changed outside the step's scope. |
| `server/jobs.ts`, `server/jobs/stills-worker.ts` | The work Patchbay does itself: narration and timeline, review stills, the final render. |
| `server/verify.ts` | Measures an encoded master: `ffprobe`, loudness, caption windows, frames extracted from the file. |
| `server/http.ts` | Routes under `/api/`, the event stream (SSE), and serving `web/`, the fonts and episode files; `/vendor/tailwind-merge.js` serves that one module out of `node_modules`. |
| `server/envcheck.ts` | The pre-flight on the Rack page. |
| `server/events.ts`, `server/exec.ts` | The publish/subscribe hub behind the event stream; a small wrapper around `child_process`. |
| `server/rehearsal.ts` | `npm run rehearse`: the whole app in a scratch copy of the repository with scripted agents. |
| `web/app.js`, `web/api.js`, `web/dom.js`, `web/ui.js` | Routing and refresh, API calls, element and icon helpers, shared pieces (badges, the tracker, dialogs, the lightbox, state panels, markdown). |
| `web/components.js` | shadcn/ui's components as functions over `h()`: Button, Badge, Card, Tabs, Dialog, Alert, Field with Input/Textarea/Select, Checkbox and Switch, Table, Breadcrumb, Empty, Accordion, Progress, Separator — and `cn`. |
| `web/views/*.js` | One module per page: `episodes`, `episode` (by far the largest), `intake`, `rack`, `activity`, `settings`. |
| `web/styles.css` → `web/app.css` | The stylesheet source: the tokens, Tailwind, shadcn's base, and Patchbay's own pieces. `npm run build:css` compiles it; `app.css` is committed so the server also works when started directly, and `npm start` rebuilds it first. |
| `test/*.test.ts` | `node:test` files. `helpers.ts` holds `FakeRunner`, a scripted stand-in for Hermes, and fixtures for a fake repository. |

## How an episode moves

`STEPS` in `pipeline.ts` is the single list, in order:

```
pitch → spec → [brief] → script → script_review → [script_signoff] → voice_draft → scenes → stills
      → scenes_review → [visuals_signoff] → render → package → [final_signoff]
```

A step is one of four kinds:

- **`agent`** — one Hermes profile does one piece of work in its own session and ends with a JSON report.
  `scope` lists the only paths it may write; `scopeGuard` checks.
- **`review`** — the critic reads the work and returns a verdict with findings. A blocker or a major finding
  goes back to the implementer in the implementer's own session, up to `maxFixRounds`.
- **`gate`** — nothing runs. The episode waits (`needs_human`) until Suren signs off in the browser, or
  sends the work back with a note (`fixTargets` names who gets it).
- **`job`** — Patchbay's own work; no agent, no tokens.

Step statuses are `pending`, `ready`, `running`, `needs_human`, `done`, `failed`, `cancelled`,
`interrupted`, `skipped`. Episode statuses are `draft`, `waiting`, `running`, `approved`, `published`,
`archived`, `imported`.

Things that are easy to get wrong:

- **One step per session.** The command is `hermes -p <profile> chat … --continue patchbay:<ep>:<step>:a<attempt>`: a fresh run creates that session, a fix or a retry continues it, so the agent keeps what it had read. Never reuse a session name across episodes.
- **The report is the interface.** The agent's last message must end with one fenced `json` block in the shape the prompt showed; `extractJson` takes the last object and `parseDoneReport` decides whether it is usable. A step fails when it is not, and Retry continues the same thread.
- **The CLI's stream is token-sized.** `hermes chat --format stream-json` prints prose one token per line, a start record with an empty session id, and the real session id on stderr. `StreamAssembly` collects prose into pieces and announces the session once; the browser joins pieces into paragraphs. If you touch `hermes.ts`, read `test/stream.test.ts` first: its lines are copied from the CLI's real output.
- **Tokens are reported in two parts.** `tokens_in` includes everything re-read from the model's prompt cache; `tokens_cached` is that share, shown so a large run does not look more expensive than it was.
- **Deterministic work is Patchbay's.** Narration, review frames, the final render and the verification are jobs. The builder is told not to run `scripts/stills.mjs` (it overwrites ep01's contact sheet); review frames come from `jobs/stills-worker.ts`.
- **Voiceover is merged, never asked for.** Every render takes whatever recordings are in `voice/<ep>/`; a master that still contains draft speech says so at the final sign-off.

## Data

Seven tables in `patchbay.db`: `episodes`, `steps` (input, output, report, failure per step), `runs` (one
per agent run or job, with tokens and the scope guard's result), `trace` (every stream event, keyed by run
and sequence), `events` (the Activity page), `decisions` (who did what, with their note), `artifacts`.

The schema is created with `CREATE TABLE IF NOT EXISTS`, which leaves an existing table alone. To add a
column, add it to the `CREATE` statement **and** to `ADDED_COLUMNS` with the same definition; the constructor
applies what is missing. There is no other migration mechanism, and old rows keep the default.

Settings are `DEFAULT_SETTINGS` in `config.ts`, with whatever was saved in `settings.json` in the data
folder laid over them. That file is written the first time a setting is saved, so it may not exist.

## How to change things

- **A prompt.** Edit the text in `prompts.ts`. Keep the ground rules at the top, name the episode, the scope
  and the files to read, and end with the JSON block — the test in `test/prompts.test.ts` checks all three.
  If the shape of the report changes, change its parser and the step that consumes it in `engine.ts` in the
  same change.
- **A step.** Add it to `STEPS` with its kind; add the action that follows it or signs it off in `engine.ts`
  (usually `advance`); add its title to `STEP_TITLES` in `web/ui.js`; then decide what the operator sees: a
  panel in `web/views/episode.js`, and a row in the step log. `test/engine.test.ts` has the patterns.
- **An action from the browser.** Add the route in `http.ts`, call one engine method, and add that route to
  `test/routes.test.ts`, which walks them in the order an episode meets them. An action route must not
  match the create route (it checks the path length for that reason).
- **A setting.** Add it to `DEFAULT_SETTINGS` with a comment, validate it where `PUT /api/settings` is
  handled, and add the field in `web/views/settings.js`.
- **Something on screen.** Add it to the right view module, built from the components in `web/components.js`.
  Views are rebuilt from data by a `refresh` function; re-rendering a whole page loses scroll position and
  open dialogs, so `episode.js` splits the page into `slot()`s that redraw only when their key changes.
  Tailwind only emits the classes it can find in `web/`, so after changing a class run `npm run build:css`
  (or keep `npm run watch:css` running) before looking at a server that was started directly.

## How to verify

```
cd patchbay && npm test            # 51 tests: engine, every route, prompts, stream, live updates, scope guard, verification
cd patchbay && npm run typecheck
cd patchbay && npm run rehearse    # http://127.0.0.1:4180 — the real app, scripted agents, a scratch copy
```

`npm install` in `patchbay/` is needed once, for the stylesheet's build tools; `npm start` and
`npm run rehearse` build the stylesheet before they start.

- **Tests** run in temporary folders with `FakeRunner`. The verification tests measure the real
  `out/ep01-session-cookie.mp4` when it is there, and skip that part when it is not.
- **The rehearsal** copies the repository to a scratch folder, symlinks `node_modules` and the narration
  model cache, runs the real narration, stills and render jobs, and answers each step with a scripted agent.
  It walks a whole episode to "uploaded" in a few minutes and touches nothing real. Use it for anything
  visual or anything in the jobs.
- **The browser.** Look at the change at 1440, 768 and 390 pixels wide. The pages must not scroll sideways,
  and the five states matter: loading, empty, populated, waiting for a sign-off, and failed. Two checks the
  rehearsal makes easy: every class on a page has a rule in `app.css` (a component that lost its classes
  still renders, as bare text), and muted text on the canvas keeps a contrast of 4.5:1 or better.
- **A name used without importing it** (a component forgotten from an import list) is not caught by
  `npm run typecheck`, which reads `server/` and `test/` only. The repository's `tsc` finds it in `web/`
  without becoming part of the build — from the repository root, and the answer must be empty:

  ```
  npx tsc --noEmit --allowJs --checkJs --target es2022 --module esnext --moduleResolution bundler --lib es2022,dom,dom.iterable --skipLibCheck patchbay/web/app.js patchbay/web/views/*.js | grep TS2304
  ```
- **What neither can tell you.** How a real profile behaves, and what the CLI really prints. Only a real run
  shows that, and it costs tokens, so leave it to Suren unless he asks. When he runs one, read the trace
  (`trace` table, or the run log) before changing anything.

## Known limits

- One channel, one series of episode ids; `ep01` is imported from the repository and never re-rendered.
- Deleting a draft does not free its id.
- A step's agent has the toolsets named in Settings and nothing else: no kanban, delegation or browser tools.
- A run is stopped after `maxRunMinutes` and can be continued with Retry.
- The run log shows the last 400 rows of a run as drawn (prose joined into paragraphs), with a button to load the rest.
- The interface is shadcn/ui's components on the platform's own elements, not React and Radix: a dialog is
  a native `<dialog>`, a select is a native `<select>`, and there is no focus-trapping library or custom
  listbox. Where that ceiling is hit, the honest step is a Vite and React migration of `web/`, not a patch.

Ideas and open items live in `ROADMAP.md`.
