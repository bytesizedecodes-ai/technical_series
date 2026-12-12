# Curriculum Audit — From the 106-Episode Backlog to the Six-Level Programme

The record of how the earlier four-course, 106-episode slate became the six-level, 139-episode
programme in `cryptography.md`: what was carried, what was split, what was merged, what was added,
and which prerequisite and ordering problems were found and fixed. The old slate is preserved in
git history (`docs/curriculum/cryptography.md` before 2026-12-13) and is not deleted from the
record.

**Verdict in one line.** The old slate contained almost all of the right topics but put them in
the wrong order for the learner: it mixed zero-background material with NIST standards, taught
public-key cryptography before the arithmetic it needs, benchmarked post-quantum cryptography
before explaining the quantum threat, and repeated several episodes under different titles. The
six-level programme keeps the topics, gives each one the level where its prerequisites exist, and
splits the episodes that asked a learner to hold two ideas at once.

## 1. What the old slate looked like

| Old course | Episodes | Audience it claimed | What it actually mixed |
|---|---|---|---|
| 🟢 Course 1 — Foundations: From Zero to Post-Quantum | 35 | Absolute beginners | Caesar-to-ML-KEM in one course: ciphers, RSA, ECC, TLS, then quantum computing, NIST standards, hybrid mode, the 2026 research story and migration deadlines |
| 🟡 Course 2 — Applied: Build, Break, Migrate | 32 | Intermediate practitioners | A terminal lab, TLS/X.509/SSH/JWT, implementation failures, **and** hybrid TLS, ML-KEM in Python, inventory and a migration capstone |
| 🔴 Course 3 — Advanced: Proofs, Internals, Quantum Frontier | 18 | Advanced engineers | Security definitions, lattices in one episode, ML-KEM/ML-DSA/SLH-DSA internals, implementation attacks and paper reading, with no maths ramp |
| 🟣 Course 4 — Enterprise: A Bank, Step by Step | 21 | CISOs and architects | A fictional bank's migration, but it assumed PQC knowledge the earlier courses had only named, and it duplicated inventory, agility and cost episodes from Course 2 |

The old totals were 35 + 32 + 18 + 21 = **106**.

## 2. The structural problems the audit found

1. **No prerequisite boundary.** Course 1 opened with "no background assumed" and reached Shor's
   algorithm, FIPS 203 and migration deadlines by episode 34. A beginner could not follow the
   second half; an engineer had to sit through the first half to reach it.
2. **Public-key before its arithmetic.** RSA, elliptic curves and Diffie–Hellman arrived in the
   beginner course with no teaching of remainders, primes, exponents or the discrete logarithm.
   The old glossary assumed "modulus" and "factoring" were self-explanatory.
3. **Lattices in one episode.** "Lattices — LWE, Ring-LWE, Module-LWE" compressed vectors,
   integer combinations, the shortest-vector problem, the noisy equation and the module structure
   into a single film. There was no visual lattice before the notation.
4. **PQC operations before the threat.** Course 2 benchmarked hybrid TLS and generated ML-KEM keys
   before Course 1's quantum material had been understood (and Course 1 was the prerequisite for
   Course 2 only in name).
5. **The same episode twice.** "Crypto Inventory" appeared in Course 2 and Course 4; "expired
   root" appeared twice with the same AddTrust 2020 artifact; "cryptographic agility" appeared in
   both applied and enterprise courses; "what PQC costs" appeared in Course 2 and again as an
   enterprise measurement.
6. **Terms introduced twice.** "Symmetric encryption", "HKDF", "modulus", "shared secret",
   "security level", "KDF", "timing attack", "constant time", "key share", "transcript", "host
   key", "code signing", "HSM", "KMS", "trust store", "algorithm registry", "feature flag",
   "Mosca's theorem", "deprecation" and "negotiated group" were each listed as new in two
   episodes, which breaks the term rule before a single script is written.
7. **A fictional institution presented as evidence.** Meridian Bank was a useful narrative device,
   but its details were invented. A programme that promises "never invented output" should derive
   the migration story from public, citable deployments and guidance instead.
8. **No source policy by level.** Beginner episodes could cite a research paper; advanced
   episodes could cite a blog. There was no separation between the source that **explains** and
   the standard that **verifies**.
9. **No declared maths step.** An episode could use modular arithmetic, polynomials or
   probability without saying where the learner first met it.

## 3. The six-level structure that replaces it

| Level | Episodes | Prerequisite it enforces | What moved here |
|---|---|---|---|
| 1 — Beginner: Cryptography Fundamentals | 27 | None. Every command shown; every term defined before use | The first locks, block ciphers, hashing, MACs, AEAD, keys, passwords, and the everyday tours (messaging, disk, padlock, payment, updates) |
| 2 — Beginner to Intermediate: Public-Key Cryptography | 18 | Level 1. School arithmetic only | Clock arithmetic, primes, exponents; RSA, ECC, Diffie–Hellman, signatures, key sizes, certificates, PKI, HTTPS |
| 3 — Intermediate: Cryptographic Engineering | 33 | Levels 1–2. A terminal and Git | X.509 and TLS internals, SSH/JWT/QUIC, implementation labs, failure classes, incidents, key management, inventory of a codebase |
| 4 — PQC Foundations: The Quantum Threat | 16 | Level 2. No physics, no Level 3 required | Qubits, gates, error correction, Shor, Grover, resource estimates, harvest-now-decrypt-later, deadlines, standards, live deployments |
| 5 — Advanced PQC: Post-Quantum Algorithms | 22 | Levels 2 and 4. Vectors and matrices taught here | Lattices, LWE, Module-LWE, SIS, ML-KEM, ML-DSA, SLH-DSA, HQC, FN-DSA, reductions, implementation attacks, combiners |
| 6 — Advanced Engineering: PQC Implementation and Migration | 23 | Levels 3–5 | Hybrid TLS/SSH/messaging/code signing, liboqs, interop, performance, middleboxes, HSMs, inventory, CBOM, PKI migration, planning, operations, capstone |

Totals: 27 + 18 + 33 + 16 + 22 + 23 = **139 episodes**.

Why 139 and not 106: the old slate had 106 episodes because it compressed topics; the new one
splits every episode that carried two ideas (RSA and its padding; hashing and encoding; TLS as a
tour and TLS message by message; lattices and LWE; ML-KEM and its parameter sets), and adds the
missing beginner messaging example and the missing PQC mathematics ramp. No old episode was removed
without a new home; §4 maps every one.

## 4. Episode-level map — every old episode and its new home

### Old Course 1 — Foundations (35 episodes)

| Old | Old title | New home | Disposition |
|---|---|---|---|
| 0 | How Cryptography Protects the Digital World | C1 · 1 | Carried; threat model expanded |
| 1 | What Is Cryptography? | C1 · 2 | Carried |
| 2 | The Secret That Isn't Secret — Kerckhoffs | C1 · 4 | Moved after Caesar, so the principle follows a broken cipher |
| 3 | Anatomy of a Cipher | C1 · 5, 8, 9, 10 | Split: block cipher, CBC, CTR/nonce, padding; GCM moved to C1 · 17 |
| 4 | One Key or Two — Symmetric vs Asymmetric | C1 · 18; C2 · 2 | Split: symmetric stays in L1; public key moves to L2 after the key-sharing problem |
| 5 | Hashing and Encoding | C1 · 12; C1 · 15 | Split: hash and encoding are different jobs |
| 6 | The Four Jobs | C1 · 11 | Carried |
| 7 | AES — The Cipher That Protects Everything | C1 · 5; C1 · 19 | Split: block cipher in Module B; key length and rounds after modes |
| 8 | SHA-256 and Friends — Why SHA-1 Died | C1 · 13; C1 · 14 | Split: collisions, then the SHA-1 failure |
| 9 | HMAC | C1 · 16 | Carried |
| 10 | RSA — Factoring as a Lock | C2 · 4, 6, 7 | Split: primes, RSA, OAEP padding; moved to L2 |
| 11 | Elliptic Curves — RSA's Smaller Successor | C2 · 8, 11, 12, 13 | Split: curves, key sizes, signatures, signature families |
| 12 | Diffie–Hellman | C2 · 9; C2 · 10 | Split: key exchange, forward secrecy |
| 13 | Digital Signatures | C2 · 12 | Carried; deepened by C2 · 13 |
| 14 | Hybrid Encryption | C2 · 14; C2 · 15 | Split: hybrid recipe, HKDF |
| 15 | Certificates and the Chain of Trust | C2 · 16, 17; C3 · 1 | Split: certificate, chain, then X.509 fields at L3 |
| 16 | How HTTPS Works — TLS 1.3 | C2 · 18; C3 · 2 | Split: HTTPS for the user, handshake for the engineer |
| 17 | Password Storage | C1 · 21; C1 · 22 | Split: password-to-key, password hashing |
| 18 | End-to-End Encryption — Signal | C1 · 23; C3 · 9; C6 · 5 | Split: user tour, protocol, PQC deployment |
| 19 | Where Encryption Lives on Your Devices | C1 · 24; C3 · 10, 11 | Split: full-disk, VPN, Wi-Fi |
| 20 | Random Numbers — The Weak Link | C1 · 20; C3 · 24 | Split: concept, failure |
| 21 | Wi-Fi Encryption | C3 · 11 | Moved to L3 where the four-way handshake has prerequisites |
| 22 | Why Your Phone Trusts an Update | C1 · 27; C6 · 6 | Split: code signing, PQC code signing |
| 23 | What a VPN Actually Encrypts | C3 · 10 | Moved to L3 |
| 24 | The Cryptography Inside a Card Payment | C1 · 26 | Carried; kept as a full L1 tour |
| 25 | How Crypto Gets Broken | C3 · 19, 22, 25, 26; C5 · 20 | Split into implementation failure classes and attacks |
| 26 | Quantum Computers 101 | C4 · 1 | Moved to L4; no longer in a zero-background course |
| 27 | Shor's Algorithm | C4 · 6; C4 · 7 | Split: Shor, Grover |
| 28 | Harvest Now, Decrypt Later | C4 · 10, 11, 13 | Split: the attack, Q-day estimates, deadlines |
| 29 | Meet the NIST Standards | C4 · 15 | Moved to L4 as a status tour; algorithms defined in L5 |
| 30 | Lattices Without Math | C5 · 1, 2 | Split and expanded: lattice picture, then LWE |
| 31 | Hybrid Mode | C5 · 22; C6 · 1 | Split: combiner, deployment |
| 32 | The 2026 Story — AI vs the New Locks | C4 · 12 | Carried as a dated news episode |
| 33 | The Deadlines | C4 · 13; C6 · 19 | Split: the public timeline, the compliance mandate |
| 34 | Where You Already Use Post-Quantum Crypto | C4 · 16 | Carried |

### Old Course 2 — Applied (32 episodes)

| Old | Old title | New home | Disposition |
|---|---|---|---|
| 1 | Your Terminal Crypto Lab | C3 · 14 | Carried |
| 2 | Symmetric Encryption Done Right | C3 · 15 | Carried |
| 3 | Hashing, HMAC, HKDF, Argon2 | C3 · 16 | Carried; HKDF no longer re-introduced |
| 4 | RSA in the Terminal | C3 · 17 | Carried |
| 5 | Elliptic Curves in the Terminal | C3 · 18 | Carried |
| 6 | X.509 From the Inside | C3 · 1 | Carried; now first in L3, before the TLS handshake |
| 7 | TLS 1.3 Decoded | C3 · 2 | Carried |
| 8 | TLS 1.2 vs 1.3 | C3 · 3 | Carried |
| 9 | Let's Encrypt Under the Hood | C3 · 4 | Carried |
| 10 | SSH Handshake | C3 · 7 | Carried |
| 11 | JWTs and API Signing | C3 · 8 | Carried |
| 12 | Password Auth Done Right | C1 · 22; C3 · 21 | Merged: parameters and pepper into password hashing; secret storage into vaults; rate limiting folded into takeaways |
| 13 | Padding Oracles | C3 · 22 | Carried |
| 14 | Nonce Reuse in AES-GCM | C3 · 23 | Carried |
| 15 | Predictable Randomness | C3 · 24 | Carried |
| 16 | Timing Attacks | C3 · 19; C3 · 25 | Split: constant-time code, timing attack |
| 17 | Crypto Inventory | C3 · 29; C6 · 12, 13 | Split: codebase inventory, enterprise estate, CBOM |
| 18 | Hybrid TLS on the Wire | C6 · 1, 2, 3 | Split: combiner, wire format, full handshake; moved to L6 |
| 19 | ML-KEM in Python | C5 · 8 | Moved to L5, where encaps/decaps are defined |
| 20 | ML-DSA Signatures | C5 · 9; C5 · 12 | Split: scheme, terminal lab |
| 21 | Key Management — KMS, HSM, PQC Key Sizes | C3 · 20; C6 · 11 | Split: classical key management, PQC key-size limits |
| 22 | Capstone — A Migration Plan | C6 · 23 | Carried; now the L6 capstone with real guidance |
| 23 | Cryptographic Agility | C3 · 28; C6 · 16 | Split: the technique, the architecture |
| 24 | A Bank Website, Secured End to End | C3 · 31 | Carried |
| 25 | How Chrome Turned On Post-Quantum TLS | C6 · 21 | Moved to L6 as a production case study |
| 26 | The Day an Expired Root Broke the Internet | C3 · 5; C3 · 32 | Split: AddTrust 2020, DST Root CA X3 2021; no repeated artifact |
| 27 | How Signal Turned On Post-Quantum | C6 · 5 | Carried |
| 28 | A Key Is Compromised | C3 · 33 | Carried |
| 29 | Certificate Pinning | C3 · 6 | Carried |
| 30 | Where Secrets Actually Live | C3 · 21 | Carried |
| 31 | Cloud Cryptography Failures | C3 · 27 | Carried |
| 32 | What Post-Quantum Costs | C3 · 30; C6 · 9 | Renamed: L3 benchmarks classical encryption; L6 benchmarks hybrid PQC |

### Old Course 3 — Advanced (18 episodes)

| Old | Old title | New home | Disposition |
|---|---|---|---|
| 1 | Security Definitions — IND-CPA, IND-CCA, EUF-CMA | C5 · 6; C5 · 19 | Merged into the CCA transform and the reductions episode; the games are drawn there |
| 2 | The Random Oracle Model and Its Critics | C5 · 19 | Merged into assumptions and reductions |
| 3 | Lattices — LWE, Ring-LWE, Module-LWE | C5 · 1–4 | Split and taught from vectors upward; Ring-LWE folded into Module-LWE |
| 4 | Hash-Based Signatures — SLH-DSA | C5 · 13–15 | Split: scheme, FORS/hypertree, parameter sets |
| 5 | ML-KEM Step by Step | C5 · 5–8 | Split: KEM, FO transform, parameter sets, Python lab |
| 6 | ML-DSA — Fiat–Shamir with Aborts | C5 · 9–12 | Split: scheme, rejection sampling, parameter sets, terminal lab |
| 7 | FN-DSA — Falcon and NTRU Lattices | C5 · 18 | Carried; status labelled draft |
| 8 | HQC — The Code-Based Backup | C5 · 16–17 | Split: HQC, code-based decoding |
| 9 | KEM Combiners | C5 · 22; C6 · 1 | Split: the construction, the deployment |
| 10 | Constant-Time Code and Masking | C5 · 21 | Carried |
| 11 | Known Attacks on PQC Implementations | C5 · 20 | Carried; KyberSlash included |
| 12 | Protocol Design Under PQC | C6 · 1–6 | Split into the deployment module |
| 13 | Anthropic's Lattice Algorithms — A Technical Read | C4 · 12 | Condensed into the dated 2026 cryptanalysis story; the technical read is a research note in `sources.md` |
| 14 | Quantum Resource Estimates | C4 · 9 | Carried |
| 15 | Formal Verification and the Revised Timeline | C4 · 13; C6 · 19 | Timeline carried; the Lean formalisation is deferred (see §6) |
| 16 | KyberSlash — A Real Timing Bug | C5 · 20 | Merged into implementation attacks |
| 17 | Measuring the First Post-Quantum Web | C6 · 9; C6 · 20 | Split: measurement method, Cloudflare case study |
| 18 | Reading a Cryptography Paper Like an Engineer | C5 · 19 | Carried as the reductions/assumptions episode |

### Old Course 4 — Enterprise (21 episodes)

| Old | Old title | New home | Disposition |
|---|---|---|---|
| 1 | The Regulator Came to the Meeting | C6 · 19 | Carried |
| 2 | The Deadlines — and Who They Bind | C4 · 13; C6 · 19 | Split: public timeline, compliance mandate |
| 3 | Finding Every Key in a 100-Year-Old Bank | C6 · 12; C6 · 13 | Split: inventory, CBOM |
| 4 | Which Secrets Must Move First | C6 · 18 | Carried |
| 5 | What to Ask Your Vendors | C6 · 12; C6 · 17 | Folded into the inventory and planning episodes |
| 6 | Who Owns Cryptography? | C6 · 12; C6 · 17 | Split: crypto owner, migration owner |
| 7 | Scoring the Inventory | C6 · 18 | Carried |
| 8 | The Target Architecture | C6 · 16 | Carried |
| 9 | The Board Memo That Got the Budget | C6 · 17; C6 · 23 | Folded into planning and capstone |
| 10 | Hybrid TLS Across the Bank | C6 · 2; C6 · 3 | Split: wire format, full handshake |
| 11 | Hybrid Certificates and the CA Migration | C6 · 14; C6 · 15 | Split: certificate migration, hybrid PKI |
| 12 | ML-KEM Inside the HSM Estate | C6 · 11 | Carried |
| 13 | Thirty Years of Hardcoded Crypto | C3 · 29; C6 · 12 | Split: codebase inventory, estate inventory |
| 14 | Vendors and Contracts | C6 · 12; C6 · 17 | Folded into inventory and planning |
| 15 | Chaos Day for Cryptography | C6 · 8; C6 · 22 | Split: failure testing, rollback operations |
| 16 | The Protocols Left Behind — SSH, IPsec and Email | C6 · 4; C3 · 10; C6 · 5 | SSH, IPsec and messaging carried; email PQC deferred (no final standard) |
| 17 | Agility as Automation | C6 · 16; C6 · 22 | Split: architecture, monitoring |
| 18 | What the CISO Sees Monthly | C6 · 22 | Carried |
| 19 | Audit Day | C6 · 23 | Merged into the capstone evidence pack |
| 20 | Q-Day Minus One | C6 · 23 | Merged into the capstone tabletop exercise |
| 21 | Capstone — Meridian Bank's Five-Year Plan | C6 · 23 | Carried; the fictional bank replaced by a small-company plan built from public guidance |

## 5. Additions and fixes made during the audit

| Fix | Where | Why |
|---|---|---|
| Added the messaging tour and kept the card-payment tour as a full episode | C1 · 23, C1 · 26 | The requested beginner example progression starts with messaging, login and payments; the old slate had the card-payment row but no messaging episode |
| Added the arithmetic ramp | C2 · 3–5 | RSA and ECC cannot be taught before remainders, primes and exponents |
| Renamed the L3 benchmark to classical encryption | C3 · 30 | It used to benchmark hybrid PQC before Level 4 explained the threat; hybrid measurement now lives at C6 · 9 |
| Split developer inventory from enterprise inventory | C3 · 29; C6 · 12 | The old slate had the same episode title in two courses |
| Replaced the repeated AddTrust artifact | C3 · 32 | C3 · 5 already used AddTrust 2020; C3 · 32 now uses DST Root CA X3 (2021) |
| Removed duplicate term introductions | C2 · 1; C3 · 16; C4 · 6, 8; C5 · 2, 5, 7, 8, 20, 21; C6 · 2, 3, 4, 6, 11, 15, 18, 19, 20 | Each term is introduced once and deepened later |
| Marked named-only terms | C4 · 15, 16 | ML-DSA, SLH-DSA, HQC, FN-DSA, PQXDH, PQ3 and X25519MLKEM768 are heard at L4 and defined at L5/L6 |
| Fixed the ML-KEM lab prerequisite | C5 · 8 | It pointed at encoding (C1 · 15) instead of authenticated encryption (C1 · 17) |
| Made standards status explicit | C4 · 15; C5 · 16, 18 | FN-DSA is draft, HQC is selected, never "final" |
| Replaced the fictional bank capstone | C6 · 12–23 | The migration content is preserved, but the evidence is now real, citable guidance and deployments |
| Declared the maths step for every episode | `cryptography.md` *Needs* column | No episode may assume arithmetic it has not taught |

## 6. Deliberately deferred

These are not discarded; they are recorded here as candidates for a later revision, with the reason
they do not fit the current prerequisite chain:

- **Formal verification with Lean (old C3 · 15).** It needs a proof-assistant prerequisite the
  programme does not teach. The timeline half of the episode is carried by C4 · 13 and C6 · 19.
- **Email PQC (old C4 · 16, in part).** OpenPGP and S/MIME post-quantum profiles are not final;
  the episode would teach an unstable status. Revisit when a standard is published.
- **A technical read of the 2026 lattice papers (old C3 · 13).** The news is carried by C4 · 12;
  a paper-level read belongs after C5 · 19 and can be a bonus episode.
- **The Meridian Bank narrative (old C4).** Its topics are preserved across C6 · 12–23; the
  fictional institution itself is retired because invented details cannot be verified.

## 7. How the result was checked

- Six level headings parse as `## Course N — Level N · ...`; the production scripts that read
  `docs/curriculum/<course>.md` keep working, and `C1 · N` remains the glossary reference.
- 139 episode rows, each with a hook, an artifact, at least one introduced term, a *Needs* entry and
  a *Learn/Verify* source pair.
- 139 glossary rows, 387 terms, one first episode per term; the duplicate-introduction check reports
  none.
- Every *Needs* reference resolves to an earlier episode (checked by `npm run curriculum`; it runs
  before the slate is changed again).
- The term check in `scripts/check-script.mjs` reads the glossary unchanged, because the table keeps
  its two-column shape.
- Standards status is labelled in the slate: final FIPS 203/204/205, draft FN-DSA and NIST IR 8547,
  preliminary SP 1800-38, selected HQC.

What cannot be checked until episodes exist: the per-episode term check against real scripts, the
cue budgets, and the measured durations. Those stay in the three-pass workflow and the script
review.

## 8. Where the authority lives

- `README.md` — the teaching method, the seven moves, the nine-step ladder, the maths policy, the
  recipe, the bridge and the per-episode checklist.
- `cryptography.md` — the six-level slate and the glossary.
- `source-library.md` — the approved explanation sources by level and the standards that verify.
- This file — the audit trail: what the old slate was, why it changed, and where every old episode
  went.
