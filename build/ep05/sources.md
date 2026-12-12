# ep05 — How Cryptography Protects the Digital World — the Problem Before the Math

Course 1 · Module A · Episode 0 (`C1 · 0`), slug `how-cryptography-protects-the-digital-world`, hook: **Puzzle**.

## Scope and term check
- **Introduces** (glossary rows at C1 · 0 already in the slate): threat model, data in transit, data at rest.
- **Named, not taught**: cryptography, encryption, TLS, HTTPS (the slate's special C1 · 0 row).
- **Never spoken**: plaintext, plain text, ciphertext, key, secret phrase, OpenSSL, cipher, AES, hash, MAC, signature, sign (outside sign-in), certificate, handshake, session, salt, Argon2, PCI DSS, metadata, harvest-now-decrypt-later — and every other C1 · 1+ term.
- **Glossed at first use**: attacker, listener, wiretap, relay, bucket, network path — plain meanings on screen.

## Artifacts — commands actually run
All commands were run locally, keyless, on 2026-12-12 (see `build/ep05/artifacts/lab/`):
- `openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj "/CN=127.0.0.1"` — self-signed local certificate for the lab's secure server.
- `node server.mjs 8080` + `node tap.mjs 8000 8080 wiretap-plain.log` + `curl -X POST --data "user=asha&password=river-lantern-77" http://127.0.0.1:8000/login` — the plain run: the wiretap records the login as plain letters (wiretap-plain.log).
- `node server.mjs --tls 8443` + `node tap.mjs 8010 8443 wiretap-secure.log` + `curl -sk -X POST --data "user=asha&password=river-lantern-77" https://127.0.0.1:8010/login` — the secure run: the wiretap records bytes that say nothing (wiretap-secure.log).
- `node bucket.mjs 9000` + `node attacker.mjs` — the attacker reads the bucket with no credentials, only the address (attacker-log.txt).
- The full record: `build/ep05/artifacts/lab/transcript.txt` (date, versions, every command and output verbatim).

## Claims → sources
| # | Claim in script | Primary source (URL + date) and exact section | Verbatim / value | Class | Scope / version | Caveat | Status |
|---|---|---|---|---|---|---|---|
| 1 | Data moving across a network is called data in transit | CSRC glossary, "Data in Transit" (https://csrc.nist.gov/glossary/term/data_in_transit, read 2026-12-12); NIST SP 800-12r1 §CP | The CSRC entry exists and cites CNSSI 4009-2022 and NIST IR 8473; SP 800-12r1 (2019) uses "information at rest and in transit" | officially documented | general | The CSRC page's definition text is JS-loaded and did not render via curl; the term's standard status and sourcing verified | verified (with caveat) |
| 2 | Stored data is called data at rest | CSRC glossary, "Data-at-Rest" (https://csrc.nist.gov/glossary/term/data_at_rest, read 2026-12-12); AWS S3 User Guide (docs.aws.amazon.com/AmazonS3/latest/userguide/, read 2026-12-12) | AWS S3: "help protect data in transit and at rest, both of which are crucial" | officially documented | general | same JS caveat | verified (with caveat) |
| 3 | A listener on the path records what travels | The lab: tap.mjs relay, wiretap logs (this episode's artifacts) | Both tap logs show the tap recording C->S and S->C | demonstrated | lab, 2026-12-12 | one tap instance; a real listener can sit anywhere on the path | verified |
| 4 | A login on a plain line travels readable | wiretap-plain.log (this episode's artifacts) | "user=asha&password=river-lantern-77" in plain letters | demonstrated | lab, 2026-12-12 | lab server is a teaching stand-in for a real site | verified |
| 5 | On a secure line the wiretap records bytes that say nothing | wiretap-secure.log (this episode's artifacts) + RFC 8446 abstract (rfc-editor.org/rfc/rfc8446.txt, read 2026-12-12) | RFC 8446: "designed to prevent eavesdropping, tampering, and message forgery" | demonstrated + officially documented | TLS 1.3, RFC 8446 (2018, final) | qualified claim in the film: "with the protections that are standard today" | verified |
| 6 | The listener still sees the connection happen | wiretap-secure.log timestamps and byte counts | The tap records sizes and times while the content says nothing | demonstrated | lab, 2026-12-12 | — | verified |
| 7 | A public bucket is readable by anyone with the address, no credentials | attacker-log.txt + AWS S3 User Guide (read 2026-12-12) | AWS S3: "Anonymous users (public access)... Making a resource public technically shares the resource with the anonymous user" | demonstrated + officially documented | lab stand-in; AWS S3 semantics | the lab bucket is a simplified stand-in for a real cloud bucket | verified |
| 8 | Real banks protect their transfers | RFC 8446 + the demonstrated secure-login mechanism | Reasoned: a bank site is a web site; when the connection is protected the content is protected the same way the secure login was | reasoned interpretation | general | PCI DSS requirement 4 could not be opened keylessly; the claim is not sourced to it | qualified |
| 9 | TLS 1.3 is a final standard | RFC 8446 header (rfc-editor.org, read 2026-12-12) | "Proposed Standard", August 2018 | officially documented | TLS 1.3 | — | verified |
| 10 | Threat model: the structured list of who you protect against | OWASP Threat Modeling (owasp.org/www-community/Threat_Modeling, read 2026-12-12) | "A threat model is a structured representation of all the information that affects the security of an application" | officially documented (professional body) | general | CSRC glossary has no "threat model" entry (checked 2026-12-12); the film's one-sentence definition is a teaching paraphrase of OWASP's wording | verified (labelled) |

## Primary sources
1. RFC 8446 — "The Transport Layer Security (TLS) Protocol Version 1.3", IETF, Proposed Standard, August 2018. https://www.rfc-editor.org/rfc/rfc8446.txt — abstract (eavesdropping protection). Read 2026-12-12.
2. CSRC glossary — "Data in Transit" and "Data-at-Rest" term pages, NIST CSRC. https://csrc.nist.gov/glossary/term/data_in_transit and https://csrc.nist.gov/glossary/term/data_at_rest — term pages open, sources cited (CNSSI 4009-2022, NIST IR 8473); definition text JS-loaded. Read 2026-12-12.
3. NIST SP 800-12 Rev. 1 — "An Introduction to Information Security", NIST, October 2019. https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-12r1.pdf — uses "information at rest and in transit" (ch. on communications protection). Read 2026-12-12.
4. AWS S3 User Guide — access control and data protection pages, AWS, read 2026-12-12. https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-overview.html — "Anonymous users (public access)... shares the resource with the anonymous user"; "data in transit and at rest".
5. OWASP — "Threat Modeling" community page, OWASP Foundation. https://owasp.org/www-community/Threat_Modeling — "A threat model is a structured representation of all the information that affects the security of an application". Read 2026-12-12.

## Caveats, honesty notes, and unverified items
- **The bank transfer is not demonstrated.** Its mark ("unreadable in transit under real protection") follows from the demonstrated secure-login mechanism and is stated in the film as described, not run. PCI DSS requirement 4 was checked and could not be opened keylessly; the film does not lean on it.
- **The lab bucket is a stand-in.** A real public cloud bucket was not used (needs an account); the lab's object store demonstrates no-credential readability, which AWS's own documentation states for public buckets.
- **The lab's certificate is self-signed, local only.** Certificate verification is a later episode (C1 · 15, C1 · 16); the film never shows or discusses it.
- **The lab client is a program acting as the browser.** The wiretap records what a browser would send; the film says "a visitor logs in" and shows the recorded traffic.
- **CSRC definition text did not render via curl** (JS-loaded pages); the terms' standard status and their CNSSI sourcing are verified, the paraphrased definitions rest on SP 800-12r1 usage and AWS wording. A claim that rests partly on vendor documentation says so here.
- **Length is an estimate** in the brief (~10 minutes); the measured figure replaces it after the first build.

## Research summary for the scriptwriter
- Qualified claim wording: on the secure line, say "with the protections that are standard today, those bytes do not give up the password" — never an absolute ("cannot be read" is unqualified).
- The bank row: mark it unreadable, and say plainly it is described, not run; support is the demonstrated mechanism, not PCI DSS (name PCI DSS nowhere).
- The bucket claim is demonstrated; label the bucket a simplified stand-in on screen ("a small stand-in for a cloud bucket").
- Term discipline: define data in transit and data at rest at first use; threat model is the payoff name (named concept: it is said, defined in one sentence, not taught as a methodology).
- TLS named with status: "final, RFC 8446, 2018" on screen; spoken as "T L S".
- Never say or show: any C1 · 1+ term, any site address, anything personal; "plain text" as two words is also out (the C1 · 1 term's pattern).
