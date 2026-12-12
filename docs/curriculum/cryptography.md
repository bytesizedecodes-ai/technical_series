# Cryptography — Four-Course Curriculum

106 episodes, each as long as its topic needs — the method in `README.md` sets the length per
episode. Every row is one
episode: the hook that opens it, the real artifact on screen, and the terms it introduces
(the glossary at the end is the source of truth for rule 1 and rule 2). The rows are a chain:
each episode closes by handing to the next one, so the playlist plays as one continuing story
rather than isolated videos.

Totals: 🟢 Beginner 35 · 🟡 Intermediate 32 · 🔴 Advanced 18 · 🟣 Enterprise 21.

---

## 🟢 Course 1 — Cryptography Foundations: From Zero to Post-Quantum (35)

### Module A — What cryptography is

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 0 | How Cryptography Protects the Digital World — the Problem Before the Math | Puzzle | A login page, a bank transfer and a cloud bucket, each marked readable or unreadable for an attacker sitting on the network | threat model (named), data at rest, data in transit |
| 1 | What Is Cryptography? Locking a Message in Plain Sight | Artifact | A file encrypted with one OpenSSL command; the ciphertext | cryptography, plaintext, ciphertext, key, encryption, decryption |
| 2 | The Secret That Isn't Secret — Kerckhoffs's Principle | Myth | FIPS 197, free for anyone to read | algorithm, Kerckhoffs's principle, security through obscurity, NIST, FIPS |
| 3 | Anatomy of a Cipher — Plaintext, Key, Ciphertext, Mode | Contrast | The same file encrypted in CBC and in GCM | cipher, block cipher, mode of operation, CBC, GCM, nonce, IV, padding |
| 4 | One Key or Two — Symmetric vs Asymmetric | Contrast | A 32-byte AES key beside a 32-byte X25519 key | symmetric encryption, public-key encryption, public key, private key |
| 5 | Hashing and Encoding — Fingerprints Are Not Locks | Contrast | `sha256sum` of a Linux ISO beside `base64` of the same file: one proves, one just wraps | hash function, digest, collision, encoding, base64 (named) |
| 6 | The Four Jobs — Confidentiality, Integrity, Authenticity, Non-repudiation | Puzzle | A 4×4 matrix of jobs and tools | confidentiality, integrity, authenticity, non-repudiation, MAC, digital signature (named) |

### Module B — The algorithms running the world

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 7 | AES — The Cipher That Protects Everything | Tour | Wi-Fi security settings, FileVault, the browser's cipher line; FIPS 197's round function | AES, key length, rounds |
| 8 | SHA-256 and Friends — Why SHA-1 Died | Failure | NIST's own account of the SHA-1 collision and the SHA-3 competition | SHA-1, SHA-2, SHA-3, collision attack, broken |
| 9 | HMAC — Proving You Hold a Key Without Showing It | Puzzle | A cloud API request signed with HMAC-SHA256 | HMAC, MAC vs signature |
| 10 | RSA — Factoring as a Lock | Puzzle | Two primes multiplied in a instant; a 2048-bit key pair generated live | RSA, prime, modulus, key size, padding, OAEP |
| 11 | Elliptic Curves — RSA's Smaller Successor | Contrast | A 256-bit EC key beside a 3072-bit RSA key at the same security level | elliptic curve, ECDH, ECDSA, Ed25519, security level |
| 12 | Diffie–Hellman — Two Strangers Share a Secret in Public | Puzzle | A real X25519 exchange: two public values, one shared secret | key exchange, Diffie–Hellman, shared secret, forward secrecy (named) |
| 13 | Digital Signatures — What a Signature Actually Proves | Artifact | Ed25519 sign and verify in the terminal | digital signature, sign, verify, key pair |
| 14 | Hybrid Encryption — How Asymmetric Hands Off to Symmetric | Tour | The recipe every protocol uses, then a real handshake summary | hybrid encryption, key derivation (KDF), session key |

### Module C — Cryptography in the real world

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 15 | Certificates and the Chain of Trust — Who Vouches for Whom | Tour | Clicking the padlock; `openssl x509 -text`; the chain to the root | certificate, X.509, certificate authority, root, chain of trust, subject name |
| 16 | How HTTPS Works — The TLS 1.3 Handshake | Artifact | The handshake message by message from a real capture | TLS, handshake, cipher suite, certificate verification |
| 17 | Password Storage — Why Websites Don't Keep Your Password | Myth | An Argon2 hash with its parameters and salt | salt, key stretching, Argon2, bcrypt, pepper (named) |
| 18 | End-to-End Encryption — How Signal Keeps Servers Out | Puzzle | Signal's Double Ratchet as a protocol ladder | end-to-end encryption, ratchet (overview), metadata |
| 19 | Where Encryption Lives on Your Devices | Tour | FileVault, iOS data protection, WhatsApp settings | full-disk encryption, data protection |
| 20 | Random Numbers — The Weak Link | Failure | Two keys generated: one from a good source, one from a predictable one | random number generator, CSPRNG, seed, entropy |
| 21 | The Password Between You and the Router — Wi-Fi Encryption | Tour | The phone's Wi-Fi settings showing WPA3, beside a capture of the four-way handshake | WPA2 (named), WPA3, passphrase |
| 22 | Why Your Phone Trusts an Update — Code Signing | Artifact | `codesign -v` verifying a real app, and the update manifest it checks | code signing, notarization (named) |
| 23 | What a VPN Actually Encrypts — and What It Doesn't | Contrast | The same browsing captured twice: with, and without, a VPN tunnel | VPN, tunnel, WireGuard (named) |
| 24 | The Cryptography Inside a Card Payment | Tour | One payment traced end to end: the TLS session, the token that replaces the card number, the bank's answer | tokenization, PCI DSS (named) |

### Module D — When cryptography breaks

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 25 | How Crypto Gets Broken — Implementation, Not Math | Failure | Heartbleed's missing bounds check; a padding error message | vulnerability, implementation vs algorithm, padding oracle (named), side channel (named) |
| 26 | Quantum Computers 101 — What They Actually Do | Myth | A bit beside a qubit; superposition without physics | qubit, superposition, quantum computer |
| 27 | Shor's Algorithm — Why RSA and ECC Have an Expiry Date | Timeline | Factoring as period-finding; a 2048-bit key with a date on it | Shor's algorithm, Grover's algorithm (named), period-finding |
| 28 | Harvest Now, Decrypt Later — Why the Threat Is Already Here | Timeline | A capture taken in 2026 decrypted in 2033 | harvest-now-decrypt-later, cryptographically relevant quantum computer, Q-day |

### Module E — The new cryptography

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 29 | Meet the NIST Standards — Final, and Still in Development | Artifact | FIPS 203/204/205 title pages marked **final**, beside the FN-DSA draft and the HQC selection marked **in development** | post-quantum cryptography, KEM, ML-KEM, ML-DSA, SLH-DSA, FN-DSA (draft), HQC (selected) |
| 30 | Lattices Without Math — The Noisy-Point Problem | Puzzle | A grid with one point almost, but not exactly, on a line | lattice, learning with errors (intuition), module (intuition) |
| 31 | Hybrid Mode — Two Locks Are Safer Than One | Contrast | One lock beside two; RFC 10024's X25519MLKEM768 concatenation on the wire | hybrid mode, PQ/T hybrid, combiner (named) |
| 32 | The 2026 Story — AI vs the New Locks | News | Anthropic's post, Cloudflare's "PQC is still safe", NIST's Dec 3 statement, side by side | cryptanalysis, AI-assisted cryptanalysis, deprecation (named) |
| 33 | The Deadlines — 2027, 2029, 2030, 2035 | Timeline | One chart: Cloudflare, Google, NIST IR 8547, NSA; today marked | deprecated, disallowed, CNSA 2.0, migration |
| 34 | Where You Already Use Post-Quantum Crypto | Tour | Chrome's negotiated cipher, Signal PQXDH, iMessage PQ3, OpenSSH | PQXDH, PQ3, sntrup761 (named) |

---

## 🟡 Course 2 — Applied Cryptography: Build, Break, Migrate (32)

### Module A — The toolkit

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 1 | Your Terminal Crypto Lab | Artifact | OpenSSL, Python `cryptography` and liboqs installed and tested | liboqs, OpenSSL CLI, Python cryptography |
| 2 | Symmetric Encryption Done Right | Failure | AES-GCM with a fresh nonce — and a preview of what a reused one leaks | AEAD, associated data, nonce misuse |
| 3 | Hashing, HMAC, HKDF, Argon2 | Contrast | The same input through four functions | HKDF, KDF parameters |
| 4 | RSA in the Terminal | Artifact | OAEP encrypt/decrypt; PSS sign/verify | PKCS#1 v1.5, PSS |
| 5 | Elliptic Curves in the Terminal | Artifact | X25519 ECDH and Ed25519 from key generation | PEM, DER |
| 6 | X.509 From the Inside | Tour | Every extension in a real certificate; a chain built by hand | extensions, subject alternative name, key usage, revocation |

### Module B — Protocols on the wire

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 7 | TLS 1.3 Decoded | Artifact | The full handshake in Wireshark | ClientHello, key share, 0-RTT |
| 8 | TLS 1.2 vs TLS 1.3 — Why the Old Version Had to Go | Contrast | The two handshakes side by side in one capture | TLS 1.2 (named), downgrade attack (named) |
| 9 | Let's Encrypt Under the Hood | Puzzle | An ACME order: challenge, issuance, renewal | ACME, domain validation challenge |
| 10 | SSH Handshake — What `ssh -v` Shows | Tour | Key exchange, host key verification, cipher negotiation | host key, known_hosts |
| 11 | JWTs and API Signing | Artifact | HS256 and RS256 tokens decoded; a request signed live | JWT, JWS, HS256, RS256 |
| 12 | Password Auth Done Right | Myth | Argon2 parameters, a pepper, rate limiting | Argon2 parameters, pepper, rate limiting |

### Module C — Breaking crypto

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 13 | Padding Oracles — Decrypting Without the Key | Failure | A response that leaks one byte at a time | padding oracle attack |
| 14 | Nonce Reuse in AES-GCM | Failure | Two ciphertexts under one nonce; the XOR reveals both | keystream reuse, two-time pad |
| 15 | Predictable Randomness | Failure | A time-seeded key recovered in a few lines | PRNG state |
| 16 | Timing Attacks | Puzzle | A comparison that takes longer on a matching byte | timing side channel, constant time |

### Module D — Migrating to post-quantum

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 17 | Crypto Inventory — Every RSA/ECC Key You Own | Tour | A repository scan and a certificate inventory; Cloudflare's CryptoLabe | cryptographic inventory |
| 18 | Hybrid TLS on the Wire | Artifact | X25519MLKEM768 ClientHello: the 1,200-byte key share (RFC 10024) | X25519MLKEM768, key share size |
| 19 | ML-KEM in Python | Artifact | Keygen, encaps, decaps; 512 vs 768 vs 1024 | encapsulation, decapsulation, parameter sets |
| 20 | ML-DSA Signatures | Contrast | An ML-DSA signature beside an Ed25519 one | ML-DSA-44/65/87 |
| 21 | Key Management — KMS, HSM, and PQC Key Sizes | Contrast | PQC key sizes against HSM limits | KMS, HSM, key lifecycle |
| 22 | Capstone — A Migration Plan for a Small Company | Timeline | The plan built on screen from NIST IR 8547 and CISA's roadmap | migration plan, data lifetime |
| 23 | Cryptographic Agility — Changing Locks Without Rebuilding the House | Tour | One central config where swapping the algorithm is one line — then a key rotation, a deprecation flag and the dashboard watching which algorithms are still in use | cryptographic agility, algorithm inventory (named) |

### Module E — Real deployments, real incidents

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 24 | A Bank Website, Secured End to End | Tour | One HTTPS deployment from certificate issuance to the HSTS header, line by line in the real config | HSTS, cipher suite policy |
| 25 | How Chrome Turned On Post-Quantum TLS | News | The Chromium announcement timeline beside the negotiated group in DevTools | negotiated group, rollout telemetry (named) |
| 26 | The Day an Expired Root Broke the Internet | Failure | The 2020 AddTrust root expiry: a site that worked at noon and failed at 12:01 | trust store, root expiry (named) |
| 27 | How Signal Turned On Post-Quantum | News | The PQXDH specification against the old handshake ladder, message by message | X3DH (named), initial handshake |
| 28 | A Key Is Compromised — Revocation and Recovery in the Real World | Failure | A leaked private key at 2 a.m.: revocation, re-issue, and what kept working only by luck | key compromise (named), incident response (named) |
| 29 | Certificate Pinning — When an App Refuses Your Certificate | Failure | An app that pins: the update that must ship before the CA rotation, or the app dies | certificate pinning |
| 30 | Where Secrets Actually Live | Tour | A vault, a secrets manager and one guilty .env file — and who can read each | secrets manager, vault |
| 31 | Cloud Cryptography Failures | Failure | Three real incident patterns: the public bucket, the over-scoped key policy, the forgotten snapshot | key policy (named), snapshot exposure (named) |
| 32 | What Post-Quantum Costs — Measure It Yourself | Artifact | A benchmark run live: handshake sizes, CPU, latency — classical beside hybrid | benchmark harness (named), latency budget (named) |

---

## 🔴 Course 3 — Advanced Cryptography: Proofs, Internals, Quantum Frontier (18)

### Module A — Structures

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 1 | Security Definitions — IND-CPA, IND-CCA, EUF-CMA | Puzzle | The games as a challenger/attacker ladder | IND-CPA, IND-CCA, EUF-CMA, adversary |
| 2 | The Random Oracle Model and Its Critics | Myth | A proof that assumes a hash is a random function | random oracle model, standard model |
| 3 | Lattices — LWE, Ring-LWE, Module-LWE | Artifact | A 2-D grid built up to the module structure of FIPS 203 | learning with errors, Ring-LWE, Module-LWE, Module-SIS |
| 4 | Hash-Based Signatures — SLH-DSA | Puzzle | One-time signatures → FORS → hypertree | one-time signature, FORS, hypertree |

### Module B — PQC internals

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 5 | ML-KEM (FIPS 203) Step by Step | Artifact | KeyGen, Encaps, Decaps and the Fujisaki–Okamoto transform | Fujisaki–Okamoto transform |
| 6 | ML-DSA (FIPS 204) — Fiat–Shamir with Aborts | Failure | Dilithium's signing loop; the rejection that forces big keys | Fiat–Shamir, rejection sampling |
| 7 | FN-DSA (FIPS 206) — Falcon and NTRU Lattices | Contrast | A compact Falcon signature beside ML-DSA | NTRU lattices, floating-point arithmetic in crypto |
| 8 | HQC — The Code-Based Backup | Myth | Error-correcting codes as a lock | code-based cryptography, Hamming distance |
| 9 | KEM Combiners — Hybrid Done Correctly | Failure | A naive concatenation that fails; a robust combiner that does not | KEM combiner, robust combiner |

### Module C — Implementation and protocol security

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 10 | Constant-Time Code and Masking | Failure | A branch that leaks; the same operation branch-free | constant time, masking |
| 11 | Known Attacks on PQC Implementations | Failure | Timing and fault attacks on Kyber/Dilithium from the literature | fault attack |
| 12 | Protocol Design Under PQC — Authentication Is the Hard Part | Puzzle | PQXDH, hybrid TLS and IKEv2 as ladders; where signatures hurt | KEM-based authenticated key exchange |

### Module D — The 2026 research and the road ahead

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 13 | Anthropic's Lattice Algorithms — A Technical Read | News | The algorithms and their cost scaling, from the papers | quantum resource estimate, cost model |
| 14 | Quantum Resource Estimates — Reading the Numbers | Myth | Alice & Bob's 2026 estimate with its hardware assumptions | logical qubit, physical qubit |
| 15 | Formal Verification and the Revised Timeline | Artifact | The Lean formalization; NIST's revised deprecation schedule | formal proof, Lean |

### Module E — Real research, real bugs

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 16 | KyberSlash — A Real Timing Bug in ML-KEM Code | Failure | The secret-dependent division in real ML-KEM code, and the patch that removed it | division timing (named), reference implementation |
| 17 | Measuring the First Post-Quantum Web | Artifact | Cloudflare and Google's deployment measurements: connection sizes, CPU cost, failed handshakes | handshake overhead, middlebox compatibility (named) |
| 18 | Reading a Cryptography Paper Like an Engineer | Artifact | One real lattice paper read end to end: claims, assumptions, and what it does not prove | security reduction (named), assumption |

---

## 🟣 Course 4 — Enterprise Post-Quantum Migration: A Bank, Step by Step (21)

For the people who own the move: CISOs, security architects, risk and compliance leads at banks
and Fortune 500 companies. Every episode follows one fictional but realistic institution —
**Meridian Bank**, 40 million customers, a mainframe, a hundred vendors and a regulator — from the
first wake-up call to a defended five-year plan. Each step is a real, citable practice, and each
episode ends by handing to the next, so the course plays as one migration, not twenty-one slideshows. Modules A to D assemble into the channel's flagship case study — **discover the estate, build the CBOM, score it, migrate it, test it, produce the evidence** — the project Meridian Bank carries from its first scan to its five-year plan.

### Module A — The mandate

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 1 | The Regulator Came to the Meeting | News | CNSA 2.0, NIST IR 8547 and the CISA roadmap side by side, with the dates a bank must answer to | compliance mandate, transition period |
| 2 | The Deadlines — and Who They Actually Bind | Timeline | NIST IR 8547's federal milestones on one chart against a bank's own roadmap, with "US federal" marked on every date | enterprise readiness, deprecation timeline (named) |
| 3 | Finding Every Key in a 100-Year-Old Bank | Tour | An inventory scan walking a real estate: mainframe jobs, S3 buckets, HSM partitions, a merger's leftovers | cryptographic bill of materials (CBOM), discovery scanner (named) |
| 4 | Which Secrets Must Move First | Timeline | Data lifetime against the quantum timeline on one chart: 30-year mortgage books, SWIFT archives, session keys | data-at-risk classification, migration priority |
| 5 | What to Ask Your Vendors | Artifact | CISA's vendor questionnaire beside a real HSM datasheet and a core-banking roadmap | vendor questionnaire, hybrid support (named) |

### Module B — The plan

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 6 | Who Owns Cryptography in a Fortune 500? | Puzzle | An org chart where the crypto-owner role is a hole: every key is someone's job and nobody's mandate | crypto owner |
| 7 | Scoring the Inventory | Artifact | The CBOM scored: data lifetime times exposure times how hard the thing is to replace | risk scoring |
| 8 | The Target Architecture — Hybrid Everywhere, Once | Tour | One diagram from the public endpoint down to the HSM partition, with the hybrid choice marked at every layer | target architecture, hybrid PKI |
| 9 | The Board Memo That Got the Budget | Artifact | The one-page memo: the inventory, three dates, one number | migration budget (named) |

### Module C — The execution

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 10 | Hybrid TLS Across the Bank | Artifact | Before and after ClientHello of the bank's public endpoints, and what broke in the middle | endpoint rollout |
| 11 | Hybrid Certificates and the CA Migration | Artifact | A hybrid certificate chain built root to leaf, then swapped under live traffic | hybrid certificate, CA migration (named) |
| 12 | ML-KEM Inside the HSM Estate | Artifact | The HSM policy screen with ML-KEM enabled, and a key re-wrap done live | key re-wrap, HSM firmware (named) |
| 13 | Thirty Years of Hardcoded Crypto | Failure | A dependency scan report: every RSA and AES call site in the codebase, ranked | hardcoded crypto, dependency scan |
| 14 | Vendors and Contracts | Artifact | One vendor's answered questionnaire, scored line by line, and the clause that was missing | right to audit (named) |
| 15 | Chaos Day for Cryptography | Timeline | The rollback-gated test plan, run against a staging core-banking stack | rollback gate, crypto-agility drill (named) |
| 16 | The Protocols Left Behind — SSH, IPsec and Email | Tour | An OpenSSH hybrid key-exchange config, a WireGuard handshake and a PGP message: what is quantum-safe today | SSH hybrid KEX (named), PQC in email (named) |
| 17 | Agility as Automation | Artifact | The pipeline that swaps an algorithm behind a feature flag while monitoring watches what is still in use | agility automation, feature flag (named) |

### Module D — Living with it

| # | Title | Hook | On-screen artifact | Introduces |
|---|---|---|---|---|
| 18 | What the CISO Sees Monthly | Artifact | The migration dashboard: percent hybrid endpoints, CBOM deltas, vendor status, one red line | migration KPI |
| 19 | Audit Day | Artifact | The evidence pack an auditor accepts, page by page | evidence pack |
| 20 | Q-Day Minus One | Failure | A tabletop exercise: a CRQC is announced, and Meridian's first 48 hours | tabletop exercise (named), break-glass plan (named) |
| 21 | Capstone — Meridian Bank's Five-Year Plan | Timeline | The whole migration on one page, every step cited to a source | migration roadmap |

---

## Glossary — term → first episode

Rule 1 and rule 2 (see `README.md`) are checked against this table. The research pass adds a row
whenever an episode introduces a term; the review pass rejects any script that uses a term before its
row's episode or without a row.

| Term | First episode |
|---|---|
| threat model, data at rest, data in transit | C1 · 0 |
| cryptography (named), encryption (named), http (named), TLS (named), HTTPS (named) — the course's title word, the law's own word, and the names inside a web address; not taught | C1 · 0 |
| cryptography, plaintext, ciphertext, key, encryption, decryption | C1 · 1 |
| AES (named), CBC (named), PBKDF2 (named) — appear only inside the `openssl enc` command line; not taught | C1 · 1 |
| OpenSSL (named) — the tool that runs the `openssl` command; spoken once, not taught | C1 · 1 |
| algorithm, Kerckhoffs's principle, security through obscurity, NIST, FIPS | C1 · 2 |
| cipher, block cipher, mode of operation, CBC, GCM, nonce, IV, padding | C1 · 3 |
| symmetric encryption, public-key encryption, public key, private key | C1 · 4 |
| hash function, digest, collision, encoding, base64 | C1 · 5 |
| confidentiality, integrity, authenticity, non-repudiation, MAC, digital signature | C1 · 6 |
| AES, key length, rounds | C1 · 7 |
| SHA-1, SHA-2, SHA-3, collision attack, broken | C1 · 8 |
| HMAC | C1 · 9 |
| RSA, prime, modulus, key size, OAEP | C1 · 10 |
| elliptic curve, ECDH, ECDSA, Ed25519, security level | C1 · 11 |
| key exchange, Diffie–Hellman, shared secret, forward secrecy | C1 · 12 |
| sign, verify, key pair | C1 · 13 |
| hybrid encryption, key derivation (KDF), session key | C1 · 14 |
| certificate, X.509, certificate authority, root, chain of trust, subject name | C1 · 15 |
| TLS, handshake, cipher suite, certificate verification | C1 · 16 |
| salt, key stretching, Argon2, bcrypt, pepper | C1 · 17 |
| end-to-end encryption, ratchet, metadata | C1 · 18 |
| full-disk encryption, data protection | C1 · 19 |
| random number generator, CSPRNG, seed, entropy | C1 · 20 |
| WPA2, WPA3, passphrase | C1 · 21 |
| code signing, notarization | C1 · 22 |
| VPN, tunnel, WireGuard | C1 · 23 |
| tokenization, PCI DSS | C1 · 24 |
| vulnerability, implementation vs algorithm, padding oracle, side channel | C1 · 25 |
| qubit, superposition, quantum computer | C1 · 26 |
| Shor's algorithm, Grover's algorithm, period-finding | C1 · 27 |
| harvest-now-decrypt-later, cryptographically relevant quantum computer, Q-day | C1 · 28 |
| post-quantum cryptography, KEM, ML-KEM, ML-DSA, SLH-DSA, FN-DSA, HQC | C1 · 29 |
| lattice, learning with errors (intuition), module (intuition) | C1 · 30 |
| hybrid mode, PQ/T hybrid, combiner | C1 · 31 |
| cryptanalysis, AI-assisted cryptanalysis, deprecation | C1 · 32 |
| deprecated, disallowed, CNSA 2.0, migration | C1 · 33 |
| PQXDH, PQ3, sntrup761 | C1 · 34 |
| liboqs, OpenSSL CLI, Python cryptography | C2 · 1 |
| AEAD, associated data, nonce misuse | C2 · 2 |
| HKDF, KDF parameters | C2 · 3 |
| PKCS#1 v1.5, PSS | C2 · 4 |
| PEM, DER | C2 · 5 |
| extensions, subject alternative name, key usage, revocation | C2 · 6 |
| ClientHello, key share, 0-RTT | C2 · 7 |
| TLS 1.2 (named), downgrade attack (named) | C2 · 8 |
| ACME, domain validation challenge | C2 · 9 |
| host key, known_hosts | C2 · 10 |
| JWT, JWS, HS256, RS256 | C2 · 11 |
| Argon2 parameters, rate limiting | C2 · 12 |
| padding oracle attack | C2 · 13 |
| keystream reuse, two-time pad | C2 · 14 |
| PRNG state | C2 · 15 |
| timing side channel, constant time | C2 · 16 |
| cryptographic inventory | C2 · 17 |
| X25519MLKEM768, key share size | C2 · 18 |
| encapsulation, decapsulation, parameter sets | C2 · 19 |
| ML-DSA-44/65/87 | C2 · 20 |
| KMS, HSM, key lifecycle | C2 · 21 |
| migration plan, data lifetime | C2 · 22 |
| cryptographic agility | C2 · 23 |
| HSTS, cipher suite policy | C2 · 24 |
| negotiated group, rollout telemetry | C2 · 25 |
| trust store, root expiry | C2 · 26 |
| X3DH, initial handshake | C2 · 27 |
| key compromise, incident response | C2 · 28 |
| certificate pinning | C2 · 29 |
| secrets manager, vault | C2 · 30 |
| key policy, snapshot exposure | C2 · 31 |
| benchmark harness, latency budget | C2 · 32 |
| IND-CPA, IND-CCA, EUF-CMA, adversary | C3 · 1 |
| random oracle model, standard model | C3 · 2 |
| learning with errors (formal), Ring-LWE, Module-LWE, Module-SIS | C3 · 3 |
| one-time signature, FORS, hypertree | C3 · 4 |
| Fujisaki–Okamoto transform | C3 · 5 |
| Fiat–Shamir, rejection sampling | C3 · 6 |
| NTRU lattices, floating-point arithmetic in crypto | C3 · 7 |
| code-based cryptography, Hamming distance | C3 · 8 |
| KEM combiner, robust combiner | C3 · 9 |
| masking | C3 · 10 |
| fault attack | C3 · 11 |
| KEM-based authenticated key exchange | C3 · 12 |
| quantum resource estimate, cost model | C3 · 13 |
| logical qubit, physical qubit | C3 · 14 |
| formal proof, Lean | C3 · 15 |
| division timing, reference implementation | C3 · 16 |
| handshake overhead, middlebox compatibility | C3 · 17 |
| security reduction, assumption | C3 · 18 |
| compliance mandate, transition period | C4 · 1 |
| cryptographic bill of materials (CBOM), discovery scanner | C4 · 3 |
| data-at-risk classification, migration priority | C4 · 4 |
| vendor questionnaire, hybrid support | C4 · 5 |
| crypto owner | C4 · 6 |
| risk scoring | C4 · 7 |
| target architecture, hybrid PKI | C4 · 8 |
| migration budget | C4 · 9 |
| endpoint rollout | C4 · 10 |
| hybrid certificate, CA migration | C4 · 11 |
| key re-wrap, HSM firmware | C4 · 12 |
| hardcoded crypto, dependency scan | C4 · 13 |
| right to audit | C4 · 14 |
| rollback gate, crypto-agility drill | C4 · 15 |
| migration KPI | C4 · 18 |
| evidence pack | C4 · 19 |
| tabletop exercise, break-glass plan | C4 · 20 |
| migration roadmap | C4 · 21 |
| enterprise readiness, deprecation timeline | C4 · 2 |
| SSH hybrid KEX, PQC in email | C4 · 16 |
| agility automation, feature flag | C4 · 17 |

---

## Primary sources the curriculum stands on

- **NIST / CSRC:** FIPS 197, 180-4, 202, 186-5, 198-1, 203, 204, 205; FN-DSA (FIPS 206, draft);
  HQC selection (Mar 2025); NIST IR 8547 (final, 27 Oct 2026); NIST statement (3 Dec 2026);
  NIST crypto-standards history (SHA-1 collision → SHA-3).
- **IETF:** RFC 10024 (Aug 2026, Proposed Standard); RFC 9954 (hybrid key exchange in TLS 1.3).
- **NSA / CISA / ONCD:** joint statement (2 Dec 2026); NSA CSA "Immediate Actions"; CISA
  Quantum-Readiness roadmap.
- **Google:** PQC migration timeline (25 Mar 2026); Cloud CISO guidance (4 Dec 2026); Chrome PQC.
- **Cloudflare:** Project Quantum Leap (3 Dec 2026); "Post-quantum cryptography is still safe";
  CryptoLabe.
- **Anthropic:** cryptanalysis research posts; joint statement (2 Dec 2026).
- **Deployments and incidents:** Chromium post-quantum TLS announcement; Signal PQXDH specification; Cloudflare–Google hybrid TLS measurements; KyberSlash disclosures (2023–24); the 2020 AddTrust root expiry post-mortems; CISA post-quantum vendor questionnaire; UK NCSC migration guidance.
- **YouTube:** monetization policy 1311392 — a series is allowed when each video has a distinct
  focus; templated or interchangeable videos are not.
