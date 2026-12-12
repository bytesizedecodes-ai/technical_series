---
name: technical-voice-production
description: Generate and validate episode narration using the repository's approved local Qwen3-TTS voice workflow, merging available human takes cue by cue. Use only after the script and thumbnail pass Gate 1.
---

# Technical Voice Production

## Objective
Produce clear, consistent narration from the approved cue-based script, using the existing local voice engine and human-take replacement workflow. Preserve the owner's approved voice configuration, privacy and project guardrails.

## Activation
Use after Gate 1 approval of the script. Re-run when approved human recordings are added or when narration needs correction.

## Required inputs
- approved `src/episodes/<ep>/script.json`;
- existing voice configuration and scripts under `tools/qwen-tts/`;
- private reference recording and transcript location as documented by project instructions;
- available human takes in `voice/<ep>/`;
- current `AGENTS.md` and `technical-video` references.

Never expose, copy into generated output, commit or transmit private voice reference material.

## Workflow

### 1. Preflight
- Confirm the script is approved and uses the expected schema.
- Run the repository's pronunciation/script check.
- Identify acronyms, names, symbols, numbers and terms likely to be mispronounced.
- Compare against the established pronunciation guide and previous approved episodes.
- Report ambiguous pronunciations rather than guessing silently.

### 2. Inspect human takes
- Detect supported audio formats and expected cue/scene naming.
- Match each take to its cue or scene.
- Check whether the recording is intelligible, complete and appropriate.
- Human takes replace the cloned voice for their corresponding cue; do not blend or overwrite them without instruction.
- Do not delete source recordings.

### 3. Generate narration
- Use the existing local Qwen3-TTS implementation and approved model/configuration.
- Preserve the configured speaker identity, reference setup, sample rate, generation settings and approved speech speed.
- Current approved script speed is `0.86`; do not change it to force a target runtime.
- Use the repository's batch workflow so the model is loaded efficiently.
- Do not install another TTS engine, change models or send voice data to an external service without explicit approval.

### 4. Merge and align
- Build cue audio from the cloned voice and available human takes according to the existing pipeline.
- Preserve cue order and identifiers.
- Generate or update `timeline.json` and captions using the established commands.
- Do not silently alter the approved spoken wording. If a pronunciation correction requires changing text, present the proposed change for approval.

### 5. Validate audio
Check:
- missing, duplicated or silent cues;
- clipped words and abrupt joins;
- pronunciation of technical terms;
- consistent perceived loudness and speaking pace;
- unnatural pauses or cue boundaries;
- audio duration and timeline alignment;
- correct use of human takes.

Do not apply aggressive processing that changes the speaker's natural character. Use only the repository's established audio processing.

### 6. Report provenance
State accurately which cues use cloned narration and which use human recordings. Never describe cloned narration as a human recording.

## Output contract
Use the existing repository commands and paths to produce:
- narration chunks / assembled narration;
- `timeline.json`;
- `captions.srt`;
- a concise voice validation report if supported by the repository.

Do not create a competing audio pipeline or change expected output names.

## Quality checklist
- [ ] Script is approved and unchanged.
- [ ] Pronunciation check completed.
- [ ] Approved local model and voice configuration used.
- [ ] Approved speed retained.
- [ ] Human takes correctly replace matching cues.
- [ ] No cue is missing, duplicated or silent.
- [ ] Audio is intelligible and free of clipping.
- [ ] Timeline and captions correspond to the spoken content.
- [ ] Narration provenance is reported honestly.
- [ ] Private voice reference material remains private and uncommitted.

## Boundaries
- Do not research or rewrite the episode.
- Do not modify visual design or scenes.
- Do not upload voice recordings to external services.
- Do not commit private reference recordings or credentials.
- Do not change the model, voice, speed or generation configuration without approval.
- Do not treat successful audio generation as approval of the narration.
