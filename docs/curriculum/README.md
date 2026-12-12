# Teaching & Production Method — Cryptography Series

How every episode of the four cryptography courses is taught and built.
The channel's promise: **Cryptography & Post-Quantum Security Engineering — from fundamentals to
enterprise implementation.** This file governs
*how* we teach; `cryptography.md` lists *what* each episode teaches. Both bind the three ZCode
passes on every episode — research, build, render — alongside `AGENTS.md` and the
`technical-video` skill.

## 1. Who each course is for

| Course | Viewer | Assumes | Does **not** assume |
|---|---|---|---|
| 🟢 **Beginner — Cryptography Foundations** (35 episodes) | College graduates (any discipline) and career-switchers with **zero IT or security experience** | Can browse the web; can paste a command into a terminal (every command is shown) | Networking, Linux, math beyond high school, any security vocabulary |
| 🟡 **Intermediate — Applied Cryptography** (32 episodes) | **1–2 years in IT, dev or ops** (helpdesk, junior developer, sysadmin), or anyone who finished Beginner | Comfortable in a terminal; knows what an IP address and an API are; has used Git | Any prior cryptography |
| 🔴 **Advanced — Proofs, Internals, Quantum Frontier** (18 episodes) | Security engineers, architects, senior developers and researchers with applied-crypto experience, or anyone who finished Intermediate | Can read an RFC, spec or paper; basic linear algebra and probability | — |
| 🟣 **Enterprise — Post-Quantum Migration** (21 episodes) | CISOs, security architects, risk and compliance leads at banks and large companies planning the PQC move — or anyone who finished Intermediate | Knows what an HSM, a CA and a core-banking vendor are; reads audit reports and architecture diagrams comfortably | Any mathematics; algorithm internals (Course 3 covers those, and Enterprise never requires them) |

Target length: **set per episode by its topic's complexity** — Suren's decision of 2026-12-12, which
retired the earlier fixed 10–15 minute target. The planning bands are in the `technical-instructional-script`
skill; the target is recorded in the episode's brief, and the script review checks the script against it.
The recipe below is the reference budget for a 12-minute episode.

## 2. The four teaching rules

These rules are the reason the series exists as a ladder. The script review enforces them on every script
(there is no script gate since 2026-12-12: the review is automatic, and Suren reads its record with the
scenes).

1. **Foundations live in Beginner.** Every technical term used anywhere in Intermediate or
   Advanced is first defined in Beginner. The glossary in `cryptography.md` maps each term to
   the episode that introduces it. A term with no Beginner episode cannot appear later.
2. **No forward references.** Within any course, a term is never spoken before its
   introduction episode. The **term check** runs on every script (`npm run script`, then the
   independent read of the script review): every glossary term in `script.json` must belong
   to an earlier episode or to this one, and a term introduced inside this episode is
   followed by a plain definition at its first use.
3. **Advanced deepens; it never introduces a practical topic.** Anything a working engineer
   must *do* (inventory, migrate, configure, store keys) belongs in Intermediate; anything an
   enterprise must plan and execute belongs in the Enterprise course. Advanced only goes deeper
   on something an earlier course already introduced.
4. **One term, one explanation.** When a term recurs in a later course, the same definition
   and the same analogy are reused verbatim, so a viewer who jumps around gets the same mental
   model. The research pass copies the glossary definition; never invents a second one.
5. **Real commands may run ahead of the teaching.** An episode may open a lock with a tool whose
   parts are not taught yet (episode 1's first `openssl` line names AES, CBC and PBKDF2 before any
   of them is defined). When that happens the script says so on screen — "these names will make
   sense later" — and every such term is revisited in its own episode.

Consequences already applied to the curriculum: certificates are taught before the TLS
handshake; the NIST standards, lattices and hybrid mode are taught before the December 2026
news episode; *nonce* and *key derivation* are introduced in Beginner because Intermediate
relies on them; HSM/KMS key management sits in Intermediate, and the Enterprise course
   deepens it into the migration estate.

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

The series plays as one continuing story, not isolated videos: every episode **closes by handing
to the next one**. The beat before the sources carries a one-sentence tease of the next episode's
artifact — what will be on screen, never a "subscribe" plea — and the next episode's first cue
callbacks to it without recapping. A playlist then plays like a series: a viewer who finishes one
episode knows exactly what puzzle the next one opens. The script review rejects a script whose
closing hook teases nothing.

## 4. The recipe (budgeted at 12 minutes)

Pace from ep01 is about ten seconds per cue, so a 12-minute episode is **about 70 cues**
(10 min ≈ 60, 15 min ≈ 90). The research pass budgets cues per beat before writing.

The times in the table are a 12-minute episode. An episode with a shorter or longer target keeps the same
beats in the same order; its cue budget per beat is set in the brief (`technical-episode-planning`) and
checked in the script review. At the approved narration pace the film carries about 150 spoken words
per minute.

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
compounds without becoming a "subscribe" plea. It points at the video's description, so the description
(the upload package) must hold what it promises: the episode's sources and a plain definition of every
term the episode used.

> Every source I cited, and a plain definition of every term you just heard, are in the description of
> this video. Next episode: `<next title>`.

**Nothing personal, in any episode.** A film carries nothing about the person or the project behind it:
no narration, screen, caption or description names Suren, the repository, its owner or organisation, a
path inside it, a local path or a website address. A viewer-facing link — an episode page, a script —
goes into the description only when he gives it for that episode. (His word, 11 December 2026, after
Episode 0's first masters named the repository and spoke a `[SITE]` address.) `npm run typecheck` fails
on any of them in a script, a storyboard, the built narration or a scene.

## 6. Around every video

- **Knowledge check.** Three questions in the video description and on the episode's website page —
  one per key beat, answered nowhere on screen, so the comments section becomes the classroom.
- **The proof beat is hands-on.** Wherever a fundamentals episode teaches a mechanism, its proof
  beat is a live 3–5 minute demonstration: AES — encrypt and decrypt a file; hashing — detect a
  modified file; RSA — generate a key pair; signatures — sign and verify; certificates — inspect a
  real HTTPS certificate; TLS — observe a handshake; password hashing — bcrypt beside Argon2; VPN —
  a WireGuard tunnel.
- **Standards status on screen.** When an algorithm appears, its status appears with it — **final
  FIPS**, **draft**, or **selected but not standardized** (FN-DSA and HQC as of 2026). Never present
  an in-development scheme as finished.
- **A cheat sheet per course.** One PDF page — the course's glossary plus every command line used —
  published with the course's last episode.
- **The scripts live in this repository, and no episode says so.** Every command shown lives in the
  repository, and a viewer can run it; but no film names the repository or a path inside it. A link to a
  script goes into the description only when Suren gives it. Shorts cut from episodes come later, once
  the back catalogue exists.

## 7. Per-episode checklist (added to the pre-delivery checklist in `AGENTS.md`)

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
- [ ] Scene geometry differs from the previous episode of the same course.
