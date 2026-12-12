# Narration guidelines

## Write for the ear
- Prefer clear, direct sentences.
- Vary sentence length naturally.
- Use transitions that explain the relationship between ideas.
- Avoid dense prose, nested clauses and long lists.
- Use spoken forms for symbols and equations where appropriate, while preserving precision.

## Technical pronunciation
- Expand acronyms on first use when useful.
- Follow the repository's pronunciation conventions.
- Use the voice check command before generation.
- Do not alter spelling in the technical source merely to influence pronunciation; use supported pronunciation fields or an approved pronunciation guide.

## Cue design
- Each cue should express a coherent spoken thought.
- Avoid splitting a phrase in a way that makes the audio unnatural.
- Keep caption wording faithful to the spoken content while allowing punctuation and readability adjustments.
- Do not insert visual directions into narration text.

## `say` and `show`
- `say` is what the voice reads; `show` is the caption. The narration speaks `say` when it is given, otherwise `show`.
- Respell only in `say`, and only what is said differently from the way it is captioned: `say` "forty-eight
  bytes" while `show` reads "48 bytes"; `say` "twenty twenty-three" while `show` reads "2023"; `say`
  "em-el-kem" for `ML-KEM`. The caption keeps the correct spelling.
- A cue that comes out far too short or far too long is re-spoken by rewording `say`, not the caption
  (`technical-voice-production`).

## Tone
Aim for calm, confident technical instruction. Avoid hype, artificial suspense, repeated rhetorical questions and claims such as “unbreakable” or “completely secure”.
