# Technical pronunciation guide

Maintain a course-wide pronunciation glossary for recurring terms.

Suggested fields:
| Written term | Spoken form / phonetic hint | Notes | Approved by |
|---|---|---|---|

## How this series does it
- Technical spelling stays correct in the script and in the captions. A pronunciation is written only in the
  spoken field, `say` — never by misspelling the caption (`show`).
- Respell what the voice says differently from the caption: `say` "four-oh-one" for `401`, `say` "em-el-kem"
  for `ML-KEM`, `say` "forty-eight bytes" while the caption shows "48 bytes".
- Expand an acronym at first use where appropriate.
- Keep one pronunciation across episodes unless a term genuinely has accepted variants.
- Read `npm run voice -- <ep> --check` before anything is synthesised: it prints what every cue will say.
- A cue that comes out far too short or far too long is re-spoken by rewording `say`, not the caption.
- Ask for review when a proper name or ambiguous technical term cannot be confidently resolved. **ZCode cannot
  hear the track**: at every gate, name the spelled-out terms for Suren to listen for.
