---
name: technical-instructional-script
description: Turn an approved episode brief and verified research into clear, accurate, engaging technical teaching narration and the repository's cue-based script format. Use after research and before voice generation.
when_to_use: Use in Pass 1, after the brief and sources.md exist, to write src/episodes/<ep>/script.json in the exact schema (references/script-schema.md) and to run the pronunciation check before Gate 1; and to audit an existing script against the Gate 1 review. The thumbnail title is written with it (youtube-thumbnail-and-title) and approved with it.
---

# Technical Instructional Script

## Objective
Create a technically accurate, learner-centred script that teaches the approved episode topic clearly and naturally. The script must sound like a knowledgeable instructor explaining a subject, not an article being read aloud.

**How an episode is taught is not this page's to change.** The authority is `docs/curriculum/README.md`: the
eight hooks and the chain that hands each episode to the next, the recipe (hook, stakes, mechanism, proof,
takeaway, bridge), the term rules, the bridge's fixed wording and the closing sources frame. The principles
below are how to write *inside* that method (principle 9 carries the rules the script must obey). The script's
file format is exact and is in [references/script-schema.md](references/script-schema.md); the narration
pace is `technical-voice-production`'s.

## Activation
Use after:
- `build/<ep>/episode-brief.md` exists; and
- `build/<ep>/sources.md` contains the research and claim ledger.

Pass 1 ends at Gate 1 with three things approved together: the script, the brief and the thumbnail
(`AGENTS.md`); the thumbnail title is written with the script (`youtube-thumbnail-and-title`).

This skill may audit an existing script, but must not silently replace a human-approved script.

## Required inputs
- approved episode brief;
- research source file and claim ledger;
- course curriculum and `docs/curriculum/README.md`;
- project instructions in `AGENTS.md`;
- existing script schema and examples from nearby episodes.

If required evidence is missing, ask for it or return to the research skill. Do not fill research gaps with invented facts.

## Teaching principles

### 1. Teach one conceptual step at a time
Move from familiar context to technical detail. Introduce prerequisites before relying on them. Avoid unexplained leaps.

### 2. Explain why before how
Where appropriate, establish the problem or limitation that makes the technology necessary before explaining its internal mechanism.

### 3. Use a coherent explanation chain
Choose the structure that best fits the topic, for example:
- problem → concept → mechanism → worked example → limitations → recap;
- threat → weakness → control → operation → residual risk;
- architecture → components → data flow → trust boundaries → operational implications.

Do not force every topic into the same formula.

### 4. Be conversational but technically precise
- Use clear spoken English and natural sentence lengths.
- Explain acronyms at first use.
- Avoid filler, exaggerated claims and marketing language.
- Use analogies only when they preserve the important technical properties.
- State where an analogy stops being accurate.
- Avoid repeated “imagine” or “think of it like” constructions.

### 5. Make mechanisms visible in language
When explaining a process, describe actors, inputs, actions, outputs and relevant state changes in the order they occur. This helps the storyboard skill create meaningful visuals later.

### 6. Use examples responsibly
Use examples from real systems where supported by research. Clearly distinguish:
- real documented behaviour;
- reproducible demonstration;
- simplified teaching example;
- hypothetical scenario.

Never invent output, metrics, attacks, incidents or quotations.

### 7. Preserve evidence qualifications
Use `sources.md` as the factual boundary. Keep caveats where they matter. Do not turn “can”, “typically”, “in this implementation” or “under these assumptions” into an absolute statement.

### 8. Design for spoken delivery
Write for listening, not silent reading:
- one main point per cue;
- natural transitions;
- avoid dense lists read aloud;
- pronounceable wording;
- short definitions before using specialist terms;
- no unnecessary parenthetical asides.

### 9. Follow the series' method — it is the authority
`docs/curriculum/README.md` decides the shape of every episode of this series. In the script:

- **The first cue is the hook**: one of the eight types declared in the brief (Artifact, Failure, Contrast,
  News, Myth, Puzzle, Timeline, Tour), opening on a **real artifact** — a command that was run, a document
  that is cited — never a tease. No clickbait, no "in this video" recap, no subscribe plea. The thesis is
  spoken in one sentence inside the hook, and the hook never promises what the episode does not deliver. The
  first cue **calls back to the previous episode's closing tease** without recapping.
- **The beat before the sources closes by teasing the next episode's artifact in one sentence** — what will
  be on screen. The series plays as one continuing story; the review rejects a script whose closing hook
  teases nothing.
- **The bridge** is the only call to action, in the same slot and the same shape every episode, and it
  points at the video's description:

  > Every source I cited, and a plain definition of every term you just heard, are in the description of
  > this video. Next episode: `<next title>`.

  The description (the upload package) must then hold the sources and the terms: the film promises them.
- **The film ends on the `PRIMARY SOURCES & SPECIFICATIONS` frame**, built from `sources.md`.
- **Terms**: every technical term resolves to an earlier episode of the glossary, or is defined in plain
  words at its first use here; a new term gets a glossary row; a recurring term reuses the glossary's
  definition verbatim (one term, one explanation). Foundations live in the Beginner course — nothing is
  spoken before its episode.
- **Standards status** is said for every algorithm that appears: a final FIPS, a draft, or selected but not
  standardized (FN-DSA and HQC as of 2026).
- **A real command may run ahead of the teaching** — episode 1's first `openssl` line names AES, CBC and
  PBKDF2 before any is taught. Say so on screen ("these names will make sense later"), and each such term is
  revisited in its own episode.
- **Three questions** — the knowledge check — go to the description, one per key beat, answered nowhere on
  screen. Draft them with the script and keep them for the package.

## Dynamic episode duration

Episode duration must be determined by topic complexity and the amount of explanation needed. **Do not force every episode to 12 minutes.**

Use the episode brief's complexity assessment as the starting point, then refine duration from the completed script.

### Complexity factors
Consider:
- number of concepts and dependencies;
- depth of mechanism or mathematics;
- protocol or process steps;
- number of misconceptions;
- examples, demonstrations and case studies required;
- learner level and prerequisite burden;
- cognitive load and need for recap.

### Planning bands
Use as guidance, not hard limits:
- 5–8 minutes: focused concept with few dependencies;
- 8–12 minutes: connected concepts and a straightforward example;
- 12–18 minutes: multi-stage mechanism, protocol flow or worked example;
- 18–25 minutes: advanced material with substantial dependencies or a detailed case study;
- above 25 minutes: consider splitting into multiple episodes with coherent learning outcomes.

### Duration calculation
1. Draft the complete teaching content without padding.
2. Count spoken words from the actual narration fields, excluding non-spoken labels and stage directions.
3. Estimate duration using the approved narration pace in project instructions or the measured pace of an approved episode.
4. Include intentional pauses and demonstrations only when they are represented in the timeline.
5. Compare the estimate with the episode brief's target range.
6. If too long, remove repetition or split the topic; do not remove essential reasoning.
7. If too short, add a necessary explanation, example or limitation; do not add filler.
8. Preserve the configured voice speed. Never change the TTS speed to hit an arbitrary duration.

If project instructions specify a speed or duration convention, follow it. Treat any words-per-minute estimate as approximate and validate against actual generated audio.

**In this repository** — Suren's decision of 2026-12-12: episode length is dynamic for every episode, the
cryptography slate included; the record is in `docs/curriculum/README.md`:

- The measured conversion at the approved pace (`"speed": 0.86`) is about **160 spoken words per minute of
  speech**, which is about **150 words per minute of film** once the gaps and holds are added — ep05: 1,781
  words → 11:44; ep03: 1,515 → 10:11. Count the words of the spoken text (`say`, falling back to `show`).
- The recipe in `docs/curriculum/README.md` is the reference budget for a 12-minute episode: the same beats
  in the same order. The brief's target sets the cue budget per beat.
- Mark the length as an **estimate** and replace it with the measured figure after the first build.
  Episode 0's estimate said about 13 minutes for a film of 11:44.
- A cue runs about ten seconds, and one cue is one complete spoken thought.

## Script construction workflow

### 1. Build a teaching outline
Map the learning outcomes to a sequence of explanation beats. Every outcome must be addressed.

### 2. Establish the opening
The first cue is the hook the brief declared — one of the curriculum's eight types, opening on a real artifact
(principle 9). Inside that rule, a relevant problem, question, surprising technical consequence or practical
situation is exactly what a Puzzle, Myth or Contrast hook is. The opening must connect directly to the
episode's learning outcomes; avoid sensational hooks.

### 3. Develop the explanation
For each beat:
- state the point;
- explain the mechanism or reasoning;
- provide a suitable example;
- connect it to the next beat.

### 4. Check technical terminology
Use the verified definitions and preferred terms from research. Expand abbreviations at first meaningful use.

### 5. Add practical context and limitations
Explain where the concept is used, what it does not guarantee, and what can go wrong when relevant to the scope.

### 6. Close with a useful recap
Reinforce the key learning outcomes. Do not introduce a major new concept in the final seconds. The closing
itself is then fixed by the curriculum, in this order: one sentence of what the viewer can now recognize or do
(the takeaway); the one-sentence tease of the next episode's artifact; the bridge, in its fixed wording; and
the `PRIMARY SOURCES & SPECIFICATIONS` frame. The "natural transition" is that tease — never a subscribe plea.

### 7. Convert to repository format
The schema is exact and is written out field by field in [references/script-schema.md](references/script-schema.md).
Do not invent fields or alter the production pipeline's expected structure; start from the newest episode's `script.json`.

- **Set `"speed": 0.86` in the script header.** It is the pace of the ep03 narration Suren approved on
  2026-12-11, about 160 words per minute. With no `speed` the clone speaks at about 188 words per minute —
  18% faster than the voice he approved. Change the number only when he asks for a different pace. The rule is
  `technical-voice-production`'s; the value is set here, because Episode 0 was first built without it and the
  narration, the scenes and every review frame had to be redone.
- Spoken text is `say`; the caption is `show`. The narration speaks `say` when it is given, otherwise `show`.
  Keep them apart wherever a word is said differently from the way it is captioned — `say` "forty-eight bytes"
  while `show` reads "48 bytes"; `say` "twenty twenty-three" while `show` reads "2023"; `say` "em-el-kem" for
  `ML-KEM` — and the caption keeps the correct spelling.
- **Cue ids are unique across the whole episode**, not only inside a scene: recordings
  (`voice/<ep>/<cue>.m4a`), review frames and notes are all keyed by cue id, and nothing in the build catches
  a repeat (Episode 0 had two `three` cues until the later ones became `step-one` … `step-six`).
- **Nothing personal, in any episode.** Narration, captions and the description never name Suren, the
  repository behind these films, its owner or organisation, a path inside it, a local path or a website
  address; a viewer-facing link goes into the description only when he gives it for that episode. No
  placeholder either — a `[SITE]` left in a cue is one. `npm run typecheck` fails on any of them in a script,
  a storyboard, the built narration or a scene. Whatever is promised must exist when the film is rendered.
- Keep `pause` and `hold` generous on complex beats.

Do not put visual instructions into spoken narration. Keep non-spoken production notes in the supported fields or a separate companion document.

### 8. Run the script checks
- verify every learning outcome is covered;
- verify every material factual claim against the claim ledger;
- check transitions and terminology;
- estimate runtime from spoken words;
- run `npm run voice -- <ep> --check`: it prints what each cue will say — read every `say` spelling before
  anything is synthesised (`technical-voice-production`);
- run `npm run voice -- <ep> --script` when a human reading sheet is wanted: it exports `build/<ep>/voiceover-script.md`;
- run the Gate 1 script review in [references/script-quality-checklist.md](references/script-quality-checklist.md).

## Output contract
Create or update:
- `src/episodes/<ep>/script.json` using the exact existing schema ([references/script-schema.md](references/script-schema.md));
- `build/<ep>/voiceover-script.md`, the readable narration review copy — **exported, never written by hand**:
  `npm run voice -- <ep> --script` makes it from the script;
- in chat, for Gate 1: the script, its word count and estimated length, the outcome coverage, the unresolved
  issues and the filled script review.

Do not create competing script formats. The thumbnail title is written with the script
(`youtube-thumbnail-and-title`): Pass 1 also runs `npm run thumbnail -- <ep>` and shows it beside the script.

## Quality checklist
- [ ] Opening is relevant and not misleading.
- [ ] All learning outcomes are taught.
- [ ] Explanation progresses from accessible to advanced.
- [ ] Every technical claim is supported by research or appropriately qualified.
- [ ] Acronyms and specialist terms are introduced.
- [ ] Examples are accurate and labelled correctly.
- [ ] Analogies do not distort the mechanism.
- [ ] Spoken language sounds natural.
- [ ] Cues are coherent and manageable for visual explanation.
- [ ] No filler has been added to hit a duration.
- [ ] Runtime is estimated dynamically from the actual script.
- [ ] Existing JSON schema and approved voice speed are preserved.
- [ ] No new major concept appears in the closing.
- [ ] `"speed": 0.86` is set in the script header.
- [ ] No cue id is repeated anywhere in the episode.
- [ ] The hook is one of the eight, is the first cue, and calls back to the previous episode; the closing tease is there.
- [ ] The bridge cue is present, in its fixed wording, pointing at the description.
- [ ] The term check passes, and new terms have glossary rows.
- [ ] Nothing personal, and no placeholder, in any cue.

## Boundaries and handoff
- Do not perform new research silently; send gaps back to the research skill.
- Do not modify the curriculum or approved episode brief without permission.
- Do not create thumbnails, voice audio, storyboards or scenes.
- Do not change global design standards.
- Do not approve the script on the user's behalf.
- Present the script, word count, estimated runtime and any unresolved issues for Gate 1 review — together
  with the brief and the thumbnail, which are approved at the same gate (`AGENTS.md`).
