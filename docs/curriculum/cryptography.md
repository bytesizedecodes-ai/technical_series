# Cryptography and Post-Quantum Cryptography — Six-Level Programme

139 episodes in six progressive levels, from a learner's first look at the problem to a defended
enterprise migration plan. **Each episode teaches one idea**, in plain language, following the
seven-move method and nine-step progression in `README.md`, and takes only as long as that idea
needs — usually about six minutes. A topic that would ask the learner to hold two ideas is split
into two episodes.

Every row names the episodes and the arithmetic it builds on (*Needs*) and where the episode's
research starts: a source from the approved library to learn from, and a standard that verifies
(`source-library.md`). The short reference `C1 · 4` means **Course 1 (Level 1), episode 4** —
the production pipeline calls each level a course.

Totals: Level 1 · 27, Level 2 · 18, Level 3 · 33, Level 4 · 16, Level 5 · 22, Level 6 · 23 —
139 episodes.

The rows are a chain: each episode closes by handing to the next one, so the playlist plays as one
continuing story. The glossary at the end is written from the *Introduces* column and is the
source of truth for the term rules (`README.md` §1.5). `prerequisite-audit.md` records how this
slate was derived from the earlier 106-episode backlog, what was split, what was added and which
gaps were found.

| Column | Holds |
|---|---|
| Hook | One of the eight hooks in `README.md` §3 |
| On-screen artifact | The real thing on screen: a command run, a document cited, a capture taken |
| Introduces | The terms this episode introduces; `(named)` marks a term that is only heard here and taught in a later episode |
| Needs | Earlier episodes (bare numbers are in the same course) and, where it first arises, the arithmetic the episode teaches |
| Sources | *Learn:* where the research starts, from the approved library · *Verify:* the standard or primary document that checks it |

---

## Course 1 — Level 1 · Beginner — Cryptography Fundamentals (27)

For everyone, including people with no mathematics or IT background. Every command is shown and every
word is explained before it is used. Episodes 1–4 state the problem and the first locks, 5–10 open a
modern block cipher, 11–17 add the second job — proving a message has not changed — and 18–27 show
the algorithms inside things used every day.

### Module A — The problem and the first locks

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 1 | Who Can Read Your Data? — The Problem, Before Any Math | Puzzle | A login page, a bank transfer and a cloud bucket, each marked readable or unreadable for an attacker sitting on the network | threat model, data at rest, data in transit, HTTPS (named), cryptography (named), encryption (named) | nothing before it | Learn: Cloudflare Learning Center · Verify: NIST SP 800-12 Rev. 1 |
| 2 | What Is Cryptography? — Locking a Message in Plain Sight | Artifact | A sentence encrypted with one OpenSSL command; the ciphertext file beside the original | cryptography, plaintext, ciphertext, key, encryption, decryption, OpenSSL (named), AES (named), CBC (named), PBKDF2 (named) | 1 · maths: bits, bytes and binary | Learn: Khan Academy, Cloudflare Learning Center · Verify: FIPS 140-3 (its glossary) |
| 3 | Caesar's Cipher — A Lock Anyone Can Pick | Failure | A Caesar-shifted message decoded by hand in seconds; a letter-frequency chart beside it | substitution cipher, Caesar cipher, shift, frequency analysis (named) | 2 · maths: letters and modular wraparound | Learn: Khan Academy, CrypTool Online · Verify: worked out on screen (arithmetic, no standard needed) |
| 4 | The Secret That Isn't Secret — Kerckhoffs's Principle | Myth | FIPS 197, free for anyone to read | algorithm, Kerckhoffs's principle, security through obscurity, NIST, FIPS, key length (named) | 2, 3 | Learn: Cloudflare Learning Center, Computerphile · Verify: FIPS 197 itself |

### Module B — How a cipher works

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 5 | Blocks — What a Block Cipher Does with Sixteen Bytes | Artifact | One 16-byte block going into AES and 16 bytes coming out; the same block and key giving the same output | cipher, block cipher, AES | 2, 4 | Learn: Computerphile, CrypTool Online · Verify: FIPS 197 |
| 6 | The Same Block, the Same Output — Why Patterns Leak | Failure | A black-and-white picture encrypted one block at a time; its outline still visible in the ciphertext | ECB (named), deterministic | 5 | Learn: CrypTool Online, Computerphile · Verify: NIST SP 800-38A |
| 7 | XOR — The Operation That Locks and Unlocks | Puzzle | Two bytes XORed on screen, then XORed again to give the first one back | XOR, one-time pad (named) | 2 · maths: XOR | Learn: Khan Academy, Computerphile · Verify: worked out on screen (arithmetic, no standard needed) |
| 8 | Modes — Chaining Blocks with CBC | Contrast | The same file encrypted with and without chaining: a visible pattern beside pure noise | mode of operation, CBC, IV | 5, 6, 7 | Learn: CrypTool Online, Khan Academy · Verify: NIST SP 800-38A |
| 9 | Counting Blocks — CTR Mode and the Nonce | Artifact | A counter encrypted into a keystream, then XORed with the plaintext | keystream, nonce, CTR (named) | 7, 8 | Learn: Computerphile, CrypTool Online · Verify: NIST SP 800-38A |
| 10 | Padding — Filling the Last Block | Puzzle | A 25-byte sentence padded to two full blocks; the padding bytes visible in a hex dump | padding | 5, 8 | Learn: Khan Academy, Computerphile · Verify: NIST SP 800-38A; RFC 5652 (the padding bytes) |

### Module C — The second job: fingerprints and seals

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 11 | The Four Jobs — What Cryptography Is Really For | Puzzle | A 4×4 matrix of jobs and the tools that do them | confidentiality, integrity, authenticity, non-repudiation, MAC (named), digital signature (named) | 2 | Learn: Cloudflare Learning Center · Verify: NIST SP 800-12 Rev. 1; FIPS 140-3 (its glossary) |
| 12 | Hashing — A Fingerprint for Data | Contrast | `sha256sum` of a file; one letter changed, a completely different digest | hash function, digest, SHA-256 (named) | 2 | Learn: Khan Academy, Computerphile · Verify: FIPS 180-4 |
| 13 | Collisions — Two Files, One Fingerprint | Puzzle | A room of people asked their birthdays; the count at which two match, plotted | collision, collision resistance | 12 · maths: probability intuition | Learn: 3Blue1Brown, Khan Academy · Verify: FIPS 180-4 (what it demands of a hash) |
| 14 | SHA-1 Died — What "Broken" Means for a Hash | Failure | NIST's own account of the SHA-1 collision: two different PDFs, one fingerprint | SHA-1, SHA-2, SHA-3, collision attack, broken | 13 | Learn: Computerphile · Verify: NIST SP 800-131A; FIPS 202 |
| 15 | Encoding Is Not Encryption — Base64 and Friends | Myth | `base64` of a file, decoded back with one command and no key | encoding, base64 | 2 · maths: powers of two | Learn: Cloudflare Learning Center, Khan Academy · Verify: RFC 4648 |
| 16 | HMAC — Proving You Hold a Key Without Showing It | Puzzle | A cloud API request signed with HMAC-SHA256; the server computing the same code | HMAC, MAC, message authentication code | 11, 12 | Learn: Cloudflare Learning Center, Khan Academy · Verify: FIPS 198-1 |
| 17 | Seal and Lock Together — Authenticated Encryption | Failure | A tampered ciphertext that decrypts without complaint, and the same tampering rejected under GCM | authenticated encryption, GCM, AEAD (named), authentication tag | 8, 9, 16 | Learn: Cloudflare Learning Center, CrypTool Online · Verify: NIST SP 800-38D |

### Module D — The algorithms met everywhere

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 18 | Symmetric Encryption — One Key on Both Sides | Contrast | The same key locking a file and unlocking it; one key file, two ends | symmetric encryption | 5, 8, 17 | Learn: Cloudflare Learning Center, Khan Academy · Verify: FIPS 197 (its glossary); NIST SP 800-57 Part 1 Rev. 5 |
| 19 | AES — The Cipher That Protects Everything | Tour | Wi-Fi security settings, FileVault and the browser's cipher line; FIPS 197's round function | key length, rounds | 5, 18 · maths: key-size intuition | Learn: Computerphile, CrypTool Online · Verify: FIPS 197 |
| 20 | Random Numbers — The Weak Link | Failure | Two keys generated, one from a good source and one from a predictable one; the predictable one reproduced | random number generator, CSPRNG, seed, entropy | 2, 9 | Learn: Computerphile, Cloudflare Learning Center · Verify: NIST SP 800-90A Rev. 1 |
| 21 | From Password to Key — Key Derivation | Contrast | A weak password used as a key directly, and the same password stretched by a KDF; the time each takes to test | key derivation, KDF, PBKDF2, salt | 12, 20 | Learn: Cloudflare Learning Center, Khan Academy · Verify: NIST SP 800-132; RFC 8018 |
| 22 | Passwords — Why Websites Never Store Them | Myth | An Argon2 hash with its parameters and salt; a database row that holds no password | password hashing, key stretching, Argon2, bcrypt | 13, 21 | Learn: Cloudflare Learning Center, Khan Academy · Verify: NIST SP 800-63B; RFC 9106 |

### Module E — Everyday applications, understood

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 23 | Messages Only You Two Can Read — End-to-End Encryption on Your Phone | Tour | A message leaving one phone and arriving on another; the server in the middle holding ciphertext it cannot read | end-to-end encryption, message key (named), Signal protocol (named) | 16, 17, 18 | Learn: Cloudflare Learning Center, Computerphile · Verify: the Signal protocol specification (primary specification, labelled) |
| 24 | Full-Disk Encryption — FileVault and Your Phone | Tour | FileVault being switched on; the phone's data-protection settings | full-disk encryption, data protection | 17, 20 | Learn: Computerphile · Verify: Apple and Android documentation (vendor documentation, labelled) |
| 25 | The Browser Padlock — What HTTPS Gives You | Tour | Clicking the padlock: the certificate viewer and the cipher line | TLS (named), certificate (named), cipher suite (named) | 11, 16, 17 | Learn: Cloudflare Learning Center · Verify: RFC 8446 |
| 26 | The Card Payment — Cryptography You Never See | Tour | One payment traced end to end: the encrypted connection, the token that replaces the card number, the bank's answer | payment token, tokenization, PCI DSS (named) | 17, 20, 25 | Learn: Cloudflare Learning Center, vendor documentation · Verify: the PCI DSS standard and EMV specifications (primary industry documents, labelled) |
| 27 | Software Updates — Why Your Phone Trusts Them | Tour | `codesign -v` verifying a real app, and the update manifest it checks | code signing, notarization (named), verify (named) | 12, 16 | Learn: Computerphile, Cloudflare Learning Center · Verify: FIPS 186-5; platform documentation (vendor documentation, labelled) |

---

## Course 2 — Level 2 · Beginner to Intermediate — Public-Key Cryptography (18)

For anyone who finished Level 1. The arithmetic the locks need — clock arithmetic, primes, powers —
is taught here, in small numbers, before it is used. Episodes 1–2 state the problem and the two-key
idea, 3–5 supply the arithmetic, 6–15 open the locks, and 16–18 bind a name to a key and hand the
viewer HTTPS.

### Module A — The sharing problem

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 1 | Two Strangers, One Public Channel — The Key-Sharing Problem | Puzzle | Two terminals exchanging a file, and the key that had to reach both beforehand | key distribution problem | C1 · 16 | Learn: Khan Academy, Computerphile · Verify: NIST SP 800-57 Part 1 Rev. 5 |
| 2 | Two Keys — Public and Private | Contrast | A 32-byte AES key beside a public key anyone may copy and the private key that never leaves its owner | public-key encryption, public key, private key, key pair, asymmetric cryptography | 1 | Learn: Khan Academy, Cloudflare Learning Center · Verify: FIPS 140-3 (its glossary); FIPS 186-5 |

### Module B — The arithmetic behind the locks

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 3 | Clock Arithmetic — Remainders Everywhere | Tour | A clock face where 10 plus 5 is 3; the same wrap-around on a 7-day week | modulus, remainder, modular arithmetic | 2 · maths: modular arithmetic | Learn: Khan Academy · Verify: worked out on screen (arithmetic, no standard needed) |
| 4 | Primes and Factoring — Easy One Way, Hard the Other | Contrast | Two small primes multiplied in an instant; the product factored by trial division, step by step | prime, factoring | 3 · maths: primes and factoring | Learn: Khan Academy · Verify: worked out on screen (arithmetic, no standard needed) |
| 5 | Powers and Patterns — Exponents and the Discrete Logarithm | Puzzle | The paint-mixing picture, then small numbers raised to a power on a clock: easy forward, hard backward | exponent, discrete logarithm, one-way function | 3, 4 · maths: exponents and the discrete logarithm | Learn: Khan Academy, Computerphile · Verify: worked out on screen (arithmetic, no standard needed) |

### Module C — RSA

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 6 | RSA — Factoring as a Lock | Puzzle | A toy RSA with small primes worked by hand; then a 2048-bit key pair generated live | RSA, key size | 4, 5 | Learn: Khan Academy, Computerphile · Verify: FIPS 186-5; NIST SP 800-56B Rev. 2 |
| 7 | Padding — Why RSA Never Encrypts a Bare Message | Failure | Textbook RSA encrypting a small number, which anyone can bend; the same message under OAEP | OAEP | 6, C1 · 10 | Learn: Computerphile, CryptoHack · Verify: RFC 8017 |

### Module D — Elliptic curves and key exchange

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 8 | Elliptic Curves — The Point-Hopping Game | Myth | A curve of points on screen; hops that are quick forward and far too many to undo | elliptic curve | 5 · maths: points and lines on a graph | Learn: Computerphile, Cloudflare Learning Center · Verify: FIPS 186-5 |
| 9 | Diffie–Hellman — Two Strangers Share a Secret in Public | Puzzle | A real X25519 exchange: two public values, one shared secret | key exchange, Diffie–Hellman, shared secret, ECDH, X25519 | 5, 8 | Learn: Khan Academy, Computerphile · Verify: NIST SP 800-56A Rev. 3; RFC 7748 |
| 10 | Forward Secrecy — Keys That Expire with Every Session | Failure | A recorded session, and a stolen long-term key that still cannot decrypt it | forward secrecy, session key, ephemeral key | 9 | Learn: Cloudflare Learning Center, Cloudflare Engineering · Verify: RFC 8446 (TLS 1.3 always uses ephemeral keys) |
| 11 | Key Size and Security Level — Why 128 Bits Is the Benchmark | Contrast | A table of matching strengths: an AES-128 key, a 3072-bit RSA key, a 256-bit elliptic-curve key | security level, brute force | 6, 8, C1 · 19 | Learn: Cloudflare Learning Center · Verify: NIST SP 800-57 Part 1 Rev. 5 |

### Module E — Signatures, and the hand-off back

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 12 | Digital Signatures — What a Signature Actually Proves | Artifact | Ed25519 sign and verify in the terminal; verification failing after one byte changes | digital signature, sign, verify, Ed25519 (named) | 9, C1 · 11, C1 · 12 | Learn: Cloudflare Learning Center, Khan Academy · Verify: FIPS 186-5; RFC 8032 |
| 13 | The Signature Families — RSA, ECDSA and Ed25519 | Contrast | The same document signed three ways; the signature sizes side by side | ECDSA, EdDSA, Ed25519, RSA-PSS | 6, 8, 12 | Learn: Computerphile, CryptoHack · Verify: FIPS 186-5; RFC 8032 |
| 14 | Hybrid Encryption — How Asymmetric Hands Off to Symmetric | Artifact | The recipe every protocol uses, then a real handshake summary | hybrid encryption | 2, 9, 10 | Learn: Cloudflare Learning Center, Cloudflare Engineering · Verify: RFC 8446 (TLS uses the recipe) |
| 15 | From Shared Secret to Key — Key Derivation in Protocols | Artifact | One shared secret becoming separate keys for encryption and for checking integrity | HKDF | 9, C1 · 21 | Learn: Cloudflare Engineering, Python cryptography docs · Verify: RFC 5869 |

### Module F — Certificates, PKI and HTTPS

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 16 | Certificates — A Name Bound to a Public Key | Tour | Clicking the padlock; `openssl x509 -text` on the site's certificate | certificate, X.509, subject name, certificate authority, CA (named) | 12, C1 · 25 | Learn: Cloudflare Learning Center, OpenSSL docs · Verify: RFC 5280 |
| 17 | The Chain of Trust — Who Vouches for Whom | Puzzle | The path from the site's certificate to an intermediate and up to a root in the browser's store | chain of trust, root certificate, intermediate certificate, trust store, PKI | 16 | Learn: Cloudflare Learning Center · Verify: RFC 5280 |
| 18 | HTTPS — What the Padlock Actually Checks | Tour | The browser's connection panel beside the TLS handshake summary: certificate, key exchange, cipher | TLS, handshake, cipher suite, certificate verification | 14, 16, 17, C1 · 25 | Learn: Cloudflare Learning Center, Cloudflare Engineering · Verify: RFC 8446; RFC 5280 |

---

## Course 3 — Level 3 · Intermediate — Cryptographic Engineering (33)

For people who work in IT, development or operations — and for anyone who finished Levels 1–2.
It assumes comfort in a terminal and nothing else. Episodes 1–6 open the certificate and the TLS
handshake, 7–13 cover the protocols an engineer meets, 14–21 build it correctly in code, 22–27
watch it break, and 28–33 run it in production and keep it changeable.

### Module A — Trust on the web, inside

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 1 | X.509 From the Inside — Every Field and Extension | Artifact | Every field of a real certificate: version, serial number, issuer, validity, extensions | X.509 extensions, subject alternative name, key usage, basic constraints | C2 · 16 | Learn: OpenSSL docs, CryptoHack · Verify: RFC 5280 |
| 2 | The TLS 1.3 Handshake — Message by Message | Artifact | The handshake message by message from a real capture | key share, ClientHello, ServerHello, transcript hash (named) | C2 · 9, C2 · 12, C2 · 14, C2 · 18 | Learn: Cloudflare Learning Center, Cloudflare Engineering · Verify: RFC 8446 |
| 3 | TLS 1.2 vs 1.3 — Why the Old Version Had to Go | Contrast | The two handshakes side by side in one capture | TLS 1.2, downgrade attack | 2 | Learn: Cloudflare Engineering, OpenSSL docs · Verify: RFC 5246; RFC 8446 |
| 4 | Let's Encrypt — Certificates for Everyone | Puzzle | An ACME order: challenge, issuance, renewal | ACME, domain validation challenge, certificate order (named) | 1, 2 | Learn: Cloudflare Engineering · Verify: RFC 8555 |
| 5 | Revocation and Expiry — When a Certificate Stops Being Trusted | Failure | The 2020 AddTrust root expiry: a site that worked at noon and failed at 12:01 | revocation, CRL (named), OCSP (named), root expiry | 1 | Learn: Cloudflare Engineering · Verify: RFC 5280; RFC 6960 |
| 6 | Certificate Pinning — When an App Refuses Your Certificate | Failure | An app that pins: the update that must ship before the CA rotation, or the app dies | certificate pinning, pin set (named) | 1 | Learn: Cloudflare Learning Center · Verify: Apple and Android documentation (vendor documentation, labelled) |

### Module B — The protocols an engineer meets

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 7 | SSH — What `ssh -v` Shows | Tour | Key exchange, host-key verification and cipher negotiation from a real `ssh -v` | SSH, host key, known_hosts, SSH key exchange | C2 · 9, C2 · 12 | Learn: OpenSSH docs, CryptoHack · Verify: RFC 4253 |
| 8 | JWTs and API Signing — HS256 and RS256 | Artifact | HS256 and RS256 tokens decoded; a request signed live | JWT, JWS, HS256, RS256, claim (named) | C1 · 16, C2 · 6, C2 · 12 | Learn: Python cryptography docs, Cloudflare Engineering · Verify: RFC 7515; RFC 7519 |
| 9 | End-to-End Encryption — How Signal Keeps Servers Out | Puzzle | Signal's Double Ratchet as a protocol ladder | Double Ratchet (named), metadata, X3DH (named) | C1 · 23, C2 · 9, C2 · 10, C2 · 14 | Learn: Cloudflare Learning Center, Signal specification · Verify: Signal Double Ratchet specification (primary specification) |
| 10 | VPNs — What a Tunnel Encrypts and What It Doesn't | Contrast | The same browsing captured twice: with, and without, a VPN tunnel | VPN, tunnel, WireGuard (named), IPsec (named) | C2 · 9, C2 · 14, C1 · 17 | Learn: Cloudflare Learning Center, Computerphile · Verify: WireGuard whitepaper; RFC 4301 (labelled by product) |
| 11 | Wi-Fi Encryption — WPA2, WPA3 and the Four-Way Handshake | Tour | The phone's Wi-Fi settings showing WPA3, beside a capture of the four-way handshake | WPA2 (named), WPA3, passphrase, four-way handshake | C1 · 18, C2 · 9 | Learn: Computerphile, Cloudflare Learning Center · Verify: IEEE 802.11; Wi-Fi Alliance WPA3 specification (vendor documentation, labelled) |
| 12 | Mutual TLS — When the Server Checks the Client Too | Tour | A client certificate presented to a server; the connection refused without it | mutual TLS, client certificate | 1, 2 | Learn: Cloudflare Learning Center, OpenSSL docs · Verify: RFC 8446; RFC 5280 |
| 13 | QUIC and HTTP/3 — TLS for a Faster Internet | Contrast | A QUIC handshake beside a TCP+TLS handshake; the 0-RTT resume | QUIC, HTTP/3, 0-RTT, connection ID (named) | 2 | Learn: Cloudflare Engineering · Verify: RFC 9000; RFC 9001 |

### Module C — Implementation in the terminal

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 14 | Your Terminal Crypto Lab | Artifact | OpenSSL, Python `cryptography` and liboqs installed and tested | OpenSSL CLI, Python cryptography, liboqs (named), test vector | C1 · 2, C1 · 18 | Learn: OpenSSL docs, Python cryptography docs · Verify: the tools' official documentation; NIST CAVP vectors |
| 15 | AES-GCM Done Right — A Fresh Nonce Every Time | Failure | AES-GCM with a fresh nonce — and a preview of what a reused one leaks | AEAD, associated data, nonce misuse | C1 · 17 | Learn: CryptoHack, Python cryptography docs · Verify: NIST SP 800-38D |
| 16 | Hashing, HMAC and HKDF in Code | Contrast | The same input through four functions: SHA-256, HMAC, HKDF and Argon2 | KDF parameters, info string (named) | C1 · 12, C1 · 16, C2 · 15 | Learn: Python cryptography docs, CryptoHack · Verify: FIPS 180-4; FIPS 198-1; RFC 5869; RFC 9106 |
| 17 | RSA in the Terminal — OAEP and PSS | Artifact | OAEP encrypt/decrypt; PSS sign/verify | PKCS#1 v1.5, PSS | C2 · 6, C2 · 7, C2 · 12 | Learn: OpenSSL docs, CryptoHack · Verify: RFC 8017 |
| 18 | Elliptic Curves in the Terminal — X25519 and Ed25519 | Artifact | X25519 ECDH and Ed25519 from key generation | PEM, DER | C2 · 9, C2 · 12 | Learn: OpenSSL docs, Python cryptography docs · Verify: RFC 7748; RFC 8032 |
| 19 | Constant Time — Code That Doesn't Leak Time | Failure | A comparison that returns early on a matching byte; the same operation branch-free and timed | timing side channel, constant time, branch (named) | C1 · 7, C2 · 8 | Learn: CryptoHack, Computerphile · Verify: BearSSL constant-time notes; the original timing-attack paper (primary research) |
| 20 | Key Management — KMS, HSM and the Key Lifecycle | Tour | A KMS key policy beside an HSM-backed key; creation, rotation, destruction | KMS, HSM, key lifecycle, key custody (named) | C1 · 18, C2 · 2 | Learn: Cloudflare Engineering, vendor documentation · Verify: NIST SP 800-57 Part 1 Rev. 5 |
| 21 | Secrets in Code and Config — Vaults and the Guilty `.env` | Failure | A repository scan finding a private key in a `.env`; the same secret moved to a vault | secrets manager, vault, secret scanning | 20 | Learn: OWASP guidance, vendor documentation · Verify: OWASP secrets-management guidance (labelled) |
| 22 | Padding Oracles — Decrypting Without the Key | Failure | A response that leaks one byte at a time | padding oracle attack, oracle (named) | C1 · 10, C1 · 17 | Learn: Computerphile, CryptoHack · Verify: the original padding-oracle paper (primary research) |
| 23 | Nonce Reuse in AES-GCM — Two Ciphertexts, One Key Stream | Failure | Two ciphertexts under one nonce; the XOR reveals both | keystream reuse, two-time pad | 15 | Learn: CryptoHack, Computerphile · Verify: NIST SP 800-38D |
| 24 | Predictable Randomness — When the Seed Is the Weakness | Failure | A time-seeded key recovered in a few lines | PRNG state, seed entropy, deterministic RNG (named) | C1 · 20 | Learn: Computerphile, CryptoHack · Verify: NIST SP 800-90A Rev. 1 |
| 25 | Timing Attacks — The Password Check That Took Longer | Puzzle | A comparison that takes longer on a matching byte | timing attack, constant-time comparison | 19 | Learn: Computerphile · Verify: the original timing-attack paper (primary research) |

### Module D — Failures and incidents

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 26 | Heartbleed — The Bug Was in the Code | Failure | Heartbleed's missing bounds check; the leaked memory beside the patched response | implementation vulnerability, bounds check, heartbeat (named) | 2 | Learn: Computerphile, Cloudflare Engineering · Verify: CVE-2014-0160 and the Heartbleed advisory (primary records) |
| 27 | Cloud Crypto Failures — The Public Bucket and the Over-Scoped Key | Failure | Three real incident patterns: the public bucket, the over-scoped key policy, the forgotten snapshot | key policy, snapshot exposure, least privilege | 20, 21 | Learn: Cloudflare Engineering, vendor documentation · Verify: the vendors' incident and configuration documentation (vendor documentation, labelled) |
| 28 | Cryptographic Agility — Changing Locks Without Rebuilding the House | Tour | One central config where swapping the algorithm is one line — then a key rotation, a deprecation flag and the dashboard watching which algorithms are still in use | cryptographic agility, algorithm registry (named), feature flag (named) | 20 | Learn: Cloudflare Engineering, NIST PQC migration guidance · Verify: NIST IR 8547 (draft, labelled) |
| 29 | Your Codebase's Crypto Dependencies — A Developer's Inventory | Tour | A repository scan and a dependency inventory; the RSA and ECC call sites listed with their owners | software crypto inventory, dependency scan | 20 | Learn: Cloudflare Engineering, Open Quantum Safe · Verify: NIST SP 1800-38 (preliminary draft, labelled); CISA quantum-readiness guidance |
| 30 | What Encryption Costs — Benchmark It Yourself | Artifact | A benchmark run live: handshake sizes, CPU and latency — RSA/ECC beside AES | benchmark harness, latency budget | 2, 18 | Learn: Cloudflare Engineering, Google Developers · Verify: the measured lab record; vendor benchmarks labelled as vendor-reported |
| 31 | A Bank Website, Secured End to End | Tour | One HTTPS deployment from certificate issuance to the HSTS header, line by line in the real config | HSTS, cipher suite policy | 2, 3, 5 | Learn: Cloudflare Learning Center, vendor documentation · Verify: RFC 6797; RFC 8446 |
| 32 | The Root That Expired on Old Phones — DST Root CA X3 | Failure | The September 2021 expiry: a site that worked in a browser and failed in an old trust store | certificate lifetime | 5 | Learn: Cloudflare Engineering · Verify: the CA's advisory and the public incident record (primary records) |
| 33 | A Key Is Compromised — Revocation and Recovery at 2 a.m. | Failure | A leaked private key at 2 a.m.: revocation, re-issue, and what kept working only by luck | key compromise, incident response, revocation request (named) | 5, 20 | Learn: Cloudflare Engineering, vendor documentation · Verify: NIST SP 800-61 Rev. 3; RFC 5280 |

---

## Course 4 — Level 4 · PQC Foundations — Understanding the Quantum Threat (16)

For anyone who finished Level 2. No physics is assumed: a qubit is introduced as a unit of
information, and the threat is explained through the algorithms that break today's public-key
locks. Episodes 1–5 explain the machine, 6–9 the algorithms and the estimates, 10–14 the
timeline and the case for PQC, and 15–16 the standards and the deployments already running.

### Module A — Quantum computing without physics

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 1 | Quantum Computers 101 — What They Actually Do | Myth | A bit beside a qubit; a coin spinning beside a coin lying flat | qubit, superposition, quantum computer | C2 · 5 | Learn: IBM Quantum Learning, Computerphile · Verify: NIST quantum-information educational material (labelled) |
| 2 | A Bit Beside a Qubit — Superposition Without Physics | Contrast | One bit's two states beside a qubit's state on a sphere; a measurement collapsing it | amplitude, measurement, qubit state | 1 · maths: probability intuition | Learn: IBM Quantum Learning, 3Blue1Brown · Verify: IBM Quantum Learning documentation (educational, labelled) |
| 3 | Quantum Gates and Circuits — The Operations That Matter | Tour | A Hadamard gate turning a definite state into a superposition; a two-gate circuit read left to right | quantum gate, Hadamard gate (named), quantum circuit | 2 | Learn: IBM Quantum Learning, 3Blue1Brown · Verify: IBM Quantum Learning documentation (educational, labelled) |
| 4 | What Quantum Computers Are Bad At — Error Correction and Noise | Myth | A logical qubit built from many physical qubits; the error rate before and after correction | error correction, logical qubit, physical qubit, decoherence | 3 | Learn: IBM Quantum Learning, NIST PQC educational material · Verify: IBM Quantum Learning documentation; NIST quantum-information material (labelled) |
| 5 | Quantum Advantage — What It Does and Doesn't Mean | Myth | A problem solved faster on a quantum simulator beside the same problem on a laptop | quantum advantage, quantum speedup | 3, 4 | Learn: IBM Quantum Learning, 3Blue1Brown · Verify: the original quantum-advantage claim and its critiques (primary research, labelled) |

### Module B — The algorithms that threaten

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 6 | Shor's Algorithm — Why RSA and ECC Have an Expiry Date | Timeline | Factoring drawn as period-finding; a 2048-bit key with a date on it | Shor's algorithm, period-finding | C2 · 4, C2 · 5, 3 | Learn: Computerphile, IBM Quantum Learning · Verify: Shor's original paper (primary research); NIST PQC educational material |
| 7 | Grover's Algorithm — Halving the Search Space | Contrast | A brute-force search on a line, then the same search with its steps halved | Grover's algorithm, amplitude amplification, quadratic speedup | 3, C2 · 11 | Learn: Computerphile, 3Blue1Brown · Verify: Grover's original paper (primary research); NIST PQC educational material |
| 8 | Why RSA and ECC Are Threatened — and AES Is Not | Contrast | A 2048-bit RSA key and a 256-bit AES key side by side, marked replace and keep | quantum-vulnerable, symmetric margin | 6, 7, C2 · 11 | Learn: NIST PQC educational material, Cloudflare Learning Center · Verify: NIST IR 8547 (draft, labelled) |
| 9 | How Many Qubits? — Resource Estimates and Uncertainty | Puzzle | A resource estimate drawn as a stack of physical qubits, with its assumptions listed beside it | cryptographically relevant quantum computer, resource estimate, error-corrected qubit | 4, 6 | Learn: IBM Quantum Learning, NIST PQC educational material · Verify: published resource-estimate papers (primary research, labelled); NIST IR 8547 (draft, labelled) |

### Module C — The threat timeline

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 10 | Harvest Now, Decrypt Later | Timeline | A capture taken in 2026 decrypted in 2033 | harvest-now-decrypt-later, data lifetime, Mosca's theorem | 6, C2 · 10 | Learn: Cloudflare Engineering, NSA/CISA guidance · Verify: NSA/CISA quantum-readiness guidance; NIST IR 8547 (draft, labelled) |
| 11 | Q-Day — When, and Why Nobody Knows | Myth | A timeline of expert estimates, each with its source and its error bars | Q-day, expert estimate, uncertainty | 9, 10 | Learn: NIST PQC educational material, Cloudflare Engineering · Verify: the cited estimates and their dates (primary sources, labelled) |
| 12 | The 2026 Cryptanalysis Story — AI vs the New Locks | News | Anthropic's post, Cloudflare's "PQC is still safe" and NIST's December 2026 statement, side by side | cryptanalysis, AI-assisted cryptanalysis, theoretical attack | 8, 9 | Learn: Cloudflare Engineering, NIST PQC educational material · Verify: the Anthropic paper, Cloudflare's response and NIST's statement (primary documents, dated) |
| 13 | The Deadlines — 2027, 2029, 2030, 2035 | Timeline | One chart: Cloudflare, Google, NIST IR 8547, NSA; today marked | deprecation, disallowed, CNSA 2.0, migration deadline | 10, 11 | Learn: Cloudflare Engineering, Google Developers · Verify: NIST IR 8547 (draft, labelled); NSA CNSA 2.0; CISA and NCSC guidance |
| 14 | Why PQC Is Needed — The Case in One Episode | Puzzle | Four quadrants: RSA/ECC broken, AES downgraded, data lifetime, migration time | post-quantum cryptography, quantum-resistant, migration | 8, 10, 13 | Learn: NIST PQC educational material, Cloudflare Learning Center · Verify: NIST IR 8547 (draft, labelled); NIST FIPS 203/204/205 |

### Module D — The standards and the deployments already running

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 15 | Meet the NIST Standards — Final, Draft, Selected | Artifact | FIPS 203/204/205 title pages marked **final**, beside the FN-DSA draft and the HQC selection marked **in development** | KEM, ML-KEM, ML-DSA (named), SLH-DSA (named), FN-DSA (named, draft), HQC (named, selected) | 14 | Learn: NIST PQC project, Cloudflare Learning Center · Verify: FIPS 203; FIPS 204; FIPS 205; NIST PQC project status page |
| 16 | Where You Already Use Post-Quantum Crypto | Tour | Chrome's negotiated group, Signal's PQXDH, iMessage PQ3 and OpenSSH's hybrid key exchange | PQXDH (named), PQ3 (named), X25519MLKEM768 (named) | 15, C2 · 18 | Learn: Cloudflare Engineering, Google Developers, Signal documentation · Verify: RFC 10024 (labelled draft if not final); the projects' primary specifications |

---

## Course 5 — Level 5 · Advanced PQC — Post-Quantum Algorithms (22)

For engineers and students who finished Levels 2 and 4. The mathematics is taught here, not
assumed: vectors and matrices, then lattices, then the noisy equation, then the standards.
Episodes 1–4 build the lattice picture, 5–8 open ML-KEM, 9–12 ML-DSA, 13–15 SLH-DSA, 16–18 the
code-based and NTRU alternatives, and 19–22 the assumptions and implementation risks.

### Module A — Lattices and the hard problems

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 1 | Lattices Without Math — The Noisy-Point Problem | Puzzle | A grid of points with one point almost, but not exactly, on a line; the short vector drawn | lattice, basis, shortest vector problem (named), closest vector problem (named) | C2 · 8 · maths: vectors and integer combinations | Learn: Cloudflare lattice primer, PQC Learn · Verify: PQC Learn lattice notes (educational, labelled); Regev's LWE paper (primary research) |
| 2 | Learning With Errors — A Noisy Equation | Puzzle | A small system of equations solved cleanly, then solved again with one small error added | learning with errors, error term | 1 · maths: modular arithmetic and linear equations | Learn: Cloudflare lattice primer, PQC Learn · Verify: Regev's LWE paper (primary research); FIPS 203 (the construction) |
| 3 | Module-LWE — From Grids to Polynomials | Artifact | A vector of integers replaced by a polynomial; the same noisy equation written over a ring | Module-LWE, polynomial ring, module | 2 · maths: polynomials and modular reduction | Learn: Cloudflare lattice primer, PQC Learn · Verify: FIPS 203; the CRYSTALS-Kyber submission (primary research) |
| 4 | SIS and Module-SIS — The Other Hard Problem | Contrast | A short vector found in a tiny lattice; the same search in a high-dimensional module drawn as hopeless | SIS, Module-SIS | 1, 3 | Learn: PQC Learn, Cloudflare lattice primer · Verify: FIPS 204; the CRYSTALS-Dilithium submission (primary research) |

### Module B — ML-KEM

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 5 | ML-KEM — Key Generation, Encapsulation, Decapsulation | Artifact | The three boxes of a KEM drawn as a pipeline; one shared secret emerging at both ends | encapsulation, decapsulation | 3, C2 · 14 | Learn: NIST PQC project, PQC Learn · Verify: FIPS 203 |
| 6 | The Fujisaki–Okamoto Transform — Why the KEM Is CCA-Secure | Puzzle | A chosen-ciphertext game drawn as a locked box with a re-encryption check | Fujisaki–Okamoto transform, IND-CCA | 5 | Learn: PQC Learn, Cloudflare lattice primer · Verify: FIPS 203; the original Fujisaki–Okamoto paper (primary research) |
| 7 | ML-KEM Parameter Sets — 512, 768 and 1024 | Contrast | Three parameter sets with key, ciphertext and shared-secret sizes side by side | parameter set, ciphertext size | 5, 6 | Learn: NIST PQC project, Open Quantum Safe · Verify: FIPS 203 |
| 8 | ML-KEM in Python — Keygen, Encaps, Decaps | Artifact | A real Python run: key generation, encapsulation, decapsulation, and the same secret printed at both ends | key confirmation (named), AES-GCM hand-off | 5, 7, C1 · 17 | Learn: Open Quantum Safe, Python cryptography docs · Verify: FIPS 203; the library's own test vectors |

### Module C — ML-DSA

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 9 | ML-DSA — Signing with Lattices | Artifact | A message signed and verified; one changed byte and the verification fails | ML-DSA, signature, verification | 3, 4, C2 · 12 | Learn: NIST PQC project, PQC Learn · Verify: FIPS 204 |
| 10 | Fiat–Shamir with Aborts — Rejection Sampling | Puzzle | A signing loop that sometimes throws its candidate away; the accepted signature beside the rejected one | Fiat–Shamir, rejection sampling, abort | 4, 9 | Learn: PQC Learn, Cloudflare lattice primer · Verify: FIPS 204; the CRYSTALS-Dilithium submission (primary research) |
| 11 | ML-DSA Parameter Sets — 44, 65 and 87 | Contrast | The three parameter sets with signature and public-key sizes side by side | ML-DSA-44/65/87, signature size | 9, 10 | Learn: NIST PQC project, Open Quantum Safe · Verify: FIPS 204 |
| 12 | ML-DSA in the Terminal — Sign and Verify | Artifact | OpenSSL or liboqs signing a file, verifying it, and failing after a one-byte change | context string, signature verification | 9, 11, C2 · 12 | Learn: Open Quantum Safe, OpenSSL docs · Verify: FIPS 204; the tool's test vectors |

### Module D — Hash-based signatures

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 13 | SLH-DSA — Hash-Based Signatures | Artifact | A hash-based signature verified; the signature size beside an ML-DSA signature | SLH-DSA, hash-based signature, stateless | C1 · 12, C2 · 12 | Learn: NIST PQC project, PQC Learn · Verify: FIPS 205 |
| 14 | One-Time Signatures, FORS and the Hypertree | Puzzle | A one-time signature used once and crossed out; a forest of trees stacked into a hypertree | one-time signature, FORS, hypertree | 13 | Learn: PQC Learn, Cloudflare lattice primer · Verify: FIPS 205; the SPHINCS+ submission (primary research) |
| 15 | SLH-DSA Parameter Sets — Fast, Small and In Between | Contrast | The parameter sets plotted on two axes: signing speed and signature size | SLH-DSA parameter sets, trade-off | 13, 14 | Learn: NIST PQC project, Open Quantum Safe · Verify: FIPS 205 |

### Module E — Code-based and other families

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 16 | HQC — The Code-Based Backup | Myth | The HQC selection announcement beside the FIPS 203/204/205 title pages; status marked **selected** | HQC, code-based cryptography, error-correcting code | C4 · 15, C1 · 7 | Learn: NIST PQC project, PQC Learn · Verify: the NIST HQC selection announcement; the HQC specification (primary document, status labelled) |
| 17 | Code-Based Cryptography — Hamming Distance as a Lock | Puzzle | A codeword with a few flipped bits; decoding the nearest codeword, then the same problem at scale | Hamming distance, decoding problem, McEliece (named) | 16 · maths: binary vectors and distance | Learn: PQC Learn, Cloudflare lattice primer · Verify: the McEliece original paper (primary research); HQC specification |
| 18 | FN-DSA — Falcon and NTRU Lattices | Contrast | A compact Falcon signature beside an ML-DSA signature; the floating-point arithmetic flagged | FN-DSA, NTRU lattice, floating-point arithmetic | 4, 11 | Learn: NIST PQC project, PQC Learn · Verify: the FIPS 206 draft status (labelled); the Falcon specification (primary document) |

### Module F — Assumptions and implementation security

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 19 | What PQC Assumes — Reductions and Assumptions | Puzzle | A security reduction drawn as a chain from the scheme to the hard problem; one link labelled "assumption" | security reduction, assumption, provable security | 1, 2, 5, 9 | Learn: PQC Learn, IACR ePrint · Verify: FIPS 203/204/205 security sections; the cited research papers (primary research) |
| 20 | Known Attacks on PQC Implementations | Failure | A timing trace from a PQC implementation; a fault injected into a signature | fault attack, side channel | 8, 12, 19 | Learn: PQC Learn, IACR ePrint · Verify: the published attack papers (primary research); the implementations' advisories |
| 21 | Constant Time and Masking for PQC | Tour | The same operation branch-free; a masked implementation with the shares shown | masking, leakage | 20 | Learn: PQC Learn, Open Quantum Safe · Verify: the implementations' constant-time documentation; the cited papers (primary research) |
| 22 | KEM Combiners — Hybrid Done Correctly | Failure | A naive concatenation that fails; a robust combiner that binds both secrets and the transcript | KEM combiner, robust combiner, transcript | 5, 19 | Learn: Cloudflare Engineering, PQC Learn · Verify: the hybrid-key-exchange specification (RFC 10024, labelled draft if not final); the cited combiner research |

---

## Course 6 — Level 6 · Advanced Engineering — Real-World PQC Implementation and Migration (23)

For security engineers, architects and migration leads who finished Levels 3–5. The level is
about operating the change: deploying hybrid cryptography, testing it, inventorying an estate,
migrating certificates and CAs, and running the programme. Episodes 1–6 deploy PQC, 7–11 test and
measure it, 12–18 migrate the estate, and 19–23 run and govern it.

### Module A — Deploying post-quantum cryptography

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 1 | Hybrid Key Exchange — Two Locks Are Safer Than One | Contrast | One classical key exchange beside a hybrid one; the combined secret on the wire | hybrid key exchange, PQ/T hybrid, combiner | C4 · 15, C5 · 5, C5 · 22 | Learn: Cloudflare Engineering, NIST PQC project · Verify: RFC 10024 (labelled draft if not final); NIST SP 800-56C Rev. 2 |
| 2 | X25519MLKEM768 on the Wire | Artifact | A real ClientHello with the hybrid group and its key share; the negotiated group in the server's reply | X25519MLKEM768, negotiated group | 1, C3 · 2 | Learn: Cloudflare Engineering, Google Developers · Verify: RFC 10024 (labelled draft if not final); RFC 8446 |
| 3 | PQC in TLS 1.3 — ClientHello to Finished | Artifact | The full hybrid handshake from a capture, message by message | TLS 1.3, hybrid group | 2, C3 · 2 | Learn: Cloudflare Engineering, OpenSSL docs · Verify: RFC 8446; RFC 10024 (labelled draft if not final) |
| 4 | PQC in OpenSSH — mlkem768x25519-sha256 | Artifact | `ssh -v` showing the hybrid key exchange; the same connection falling back to classical | SSH hybrid KEX, algorithm negotiation | 1, C3 · 7 | Learn: OpenSSH release notes, Cloudflare Engineering · Verify: the OpenSSH specification and release notes (primary documentation) |
| 5 | PQC in Signal and iMessage — PQXDH and PQ3 | Tour | The PQXDH handshake ladder beside the classical X3DH one; the PQ3 ratchet | PQXDH, PQ3, post-quantum ratchet | 1, C3 · 9 | Learn: Signal documentation, Apple security documentation · Verify: the PQXDH specification; Apple's PQ3 security whitepaper (primary vendor documents, labelled) |
| 6 | PQC in Code Signing and Updates | Tour | A hybrid signature on a software update; the verifier accepting it and rejecting a classical-only one | hybrid signature, firmware update | 1, C5 · 9, C5 · 13, C1 · 27 | Learn: Cloudflare Engineering, vendor documentation · Verify: the platform's code-signing documentation (vendor documentation, labelled); FIPS 204/205 |

### Module B — Implementation and testing

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 7 | Open Quantum Safe and liboqs — A Practical Lab | Artifact | liboqs built and a KEM/signature round trip run; the provider visible to OpenSSL | Open Quantum Safe, liboqs, provider | C5 · 8, C5 · 12, C3 · 14 | Learn: Open Quantum Safe, OpenSSL docs · Verify: the OQS and OpenSSL documentation (primary documentation); FIPS 203/204 |
| 8 | Testing a Hybrid Deployment — Interop, Fallback and Downgrade | Failure | A hybrid client against a classical-only server, then against a hybrid server; the fallback logged | interoperability, fallback | 2, 3, C3 · 3 | Learn: Cloudflare Engineering, Open Quantum Safe · Verify: RFC 8446; the IETF downgrade-protection guidance (labelled draft if not final) |
| 9 | Performance — Handshake Size, CPU and Latency | Artifact | A benchmark run live: handshake bytes, CPU time and latency — classical beside hybrid | hybrid handshake overhead, benchmark | 2, C3 · 30 | Learn: Cloudflare Engineering, Google Developers · Verify: the measured lab record; vendor benchmarks labelled as vendor-reported |
| 10 | Middleboxes and Compatibility — The 1,200-Byte Problem | Failure | A ClientHello split across TCP segments; a middlebox dropping it, then the same handshake with a smaller share | middlebox, MTU, fragmentation | 2, 9 | Learn: Cloudflare Engineering, Google Developers · Verify: the measured capture; the vendors' compatibility guidance (labelled) |
| 11 | HSM and KMS Support for PQC Key Sizes | Tour | A PQC key that does not fit an old HSM partition; the same key in a firmware-updated one | key size limit, firmware | C3 · 20, C5 · 7, C5 · 11 | Learn: Cloudflare Engineering, vendor documentation · Verify: the HSM/KMS vendors' current documentation (vendor documentation, labelled); NIST SP 800-57 Part 1 Rev. 5 |

### Module C — Migrating the estate

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 12 | Enterprise Cryptographic Inventory — The Whole Estate | Tour | A repository, certificate and HSM inventory; each RSA/ECC use marked with its owner and its data lifetime | cryptographic inventory, crypto owner | C3 · 29, C5 · 5 | Learn: CISA quantum-readiness guidance, Cloudflare Engineering · Verify: NIST SP 1800-38 (preliminary draft, labelled); CISA guidance |
| 13 | CBOM — A Bill of Materials for Cryptography | Artifact | A CycloneDX CBOM generated from a real project; its algorithms and certificates listed | CBOM, CycloneDX, discovery scanner | 12 | Learn: CISA quantum-readiness guidance, vendor documentation · Verify: the CycloneDX CBOM specification (primary specification); CISA guidance |
| 14 | Certificate and Signature Migration | Timeline | A classical certificate beside a hybrid one; the migration dates on a timeline | certificate migration, hybrid certificate, CA migration | 12, C3 · 1, C5 · 9 | Learn: Cloudflare Engineering, CISA guidance · Verify: RFC 5280; NIST IR 8547 (draft, labelled) |
| 15 | Hybrid PKI and CA Migration | Puzzle | A root CA, an intermediate and a leaf, each marked with its algorithm and its migration state | hybrid PKI, root CA | 14, C3 · 1, C3 · 2 | Learn: Cloudflare Engineering, vendor documentation · Verify: RFC 5280; the CA/Browser Forum requirements (primary industry document, labelled) |
| 16 | Crypto-Agility Architecture | Tour | One interface with three algorithm providers behind it; the config switch and the inventory dashboard | cryptographic agility architecture, algorithm provider, migration dashboard | C3 · 28, 12 | Learn: Cloudflare Engineering, NIST PQC migration guidance · Verify: NIST IR 8547 (draft, labelled); the vendors' agility guidance |
| 17 | Enterprise Migration Planning — Phases, Owners and Budget | Timeline | A migration roadmap with phases, owners, budget and a gate at each phase | migration plan, phase gate, owner | 12, 16, C4 · 13 | Learn: UK NCSC guidance, CISA guidance, Cloudflare Engineering · Verify: NIST IR 8547 (draft, labelled); CISA and NCSC guidance; NSA CNSA 2.0 |
| 18 | Risk, Data Lifetime and Prioritisation | Puzzle | A risk matrix: data lifetime on one axis, migration time on the other; Mosca's inequality drawn | data-at-risk classification, migration priority | 12, 17, C4 · 10 | Learn: UK NCSC guidance, CISA guidance · Verify: NIST IR 8547 (draft, labelled); the cited risk guidance |

### Module D — Operations, compliance and the capstone

| # | Title | Hook | On-screen artifact | Introduces | Needs | Sources |
|---|---|---|---|---|---|---|
| 19 | Deadlines and Mandates — CNSA 2.0, NIST IR 8547, CISA, NCSC | Timeline | One chart of the published deadlines with each source and its status; today marked | compliance mandate, transition period | C4 · 13, 17 | Learn: CISA guidance, UK NCSC guidance, Cloudflare Engineering · Verify: NSA CNSA 2.0; NIST IR 8547 (draft, labelled); CISA and NCSC guidance |
| 20 | Cloudflare's PQC Rollout — A Production Case Study | News | Cloudflare's rollout dashboard and its post-quantum traffic share, dated | rollout telemetry, production deployment | 2, 9, 12 | Learn: Cloudflare Engineering · Verify: Cloudflare's primary posts and Radar data (vendor-reported, labelled) |
| 21 | Google's PQC Experiments — A Production Case Study | News | Google's experiment timeline beside the negotiated group in Chrome | experiment, telemetry, deployment | 2, 20 | Learn: Google Developers · Verify: Google's primary posts and the Chromium design documents (vendor-reported, labelled) |
| 22 | Monitoring and Rollback — Operating a Hybrid Estate | Tour | A dashboard of algorithms in use, error rates and fallback counts; the rollback switch | migration KPI, rollback gate, observability | 16, 19, 20 | Learn: Cloudflare Engineering, vendor documentation · Verify: the vendors' observability documentation (vendor documentation, labelled); NIST SP 800-61 Rev. 3 |
| 23 | Capstone — A Migration Plan for a Small Company | Timeline | The plan built on screen from the inventory, the risk matrix and NIST IR 8547: phases, owners, evidence | migration roadmap, evidence pack, tabletop exercise | 12, 17, 18, 19 | Learn: CISA guidance, UK NCSC guidance · Verify: NIST IR 8547 (draft, labelled); NIST SP 1800-38 (preliminary draft, labelled); CISA and NCSC guidance |

---

## Glossary — term → first episode

The term rules (`README.md` §1.5) are checked against this table. The research pass adds a row
whenever an episode introduces a term; the script review rejects any script that uses a term
before its row's episode or without a row. A term marked `(named)` in the slate is listed at the
episode where it is first heard; its full definition arrives at the later slate row that lists
the same term without `(named)`.

| Term | First episode |
|---|---|
| threat model, data at rest, data in transit, HTTPS (named), cryptography (named), encryption (named) | C1 · 1 |
| plaintext, ciphertext, key, decryption, OpenSSL (named), AES (named), CBC (named), PBKDF2 (named) | C1 · 2 |
| substitution cipher, Caesar cipher, shift, frequency analysis (named) | C1 · 3 |
| algorithm, Kerckhoffs's principle, security through obscurity, NIST, FIPS, key length (named) | C1 · 4 |
| cipher, block cipher | C1 · 5 |
| ECB (named), deterministic | C1 · 6 |
| XOR, one-time pad (named) | C1 · 7 |
| mode of operation, IV | C1 · 8 |
| keystream, nonce, CTR (named) | C1 · 9 |
| padding | C1 · 10 |
| confidentiality, integrity, authenticity, non-repudiation, MAC (named), digital signature (named) | C1 · 11 |
| hash function, digest, SHA-256 (named) | C1 · 12 |
| collision, collision resistance | C1 · 13 |
| SHA-1, SHA-2, SHA-3, collision attack, broken | C1 · 14 |
| encoding, base64 | C1 · 15 |
| HMAC, message authentication code | C1 · 16 |
| authenticated encryption, GCM, AEAD (named), authentication tag | C1 · 17 |
| symmetric encryption | C1 · 18 |
| rounds | C1 · 19 |
| random number generator, CSPRNG, seed, entropy | C1 · 20 |
| key derivation, KDF, salt | C1 · 21 |
| password hashing, key stretching, Argon2, bcrypt | C1 · 22 |
| end-to-end encryption, message key (named), Signal protocol (named) | C1 · 23 |
| full-disk encryption, data protection | C1 · 24 |
| TLS (named), certificate (named), cipher suite (named) | C1 · 25 |
| payment token, tokenization, PCI DSS (named) | C1 · 26 |
| code signing, notarization (named), verify (named) | C1 · 27 |
| key distribution problem | C2 · 1 |
| public-key encryption, public key, private key, key pair, asymmetric cryptography | C2 · 2 |
| modulus, remainder, modular arithmetic | C2 · 3 |
| prime, factoring | C2 · 4 |
| exponent, discrete logarithm, one-way function | C2 · 5 |
| RSA, key size | C2 · 6 |
| OAEP | C2 · 7 |
| elliptic curve | C2 · 8 |
| key exchange, Diffie–Hellman, shared secret, ECDH, X25519 | C2 · 9 |
| forward secrecy, session key, ephemeral key | C2 · 10 |
| security level, brute force | C2 · 11 |
| sign, Ed25519 (named) | C2 · 12 |
| ECDSA, EdDSA, RSA-PSS | C2 · 13 |
| hybrid encryption | C2 · 14 |
| HKDF | C2 · 15 |
| X.509, subject name, certificate authority, CA (named) | C2 · 16 |
| chain of trust, root certificate, intermediate certificate, trust store, PKI | C2 · 17 |
| handshake, certificate verification | C2 · 18 |
| X.509 extensions, subject alternative name, key usage, basic constraints | C3 · 1 |
| key share, ClientHello, ServerHello, transcript hash (named) | C3 · 2 |
| TLS 1.2, downgrade attack | C3 · 3 |
| ACME, domain validation challenge, certificate order (named) | C3 · 4 |
| revocation, CRL (named), OCSP (named), root expiry | C3 · 5 |
| certificate pinning, pin set (named) | C3 · 6 |
| SSH, host key, known_hosts, SSH key exchange | C3 · 7 |
| JWT, JWS, HS256, RS256, claim (named) | C3 · 8 |
| Double Ratchet (named), metadata, X3DH (named) | C3 · 9 |
| VPN, tunnel, WireGuard (named), IPsec (named) | C3 · 10 |
| WPA2 (named), WPA3, passphrase, four-way handshake | C3 · 11 |
| mutual TLS, client certificate | C3 · 12 |
| QUIC, HTTP/3, 0-RTT, connection ID (named) | C3 · 13 |
| OpenSSL CLI, Python cryptography, liboqs (named), test vector | C3 · 14 |
| associated data, nonce misuse | C3 · 15 |
| KDF parameters, info string (named) | C3 · 16 |
| PKCS#1 v1.5, PSS | C3 · 17 |
| PEM, DER | C3 · 18 |
| timing side channel, constant time, branch (named) | C3 · 19 |
| KMS, HSM, key lifecycle, key custody (named) | C3 · 20 |
| secrets manager, vault, secret scanning | C3 · 21 |
| padding oracle attack, oracle (named) | C3 · 22 |
| keystream reuse, two-time pad | C3 · 23 |
| PRNG state, seed entropy, deterministic RNG (named) | C3 · 24 |
| timing attack, constant-time comparison | C3 · 25 |
| implementation vulnerability, bounds check, heartbeat (named) | C3 · 26 |
| key policy, snapshot exposure, least privilege | C3 · 27 |
| cryptographic agility, algorithm registry (named), feature flag (named) | C3 · 28 |
| software crypto inventory, dependency scan | C3 · 29 |
| benchmark harness, latency budget | C3 · 30 |
| HSTS, cipher suite policy | C3 · 31 |
| certificate lifetime | C3 · 32 |
| key compromise, incident response, revocation request (named) | C3 · 33 |
| qubit, superposition, quantum computer | C4 · 1 |
| amplitude, measurement, qubit state | C4 · 2 |
| quantum gate, Hadamard gate (named), quantum circuit | C4 · 3 |
| error correction, logical qubit, physical qubit, decoherence | C4 · 4 |
| quantum advantage, quantum speedup | C4 · 5 |
| Shor's algorithm, period-finding | C4 · 6 |
| Grover's algorithm, amplitude amplification, quadratic speedup | C4 · 7 |
| quantum-vulnerable, symmetric margin | C4 · 8 |
| cryptographically relevant quantum computer, resource estimate, error-corrected qubit | C4 · 9 |
| harvest-now-decrypt-later, data lifetime, Mosca's theorem | C4 · 10 |
| Q-day, expert estimate, uncertainty | C4 · 11 |
| cryptanalysis, AI-assisted cryptanalysis, theoretical attack | C4 · 12 |
| deprecation, disallowed, CNSA 2.0, migration deadline | C4 · 13 |
| post-quantum cryptography, quantum-resistant, migration | C4 · 14 |
| KEM, ML-KEM, ML-DSA (named), SLH-DSA (named), FN-DSA (named, draft), HQC (named, selected) | C4 · 15 |
| PQXDH (named), PQ3 (named), X25519MLKEM768 (named) | C4 · 16 |
| lattice, basis, shortest vector problem (named), closest vector problem (named) | C5 · 1 |
| learning with errors, error term | C5 · 2 |
| Module-LWE, polynomial ring, module | C5 · 3 |
| SIS, Module-SIS | C5 · 4 |
| encapsulation, decapsulation | C5 · 5 |
| Fujisaki–Okamoto transform, IND-CCA | C5 · 6 |
| parameter set, ciphertext size | C5 · 7 |
| key confirmation (named), AES-GCM hand-off | C5 · 8 |
| signature, verification | C5 · 9 |
| Fiat–Shamir, rejection sampling, abort | C5 · 10 |
| ML-DSA-44/65/87, signature size | C5 · 11 |
| context string, signature verification | C5 · 12 |
| hash-based signature, stateless | C5 · 13 |
| one-time signature, FORS, hypertree | C5 · 14 |
| SLH-DSA parameter sets, trade-off | C5 · 15 |
| HQC, code-based cryptography, error-correcting code | C5 · 16 |
| Hamming distance, decoding problem, McEliece (named) | C5 · 17 |
| FN-DSA, NTRU lattice, floating-point arithmetic | C5 · 18 |
| security reduction, assumption, provable security | C5 · 19 |
| fault attack, side channel | C5 · 20 |
| masking, leakage | C5 · 21 |
| KEM combiner, robust combiner, transcript | C5 · 22 |
| hybrid key exchange, PQ/T hybrid, combiner | C6 · 1 |
| negotiated group | C6 · 2 |
| TLS 1.3, hybrid group | C6 · 3 |
| SSH hybrid KEX, algorithm negotiation | C6 · 4 |
| post-quantum ratchet | C6 · 5 |
| hybrid signature, firmware update | C6 · 6 |
| Open Quantum Safe, provider | C6 · 7 |
| interoperability, fallback | C6 · 8 |
| hybrid handshake overhead, benchmark | C6 · 9 |
| middlebox, MTU, fragmentation | C6 · 10 |
| key size limit, firmware | C6 · 11 |
| cryptographic inventory, crypto owner | C6 · 12 |
| CBOM, CycloneDX, discovery scanner | C6 · 13 |
| certificate migration, hybrid certificate, CA migration | C6 · 14 |
| hybrid PKI, root CA | C6 · 15 |
| cryptographic agility architecture, algorithm provider, migration dashboard | C6 · 16 |
| migration plan, phase gate, owner | C6 · 17 |
| data-at-risk classification, migration priority | C6 · 18 |
| compliance mandate, transition period | C6 · 19 |
| rollout telemetry, production deployment | C6 · 20 |
| experiment, telemetry, deployment | C6 · 21 |
| migration KPI, rollback gate, observability | C6 · 22 |
| migration roadmap, evidence pack, tabletop exercise | C6 · 23 |
