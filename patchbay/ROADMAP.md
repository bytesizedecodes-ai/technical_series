# Patchbay — open items and ideas

A shortlist for whoever develops Patchbay next. Nothing here is promised: it is what is known to be open,
and what would be worth doing. Keep it short and true — remove what is done, add what turns up.

## Open

- **The builder and the critic have not run for real.** The rehearsal and the tests cover their reports and
  the files they must produce, but no real `builder` or `critic` session has been driven by Patchbay yet. The
  first real episode will show whether their prompts and the scope guard hold. Read the run log of each
  before changing anything.
- **The cost of a pitch, and of a brief.** The first real pitch step ran 19 minutes and about 75 tool
  calls: 4.1M tokens, of which 92% were cache re-reads. The prompt now asks for short fields and about
  fifteen tool calls; measure the next run from the step log before deciding whether that was enough. One
  real brief step (a probe, not an episode) ran 6.4 minutes and 20 tool calls: 624k tokens, 87% cached. The
  script step has not been measured at all.
- **A real run is the only test of the Hermes stream.** The rehearsal uses scripted agents, so it cannot see
  what the CLI prints. An opt-in command that runs one real step in a probe session and prints the event
  shape and the tokens would make that check repeatable. It spends tokens, so it must never run by default.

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
