# Patchbay — open items and ideas

A shortlist for whoever develops Patchbay next. Nothing here is promised: it is what is known to be open,
and what would be worth doing. Keep it short and true — remove what is done, add what turns up.

## Open

- **The builder and the critic have not run for real.** The rehearsal and the tests cover their reports and
  the files they must produce, but no real `builder` or `critic` session has been driven by Patchbay yet. The
  first real episode will show whether their prompts and the scope guard hold. Read the run log of each
  before changing anything.
- **The script step has not run for real, and neither has a real fix loop.** The researcher's script step,
  and the critic's findings going back to an implementer in the same thread, have only been exercised with
  scripted agents. Watch both the first time they run.
- **The cost of a pitch, and of a brief.** The first real pitch step ran 19 minutes and about 75 tool
  calls: 4.1M tokens, of which 92% were cache re-reads. The prompt now asks for short fields and about
  fifteen tool calls; measure the next run from the step log before deciding whether that was enough. One
  real brief step (a probe, not an episode) ran 6.4 minutes and 20 tool calls: 624k tokens, 87% cached. The
  script step has not been measured at all.
- **A real run is the only test of the Hermes stream.** The rehearsal uses scripted agents, so it cannot see
  what the CLI prints. An opt-in command that runs one real step in a probe session and prints the event
  shape and the tokens would make that check repeatable. It spends tokens, so it must never run by default.
- **Per-step cost.** The step log on the episode page sums tokens per step without the cached share.
  `runTokenNote` in `web/ui.js` already shows it for one run; the usage table below builds on this.
- **Pitch fields are not checked.** The prompt asks for short fields, but nothing in `parsePitches` or on
  the topic page enforces it, and the first real pitches ran to 90-word theses. Decide after the next run
  is measured: trim there, or leave it to the prompt.

## Waiting for Suren

- **The branch.** The work is on branch `patchbay`, three commits over his initial commit; `main` is still
  the initial commit. He decides whether to merge (`git checkout main && git merge patchbay`) or to keep
  working on the branch.
- **`build/` is ignored by git** (in the original `.gitignore`), so `build/<ep>/sources.md`,
  `voiceover-script.md` and `youtube/package.md`, which `AGENTS.md` names as handoff files, are never
  versioned. If that is not intended, the rule should ignore only `build/model-cache/`.
- **Starting the console.** `cd patchbay && npm start` starts it by hand. Nothing starts it after the
  machine restarts. A login item is a change to the system, so it needs his word.
- **ep02.** Created on 2026-12-09 as the live test, from a written idea about Level 1 of the post-quantum
  series. It is waiting at the topic choice with four researched pitches. He chooses one, asks for different
  topics, writes the brief himself, or archives it. Episode ids are never reused, so the number is spent.
- **Sessions the checks left behind.** The live checks left sessions in the Hermes profiles: a probe brief
  in `orchestrator`, a one-question smoke test in `patchbay`, and the morning's probes in `critic`. The
  pitch session of ep02 in `researcher` is not one of them: a retry or a request for new pitches continues
  it. `hermes sessions list` shows none of these; they do no harm where they are.

## Ideas

- **Usage over time.** Tokens per step and per episode are in the `runs` table already; a small table on the
  Settings page (per profile, per step, cached share) would show where the money goes.
- **What Suren changed.** Every decision and note is recorded. Feeding the last few of them into the next
  brief ("last time he asked for X") would make the agents learn his taste instead of only the critic's rules.
- **Thumbnail from the master.** The YouTube package is text; a frame picker over the rendered film would give
  him the thumbnail at the same place he signs off.
- **Chapters in the player.** The master plays in the episode page; the chapter times are in `timeline.json`.
  Clicking a chapter would make the final watch-through faster.
- **Keyboard on the sign-offs.** The checklists are the one place where four clicks stand between Suren and
  the next stage.
- **Keyboard in the lightbox.** Left and right would move between the frames of the scenes sign-off, so
  they can be reviewed at full size without going back to the page after each one.
