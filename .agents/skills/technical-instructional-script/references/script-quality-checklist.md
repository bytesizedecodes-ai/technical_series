# Script quality checklist

## Learning
- [ ] The opening establishes a meaningful reason to watch.
- [ ] Every stated learning outcome is covered.
- [ ] Concepts are introduced in dependency order.
- [ ] The lesson includes enough explanation to make the mechanism understandable.
- [ ] A practical or worked example is included when it materially helps.
- [ ] The recap reinforces the main ideas.

## Accuracy
- [ ] Key claims map to the research claim ledger.
- [ ] Caveats and assumptions are retained.
- [ ] Product/version-specific claims are labelled.
- [ ] Simplifications are identified.
- [ ] No unsupported absolute security claims appear.

## Spoken delivery
- [ ] Wording sounds natural aloud.
- [ ] Acronyms and terms are pronounceable.
- [ ] Cues are coherent.
- [ ] There is no filler or repeated explanation.
- [ ] Closing does not introduce a new major concept.

## Runtime
- [ ] Spoken word count is measured from narration fields.
- [ ] Runtime estimate uses the approved voice pace.
- [ ] Duration is justified by complexity.
- [ ] The script is not padded or compressed to meet an arbitrary fixed length.

## Production compatibility
- [ ] Existing JSON schema is preserved.
- [ ] Required fields and cue IDs are present.
- [ ] Spoken and caption text fields are used correctly.
- [ ] Approved voice speed and pronunciation workflow are preserved.

## The Gate 1 script review — this series
Run it as an independent read before the script is presented. Findings go back to the script. Until
2026-12-12 this list was in the `technical-video` skill, beside the per-episode checklist in
`docs/curriculum/README.md` §7 — which remains the authority and applies as well.

- [ ] Every claim is traced to a source in `sources.md`, with dates.
- [ ] The evidence is classified honestly: each security claim is one of the four kinds (demonstrated attack,
      theoretical weakness, research finding, policy recommendation).
- [ ] The term check passes: every technical term resolves to an earlier episode of the glossary or is
      defined at first use here; new terms have glossary rows; recurring terms reuse the glossary definition.
- [ ] Both hooks are present: the opener is one of the eight and is the first cue, and it calls back to the
      previous episode's tease; the beat before the sources teases the next episode's artifact in one sentence.
- [ ] The thesis is spoken in one sentence inside the hook; the artifact is real; the hook promises nothing
      the episode does not deliver.
- [ ] The cue budget matches the brief's target, and the length is marked as an estimate.
- [ ] The audience level is respected — the course the episode belongs to.
- [ ] Standards status is said for every algorithm that appears (final, draft, or selected).
- [ ] One artifact per beat; no beat is "a diagram" without a real subject.
- [ ] The bridge cue is present, under 30 s, pointing at the video's description — which the package must
      then hold: the sources and the episode's terms.
- [ ] The knowledge check is drafted: three questions for the description.
- [ ] Nothing personal — no name, repository, project path, home path, site address or placeholder.
- [ ] Nothing is promised that the episode does not deliver.
- [ ] `"speed"` is `0.86`, and no cue id is repeated.
- [ ] The thumbnail title is short, true to the episode and spelled as the captions spell it.
