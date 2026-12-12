# Approved Learning Source Library — Cryptography and PQC

The preferred research library for the six-level programme (adopted 2026-12-13, extending the
2026-12-12 list). The research pass (`technical-research-and-fact-checking`) starts here: pick the
**explanation** by the episode's level, then verify every core claim against an official standard
or primary document. This file lists resources; the evidence order, the claim ledger and the exact
links used stay in `build/<ep>/sources.md`.

**Two questions, two different sources.** A teaching source is chosen because it explains well at
the learner's level. A verification source is chosen because it is authoritative. They are not the
same ranking, and a beginner-friendly explainer never becomes the sole support for a protocol or
cryptographic claim.

## Level 1 — Beginner · Cryptography Fundamentals

| Source | Use it for | Link |
|---|---|---|
| Khan Academy — Cryptography | Absolute-beginner explanations, Caesar cipher, XOR, one-time pad, modular arithmetic, RSA, Diffie–Hellman | https://www.khanacademy.org/computing/computer-science/cryptography |
| CrypTool-Online | Interactive ciphers, RSA, XOR, Enigma, cryptanalysis — demonstrations to show, not just describe | https://cryptool.org/en/cto/ |
| Computerphile | How to explain a technical idea with drawings and a story; RSA, Diffie–Hellman, hashing, security concepts | https://www.youtube.com/@Computerphile |
| Cloudflare Learning Center | Plain-language explanations of encryption, TLS, HTTPS, public keys, hashing and Internet security | https://www.cloudflare.com/learning/ |

## Level 2 — Beginner to Intermediate · Public-Key Cryptography

| Source | Use it for | Link |
|---|---|---|
| Khan Academy — Modern cryptography | The key-sharing problem, discrete logarithm, RSA and Diffie–Hellman at first-principles depth | https://www.khanacademy.org/computing/computer-science/cryptography/modern-crypt |
| CrypTool-Online | Visual RSA, key exchange, signatures and cryptanalysis demonstrations | https://cryptool.org/en/cto/ |
| Computerphile | Elliptic curves, RSA, Diffie–Hellman, signatures and certificates explained visually | https://www.youtube.com/@Computerphile |
| Cloudflare Learning Center — TLS and certificates | Certificate, chain of trust, HTTPS and the padlock | https://www.cloudflare.com/learning/ssl/ |
| CryptoHack — Introduction | Encoding, XOR, modular arithmetic and the first public-key challenges | https://cryptohack.org/courses/ |
| Python cryptography documentation | First practical encryption, hashing and signature examples | https://cryptography.io/en/latest/ |

## Level 3 — Intermediate · Cryptographic Engineering

| Source | Use it for | Link |
|---|---|---|
| CryptoHack — courses | AES, RSA, Diffie–Hellman, elliptic curves and implementation challenges | https://cryptohack.org/courses/ |
| OpenSSL documentation | Commands for encryption, certificates, TLS, keys and signatures | https://docs.openssl.org/ |
| Python cryptography documentation | Implementing encryption, hashing, KDFs and signatures | https://cryptography.io/en/latest/ |
| Cloudflare Learning Center and Engineering blog | TLS, certificates, PKI, key management and real deployments | https://www.cloudflare.com/learning/ · https://blog.cloudflare.com/ |
| OWASP — Secrets Management | Secrets in code, vaults and secret scanning | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html |
| NIST SP 800-57 | Key management and the key lifecycle | https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final |

## Level 4 — PQC Foundations · Understanding the Quantum Threat

| Source | Use it for | Link |
|---|---|---|
| IBM Quantum Learning | Qubits, superposition, measurement, gates, circuits and the limits of today's machines | https://learning.quantum.ibm.com/ |
| 3Blue1Brown | Visual intuition for linear algebra, probability and quantum mechanics | https://www.3blue1brown.com/ |
| NIST PQC project | The real threat, the standardisation process, the algorithms and migration motivation | https://csrc.nist.gov/projects/post-quantum-cryptography |
| PQC Learning Lab | The 13-module interactive beginner-to-advanced PQC course named in the programme brief; confirm its current URL before first use and cite nothing until the page opens | — |
| PQC Today | A large interactive PQC library with beginner, role-based and advanced modules | https://www.pqctoday.com/learn |
| UMBC PQC Teaching Module | University lecture slides, exercises and an edX introduction | https://est.umbc.edu/teaching/pqc-teaching-module |

## Level 5 — Advanced PQC · Post-Quantum Algorithms

| Source | Use it for | Link |
|---|---|---|
| Cloudflare — beginner's guide to lattice cryptography | A visual, engineering-oriented route from matrices to LWE and lattices | https://blog.cloudflare.com/lattice-crypto-primer/ |
| PQC Learn | Gentle mathematics, LWE, Module-LWE, lattices, KEMs and guided family tracks | https://github.com/Post-Quantum-Cryptography-PQC/learning |
| UMBC PQC Teaching Module | University-level explanations and exercises | https://est.umbc.edu/teaching/pqc-teaching-module |
| CrypTool | Interactive cryptographic experiments, including PQC-related components | https://cryptool.org/en/cto/ |
| NIST FIPS 203 | ML-KEM: key generation, encapsulation, decapsulation and parameter sets | https://csrc.nist.gov/pubs/fips/203/final |
| NIST FIPS 204 | ML-DSA: signing, verification, rejection sampling and parameter sets | https://csrc.nist.gov/pubs/fips/204/final |
| NIST FIPS 205 | SLH-DSA: hash-based signatures, FORS and the hypertree | https://csrc.nist.gov/pubs/fips/205/final |
| Open Quantum Safe | liboqs, providers and practical PQC experiments | https://openquantumsafe.org/ |
| CryptoHack — lattice challenges | Practical lattice and LWE puzzles after the concepts are taught | https://cryptohack.org/challenges/ |
| IACR Cryptology ePrint Archive | Advanced research only, after the fundamentals are secure | https://eprint.iacr.org/ |

## Level 6 — Advanced Engineering · Real-World PQC Implementation and Migration

| Source | Use it for | Link |
|---|---|---|
| Cloudflare Engineering | Hybrid PQC TLS deployment, rollouts, telemetry and operational lessons | https://blog.cloudflare.com/ |
| Google Developers and Chromium | PQC experiments, Chrome rollout and protocol design notes | https://developers.google.com/ · https://www.chromium.org/ |
| UK NCSC | Enterprise PQC migration strategy and risk-led planning | https://www.ncsc.gov.uk/ |
| CISA | Quantum-readiness guidance, inventory and migration playbooks | https://www.cisa.gov/ |
| NSA — CNSA 2.0 | National-security deadlines and algorithm requirements | https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/3148990/nsa-releases-future-quantum-resistant-qr-algorithm-requirements-for-national-se/ |
| RFC Editor | Actual protocol specifications: TLS 1.3, hybrid key exchange, PKI, SSH | https://www.rfc-editor.org/ |
| NIST IR 8547 | The transition plan and deprecation schedule (draft; label it) | https://csrc.nist.gov/pubs/ir/8547/ipd |
| NIST SP 1800-38 | Migration to PQC: preliminary draft guidance (label it) | https://csrc.nist.gov/pubs/sp/1800/38/ipd |

## The five to reach for first

Do not drown an episode in twenty sources. Start with these five, in this order:

1. **Khan Academy** — the beginner explanation.
2. **CrypTool** — the visual, interactive demonstration.
3. **PQC Learning Lab / PQC Today** — the complete PQC learning journey.
4. **PQC Learn** — the PQC mathematics in gradual steps.
5. **NIST** — the final technical verification.

The rest of the library is used when the episode needs it, not mechanically.

## Verification map — the standard behind each topic

| Topic | Verify against |
|---|---|
| Symmetric encryption, AES, modes, padding | FIPS 197; NIST SP 800-38A; NIST SP 800-38D |
| Hashing, SHA-1, SHA-2, SHA-3 | FIPS 180-4; FIPS 202; NIST SP 800-131A |
| HMAC, KDF, password hashing | FIPS 198-1; RFC 5869; NIST SP 800-132; NIST SP 800-63B; RFC 9106 |
| RSA, OAEP, PSS | RFC 8017; NIST SP 800-56B Rev. 2; FIPS 186-5 |
| Elliptic curves, Diffie–Hellman, signatures | FIPS 186-5; NIST SP 800-56A Rev. 3; RFC 7748; RFC 8032 |
| Certificates, PKI, revocation | RFC 5280; RFC 6960; the CA/Browser Forum requirements |
| TLS, HTTPS, QUIC, SSH | RFC 8446; RFC 5246; RFC 9000; RFC 9001; RFC 4253 |
| Key management, KMS, HSM | NIST SP 800-57 Part 1 Rev. 5 |
| Quantum threat, PQC standards | NIST FIPS 203/204/205; NIST IR 8547 (draft, labelled); NSA CNSA 2.0; CISA and NCSC guidance |
| Lattices, LWE, Module-LWE | FIPS 203/204; the cited research papers (primary research) |
| Hybrid key exchange, PQC in TLS | RFC 10024 (label draft status if not final); RFC 8446; NIST SP 800-56C Rev. 2 |
| Code-based cryptography, HQC | The HQC specification and NIST's selection announcement (status labelled) |
| Implementation security | The cited attack papers; the implementation's constant-time documentation and advisories |

## Source selection rules

1. Choose beginner-friendly material first for introductory episodes.
2. Prefer diagrams, animations, interactive tools and practical demonstrations.
3. Use university materials as supplementary explanations.
4. Use official standards to verify technical accuracy.
5. Use research papers for advanced episodes, not as the default beginner teaching material.
6. Do not copy another educator's video script, diagrams or presentation.
7. Check licensing before reproducing educational material.
8. Verify that sources are current before using them.
9. Maintain source links in the episode's research document (`build/<ep>/sources.md`).
10. If a concept cannot be explained simply without losing accuracy, research it further before
    scripting.

## Honesty notes

- Vendor reporting is labelled **vendor-reported**: Cloudflare, Google, Apple and Microsoft
  describe their own deployments, not an independent audit.
- A draft or preliminary document is labelled **draft** or **preliminary**: NIST IR 8547 and
  NIST SP 1800-38 are guidance in progress, not final standards.
- FN-DSA and HQC are **selected or in development**, not final standards, as of 2026.
- A page that cannot be opened is a claim not made. List it under unverified items in
  `sources.md`; never cite a search-result snippet as the source.
- Search is free and keyless only (`AGENTS.md`).
