# Teaching & Production Method — Cryptography and Post-Quantum Cryptography

How every episode of the six-level cryptography programme is taught and built.
The channel's promise: **Cryptography & Post-Quantum Security Engineering — from fundamentals to
enterprise implementation.** This file governs *how* we teach; `cryptography.md` lists *what* each
episode teaches; `source-library.md` says where the explanation and the verification come from.
`prerequisite-audit.md` records how the six levels were derived from the earlier 106-episode
backlog. All of them bind the three ZCode passes on every episode — research, build, render —
alongside `AGENTS.md` and the `technical-video` skill.

## 0. Mission and architecture

Build a comprehensive Cryptography and Post-Quantum Cryptography programme that takes a learner
from absolute beginner to advanced technical understanding — in simple, clear, approachable
language that preserves technical and mathematical accuracy. The audience includes IT
professionals, software engineers, cybersecurity professionals, DevOps/SRE engineers, university
students, and people entering cryptography without a mathematics background.

The programme has **six progressive levels**. Each level is one course in the production pipeline,
so `meta.json`'s `level`, the thumbnail's course number and the upload folder
`out/course-<level>/` all carry the level number: Course 1 is Level 1, Course 2 is Level 2, and
so on. The slate writes the short reference as `C1 · 4` — course (level) 1, episode 4.

| Level | Name | Viewer | Assumes | Ends with |
|---|---|---|---|---|
| **1** | Beginner — Cryptography Fundamentals | Anyone, including career-switchers and students with **zero cryptography background** | Can browse the web; can paste a command into a terminal (every command is shown) | Recognising encryption, hashing, keys and passwords in everyday life |
| **2** | Beginner to Intermediate — Public-Key Cryptography | Anyone who finished Level 1 | Bits and bytes; no algebra beyond school | Explaining RSA, ECC, Diffie–Hellman, signatures, certificates and HTTPS |
| **3** | Intermediate — Cryptographic Engineering | IT, dev, ops and SRE professionals; anyone who finished Levels 1–2 | A terminal; an IP address and an API; Git | Building, testing, breaking and operating cryptography safely |
| **4** | PQC Foundations — Understanding the Quantum Threat | Anyone who finished Level 2; no physics required | RSA, ECC and Diffie–Hellman at Level 2 depth | Explaining why the threat is real, what breaks and what survives |
| **5** | Advanced PQC — Post-Quantum Algorithms | Engineers and students who finished Levels 2 and 4 | Vectors, matrices, modular arithmetic (taught here) | Describing ML-KEM, ML-DSA, SLH-DSA and HQC accurately |
| **6** | Advanced Engineering — Real-World PQC Implementation and Migration | Security engineers, architects and migration leads; anyone who finished Levels 3–5 | TLS, PKI, HSMs and enterprise architecture | Planning, deploying and operating a hybrid PQC migration |

**Programme outcomes.** By the end, a successful learner can: explain fundamental cryptographic
concepts; explain symmetric and asymmetric cryptography; explain RSA, ECC, hashing and digital
signatures; understand TLS, certificates and PKI; explain the quantum threat; explain the
motivation behind PQC; explain lattice-based cryptography and LWE; describe ML-KEM, ML-DSA and
SLH-DSA; experiment with cryptographic implementations; understand hybrid PQC deployment; and
participate in enterprise cryptographic inventory and migration planning. The programme delivers
genuine understanding, not just familiarity with terminology.

**The success measure.** A beginner watches the first episodes without feeling that cryptography
is only for mathematicians; an experienced security engineer still finds the last levels
technically valuable.

## 1. The teaching method

### 1.1 The simple-to-technical pattern — seven moves

Every episode follows this pattern, whatever its length:

1. **Start with a real-world problem.** How can you send a secret message over the Internet? How
   does a website prove it is itself? What happens when a key leaks?
2. **Explain with a simple analogy.** A locked box and keys; a fingerprint; two people mixing
   paint. The analogy is a doorway, never the explanation.
3. **Show the visual mechanism.** Sender, receiver, keys and ciphertext on screen; the TLS
   messages in order; the lattice point that is almost on the line. Every screen carries a
   picture drawn in code (`professional-technical-video-design`).
4. **Explain the actual technical mechanism.** The algorithm, protocol, data structure or
   mathematical object — with its real names, parameters and constraints.
5. **Show a practical demonstration.** A command that was run, a capture that was taken, a
   library that was called. Never invented output.
6. **Connect to industry.** Where an engineer meets this in production, what it costs, what
   breaks and what the trade-offs are.
7. **Test understanding.** Three knowledge-check questions in the video description, one per key
   beat, answered nowhere on screen. The comments section becomes the classroom.

The pattern is a loop, not a checklist: a longer episode applies moves 3–6 once per mechanism
beat, and closes on move 7 in the description.

### 1.2 The nine-step concept ladder — the detailed form

For each new concept, the seven moves expand into nine steps, inside the recipe's beats:

1. the problem, in everyday language;
2. why the problem matters;
3. an analogy or simple example;
4. a visual explanation;
5. the actual technical mechanism;
6. mathematics, introduced gradually;
7. a code demonstration or practical lab, where appropriate;
8. real-world engineering applications;
9. limitations, trade-offs and misconceptions.

Steps 1–3 are the hook/stakes beats; steps 4–5 are the mechanism beats; step 6 is a small worked
example inside a mechanism beat, never a notation-first lecture; step 7 is the proof beat; steps
8–9 close the mechanism and takeaway beats. The knowledge check is the episode-level form of the
seventh move.

### 1.3 Mathematics policy

Do not eliminate mathematics — introduce it in this order:

- arithmetic concepts before they are used;
- small numerical examples before general formulas;
- equations explained step by step;
- diagrams for mathematical structures;
- formal notation only after intuition is established;
- optional deeper mathematics for advanced learners.

For PQC, lattices are drawn visually before LWE and Module-LWE are named. The slate's *Needs*
column records where each piece of arithmetic is first needed; the brief declares which worked
example the episode uses. Never assume a learner already understands a mathematical or
cryptographic term that has not been introduced.

### 1.4 Real-world examples progress with the learner

| Level | The examples the viewer meets |
|---|---|
| 1 | Secure websites, messaging, passwords, card payments, software updates |
| 2 | Certificates, HTTPS, signatures, the padlock |
| 3 | TLS internals, enterprise PKI, KMS/HSM, software supply chain, failures and incidents |
| 4 | Quantum computing, Shor and Grover, harvest-now-decrypt-later, the migration deadlines |
| 5 | Lattice constructions, ML-KEM and ML-DSA in code, KEM combiners, Cloudflare's lattice primer |
| 6 | Cloudflare and Google rollouts, enterprise inventory, hybrid PKI, migration planning |

Vendor-reported claims are labelled as vendor-reported. Hypothetical demonstrations are labelled
hypothetical and never shown as production evidence. A real command, capture or document stays
exactly as recorded.

### 1.5 The term rules — the ladder must not skip

These rules are the reason the programme is a ladder. The script review enforces them on every
script (there is no script gate since 2026-12-12: the review is automatic, and Suren reads its
record with the scenes).

1. **Foundations live in Level 1.** Every technical term used later is first defined — or named,
   with the definition promised — in an earlier level. The glossary in `cryptography.md` maps
   each term to the episode that introduces it. A term with no earlier episode cannot appear.
2. **No forward references.** A term is never spoken before its introduction episode. The **term
   check** runs on every script (`npm run script`, then the independent read): every glossary
   term in `script.json` must belong to an earlier episode or to this one, and a term introduced
   in this episode is followed by a plain definition at its first use.
3. **Advanced deepens; it never introduces a practical topic.** Anything a working engineer must
   *do* (inventory, migrate, configure, store keys) is introduced by Level 3 or Level 6. Level 5
   deepens the mathematics that Level 4 motivated; it does not become an operations course.
4. **One term, one explanation.** When a term recurs, the same definition and the same analogy are
   reused verbatim, so a viewer who jumps around gets the same mental model. The research pass
   copies the glossary definition; never invents a second one.
5. **Real commands may run ahead of the teaching.** An episode may open a lock with a tool whose
   parts are not taught yet (episode 2's first `openssl` line names AES, CBC and PBKDF2 before any
   of them is defined). When that happens the script says so on screen — "these names will make
   sense later" — and every such term is revisited in its own episode.

## 2. Episode design

**One idea per episode.** An episode that would ask the learner to hold two ideas is split into
two episodes. The title names the one idea; the slate row's *Introduces* column lists the terms
that belong to it. If the row needs two unrelated terms, the row is wrong.

**Prerequisites are declared, not assumed.** The *Needs* column names the earlier episodes (and,
where relevant, the arithmetic) an episode builds on. The brief repeats them and the script
review checks that each one is either recalled or actively used, never silently assumed.

**Duration is set by complexity.** There is no fixed target. Suren's decision of 2026-12-12
retired the earlier 10–15 minute rule. The planning bands are in `technical-episode-planning`;
the brief records the target and the cue budget per beat; the script review checks the script
against both. The reference budget below is for a 12-minute episode.

**Every episode has a clear place in the chain.** It calls back to the previous episode's closing
tease, and it teases the next episode's artifact. A viewer can start at Level 1, episode 1 and
follow the whole programme as one story.

## 3. The hook method

Every episode opens on a **real artifact**, never a tease. No clickbait, no "in this video"
recap, no subscribe plea — consistent with the monetization rules in
`.agents/skills/youtube-publishing-and-monetization/references/youtube-monetization.md`. The brief declares
the hook type; the research pass writes the hook as the first cue; the script review rejects
any hook that is not one of these eight.

| Hook | Use for | Opens with (first 45 s) |
|---|---|---|
| **Artifact** | "What is X" | The thing doing its job before it is named — ciphertext appearing, a hash matching, a signature verifying |
| **Failure** | "How it breaks" | The exact moment of failure — the error line, the leaked byte, the recovered key |
| **Contrast** | Comparisons | Two real things side by side and one surprising difference — a 256-bit key next to a 3072-bit one |
| **News** | Current events | The primary document on screen (statement, RFC, post) with the one sentence that matters highlighted |
| **Myth** | Corrections | The headline or common claim, then the primary source's actual words |
| **Puzzle** | Protocols and problems | The problem in one line — two strangers, one public channel, one shared secret |
| **Timeline** | Deadlines and urgency | One chart with today's date marked |
| **Tour** | "Where it lives" | The viewer's own screen — browser padlock, phone settings, terminal — "this switch is AES" |

Rules for hooks: the thesis is spoken in one sentence inside the hook; the artifact is real
(a command we ran, a document we cite), never a mock-up; the hook never promises something the
episode does not deliver.

### The chain — every episode hands to the next

The programme plays as one continuing story, not isolated videos: every episode **closes by
handing to the next one**. The beat before the sources carries a one-sentence tease of the next
episode's artifact — what will be on screen, never a "subscribe" plea — and the next episode's
first cue callbacks to it without recapping. A playlist then plays like a series: a viewer who
finishes one episode knows exactly what puzzle the next one opens. The script review rejects a
script whose closing hook teases nothing.

## 4. The recipe (budgeted at 12 minutes)

Pace from the approved narration is about ten seconds per cue, so a 12-minute episode is **about
70 cues** (6 min ≈ 35, 10 min ≈ 60, 15 min ≈ 90, 20 min ≈ 120). The research pass budgets cues
per beat before writing.

The times in the table are a 12-minute episode. An episode with a shorter or longer target keeps
the same beats in the same order; its cue budget per beat is set in the brief
(`technical-episode-planning`) and checked in the script review. At the approved narration pace
the film carries about 150 spoken words per minute.

| Time | Beat | What is on screen | Cue budget |
|---|---|---|---|
| 0:00–0:45 | **Hook** | The artifact, failure or contrast; the thesis in one spoken sentence; a 2-s sting, no intro sequence | 4–5 |
| 0:45–2:00 | **Stakes** | One real-world consequence for the viewer; no fear-mongering | 7–8 |
| 2:00–9:00 | **Mechanism** | 3–5 beats, each its own scene and its own artifact. One analogy per beat, then the real thing replaces the analogy on screen | 40–42 |
| 9:00–11:00 | **Proof** | The terminal, capture or spec excerpt from a primary source; the claim is shown, not asserted | 11–12 |
| 11:00–12:00 | **Takeaway** | One sentence: what the viewer can now recognize or do | 5–6 |
| 12:00–12:30 | **Bridge** | Fixed wording (below); what the description holds, on screen | 2–3 |
| end | Sources | `PRIMARY SOURCES & SPECIFICATIONS` frame, held 3 s to the fade | — |

## 5. The bridge (recurring call to action)

The only call to action in the series. Same slot, same sentence shape, every episode, so it
compounds without becoming a "subscribe" plea. It points at the video's description, so the
description (the upload package) must hold what it promises: the episode's sources and a plain
definition of every term the episode used.

> Every source I cited, and a plain definition of every term you just heard, are in the description of
> this video. Next episode: `<next title>`.

**Nothing personal, in any episode.** A film carries nothing about the person or the project
behind it: no narration, screen, caption or description names Suren, the repository, its owner or
organisation, a path inside it, a local path or a website address. A viewer-facing link — an
episode page, a script — goes into the description only when he gives it for that episode. (His
word, 11 December 2026, after Episode 0's first masters named the repository and spoke a `[SITE]`
address.) `npm run typecheck` fails on any of them in a script, a storyboard, the built narration
or a scene.

## 6. Around every video

- **Knowledge check.** Three questions in the video description and on the episode's website page —
  one per key beat, answered nowhere on screen, so the comments section becomes the classroom. This
  is the seventh move of the teaching pattern; no episode is complete without it.
- **The proof beat is hands-on.** Wherever a fundamentals episode teaches a mechanism, its proof
  beat is a live 3–5 minute demonstration: AES — encrypt and decrypt a file; hashing — detect a
  modified file; RSA — generate a key pair; signatures — sign and verify; certificates — inspect a
  real HTTPS certificate; TLS — observe a handshake; password hashing — bcrypt beside Argon2; VPN —
  a WireGuard tunnel.
- **Standards status on screen.** When an algorithm appears, its status appears with it — **final
  FIPS**, **draft**, or **selected but not standardized** (FN-DSA and HQC as of 2026). Never present
  an in-development scheme as finished.
- **A cheat sheet per level.** One PDF page — the level's glossary plus every command line used —
  published with the level's last episode.
- **The scripts live in this repository, and no episode says so.** Every command shown lives in the
  repository, and a viewer can run it; but no film names the repository or a path inside it. A link
  to a script goes into the description only when Suren gives it. Shorts cut from episodes come
  later, once the back catalogue exists.

## 7. Sources and research policy

Two different questions, two different answers:

- **Where does the explanation come from?** `source-library.md`, chosen by level. Beginner
  episodes start with beginner-friendly, visual and interactive material (Khan Academy, CrypTool
  Online, Computerphile, Cloudflare Learning Centre). Academic papers are not the primary teaching
  source for beginners.
- **What verifies the claim?** The standards and primary documents: NIST FIPS and SP publications,
  IETF RFCs, official project documentation, original research for advanced claims. A simplified
  explanation is always checked against the standard it simplifies.

Never copy another educator's script, diagrams or presentation. Check licensing before reproducing
anything. Verify sources are current before an episode starts. Every source link used is kept in
the episode's `build/<ep>/sources.md`. If a concept cannot be explained simply without losing
accuracy, research it further before scripting.

The five sources to reach for first, in order: **Khan Academy** (beginner explanation), **CrypTool**
(visual demonstrations), **PQC Learning Lab / PQC Today** (beginner-to-advanced PQC; PQC Learning
Lab's current URL is not yet confirmed, so PQC Today is the open link until it is), **PQC Learn**
(PQC mathematics in gentle steps), **NIST** (final technical verification).

## 8. Per-episode checklist (added to the pre-delivery checklist in `AGENTS.md`)

- [ ] Hook type declared in the brief and is one of the eight; first cue is the hook.
- [ ] Term check passed (`npm run script` prints `PROBLEMS: none`): every glossary term resolves to an
      earlier episode or to this one, and a term introduced here is defined at first use.
- [ ] New terms added to the glossary with this episode as their introduction.
- [ ] Recurring terms reuse the glossary definition verbatim.
- [ ] Cue budget matches the brief's target; the length is marked as an estimate and replaced by the
      measured figure after the first build.
- [ ] Bridge cue present, under 30 s, pointing at the video's description — which then holds the sources
      and the episode's terms.
- [ ] Nothing personal: no name, repository, project path, home path, site address or placeholder in the
      narration, on screen or in the description.
- [ ] Closing hook present: the beat before the sources teases the next episode's artifact in one sentence.
- [ ] Knowledge check written: three questions for the description and the website page.
- [ ] Standards status shown for every algorithm that appears (final / draft / selected).
- [ ] One artifact per beat; no beat is "a diagram" without a real subject.
- [ ] Scene geometry differs from the previous episode of the same level.
- [ ] The seven-move pattern and the nine-step progression are honoured: problem, why it matters,
      analogy, picture, mechanism, gradual maths, lab where appropriate, real applications,
      limitations, and the understanding check — and no term used before its introduction.
- [ ] Research started from the approved source library (`source-library.md`) for the episode's level,
      with official standards verifying — never replacing — the beginner explanation.
- [ ] The episode declares its prerequisites, its level and its one idea in the brief, and the
      prerequisite chain in `prerequisite-audit.md` was checked for gaps.
- [ ] The slate passes `npm run curriculum`: six sequential levels, the heading counts, unique episode
      numbers, a valid earlier prerequisite for every *Needs* entry, one plain introduction per term, and
      a Learn and Verify source on every row.
