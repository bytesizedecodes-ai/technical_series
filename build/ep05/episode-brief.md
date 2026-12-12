# Episode brief — ep05

The planning artifact of Pass 1 (`technical-episode-planning`). Research, scripting, the script review and
the storyboard all read it, and the script review writes its record into section 11. Suren reads it with the
scenes at Gate 2. It has no gate of its own.

**Rewritten on 12 December 2026, at Gate 3.** The first brief was written in Pass 1 and received the script
review's record. The file was then found empty (0 bytes) on disk, with no copy anywhere. This one is written
from the episode as it stands — the script, the storyboard, `sources.md`, the lab record and the slate row —
so it records what was built. Section 11 says what the review changed and what of its wording is lost.

## 1. Episode identity
- Course: Course 1 — Cryptography Foundations: From Zero to Post-Quantum
- Level: Beginner
- Episode: 0, Module A — What cryptography is (folder id `ep05`)
- Topic: How Cryptography Protects the Digital World — the Problem Before the Math
- Position in course: the prologue. It comes before Episode 1, assumes nothing, and names the problem
  cryptography answers before any term or any math appears.
- Course reference, as the slate writes it: `C1 · 0`
- Hook type: Puzzle — can someone on the network read it?
- On-screen artifact (the slate row's): a login page, a bank transfer and a cloud bucket, each marked
  readable or unreadable for an attacker sitting on the network
- YouTube title: "Who Can Read Your Data? The Problem Before the Math", proposed beside the thumbnail at
  Gate 2; two alternatives are in `build/ep05/youtube/package.md`
- Thumbnail lines: "ON THE WIRE, / WHO READS / YOUR DATA?"
- Length target (from section 7): 7–9 minutes; as built, 7:24 (61 cues, 1,091 words)

## 2. Viewer profile
- Intended learner: college graduates of any discipline and career-switchers with zero IT or security
  experience (`docs/curriculum/README.md`, section 1)
- Assumed knowledge: can browse the web; can paste a command into a terminal (every command is shown)
- Prerequisites to explain: everything on the network path. No networking, Linux or security vocabulary is
  assumed; "server", "router" and "the path" get a plain meaning when they are first spoken.

## 3. Learning outcomes
By the end, the viewer will be able to:
1. Say of a piece of data whether it is in transit or at rest.
2. Ask who can reach it, and from those two answers say whether it is readable — for the login, the bank
   transfer and the cloud bucket of this episode.
3. Say in one sentence what a threat model is: the written list of who you are protecting against, and what
   each of them can reach.

## 4. Scope
### In scope
- What cryptography is for: the problem before the math.
- Three everyday situations — a login, a bank transfer, a file in a cloud bucket — each marked readable or
  unreadable for an attacker on the network.
- The listener on the path: what it is, that it needs no specialist, and what it records.
- The same login twice: on a plain line (readable) and on a secure line (not readable).
- A bucket read with no password, by address alone.
- The two questions — is it moving or stored, and who can reach it — and the name for the written answer:
  a threat model.
- The lab in five steps, and one honest limit: the bank transfer is described, not demonstrated.

### Out of scope
- Any math.
- How a secure line works; encryption itself; keys and ciphers.
- What the browser's padlock verifies, and certificates.
- How to build a threat model: it is named and defined in one sentence, not taught as a method.
- A real cloud account, and the standards that govern bank transfers.

### Briefly mention
- The padlock in the browser, and the `https` address.
- That a listener on a secure line still sees a connection's timing and size.

### Terms
- Introduces (glossary rows with this episode as their first episode): threat model, data in transit,
  data at rest.
- Named, not taught (handed to a later episode on air): cryptography, encryption, http, TLS, HTTPS.
- Never spoken (belongs to a later episode): plaintext, plain text, ciphertext, key, secret phrase, OpenSSL,
  cipher, AES, hash, MAC, signature, sign (outside "sign in"), certificate, handshake, session, salt, Argon2,
  PCI DSS, metadata, harvest-now-decrypt-later, and every other term of Episode 1 onward.
- Glossed at first use (ordinary words that need a plain meaning): attacker, listener, wiretap, relay,
  bucket ("a storage folder in the cloud"), server ("the machine on the other end"), the path.

## 5. Concept sequence
| Order | Concept | Why it comes here | Dependency |
|---|---|---|---|
| 1 | Three everyday situations and one question | It starts where the viewer already is | none |
| 2 | What a read login costs | The question has to matter before any mechanism | 1 |
| 3 | The listener on the path | Who "anyone" is, and that it takes no specialist | 1 |
| 4 | Data in transit; a plain login is readable | The first mark, from a real wiretap record | 3 |
| 5 | The same login on a secure line is not readable | The second mark, against the first | 4 |
| 6 | Data at rest; a public bucket needs no password | The third situation, with no wire at all | 4 |
| 7 | Two questions: moving or stored, and who can reach it | The pattern across the three marks | 4, 5, 6 |
| 8 | The threat model | The name of the written answer | 7 |
| 9 | The lab in five steps | Proof that the marks are reproducible | 4, 5, 6 |
| 10 | Takeaway, and the next episode's artifact | What the viewer can now do, and the hand-off | 7, 8 |

The chain:
- What the previous episode's closing tease promised: nothing — this is the course's first episode. Episode 1
  was built first, and its first cue calls back to this one ("the lock the last episode promised … one
  sentence, saved in a text file"). Its plain capture shows the login this episode records,
  `user=asha&password=river-lantern-77`; the caption of `plain-4` shows the same string.
- The artifact this episode teases for the next one (cue `next-artifact`): a sentence saved in a text file,
  and the one command that locks it.

## 6. Misconceptions and terminology risks
- "Nobody would bother listening to me." Answered in `cost-5` to `cost-7`: the question is never whether you
  are interesting; it is who can reach the data.
- "I would notice being read." Answered in `cost-4`: the read is silent; the login still works.
- "The padlock means my data is safe." Answered in `take-2b`: it answers the moving question and says
  nothing about the stored one.
- "A secure line hides everything." Answered in `secure-5`: the listener still sees when the connection
  started, how big it was and how long it lasted.
- "Reading the bucket took a break-in." Answered in `bucket-6`: there was nothing to break — no password,
  no break-in, one request.
- Terminology risks:
  - The secure line is never said to be impossible to read. The claim is qualified on air (`secure-7`: "with
    the protections that are standard today") and "cannot be read", "unbreakable" and "guarantee" are in no
    cue.
  - "hacker" is in no cue. The film says attacker and listener, and glosses both.
  - The film's "plain line" must not drift into the two-word form of Episode 1's first term.
  - `http` and `https` are shown as parts of an address and named, not taught.
  - TLS is spoken "T L S" and shown with its status and date: final, 2018.
  - A threat model is a named concept: said, defined in one sentence, not taught as a method.

## 7. Complexity and duration
- Complexity: Low
- Rationale: no math, one named concept, and every idea carried by a recorded artifact. The only abstraction
  is the two questions and the name they lead to.
- Recommended duration range: 7–9 minutes
- Target duration: about seven and a half minutes
- Spoken-word budget (about 150 words per minute of film at the approved pace): 1,050–1,350 words. As built:
  1,091 words, 7:24 — 148 words a minute of film, 161 a minute of speech.
- Cue budget per beat: 3–8 cues. As built: hook 4, stakes 8, listener 7, plain 7, secure 7, bucket 7,
  naming 6, proof 8, takeaway 5, bridge 2 — 61 cues.
- What could justify splitting the topic: nothing at this length.

## 8. Research questions
### Essential
- What do NIST's glossary and SP 800-12 Rev. 1 call data that is moving, and data that is stored?
- What does RFC 8446 promise about eavesdropping, and what are its status and its date?
- What does a cloud provider's own documentation say about a public bucket being readable with no
  credentials?
- How does OWASP define a threat model?
- What can a listener on the path still see when the line is secure?

### Optional
- Which standard governs a bank's transfers in transit? It was not opened (not available keyless), and the
  film does not lean on it: the bank transfer is described from the demonstrated mechanism, not run.
- What is the glossary's own definition text for the two data terms? Its pages did not render their
  definitions to a plain fetch; the terms and their sourcing were verified, the wording rests on SP 800-12
  and on the cloud provider's guide.

## 9. Suggested teaching approach
Show, then name. Three real recordings come before any abstraction — a wiretap's record of a plain login, its
record of the same login on a secure line, and a file fetched from a bucket with no password — and the two
questions and the threat model are read off the table of the three marks. The lab then repeats the three
recordings as five steps, so the viewer can see that each mark came from a run. The bank transfer is the one
situation that is described rather than run, and the film says so on screen and on air.

### What must be on screen
What the curriculum demands of the screens, listed here so the storyboard cannot miss it:
- The wiretap's plain record with the login in plain letters, and its secure record as bytes — the real logs,
  with the recording date, 12 December 2026.
- The change of address, `http` to `https`, at the moment it is spoken.
- TLS with its status and its date: final, 2018.
- The bucket labelled as a stand-in for a cloud bucket.
- The bank transfer marked as described, not run.
- The table of the three marks, with the two questions asked of every row.
- A plain meaning at first use for attacker, server, cloud bucket and the wiretap.
- The lab's five steps, and the line that says the bank transfer was not run.
- The threat model's definition, and the OWASP wording it paraphrases.

### Knowledge check
Three questions, one per key beat, answered nowhere on screen; they go to the description and the episode
page (`docs/curriculum/README.md` §6). Drafted with the script.
1. On the same laptop and the same network, a listener on the line reads one login and cannot read another.
   What is the difference between the two?
2. What two questions decide who can read a piece of data?
3. In one sentence, what is a threat model?

## 10. Open decisions / curriculum conflicts
- None. The three notes that wait on Suren are under *Open for Suren* in section 11.

## 11. Review record
Written by the script review (`technical-instructional-script`), not by planning, and read by Suren with the
scenes at Gate 2.

*The wording of the first record was lost with the file. What follows is what can be stated from the script
as it stands and from the build logs of 12 December 2026: the command's result, and for each finding its cue,
the checklist it belongs to and the line as it was fixed. The lines the findings replaced are not recoverable.*

- `npm run script -- ep05` (2026-12-12): `PROBLEMS: none`. The pace setting is 0.86, every cue id is unique,
  no term of a later episode is spoken, and the bridge cue points at the video description. Pace: 161.1 words
  a minute of speech (170.4 on the new reference before `VOICE_PACE` was set the same day).
- Independent read (2026-12-12): five minor findings, the accuracy ones first. The changes they left in the
  files, each with its cue:
  1. `secure-6` — accuracy. A standard's status and date have to be right and dated: "Its current version was
     finished in twenty eighteen, and it is final." (RFC 8446, August 2018; the screen shows
     "TLS · FINAL · RFC 8446 · 2018".)
  2. `proof-sum` — accuracy. The lab beat's closing claim is bounded to what the record shows: "Five steps,
     three marks, one wiretap — every mark came from a real run."
  3. `cost-6` — accuracy. The line must not suggest that a listener picks what to copy: "Whoever taps the
     line does not choose. They copy everything that passes their spot on the path…"
  4. `listen-2` — term check. "server" is spoken before any networking is taught, so it is glossed where it
     first appears: "the server — the machine on the other end".
  5. Term check — the slate's glossary row for `C1 · 0` gained `http (named)`: the address is shown and
     named in this episode, so the row has to say so.
  6. `plain-4` — hook chain. The caption shows the login exactly as Episode 1's capture shows it,
     `user=asha&password=river-lantern-77`, while the voice says "username, asha; password, river lantern
     seventy seven".
- Fixed: every finding, in Pass 1, before the storyboard and the scenes.
- Answered, not changed, and why: the bank transfer stays in the episode, described and not run. The three
  situations are the slate row's artifact, the secure login demonstrates the mechanism, and the film says
  what it did not run (`proof-honest`, and the screen "Described, not demonstrated").
- Open for Suren:
  1. **The Episode 1 seam.** Episode 1's screens show the capture of the lab as it was run for the first
     Episode 0: the plain login, which the rebuilt lab reproduced exactly, and one line of the secure record,
     which a new run cannot reproduce — every secure run gives different bytes. Either episode can be
     re-rendered so the two agree; neither was changed for the other.
  2. **The pace.** On the reference take of 12 December 2026 the clone speaks quicker than the pace approved
     on 11 December, and the build slows it back to 161 words a minute. At the take's own pace the film would
     run at about 170 words a minute. `VOICE_PACE`, in the voice skill's configuration reference, is his call.
  3. **The voice.** How close the clone is to the take is his ear's call; ZCode cannot hear the track.
