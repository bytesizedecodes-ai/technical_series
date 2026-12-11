# Patchbay — open items and ideas

A shortlist for whoever develops Patchbay next. Nothing here is promised: it is what is known to be
open, and what would be worth doing. Keep it short and true — remove what is done, add what turns up.

## Open

- **A real ep03 end-to-end is the next real test.** The viewer has been verified against the real
  repository at three widths; the voice pipeline, against a placeholder reference. The first episode
  you actually take from script to master with the cloned voice will show whether the conventions hold.
- **Frame notes survive only in the browser.** They are kept in `localStorage`, keyed per episode and
  render tag. They are designed to be copied into ZCode as a prompt before that matters; clearing site
  data loses them.
- **The measure cache is per server run.** The delivery checks re-run when Patchbay restarts, or when
  the film changes (keyed by the film's size and mtime).

## Waiting for Suren

- **The branch.** Nothing is committed on `patchbay-viewer`; the working tree holds the whole rework.
  He decides when to commit, and whether the default branch `patchbay` merges it.
- **The old database.** `patchbay/data/patchbay.db` stays on disk as a record of the Hermes era. The
  viewer never opens it; deleting it is his call.
- **ep03's chosen pitch.** The four pitches of ep03 were exported from the old database to
  `docs/pitches/ep03-cryptography.json` with the pitch he chose (the first) marked. Review it, and move
  ep03 forward by prompting ZCode when ready.
