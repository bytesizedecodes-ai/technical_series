# ep04 — The Secret That Isn't Secret — Kerckhoffs's Principle

Course 1 · Module A · Episode 2 (`C1 · 2`) · slug `the-secret-that-isnt-secret` · hook: **Myth**
Verified 2026-12-12 against live primary sources, and against a live run on this machine
(`build/ep04/artifacts/lab/transcript.txt`). The episode's source pages — FIPS 197 (upd1), Shannon 1949,
and the 1883 Kerckhoffs pages — were already preserved in `build/ep04/artifacts/` before this pass began;
what this pass added is the lab record, the live checks, and this file.

## Scope and term check

- **Introduces** (glossary row `C1 · 2`): algorithm, Kerckhoffs's principle, security through obscurity,
  NIST, FIPS.
- **Named, not taught** — glossary row `C1 · 1`: `AES (named)`. Here AES is spoken for the first time as
  the name the public document defines; the document's status (final FIPS) is shown on screen, and the
  steps inside it are Episode 7's. `CBC (named)` and `PBKDF2 (named)` stay names only, inside the one
  command line shown in the proof beat.
- **Deliberately never spoken in the narration:** cipher, block cipher, mode of operation, GCM, nonce,
  IV, padding (C1 · 3); symmetric, public key, private key (C1 · 4); hash, digest, encoding, base64,
  *code*, *encoded* (C1 · 5); confidentiality, integrity, authenticity, non-repudiation (C1 · 6). The
  next episode's title is spoken only inside the fixed bridge cue. Where a quoted document's own words
  contain one of them (FIPS 197 says *block cipher*, *confidentiality*, *symmetric*), those words appear
  on screen as the document wrote them and the narration says something plainer.
- **Non-glossary vocabulary, glossed at first use in the script:** *standard* — a document that
  describes something exactly, so anyone building it builds the same thing; *final* — the finished,
  settled version, not a draft; *design* — how the lock is built (the instructions, as opposed to the
  key). *Algorithm* is glossed here and is also a glossary term of this episode.
- **Reused from earlier episodes, in their established senses:** plaintext, ciphertext, encryption,
  decryption, key, secret phrase, *the lock*, *in plain sight* (C1 · 1); data at rest, data in transit,
  the listener on the line (C1 · 0). Episode 1 retired *attacker* in favour of *anyone*/*the thief*;
  this episode speaks *the attacker* in its own restatements of the principle (Episode 0's word, kept),
  and *the enemy* only inside quotation of the 1883 and 1949 texts.

## Artifacts — commands actually run

The lab is one script, `build/ep04/artifacts/lab/run.sh` (bash; the OpenSSL on this machine, `pdfinfo`,
`pdftotext`, `shasum`, `wc`, `grep`, `cmp`). It inspects the public document on this machine, then re-runs
Episode 1's lock and unlock beside it, and locks the same sentence a second time. Files kept:
`transcript.txt` (every command with its output and exit status), `run.sh`, and the files themselves —
`note.txt`, `note.enc`, `note.dec`, `note-again.enc`.

Recorded 2026-12-12 17:44 UTC on Darwin 27.2.0 arm64 · OpenSSL 3.6.2 (7 Apr 2026) · poppler 26.10.0.
The whole record, as it was written; the locked bytes differ on every run, and these are the run the
scenes copy from.

```

$ openssl version
OpenSSL 3.6.2 7 Apr 2026 (Library: OpenSSL 3.6.2 7 Apr 2026)
[exit 0]

$ pdfinfo ../FIPS-197-upd1.pdf | egrep "Title|Author|CreationDate|Pages"
Title:           Advanced Encryption Standard (AES)
Author:          National Institute of Standards and Technology
CreationDate:    Mon May  8 19:41:30 2023 IST
Pages:           46
[exit 0]

$ shasum -a 256 ../FIPS-197-upd1.pdf
62c86eb567f13edb8f71826e985da870b04ef6381634f303cdb16e84d47becd1  ../FIPS-197-upd1.pdf
[exit 0]

$ wc -c -l ../FIPS-197-upd1.pdf
    5082 1184436 ../FIPS-197-upd1.pdf
[exit 0]

$ pdftotext -f 4 -l 4 ../FIPS-197-upd1.pdf - | head -12
FIPS 197

A DVANCED E NCRYPTION S TANDARD (AES)

Federal Information
Processing Standards Publication 197
Published: November 26, 2001
Updated: May 9, 2023

Announcing the
ADVANCED ENCRYPTION STANDARD (AES)
Federal Information Processing Standards Publications (FIPS) are developed by NIST under 15
[exit 0]

$ printf "Meet me at the fountain.\n" > note.txt
[exit 0]

$ openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42
[exit 0]

$ openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42
[exit 0]

$ cmp note.txt note.dec && echo identical
identical
[exit 0]

$ grep -c Rijndael ../FIPS-197-upd1.pdf
6
[grep exit 0 (1 = no match, expected: the PDF is compressed)]

$ openssl list -cipher-commands | tr " " "\n" | grep -i aes
aes-128-cbc
aes-192-cbc
aes-256-cbc
aes-128-ecb
aes-192-ecb
aes-256-ecb
[exit 0]

$ openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-again.enc -pass pass:paper-tiger-42
[exit 0]

$ cmp -l note.enc note-again.enc | wc -l
      40
[exit 0]
```

What each status is:

| Example | Status | What it shows |
|---|---|---|
| The public document inspected on this machine | real, reproducible (the file is fixed) | 46 pages; 1,184,436 bytes; SHA-256 `62c86e…becd1` |
| Episode 1's lock, re-run | real, reproducible (the locked bytes differ on every run) | exit 0, nothing printed |
| The unlock with the same secret phrase | real, reproducible | `cmp` says identical |
| The same lock run twice | real, reproducible | 40 of the 48 bytes differ |
| The design name inside the document's bytes | real, this file only | `grep -c Rijndael` counts 6 lines |

**Honest note on the last row.** The lab plan expected `grep -c Rijndael` to find nothing because PDF text
is usually compressed. It found 6 lines: this PDF keeps some of its text uncompressed, including the
metadata stream, where *Rijndael* and *AES* appear in plain bytes (verified by byte offsets after the
run; the count is 6 lines, 8 occurrences). The episode therefore does **not** claim the name is hidden in
the file. The line the film uses is the honest one: the name is written where anyone can read it — on the
title page and in the abstract — while the sentence inside the locked file is not. The grep row is kept
in the record as run, with this note, rather than edited away.

Arithmetic (checked against the runs): the sentence file is 25 bytes; the locked file is 48 bytes
(Episode 1's record). The document is 46 pages and 1,184,436 bytes. Two lockings of the same sentence
with the same secret phrase differ in 40 of 48 bytes — the same figure as Episode 1's record, because
the eight matching bytes are the tool's label.

## Claims → sources

Class carries the claim's kind and its evidence label
(`technical-research-and-fact-checking/references/evidence-classification.md`). The definitions are
standards' words; the principle and its history are the documents' own words; the rest is what was
demonstrated on this machine or what NIST's own pages say.

| # | Claim in script | Primary source (URL + publication date) and exact section | Verbatim / value | Class | Scope / version | Caveat | Status |
|---|---|---|---|---|---|---|---|
| 1 | The lock from Episode 1 is defined in a public document: FIPS 197, *Advanced Encryption Standard (AES)* | FIPS 197 title page (preserved PDF, `build/ep04/artifacts/FIPS-197-upd1.pdf`, read 2026-12-12) | "Advanced Encryption Standard (AES)" · "Information Technology Laboratory / National Institute of Standards and Technology / Gaithersburg, MD 20899-8900" | specified · officially documented | FIPS 197-upd1 | the film shows no address (AGENTS.md) | Verified |
| 2 | The document is final; published 26 November 2001, updated 9 May 2023 | FIPS 197, inside cover and announcement pages iii–iv; CSRC publication page (read 2026-12-12) | "Published November 26, 2001; Updated May 9, 2023" · "This Standard became effective on May 26, 2002." · CSRC: "Updated May 9, 2023" | specified | FIPS 197-upd1 | the update "makes no technical changes" (Episode 1, claim 24): the design described is the 2001 design | Verified |
| 3 | The document is free for anyone to read | FIPS 197, title page (preserved PDF) | "This publication is available free of charge from:" (the address under it is never shown) | officially documented | — | — | Verified |
| 4 | NIST is the National Institute of Standards and Technology, and FIPS are its Federal Information Processing Standards | FIPS 197, Foreword (preserved PDF) | "The Federal Information Processing Standards Publication Series of the National Institute of Standards and Technology" | specified | — | the film expands both names once, at first use | Verified |
| 5 | The standard specifies three members — AES-128, AES-192, AES-256 — each transforming data in blocks of 128 bits, the suffix giving the key's bit length | FIPS 197, Abstract (preserved PDF) | "Three members of the Rijndael family are specified in this Standard: AES-128, AES-192, and AES-256. Each of them transforms data in blocks of 128 bits, and the numerical suffix indicates the bit length of the associated cryptographic keys." | specified | FIPS 197 | the narration says the plain sense; *bit* is Episode 0's plain word family (a byte's sense), not re-taught here | Verified |
| 6 | The document's name for the lock and its input: the instructions are the algorithm; the key parameter selects the transformation | FIPS 197, §1 Introduction and §2.1 Definitions (preserved PDF) | "A block cipher is a family of permutations of blocks that is parameterized by a sequence of bits called the key." · "Key — The parameter of a block cipher that determines the selection of a permutation from the block cipher family." | specified | FIPS 197 | *block cipher* and *permutation* are Episode 3's words; shown on screen as written, not spoken as taught terms | Verified |
| 7 | **Algorithm** is a finite set of step-by-step instructions for a problem-solving or computation procedure | RFC 4949 (IETF, Aug 2007), `$ algorithm` (I) | "A finite set of step-by-step instructions for a problem-solving or computation procedure, especially one that can be implemented by a computer." | definition · specified | — | one tier-one source; NIST's glossary agrees (claim 8) | Verified |
| 8 | NIST's glossary: an algorithm is a clearly specified mathematical process for computation — a set of rules that, followed, give a prescribed result | NIST CSRC Glossary, `algorithm` (read 2026-12-12) | "A clearly specified mathematical process for computation; a set of rules that, if followed, will give a prescribed result." (sources SP 800-107 Rev. 1, SP 800-133 Rev. 2, others) | definition · specified | — | both definitions are shown in the sources; the narration uses the plain sense | Verified |
| 9 | Kerckhoffs's second condition (1883): the system must not require secrecy, and must be able to fall into the enemy's hands without inconvenience | *La cryptographie militaire*, Journal des sciences militaires, vol. IX, Jan.–Feb. 1883, p. 12 (preserved page image, read 2026-12-12) | "2° Il faut qu'il n'exige pas le secret, et qu'il puisse sans inconvénient tomber entre les mains de l'ennemi ;" | specified · primary source | the 1883 paper, part 1 | the film quotes the French and gives the plain English beside it; no standards-grade English translation was found, so the English is this episode's own rendering, labelled as such | Verified (French) / Qualified (English rendering) |
| 10 | Kerckhoffs's third condition (1883): the key can be communicated and remembered without written notes, and changed or modified at will | same page, p. 12 | "3° La clef doit pouvoir en être communiquée et retenue sans le secours de notes écrites, et être changée ou modifiée au gré des correspondants ;" | specified · primary source | the 1883 paper, part 1 | as claim 9 | Verified (French) / Qualified (English rendering) |
| 11 | Kerckhoffs attacks secrecy of the design itself as the chief defect of all the systems of his day | same paper, p. 14 (preserved page image) | "Quant à la nécessité du secret, qui, à mes yeux, constitue le principal défaut de *tous* nos systèmes de cryptographie…" and "renoncer aux méthodes secrètes, et établir en principe qu'elle n'acceptera qu'un procédé qui puisse être enseigné au grand jour…" | specified · primary source | the 1883 paper, part 1 | shown on screen in extracts; the narration says the plain sense | Verified |
| 12 | Shannon (1949): the working assumption — the enemy knows the system being used | C. E. Shannon, "Communication Theory of Secrecy Systems", Bell System Technical Journal 28(4), Oct. 1949, pp. 656–715, p. 662 (preserved PDF) | "To make the problem mathematically tractable we shall assume that the enemy knows the system being used. That is, he knows the family of transformations, and the probabilities of choosing various keys." | specified · primary source | the 1949 paper | *family of transformations* is the paper's term; the narration says "the system" | Verified |
| 13 | Shannon's two answers: the assumption is weaker than it looks (an unknown system can be folded into the key), and it is the assumption ordinary in cryptographic studies — pessimistic, safe, and in the long run realistic | same paper, pp. 662–663 | "1. The restriction is much weaker than appears at first…" (the unknown system becomes part of the key) · "2. The assumption is actually the one ordinary used in cryptographic studies. It is pessimistic and hence safe, but in the long run realistic, since one must expect his system to be formed out eventually." [sic: "found out"] | specified · primary source | the 1949 paper | the film quotes the short sentences and says the sense of the long ones; the sense is not a quotation | Verified |
| 14 | The AES selection was an open process: NIST called publicly, candidates came from around the world, fifteen were announced on 20 August 1998, five finalists followed the first public comment round, and Rijndael was selected on 2 October 2000 | NIST CSRC, AES project page (read 2026-12-12); FIPS 197, §1 and Abstract | "On August 20, 1998, NIST announced a group of fifteen AES candidate algorithms… submitted by members of the cryptographic community from around the world." · "NIST selected five algorithms from the fifteen. The AES finalist candidate algorithms were MARS, RC6, Rijndael, Serpent, and Twofish" · "On October 2, 2000, NIST announced that it has selected Rijndael to propose for the AES." · FIPS 197 Abstract: "In 2000, NIST announced the selection of the Rijndael block cipher family as the winner of the Advanced Encryption Standard (AES) competition." | specified · officially documented | NIST's own account | finalist names other than the winner appear on screen only, if at all; the episode's point is the numbers (15 → 5 → 1) and the public rounds | Verified |
| 15 | The standard was published 26 November 2001, after a draft published for public review in February 2001 | NIST CSRC, AES project page; FIPS 197, inside cover | "the draft Federal Information Processing Standard (FIPS) for the AES, which was published for public review and comment in February 2001." · "The Advanced Encryption Standard (AES) was published as FIPS 197 on November 26, 2001." | specified · officially documented | — | — | Verified |
| 16 | **Kerckhoffs's principle**, as this episode states it: a system must remain safe even if everything about it except the key is public | claims 9–13 above | the principle is this episode's plain statement of claims 9, 10 and 12 | reasoned interpretation · teaching model | — | stated as the episode's own sentence, never as a quotation; the French and Shannon's sentences are shown beside it | Qualified |
| 17 | **Security through obscurity**: relying on the design staying secret instead of on the key | claim 11 above; script's own wording | the episode's plain definition; no standards-grade definition was found (searched 2026-12-12: RFC 3552 and RFC 7465 carry the idea without the glossary entry) | reasoned interpretation · teaching model | — | the term is glossed at first use; the episode does not present the gloss as a standards body’s words | Qualified |
| 18 | The document on this machine: 46 pages, 1,184,436 bytes, SHA-256 `62c86e…becd1`, titled *Advanced Encryption Standard (AES)*, author NIST, created 8 May 2023 | `build/ep04/artifacts/lab/transcript.txt`, `pdfinfo` and `shasum` lines (2026-12-12) | `Pages: 46` · `1184436` · `62c86eb567f13edb8f71826e985da870b04ef6381634f303cdb16e84d47becd1` | demonstrated · empirically observed | this file, this run | the film shows the title-page lines and the page count, not the hash | Verified |
| 19 | With the design known, Episode 1's lock still keeps the sentence: the same command, the design public, gives the same result — identical on unlock | `transcript.txt`, the two `openssl enc` lines and `cmp` | exit 0 · exit 0 · `identical` | demonstrated · empirically observed | OpenSSL 3.6.2; this run | the locked bytes differ on every run; the result does not | Verified |
| 20 | The same lock run twice with the same secret phrase gives two different files | `transcript.txt`, `cmp -l … \| wc -l` | `40` | demonstrated · empirically observed | with `-salt` (the default), as in Episode 1 | carries Episode 1's lesson; claimed here only as "the file can differ" | Verified |
| 21 | A secret design, once leaked, must be replaced by everyone at once; a leaked key can be changed by its owner alone | claims 9–11 and 13 above; the episode's reasoning | Kerckhoffs: the key is to be "changed or modified at will" by the correspondents; a system requiring secrecy is compromised if it reaches too many hands (p. 14) | reasoned interpretation | — | the "everyone at once" consequence is stated as reasoning from the sources, not as a quoted sentence | Qualified |
| 22 | Episode 3's artifact (the tease): the same file locked two ways | `docs/curriculum/cryptography.md`, row 3 | "Anatomy of a Cipher — Plaintext, Key, Ciphertext, Mode \| Contrast \| The same file encrypted in CBC and in GCM \| cipher, block cipher, mode of operation, CBC, GCM, nonce, IV, padding" | curriculum | — | the tease cue names neither mode; the names are spoken only in the bridge cue | Verified |
| 23 | Episode pointers and the five terms | `docs/curriculum/cryptography.md` | row 2 "The Secret That Isn't Secret — Kerckhoffs's Principle \| Myth \| FIPS 197, free for anyone to read" · glossary row `C1 · 2`: algorithm, Kerckhoffs's principle, security through obscurity, NIST, FIPS | curriculum | — | — | Verified |

## Primary sources

1. **FIPS 197 — *Advanced Encryption Standard (AES)***, National Institute of Standards and Technology,
   published 26 November 2001, updated 9 May 2023 (FIPS 197-upd1; no technical change from 2001).
   https://doi.org/10.6028/NIST.FIPS.197-upd1 · https://csrc.nist.gov/pubs/fips/197/final (title page;
   Foreword; Abstract; announcement pages; §1 Introduction; §2.1 Definitions; read 2026-12-12)
2. **Auguste Kerckhoffs, "La cryptographie militaire"**, *Journal des sciences militaires*, vol. IX,
   pp. 5–38 (part 1), January 1883, p. 12 (the six conditions) and p. 14 (on the necessity of secrecy).
   Preserved page images in `build/ep04/artifacts/`; the paper's original PDF is the source the images
   were taken from (the address printed on the preserved pages is never shown in the film).
3. **C. E. Shannon, "Communication Theory of Secrecy Systems"**, *Bell System Technical Journal* 28(4),
   October 1949, pp. 656–715, esp. pp. 662–663. Preserved PDF in `build/ep04/artifacts/`.
4. **NIST CSRC Glossary**, National Institute of Standards and Technology (living page; read 2026-12-12).
   https://csrc.nist.gov/glossary/term/algorithm (sourced from SP 800-107 Rev. 1, SP 800-133 Rev. 2,
   SP 800-135 Rev. 1, SP 800-175B Rev. 1, SP 800-56B Rev. 2, SP 800-90A Rev. 1, SP 800-90B)
5. **RFC 4949 — *Internet Security Glossary, Version 2***, R. Shirey, IETF, August 2007 (Informational).
   https://www.rfc-editor.org/rfc/rfc4949 (entries `$ algorithm`, `$ cryptographic algorithm`)
6. **NIST CSRC AES project page** (living page; read 2026-12-12). https://csrc.nist.gov/projects/aes
   (the 1997 call, the fifteen candidates of 20 August 1998, the five finalists, the selection of
   2 October 2000, the February 2001 draft, the publication of 26 November 2001)
7. **The record of this machine's run**: `build/ep04/artifacts/lab/transcript.txt`, made by
   `build/ep04/artifacts/lab/run.sh` on 2026-12-12 (not a publication; the evidence for every
   *demonstrated* claim). Tool versions there: OpenSSL 3.6.2, poppler 26.10.0.

## Caveats, honesty notes, and unverified items

- **The English of Kerckhoffs is this episode's own rendering.** The 1883 paper is in French. The film
  quotes his second and third conditions in the French exactly as printed (p. 12) and puts a plain
  English rendering beside them. No standards-grade published translation was found in this pass, so the
  rendering is labelled as a rendering, never as his English words. *Kerckhoffs's principle* as a named
  sentence ("a system must remain safe even if everything except the key is public") is the episode's
  plain statement of his conditions together with Shannon's assumption — a teaching model, qualified as
  such in the ledger (claims 16–17), not a quotation.
- **Shannon did not invent the assumption; he wrote it down as the field's practice.** His sentence is
  that the assumption is "actually the one ordinary used in cryptographic studies" (p. 662). The episode
  says 1949 wrote down what 1883 had demanded; it never says Shannon originated it.
- **The quoted documents contain later episodes' words.** FIPS 197's own text says *block cipher*,
  *confidentiality* and *symmetric*; Shannon's says *cryptogram* and *key* in his senses. Those words
  appear on screen inside quotation, exactly as printed, and the narration does not teach them
  (C1 · 3, C1 · 4, C1 · 6 own them). This is the same treatment Episode 1 gave the OpenSSL page.
- **The grep surprise is recorded, not smoothed over.** The lab expected the design's name to be absent
  from the raw bytes of the PDF and found it present in uncompressed metadata (8 occurrences). The
  episode claims only what is true: the name is in plain sight in the document anyone may read. See the
  artifacts section.
- **"Free for anyone to read" is the document's own words** — title page, "This publication is available
  free of charge". The film shows those words and never the address under them (AGENTS.md).
- **The 2023 update changes nothing technical.** FIPS 197-upd1 (9 May 2023) is the current text; the
  standard it carries is the 2001 standard (Episode 1, claim 24). The episode cites both dates exactly
  as the title page prints them.
- **Finalist names.** NIST's account names the five finalists (MARS, RC6, Rijndael, Serpent, Twofish).
  The episode's point is the narrowing (fifteen → five → one) and the public rounds; the other four
  names are not spoken, and appear on screen only if the storyboard needs them.
- **Pages that did not answer, so their claims are not made:** NIST's AES development page at
  `nist.gov/programs-projects/aes-development` returned 404; its account was taken from the CSRC project
  page instead (claim 14). No glossary definition of *security through obscurity* was found in RFC 3552
  or RFC 7465 (both searched 2026-12-12); the episode's gloss is its own (claim 17).
- **Not researched, so not said:** who Kerckhoffs or Shannon were beyond their papers; the rest of the
  six conditions; any other candidate's design; whether any named product follows the principle; how
  long a key would take to guess.
- **Length, an estimate until the script is drafted:** planned about 8 minutes (about 1,200 spoken words
  at about 150 words per minute of film). Episode 0's estimate said about 13 minutes for a film of
  11:44; Episode 1 planned about 9 and came out at 8:43. This file's estimate is replaced by the
  measured figure after the first build.
- **Search was free and keyless:** every page above was fetched with `curl`; nothing was read from a
  paid search or reader tool.
- **Nothing personal.** The film, its captions and its description name no person (the documents' authors
  are cited as authors, which the sources screen requires), no repository, no path inside it and no site
  address. The lab transcript carries no account name and no home path.

## Research summary for the scriptwriter

**Say plainly:** the lock from Episode 1 is written down in a public document — FIPS 197, *Advanced
Encryption Standard (AES)*, published by NIST in 2001, final, and free for anyone to read. The
instructions in it are an algorithm; the document is a standard. Kerckhoffs wrote in 1883 that a system
must not require secrecy and must be able to fall into the enemy's hands without inconvenience, while
the key can be remembered and changed at will. Shannon wrote in 1949 that the field works on the
assumption that the enemy knows the system — weaker than it looks, ordinary in the studies, pessimistic
and safe. And the standard itself was chosen in the open: fifteen candidates from around the world,
five finalists after public comment, one selection in 2000, a final document in 2001.

**Must be qualified:** the English of Kerckhoffs is a rendering (the French is shown); the principle
sentence is the episode's own statement, not a quotation; *security through obscurity* is glossed in
plain words, not quoted from a standards body; "replace everywhere at once" is reasoning from the
sources, not a quoted sentence.

**Must not be said:** cipher, block cipher, symmetric, mode of operation, nonce, IV, padding,
confidentiality, integrity, hash, base64, *code*, *encoded* — each belongs to a later episode and may
appear only inside quotation on screen. Also: no claim that the standard is strong because it is open
in so many words — say what happened (the open rounds, the narrowing, the selection) and let the
viewer draw it; no biography of Kerckhoffs or Shannon; no site address; "unbreakable" or "completely
secure" never.

**The thesis, as the narration says it** (hook, fourth cue): the instructions are public, and the lock
still holds — because the secret was never the instructions. It was always the key.
