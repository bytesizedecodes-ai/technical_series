# Episode brief — ep03

The planning artifact of Pass 1 (`technical-episode-planning`). Research, scripting, the script review and
the storyboard all read it; Suren reads it with the scenes at Gate 2. It has no gate of its own.
Written 2026-12-12 for a fresh start: the earlier ep03 work was moved out of the repository the same day.

## 1. Episode identity
- Course: Cryptography Foundations: From Zero to Post-Quantum (Course 1, the Beginner course)
- Level: Beginner
- Episode: 1
- Topic: What Is Cryptography? Locking a Message in Plain Sight
- Position in course: Module A — *What cryptography is*. Second episode of the series: Episode 0 asked *who
  can read your data*; this one shows the lock. Episode 2 follows with Kerckhoffs's principle.
- Course reference, as the slate writes it: `C1 · 1`
- Hook type (one of the eight in `docs/curriculum/README.md` — the slate row's choice): **Artifact**
- On-screen artifact (the slate row's): A file encrypted with one OpenSSL command; the ciphertext
- YouTube title (proposed beside the thumbnail, approved with the scenes at Gate 2; carried into
  `build/ep03/youtube/package.md`): **What Is Cryptography? Locking a Message in Plain Sight** — proposed
  on 2026-12-12, with two alternatives in the package; not yet chosen
- Length target (from section 7): planned at about 9 minutes; the script measures 1,266 words; the build
  came out at 8:43 on the voice reference of 12 December (8:35 on the previous voice) — inside the range, and not padded

## 2. Viewer profile
- Intended learner: the Beginner course's viewer — a college graduate or career-switcher with zero IT or
  security experience, who has watched Episode 0.
- Assumed knowledge: can browse the web and paste a command into a terminal. From Episode 0: the attacker,
  the listener on the line, data at rest, data in transit, and the words *cryptography* and *encryption*
  heard only as names.
- Prerequisites to explain: nothing technical. Every word of this episode is defined here or was defined in
  Episode 0.

## 3. Learning outcomes
By the end, the viewer will be able to:
1. Name the three things in every act of encryption — plaintext, key and ciphertext — and say which is
   which on a real encrypted file.
2. Trace one file through it: readable file → one command → ciphertext → the right key → the original file.
3. State what the secret decides — whether the plaintext comes back — and why a locked file that looks
   different says nothing about the key. (Rewritten on 2026-12-12 after the research showed the tool mixes a
   fresh random value into every file it locks, so "a different key gives a different ciphertext" is true
   and useless as a lesson: the same key gives a different ciphertext too.)
4. Explain the title: why ciphertext can sit or travel in plain sight, visible to an attacker, and still
   keep its meaning.
5. Encrypt and decrypt a file with the two commands shown, and recognise a decryption that failed.

## 4. Scope
### In scope
- What cryptography is, in plain words.
- The five words of the transformation: plaintext, key, encryption, ciphertext, decryption.
- One real OpenSSL command that encrypts a file, and the one that decrypts it.
- What the wrong key does (it stopped, in this run), and what the right key does (the original comes back,
  byte for byte).
- Why the same file never locks to the same bytes twice, and what that means the secret does decide.
- Where the lock sits in Episode 0's picture: on its secure line (data in transit), and on a file at rest.
- One limit, said plainly: encryption hides meaning; this command's check that a file is unchanged is
  weak, and a change can slip past it.

### Out of scope
- How the transformation works inside (Episode 2 opens the manual; Episode 3 takes the cipher apart).
- How the key is made from the secret phrase the command is given.
- Symmetric versus asymmetric encryption (Episode 4).
- Hashing and encoding, and why they are not encryption (Episode 5).
- Integrity, authenticity and the other jobs of cryptography (Episode 6).
- Key length, and how long a key would take to guess.
- Any named product, app or website and whether it encrypts.

### Briefly mention
- The names inside the command — AES, CBC, PBKDF2 — only as names, on screen, handed to later episodes.
- Episode 0's secure login: the same kind of transformation made the listener's recording unreadable.

### Terms
- Introduces (each gets a glossary row with this episode as its first episode): cryptography, plaintext,
  ciphertext, key, encryption, decryption. They are already in the glossary under `C1 · 1`.
- Named, not taught (handed to a later episode on air): AES, CBC, PBKDF2 — only inside the `openssl enc`
  command line, never spoken as words to learn; the screen says they are for later episodes. OpenSSL is
  named once, as the tool that runs the command (glossary row added at `C1 · 1`).
- Never spoken (belongs to a later episode): algorithm, Kerckhoffs's principle, security through obscurity,
  NIST, FIPS (C1 · 2); cipher, block cipher, mode of operation, GCM, nonce, IV, padding (C1 · 3);
  symmetric, public key, private key (C1 · 4); hash, digest, encoding, base64, *code* and *encoded*
  (C1 · 5); confidentiality, integrity, authenticity (C1 · 6); key derivation, session key (C1 · 14);
  salt (C1 · 17). The next episode's title is spoken only inside the fixed bridge cue.
- Glossed at first use (ordinary words that need a plain meaning): *command line* — the line you type in a
  terminal (cue `pass`); *secret phrase* — the words typed after `pass:` on it. Episode 0's plain meanings
  are reused word for word where its words come back: the listener on the line, a byte, data in transit,
  data at rest. Its word *attacker* does not come back: this episode says *anyone* and *the thief*.

## 5. Concept sequence
| Order | Concept | Why it comes here | Dependency |
|---|---|---|---|
| 1 | The artifact: a sentence in a file, one command, forty-eight bytes | The hook; it is what Episode 0 promised | nothing |
| 2 | A name for what happened: encryption; the file before it is plaintext, after it ciphertext; cryptography is the practice of this | The viewer needs words before reasons | 1 |
| 3 | The key: made from the secret phrase the command was given | What decides whether the plaintext comes back | 2 |
| 4 | Decryption: the right key gives the original back; the wrong key fails | Closes the loop the hook opened | 3 |
| 5 | Plain sight: the ciphertext is visible to the attacker and still keeps its meaning; in transit and at rest | Answers the title and joins Episode 0 | 2–4 |
| 6 | The limit: this hides meaning; its check for a change is weak | The viewer must not over-trust the lock | 5 |
| 7 | Proof: the viewer runs the commands and checks the outputs themselves | The claim is shown, not asserted | 1–6 |
| 8 | Takeaway, tease of FIPS 197, bridge | Fixed by the method | 1–7 |

The chain:
- What the previous episode's closing tease promised (the first cue calls back to it): *one sentence in a
  text file and one command, and the file turns into forty-eight bytes that say nothing, until the right
  secret reads them again* (ep05, cue `next-artifact`). The hook shows the first three — a sentence in a
  text file, one command, a 48-byte file; the right secret reading it again is the fifth scene.
- The artifact this episode teases for the next one: FIPS 197 — the document that describes the cipher
  named in this episode's command — free for anyone to read (C1 · 2, hook: Myth).

## 6. Misconceptions and terminology risks
- *Encrypted means invisible.* No: the ciphertext is fully visible; only its meaning is hidden. That is the
  title, and it is the episode's main idea.
- *The file remembers the secret.* No: the wrong key fails. Shown, not said.
- *Any secret opens it.* No. Shown.
- *Encryption makes data safe.* It hides meaning; this command's check for a change is weak, and one changed
  byte got through. Said without teaching integrity.
- *The command's names must be understood now.* They are names for later episodes.
- Terminology risks: *password* against *key* (the command is given a secret phrase; the tool makes the key
  from it, and how is a later episode — the script calls it a secret phrase and a key, never a password);
  *cipher* and *algorithm* are later episodes' words, so the script says *the command* and *the lock*;
  *code* and *encoded* are Episode 5's words, so the script says *encrypted*; the file's first sixteen
  bytes are a fixed marker and a random value, not part of the message — the script says the sentence is
  gone from the file, never that every byte is meaningless.

## 7. Complexity and duration
- Complexity: Low to medium
- Rationale: six words and one tool; no mathematics; one chain of cause and effect (plaintext → ciphertext
  → plaintext). What raises it above *low* is the audience — zero IT background, so each word needs a plain
  meaning and a real file beside it — and a proof beat the viewer must be able to run.
- Recommended duration range: 7–10 minutes
- Target duration: about 9 minutes planned; 8:43 as built on 2026-12-12, after the script review and a second speaking of the narration on the voice reference of that day (522.7 s; 8:35, 515.4 s, on the previous voice; the first build, before
  the review's corrections, was 8:29)
- Spoken-word budget (about 150 words per minute of film at the approved pace): about 1,350 words planned;
  the script came out at 1,266 words in 55 cues. A cue runs about ten seconds (Episode 0: 75 cues,
  1,781 words, 11:44).
- Cue budget per beat, as planned and as drafted:

  | Beat | Planned | Drafted | What it carries |
  |---|---|---|---|
  | Hook | 4 | 4 | the sentence, the command, the 48 bytes, the thesis |
  | Stakes | 5 | 5 | Episode 0's listener and the taken laptop: encryption is the lock |
  | Mechanism | 31 | 30 | naming it (8) · the key (7) · unlocking (8) · plain sight and the limit (7) |
  | Proof | 11 | 11 | run it yourself: five steps, the compare, the caution |
  | Takeaway | 4 | 3 | what the viewer can now recognize |
  | Bridge | 3 | 2 | the tease of FIPS 197, the bridge, the next episode's title |
  | Total | 58 | 55 | 8:43 as built |

- What could justify splitting the topic: nothing — it is one idea with one example. If the proof beat
  needs more than its eleven cues to be runnable by a beginner, the episode runs longer rather than split.

## 8. Research questions
### Essential
1. Definitions: what do a standard and a primary glossary say *cryptography*, *plaintext*, *ciphertext*,
   *key*, *encryption* and *decryption* are? Exact wording, source, date.
2. The command: in the installed OpenSSL, what does `openssl enc` do with `-aes-256-cbc -pbkdf2 -salt`?
   What is in the output file, how is its size worked out, and what does the tool's own documentation say
   the command does **not** do?
3. The artifact, run for real: the sentence file's size, the encrypted file's size, the bytes of each, the
   result with the right secret phrase, the result with a wrong one, and the result with a second secret
   phrase. Tool versions and date.
4. Standards status of the three names in the command — AES, CBC, PBKDF2 — because status is shown with
   every algorithm that appears.
5. Episode 0's join: what the TLS standard says it prevents, so the script may say the listener's recording
   was unreadable *because* it was encrypted, and nothing more.

### Optional
- Where the word *cryptography* comes from, if a primary source gives it; if none does, it is not said.
- Whether the tool prints anything different on other operating systems; only the machine's own output is
  claimed.

## 9. Suggested teaching approach
Artifact → name → key → decryption → plain sight → limit → the viewer's own run → takeaway. Each mechanism
beat has the real files on screen: the sentence, the command, the encrypted bytes, the decrypted sentence.
No analogy is needed for its own sake; the one picture used — a lock that needs one key — is said to be a
picture, and the real file replaces it on screen in the same beat. The names in the command are handed on
with one line on screen.

Knowledge check — three questions for the description and the episode page, one per key beat, answered
nowhere on screen (drafted with the script on 2026-12-12; `youtube-publishing-and-monetization` carries
them into the package in Pass 3):

1. A sentence file was encrypted and is now 48 bytes. What is the file before the lock called, what is the
   file after it called, and what is the step between them called?
2. You lock the same sentence twice with the same secret phrase and get two different locked files. Does
   that mean the key changed? What does the secret phrase actually decide?
3. You change one byte of a locked file and then unlock it with the right secret phrase. Does this
   command warn you? What does its own manual say about how good that check is?

What must be on screen (for `technical-visual-storyboard`, which reads this brief):

- The command line is shown exactly as recorded in `build/ep03/artifacts/transcript.txt`, the secret phrase
  last; beside it, once: "The other names in this line are for later episodes."
- The status strip that goes with every algorithm on screen, in the series' three states, from
  `build/ep03/sources.md` claims 24–26: AES — final FIPS; CBC — final NIST recommendation, revision in
  first public draft; PBKDF2 — an IETF specification (informational). The strip is seen, not spoken.
- The locked file is shown as its real hex dump; the first sixteen bytes are marked as a label and a random
  value, not as the sentence.
- Pictures (since the recreation of the same day, section 12): every screen draws at least one from the
  series library — the file, the locked file, the key, the phrase, the lock and its opening, the listener,
  the terminal, the document — and carries at most 40 of the episode's own words beside them. The real files
  and commands above stay exactly as recorded; a picture never stands in for them.

## 10. Open decisions / curriculum conflicts

- **Curriculum gap, for Suren:** the method's rule 5 says every name that runs ahead of the teaching is
  revisited in its own episode, but the glossary has no later row for PBKDF2 (CBC is one of several terms of
  Episode 3; AES is Episode 7). The narration therefore says the other names *are for later episodes*, and
  promises no episode of their own. Whether PBKDF2 joins Episode 14's row (*key derivation*) is his call.
- **Glossary row added at `C1 · 1` (2026-12-12):** *OpenSSL (named)* — the script speaks the tool's name once,
  and rule 2 rejects a term without a row.
- No curriculum conflict. The slate row, its hook, its artifact and its terms are followed as written.
- Noted, not a conflict: Episode 0 promised "forty-eight bytes that say nothing". The file's first sixteen
  bytes are a fixed marker and a random value, so this episode says the *sentence* is gone from the file,
  and shows the bytes as they are.

## 11. Review record

Written by the script review (`technical-instructional-script`). There is no script gate — Suren's word of
2026-12-12: ZCode validates and fixes the script, and he trusts that. He reads this with the scenes.

- `npm run script -- ep03` (2026-12-12, after the checker joined the repository): `PROBLEMS: none` —
  speed 0.86, 9 scenes, 55 cues, 1,266 words, 262 later-episode terms of the glossary's 282 checked; the
  built narration runs at 157.1 words per minute of speech on the voice reference of 12 December (159.5 on the
  previous voice).
- Independent read (2026-12-12): seventeen findings — three accuracy problems (the unlock step's "swapped";
  where the secret phrase sits in the command; the limit stated as *no* check) and fourteen smaller ones.
- Fixed: all seventeen, at Suren's word "fix all findings". The script, this brief, the evidence file and
  the storyboard carry the corrections, and the experiment was recorded again with the secret phrase last
  in each command, so the cue that says "the end of the command" is true of the artifact.
- Answered, not changed: none.
- Open for Suren, not settled by his approval of the scenes on 2026-12-12: whether PBKDF2 joins a later
  glossary row (section 10); the YouTube title, proposed; and the chain to Episode 0 — its rendered tease
  shows "Meet me at the bridge at nine.", while this episode opens on "Meet me at the fountain." Episode 0's
  film would have to be rendered again for the two to match, which is his word.

## 12. The screens recreated (2026-12-12)

On the first master Suren kept the narration, the script and the content and asked for the screens to be made
again: "i see too much fo words, no images reused int he screns... images shuld be created and re used across
the 4 coruses we palnned ..psl do it , put in skill, images creation is must for easy understanding" — and, on
the method: "i dont want you to crate images using mcp...simple computer image can be generate din html screen
u create right..".

- **What changed.** All 44 screens, in the nine scene files; the narration, the timeline and the captions did
  not. Every screen now draws at least one picture from a library of 40 line drawings made in code
  (`src/components/Art.tsx`; 26 of them used here), and carries at most 40 of the episode's own words — by the
  design check's count, 17 on average (23 before). The real artifacts stay as recorded: the command, the
  outputs, the bytes, the quoted definitions and the standards status.
- **The rule**, in `professional-technical-video-design` (*Every screen carries a picture*, its *Decisions of
  2026-12-12*), its checklist and `references/image-library.md`; enforced by `npm run typecheck` (a picture on
  every screen, listed in the storyboard's `art`; the word budget) and by the frame review.
- **Review rounds** (`out/stills/ep03/v4`, the final one; 55 frames, 55 ok). First round, one frame per cue:
  seven findings, all fixed — the hook's sentence off the right edge; a caption across a picture (thesis); a
  second lock on the encrypted picture; overlapping captions (other jobs); the key hidden behind a picture
  (the file can travel); a text block in a picture (never the same bytes twice); a row with no picture for the
  unlock (the changed byte). The extra moments — every cue at 15 %, the phases inside the cues, each scene
  change, the last five seconds: three more, fixed — the hook's first seconds held only a small lock; the
  listener's window stood empty for six seconds; one caption wrapped onto the dump below it.
- **The master** (rendered into `out/course-1/00.episode1/`): 1920×1080, h264, yuv420p, 30 fps, aac 48 kHz
  stereo, 522.75 s against the timeline's 522.72 s; −16.0 LUFS integrated, true peak −4.0 dBFS; 55 of 55
  caption windows with audio; the closing sources screen holds to the end. Narration: the cloned voice on the
  reference of 12 December 2026, speed 0.86 — the same track as the first master; no human takes.
- **The previous master** (the word-heavy screens, the same track) is kept outside the repository at
  `~/Documents/technical-series-archive/ep03-previous-screens-2026-12-12/` until Suren has watched this one.
- **Not touched:** Episode 0 (`ep05`). Its storyboard says `"pictures": false` until he asks for it.
