---
name: technical-instructional-script
description: Turn an approved episode brief and verified research into clear, accurate, engaging technical teaching narration and the repository's cue-based script format. Use after research and before voice generation.
---

# Technical Instructional Script

## Objective
Create a technically accurate, learner-centred script that teaches the approved episode topic clearly and naturally. The script must sound like a knowledgeable instructor explaining a subject, not an article being read aloud.

## Activation
Use after:
- `build/<ep>/episode-brief.md` exists; and
- `build/<ep>/sources.md` contains the research and claim ledger.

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

## Script construction workflow

### 1. Build a teaching outline
Map the learning outcomes to a sequence of explanation beats. Every outcome must be addressed.

### 2. Establish the opening
Start with a relevant problem, question, surprising technical consequence or practical situation. The opening must connect directly to the episode's learning outcomes; avoid sensational hooks.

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
Reinforce the key learning outcomes and provide a natural transition or closing thought. Do not introduce a major new concept in the final seconds.

### 7. Convert to repository format
Inspect existing episode scripts and preserve the exact established JSON schema. Do not invent fields or alter the production pipeline's expected structure.

For each cue:
- spoken text must be in the repository's spoken field (currently `say`);
- caption text must be in the caption field (currently `show`);
- cue identifiers and timing conventions must match the existing pipeline;
- use the approved script speed from project instructions (currently `0.86`) unless the user explicitly changes it.

Do not put visual instructions into spoken narration. Keep non-spoken production notes in the supported fields or a separate companion document.

### 8. Run the script checks
- verify every learning outcome is covered;
- verify every material factual claim against the claim ledger;
- check transitions and terminology;
- estimate runtime from spoken words;
- run the repository's pronunciation check where available.

## Output contract
Create or update:
- `src/episodes/<ep>/script.json` using the exact existing schema;
- `build/<ep>/voiceover-script.md` as a readable narration review copy;
- a concise script review note, if the repository convention supports it, recording word count, estimated duration, outcome coverage and unresolved issues.

Do not create competing script formats.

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

## Boundaries and handoff
- Do not perform new research silently; send gaps back to the research skill.
- Do not modify the curriculum or approved episode brief without permission.
- Do not create thumbnails, voice audio, storyboards or scenes.
- Do not change global design standards.
- Do not approve the script on the user's behalf.
- Present the script, word count, estimated runtime and any unresolved issues for Gate 1 review.
