# Episode brief — ep04

The planning artifact of Pass 1 (`technical-episode-planning`). Research, scripting, the script review and
the storyboard all read it; Suren reads it with the scenes at Gate 2. It has no gate of its own.
Written 2026-12-12. The episode id follows the repository's sequence (ep03 = C1 · 1, ep05 = C1 · 0; ep04 is
unused), and `build/ep04/artifacts/` already held the source pages for this episode — FIPS 197, Shannon
1949 and the 1883 Kerckhoffs pages — so Pass 1 was already partly done before it started.

## 1. Episode identity
- Course: Cryptography Foundations: From Zero to Post-Quantum (Course 1, the Beginner course)
- Level: Beginner
- Episode: 2
- Topic: The Secret That Isn't Secret — Kerckhoffs's Principle
- Position in course: Module A — *What cryptography is*. Third episode of the series: Episode 1 showed
  the lock; this one asks where the lock's strength may safely live. Episode 3 takes the cipher apart.
- Course reference, as the slate writes it: `C1 · 2`
- Hook type (one of the eight in `docs/curriculum/README.md` — the slate row's choice): **Myth**
- On-screen artifact (the slate row's): FIPS 197, free for anyone to read
- YouTube title (proposed beside the thumbnail, approved with the scenes at Gate 2; carried into
  `build/ep04/youtube/package.md`): **The Secret That Isn't Secret — Kerckhoffs's Principle** — proposed
  on 2026-12-12, with two alternatives in the package; not yet chosen
- Length target (from section 7): planned at about 8 minutes

## 2. Viewer profile
- Intended learner: the Beginner course's viewer — a college graduate or career-switcher with zero IT or
  security experience, who has watched Episodes 0 and 1.
- Assumed knowledge: from Episode 0 — the attacker, the listener on the line, data at rest, data in
  transit. From Episode 1 — plaintext, ciphertext, key (defined there as *the input the lock needs to turn
  data into ciphertext, and back*), encryption, decryption, cryptography; the names AES, CBC, PBKDF2 seen
  inside one command and handed to later episodes; OpenSSL named once as the tool.
- Prerequisites to explain: nothing else. The word *algorithm* is new here and is defined at first use;
  no mathematics is assumed.

## 3. Learning outcomes
By the end, the viewer will be able to:
1. Say what an algorithm is, and point to the exact place where Episode 1's lock is described in public —
   the document behind the name in that command.
2. State Kerckhoffs's principle in plain words: a good system stays safe even when everyone knows how it
   works, provided the key stays secret.
3. Explain why secrecy of the design is the weaker secret — a design that leaks must be replaced
   everywhere at once, while a key can be changed on its own — and name that weaker reliance
   *security through obscurity*.
4. Recognise the pattern in the real world: an open algorithm, published as a final standard anyone may
   read, with the strength resting on the key.
5. Judge a claimed "secret algorithm" by the questions the principle teaches: what, exactly, is the
   secret here — and what happens the day it leaks?

## 4. Scope
### In scope
- The new words: algorithm, Kerckhoffs's principle, security through obscurity, NIST, FIPS.
- The public document behind Episode 1's command: FIPS 197 — its title page, its free availability, its
  status on screen (final FIPS), and the fact that it describes the lock in that command.
- Kerckhoffs's principle, from his 1883 paper: the system must not require secrecy, and must be able to
  fall into the enemy's hands without inconvenience — and the key, by contrast, can be communicated,
  remembered and changed. Spoken in plain words; the French is shown, not read aloud.
- Shannon's 1949 assumption: *the enemy knows the system being used* — the principle restated as the
  working rule of the field, with his two answers to the objection that it is unrealistic.
- Why a leaked design is the expensive failure, and a leaked key the cheap one: the design is shared by
  every user at once; the key belongs to one user and can be changed alone.
- The open competition that produced the standard: candidates submitted from around the world, public
  comment rounds, fifteen candidates narrowed to five finalists, and the selection announced in 2000 —
  the principle carried out as a process.
- The proof beat: the viewer opens the public document themselves (title page, "available free of
  charge"), and re-runs Episode 1's lock — the design is public, the sentence still does not come back
  without the secret phrase.

### Out of scope
- How the algorithm works inside — its steps, rounds and tables (Episode 3 opens the cipher; Episode 7
  takes up AES itself).
- *Cipher*, *block cipher*, *mode of operation*, CBC as a taught term, GCM, nonce, IV, padding
  (Episode 3).
- Symmetric versus asymmetric encryption (Episode 4) — so this episode never says the lock is symmetric;
  it says the document describes the lock from Episode 1.
- Key length, and how long a key would take to guess.
- Any named product, app or website, and whether it encrypts.
- The rest of Kerckhoffs's six conditions, and the rest of his paper.
- Any history of who Kerckhoffs or Shannon were, beyond the documents on screen. (Course 3's history
  episodes own that.)

### Briefly mention
- Episode 1's other names in the command — CBC, PBKDF2 — stay names for later episodes. They are not
  explained here, and nothing in this episode depends on them.
- Shannon's 1949 paper by its title and page number only, as the place where the assumption is written
  down; no biography.

### Terms
- Introduces (each gets a glossary row with this episode as its first episode): algorithm,
  Kerckhoffs's principle, security through obscurity, NIST, FIPS. They are already in the glossary
  under `C1 · 2`.
- Named, not taught (handed to a later episode on air): AES — already named at C1 · 1 and defined then
  as a name only; here it is spoken for the first time as the name the public document defines, with
  its status (final FIPS) shown on screen. The steps inside it are Episode 7's. Rijndael is never
  spoken as a word to learn; it appears only inside the quoted lines of FIPS 197.
- Never spoken (belongs to a later episode): cipher, block cipher, mode of operation, GCM, nonce, IV,
  padding (C1 · 3); symmetric, public key, private key (C1 · 4); hash, digest, encoding, base64, *code*,
  *encoded* (C1 · 5); confidentiality, integrity, authenticity, non-repudiation (C1 · 6); competition in
  the sense of *AES competition* is the document's own word and appears on screen quoted — the narration
  says *selection process*. *Secret algorithm* as a phrase: the narration may say "a secret design" —
  *design* is an ordinary word, glossed below.
- Glossed at first use (ordinary words that need a plain meaning): *algorithm* — a set of step-by-step
  instructions that turns an input into an output (defined here, since it is also a glossary term);
  *standard* — a document that describes something exactly, so that anyone building it builds the same
  thing; *final* — the finished, settled version, not a draft. Episode 1's words reused where they come
  back: plaintext, ciphertext, encryption, decryption, key, secret phrase, the lock, *in plain sight*;
  Episode 0's: data at rest, data in transit, the listener on the line. Episode 1's word *attacker* was
  retired there in favour of *anyone* and *the thief*; here the documents' own word is *the enemy*, and
  the narration says *the attacker* only inside the plain restatement of the principle — see section 6.

## 5. Concept sequence
| Order | Concept | Why it comes here | Dependency |
|---|---|---|---|
| 1 | The public document: the lock from Episode 1 is described in a document anyone may read, free of charge | The hook; it is what Episode 1 promised | Episode 1 |
| 2 | Naming the parts: the instructions are an *algorithm*; the document is a *standard* (a FIPS) from NIST | The viewer needs words before the principle | 1 |
| 3 | The myth: "keep the design secret and you are safe" — security through obscurity | The misconception the episode exists to correct | 2 |
| 4 | Kerckhoffs's principle (1883): the system must not require secrecy; it must be able to fall into the enemy's hands without inconvenience; the key alone is secret, and can be changed | The thesis, from the primary source | 2, 3 |
| 5 | Why the split matters: a leaked design must be replaced everywhere at once; a leaked key is changed alone | The reason the principle is the working rule | 4 |
| 6 | Shannon (1949): *the enemy knows the system being used* — and his two answers to the objection | The field's own working assumption, in writing | 4, 5 |
| 7 | The process that followed the principle: an open competition, fifteen candidates, five finalists, one selection announced in 2000, a final standard in 2001 | The principle carried out in the real world | 2, 4 |
| 8 | Proof: the viewer opens the document and re-runs the lock; the design is public, the sentence still needs the secret phrase | The claim is shown, not asserted | 1–7 |
| 9 | Takeaway, tease of the next artifact, bridge | Fixed by the method | 1–8 |

The chain:
- What the previous episode's closing tease promised (the first cue calls back to it): *next episode opens
  the public document that defines the lock inside this very command, free for anyone to read* (ep03,
  cue `next-artifact`), and its bridge cue named this episode's title. The hook shows that document.
- The artifact this episode teases for the next one: the same file locked two ways — the Episode 1
  command and one more — so the viewer can see what the *mode* changes (C1 · 3: *Anatomy of a Cipher*,
  artifact "the same file encrypted in CBC and in GCM", hook: Contrast). Those two names are spoken
  here only inside the fixed bridge cue; the tease cue itself names neither.

## 6. Misconceptions and terminology risks
- *"If nobody knows how it works, nobody can break it."* The myth the episode corrects. A secret design
  is one leak away from no protection at all, and it can never be checked by the people asked to trust it.
- *"Publishing the design means publishing the secret."* No: what is published is the instructions; what
  stays secret is the key. That distinction is the episode.
- *"Security through obscurity is a kind of encryption."* No: it is a reliance on secrecy of the method
  instead of the key. Named as such.
- *"Kerckhoffs said the design must be secret."* The opposite: his second condition requires that the
  system *not* require secrecy. The narration states it in plain words and the screen shows his line.
- *"Shannon invented this in 1949."* No: he writes it as the assumption already ordinary in the field —
  "actually the one ordinary used in cryptographic studies" — sixty-six years after Kerckhoffs. Said
  plainly, so the history is not overstated.
- *"The competition means anyone's design could win, so the winner is weak."* No: fifteen candidates
  were narrowed to five finalists by public rounds of comment and analysis before the selection. The
  openness is the testing.
- Terminology risks: *algorithm* must be defined at first use and never used before. *Cipher* is
  Episode 3's word, so the narration says *the lock* and *the instructions*; the quoted lines of
  FIPS 197 contain *block cipher* and *confidentiality* — they appear on screen as the document wrote
  them, and the narration does not teach them. *Standard*, *final*, *draft* need plain glosses.
  *Enemy* is the documents' word (1883, 1949); the narration uses *the attacker* in its own plain
  restatements and *the enemy* only when quoting or closely following the sources. *Design* is used as
  an ordinary word for "how the lock is built" and is glossed at first use.

## 7. Complexity and duration
- Complexity: Low to medium
- Rationale: one idea — where the secret may safely live — told through three documents. No mathematics,
  no mechanism. What raises it above *low* is abstraction: the viewer must hold *design* and *key* apart
  while both are on screen, and must follow a 1883 French sentence and a 1949 paper without a lecture on
  either. The proof beat re-runs Episode 1's commands, which is familiar ground.
- Recommended duration range: 6–9 minutes
- Target duration: about 8 minutes planned; the script's measure replaces this estimate after drafting,
  and the build's measure after rendering (Episode 0's estimate said about 13 minutes for a film of
  11:44; Episode 1 planned about 9 and came out at 8:43)
- Spoken-word budget (about 150 words per minute of film at the approved pace): about 1,200 words planned.
- Cue budget per beat, as planned and as drafted:
  | Beat | Planned | Drafted | What it carries |
  |---|---|---|---|
  | Hook | 4 | 5 | the public document; the myth stated and reversed; the lock from Episode 1 defined in it, free for anyone to read; the thesis, qualified |
  | Stakes | 5 | 5 | the myth ("keep the design secret") and what rides on it: every user of the same design |
  | Mechanism | 26 | 28 | naming the algorithm and the standard (8) · the principle from 1883 (8) · Shannon's assumption and his two answers (6) · the open selection (6) |
  | Proof | 9 | 6 | open the document (title page, free of charge) · re-run the lock · the sentence still needs the secret phrase |
  | Takeaway | 3 | 3 | where the secret lives; the test for any claimed secret design; the tease of Episode 3 |
  | Bridge | 3 | 2 | the bridge, the next episode's title (the tease sits in the takeaway) |
  | Total | 50 | 49 | about 8 minutes; the script measures 1,224 words, 8:10 by the checker's estimate |
- What could justify splitting the topic: nothing — one principle, three documents, one proof. If the
  1883 and 1949 beats need more room to stay honest, the episode runs longer rather than split.

## 8. Research questions
### Essential
1. The public document: what exactly is FIPS 197 — its full title, issuing body, publication and update
   dates, whether it is final, and the words on its title page saying it is available free of charge.
   Exact wording, source, date read.
2. The name in Episode 1's command: does FIPS 197 define the lock that command used? Its abstract and
   introduction — the three members, what each transforms, what the suffix indicates. Standards status
   said on screen.
3. Kerckhoffs's principle from the primary text: the 1883 paper, *La cryptographie militaire* — the
   second of his six conditions, word for word in the French, and his third condition on the key
   (communicated, remembered without written notes, changed at will). Page numbers as printed.
4. Shannon's working assumption: *Communication Theory of Secrecy Systems* (1949), the passage beginning
   "we shall assume that the enemy knows the system being used", his two answers to the objection, and
   his sentence calling the assumption the one ordinary in cryptographic studies. Page numbers.
5. The open process: NIST's own account of the AES selection — when the call went out, how many
   candidates were submitted and announced, how many finalists were selected after public comment, when
   the selection was announced, and when the standard was published.
6. Definitions: what a standard glossary says *algorithm* is; what NIST's glossary says; and whether
   *security through obscurity* has a standards-grade definition anywhere, or only the plain one this
   episode gives it.
7. The artifact, run for real: the document on this machine (61-line check: title, author, date, page
   count, file size), the lock and unlock from Episode 1 re-run beside it, and the result with the
   design known. Tool versions and date.

### Optional
- Whether Kerckhoffs's paper is anywhere described in an official style guide; if no primary source
  gives the English wording of the principle, the episode says it in its own plain words and shows the
  French.
- Whether the 2001 publication or the 2023 update is the one to cite; the title page carries both dates.

## 9. Suggested teaching approach
Myth → document → names → the principle in its author's words → the reason for the split → the field's
working assumption → the open process that followed → the viewer's own run → takeaway. Each beat has a
real document on screen: the FIPS title page and abstract, the 1883 page, the 1949 page, NIST's own
account of the selection. No analogy is needed for its own sake; if a picture is used for "the design is
shared by everyone, the key belongs to one person", it is said to be a picture, and the documents
replace it on screen in the same beat.

### What must be on screen
What the curriculum demands of the screens, listed here so the storyboard cannot miss it:
- The status of the algorithm from Episode 1's command, in the series' three states: AES — **final
  FIPS** (FIPS 197, published 26 November 2001, updated 9 May 2023, no technical change). The strip is
  seen, not spoken; the word *FIPS* is spoken here for the first time, defined at first use.
- The title page lines, exactly as printed: the full title, *National Institute of Standards and
  Technology*, *Published November 26, 2001; Updated May 9, 2023* (announcement pages), and — on the
  title page itself — *This publication is available free of charge*. The address under it is never
  shown (AGENTS.md).
- Kerckhoffs's second condition quoted in the French, exactly as printed on page 12 of the 1883 paper —
  "Il faut qu'il n'exige pas le secret, et qu'il puisse sans inconvénient tomber entre les mains de
  l'ennemi" — with the plain English beside it, and his third condition on the key from the same page.
- Shannon's passage from pages 662–663 of the 1949 paper: the assumption, the objection, and the two
  answers, shown as printed; the narration reads the plain sense, not the whole page.
- The selection in NIST's own numbers: fifteen candidates announced 20 August 1998, five finalists
  after the first public comment round, the selection announced 2 October 2000, the standard published
  26 November 2001.
- The lock from Episode 1 re-run in the proof beat, exactly as recorded in
  `build/ep04/artifacts/lab/transcript.txt`, beside the document's title page.
- Pictures (since Episode 1's recreation, `docs/curriculum/README.md` and the design skill): every
  screen draws at least one from the series library (`src/components/Art.tsx`) and carries at most 40 of
  the episode's own words beside them. The documents, their quoted lines and the recorded commands stay
  exactly as recorded; a picture never stands in for them. Which library pictures this episode needs —
  the document, the open book, the key, the lock, the terminal — is the storyboard's to name, and any
  picture the library lacks is named here as missing for the library to gain:
  - a dated historical page (1883 / 1949) — the library's document pictures are generic; if none reads
    as an old journal page, that is a gap to record, not to paper over.
  - a crowd of candidates narrowed to a few finalists — if the library has no such picture, recorded
    as a gap.

### Knowledge check
Three questions, one per key beat, answered nowhere on screen; they go to the description and the episode
page (`docs/curriculum/README.md` §6). Drafted with the script.
1. Episode 1's lock is described in a document anyone may read. What is that document called, who
   published it, and what does its title page say about its price?
2. A company sells a lock and says: "It is safe because nobody outside this company knows how it is
   built." In one or two sentences: what exactly is the secret there, and what happens the day it
   leaks?
3. Kerckhoffs requires two things: the system must not require secrecy, and the key must be changeable
   at will. Which of the two protects a single user whose key has leaked — and what must everyone else
   do instead if the design itself leaks?

## 10. Open decisions / curriculum conflicts
- **Episode id:** this brief uses `ep04`, following the repository's own sequence (ep03 and ep05 are
  taken; ep04 is free, and `build/ep04/artifacts/` already held this episode's source pages). If Suren
  would rather the ids simply count 0, 1, 2, 3…, the folder moves before Pass 2. Noted for Gate 2,
  not blocking Pass 1.
- **The English wording of the principle:** Kerckhoffs wrote in French. No standards-grade English
  translation was found in research, so the episode states the principle in its own plain words and
  shows his French on screen. If Suren prefers a particular published translation quoted instead, that
  is his word.
- **"Enemy" against "attacker":** the documents say *enemy* (1883, 1949). The narration uses *the
  attacker* in its own restatements — Episode 1 retired *attacker* in favour of *anyone*/*the thief*,
  but a principle about an adversary needs the word, and Episode 0 uses *attacker* throughout. If Suren
  prefers *anyone who attacks it*, that is his word.
- No curriculum conflict. The slate row, its hook, its artifact and its terms are followed as written.

## 11. Review record
Written by the script review (`technical-instructional-script`). There is no script gate — Suren's word of
2026-12-12: ZCode validates and fixes the script, and he trusts that. He reads this with the scenes.
- `npm run script -- ep04` (2026-12-12): first run `PROBLEMS (2)` — *assumption* belongs to C3 · 18, in
  cues `answer-one` and `answer-two` (Shannon scene). Fixed by speaking *the demand* — the word the
  scene already uses for his sentence. Final state after the independent-read fixes below: `PROBLEMS:
  none` — speed 0.86, 9 scenes, 49 cues, 1,224 spoken words, estimate 8:10 of film; 257 of the
  glossary's 283 terms checked as later-episode terms. A word scan confirmed no later-episode term
  appears outside the bridge cue (the one *cipher* hit is the next episode's title, excused).
- Independent read (2026-12-12, a fresh agent that did not write the script): fourteen findings —
  accuracy first: the principle and hook thesis stated without the *provided the key stays secret*
  qualifier; the proof beat's test presented as a verdict on the lock's safety; the process beat
  implying openness is what makes the design strong; *bits* dropped from the key-length cue; the
  plain-words restatement stronger than the 1883 condition; "not even a name is asked" untraced; the
  third condition's rendering adding an *easy* the French does not claim; and this brief mislocating
  the free-of-charge line on the inside cover rather than the title page. Then: *design* used sixteen
  times before its gloss; *Kerckhoffs's* unrespelled in `say`; the Myth hook's claim arriving in the
  stakes scene rather than the hook; and the cue budget drifting from section 7.
- Fixed: all fourteen. The thesis and the naming cue now carry *provided the key stays secret*; the
  proof beat's test asks where the secret lives, not whether the lock is safe; the process beat
  states what happened (fifteen → five → one, in public) without claiming openness is the strength;
  *bits* is in both `say` and `show`; the plain-words restatement now ends *opening it still needs
  the key*; the untraced clause is cut; the third condition reads *must be able to be communicated*
  as the French has it; section 9's quotation is corrected to the title page. *Design* is glossed at
  first use in `same-design`. `the-name` now speaks *Kerk-hoff-siz* in `say` with the printed form in
  `show`, as Episode 1's bridge did. The hook gains a fifth cue stating the old advice and the
  document's reversal, so the Myth arrives inside the hook; the duplicate cue id that introduced was
  renamed (`older-idea` in stakes). Section 7's table now carries planned and drafted figures.
- Answered, not changed: *attacker* stays (section 10's open decision — Episode 0's word, and the
  principle needs an adversary); the knowledge check stays as drafted in section 9.
- Open for Suren: the episode id `ep04` (section 10); the English rendering of Kerckhoffs (section 10);
  *attacker* against *anyone who attacks it* (section 10); the YouTube title, proposed; the channel
  name and publish decision, discussed and parked at his word on 2026-12-12.
