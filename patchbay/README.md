# Patchbay

Production control for the Technical Series channel, running on your own machine. Patchbay owns the
episode pipeline: it runs the four Hermes profiles one step at a time, renders and measures the film
itself, and brings each stage to you for a sign-off. Nothing moves past a sign-off until you approve it.

```
cd patchbay && npm start          → http://127.0.0.1:4173  (opens in your browser)
```

Node 22.18 or newer (Patchbay runs its TypeScript on Node's own type stripping), the repository's existing
`ffmpeg`, and the Hermes CLI with its gateways running. Run `npm install` in `patchbay/` once: the console's
interface is built on shadcn/ui, and that installs the tools that compile its stylesheet. The server itself
uses Node's own `http`, `node:sqlite` and TypeScript support, and `npm start` rebuilds the stylesheet first.

## What you do, and what the agents do

| # | Step | Who | Waits for you |
| --- | --- | --- | --- |
| 00 | Topic pitches (skipped when you write the brief yourself) | researcher | **Choose a topic**, ask for new pitches, or write the brief |
| 01 | Episode brief | orchestrator | |
| — | **Sign-off 1: the brief** | you | Edit it here first if something is off |
| 02 | Research and script (`sources.md`, `script.json`, recording sheet) | researcher | |
| 02 | Critic review of the script | critic | Findings go straight back to the researcher, up to the configured fix rounds |
| — | **Sign-off 2: the script** | you | |
| 03 | Draft narration and timeline | Patchbay (no agent) | |
| 04 | Scene build, composition registered | builder | |
| 05 | One review frame per scene and a contact sheet | Patchbay | Typecheck must pass first |
| 05 | Critic review of the scenes | critic | It is told to look at every frame |
| — | **Sign-off 3: the scenes** | you | |
| 06 | Final render, then ffprobe, loudness and caption-window checks | Patchbay | |
| 07 | YouTube package (`build/<ep>/youtube/package.md`) | critic | |
| — | **Sign-off 4: the master and the package** | you | |

A sign-off button only enables once you have ticked every item of its checklist, and the ticks are
kept per version of the work: when a stage comes back changed, you look at it again. **Request
changes** sends the work back to the agent that made it, in the same thread, with your note.

The critic's review is automatic. A blocker or a major finding goes back to the implementer without
involving you; after the fix rounds run out (two by default, see Settings) the findings are listed as
*still open* at your sign-off, and you decide.

## Pages

- **Episodes** — every episode with its stage, what is waiting for you, and the tokens spent so far.
  Episodes that were already in the repository (ep01) are imported with their files and are never re-rendered.
- **Episode** — the stage panel (what is running, what to sign off), the run log (every tool call and
  result of the selected run, live), and beside it the step log, voiceover coverage, files and the record
  of every decision. The review frames come one after another, each as wide as the column, so you can read
  and approve each in place; the full size is one click away.
- **New episode** — a rough idea for pitches, or a paragraph used directly as the brief.
- **Rack** — the four profiles, what each is doing, and a pre-flight of everything the pipeline needs.
- **Activity** — everything that happened, across episodes.
- **Settings** — fix rounds, concurrent runs, the run time limit, toolsets per profile.

## Voiceover

Drop recordings into `voice/<ep>/`: one file per cue named after the cue (`login.m4a`), or one take per
scene (`scene-hook.m4a`). The episode page shows which cues are covered. Every render merges whatever
is in that folder at the time, so:

- at the scenes sign-off, **Apply to narration and frames** rebuilds the narration and re-renders the
  review frames (scene timings follow the narration);
- at the master sign-off and after it, **Render again** re-renders the film with your recordings. A
  signed-off episode goes back to the master sign-off, and the package is flagged if it is older than
  the new master.

A master that still contains draft TTS says so, in red, at the final sign-off.

## Trying it without spending tokens

```
cd patchbay && npm run rehearse     → http://127.0.0.1:4180
```

The rehearsal copies the repository to a scratch folder, runs the real server and the real narration,
stills and render jobs there, and answers each step with a scripted agent. Nothing touches a real
episode. Add `--keep` to keep the scratch folder. The scratch folder is removed when it stops.

## Tests

```
cd patchbay && npm test            # engine, every API route, prompts, stream, scope guard, verification
cd patchbay && npm run typecheck
```

The verification tests measure the real `out/ep01-session-cookie.mp4` when it is present.

## Developing Patchbay

The console is developed through Hermes too. The `patchbay` profile in the `Youtube-content-creation` room
knows the code, takes questions and change requests about the console, and keeps `ROADMAP.md` (what is open,
what is worth doing next). `DEVELOPING.md` is the map of the code, the rules and the way to verify a change;
`npm run rehearse` is how a change is tried without spending tokens.

## How it talks to Hermes

There is no published Hermes SDK, so Patchbay uses the documented command line. One agent run is

```
hermes -p <profile> chat --query-file <file> --format stream-json --source tool \
       -t <toolsets> --in <repo> --continue patchbay:<ep>:<step>:a<attempt> [--create-if-missing] --yolo
```

- Each run does exactly one step and ends with a JSON report; Patchbay never has to guess what happened.
- A fix or a retry continues the same thread, so the agent keeps what it had read.
- The stream is kept event by event and shown in the run log. The CLI prints prose one token at a time;
  Patchbay collects it into sentences before recording it, and announces each session once.
- Stop interrupts the turn at the gateway over its WebSocket; killing the command alone only detaches it.
- Toolsets exclude kanban, delegation and browser tools: the agents cannot touch a board or spawn other agents.
- Tokens are recorded per run, with the share of them that came back from the model's prompt cache, so a
  long run does not look more expensive than it was.
- Before and after each run the repository's source files are hashed. A change outside the step's allowed
  paths is flagged in the run's report and on the episode's record.

Environment variables: `PATCHBAY_ROOT`, `PATCHBAY_DATA`, `PATCHBAY_HOST`, `PATCHBAY_PORT`,
`PATCHBAY_HERMES`, `PATCHBAY_NO_OPEN=1`, `PATCHBAY_REHEARSAL_PORT`.

## Where things live

- `patchbay/data/` — the database (`patchbay.db`: episodes, steps, runs, every trace event, decisions),
  settings, and the prompts sent to the agents. Not committed.
- In the repository, per episode: `src/episodes/<ep>/` (script, scenes, timeline),
  `build/<ep>/` (sources, captions, recording sheet, YouTube package), `public/audio/<ep>/narration.wav`,
  `out/stills/<ep>/p-*/` (review frames), `out/verify/<ep>/p-*/` (frames from the encoded file),
  and the master `out/<ep>-<slug>.mp4` with its `.srt`.

## What Patchbay will not do

- Sign off for you. A stage starts only from your click in Patchbay, or from you in conversation with `orchestrator`.
- Re-render an episode that is already on YouTube, or one that was made before Patchbay.
- Let an agent write under `patchbay/`.
- Run `scripts/stills.mjs` (it overwrites ep01's contact sheet); review frames come from its own worker instead.
