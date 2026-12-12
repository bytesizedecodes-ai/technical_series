# ep03 — What Is Cryptography? Locking a Message in Plain Sight

Course 1 · Module A · Episode 1 (`C1 · 1`) · slug `what-is-cryptography` · hook: **Artifact**
Verified 2026-12-12 against live primary sources, and against a live experiment: every number below was produced by a command run on this machine (`build/ep03/artifacts/transcript.txt`, 139 lines).

## Scope and term check

- **Introduces** (glossary row `C1 · 1`): cryptography, plaintext, ciphertext, key, encryption, decryption.
- **Named, not taught** — glossary row `C1 · 1`: `AES (named)`, `CBC (named)`, `PBKDF2 (named)`. They appear only inside the `openssl enc` command line and on its status strip, and the screen says they belong to later episodes (AES → C1 · 7; CBC → C1 · 3). PBKDF2 has no later row of its own in the glossary, which the brief records as a gap in the slate.
- **Deliberately never spoken:** algorithm, Kerckhoffs's principle, security through obscurity, NIST, FIPS (C1 · 2); cipher, block cipher, mode of operation, GCM, nonce, IV, padding (C1 · 3); symmetric, public key, private key (C1 · 4); hash, digest, encoding, base64, *code*, *encoded* (C1 · 5); confidentiality, integrity, authenticity (C1 · 6); key derivation, session key (C1 · 14); salt (C1 · 17). The next episode's title is spoken only inside the fixed bridge cue. Where a source's own words contain one of them (the OpenSSL page says *cipher*, *salt*, *password*, *authentication*), the words may appear on screen as the source wrote them and the narration says something plainer.
- **Non-glossary vocabulary, glossed at first use in the script:** *command line* — the line you type in a terminal (cue `pass`); *secret phrase* — the words typed after `pass:` on it.
- **Reused from Episode 0, word for word:** the listener on the line, a byte ("the small units a network carries"), data at rest, data in transit — as "in transit or at rest" in cue `copy` (their plain definitions are Episode 0's: this course's own words, since NIST's glossary has none for the last two). Its word *attacker* is not spoken here.
- **The tool's words against the script's:** OpenSSL calls the secret a *password*; the script calls it a *secret phrase*, and calls what the tool makes from it the *key*. That is the documented behaviour (claim 13), and *how* the tool makes the key is Episode 14's.

## Artifacts — commands actually run

The whole experiment is one script, `build/ep03/artifacts/run.sh` (bash; the OpenSSL on this machine, `xxd`, `wc`, `cmp`, `dd`). It writes one sentence into a text file, locks it with one command, and then tries to unlock it three ways. The secret phrase is the last part of every command, so the narration's "the end of the command" (cue `pass`) is true of the record. Files kept: `transcript.txt` (every command with its output and exit status), `run.sh`, and the files themselves — `note.txt`, `note.enc`, `note.dec`, `note-second.enc`, `note-again.enc`, `wrong.dec`, `changed.enc`, `changed.dec`.

Recorded 2026-12-12 11:41:50 UTC on Darwin 27.2.0 arm64 · OpenSSL 3.6.2 (7 Apr 2026) · xxd 2025-08-24. The whole record, as it was written; the locked bytes differ on every run, and these are the run the scenes copy from.

```

$ openssl version
OpenSSL 3.6.2 7 Apr 2026 (Library: OpenSSL 3.6.2 7 Apr 2026)
[exit 0]

$ xxd -v 2>&1 | head -1
xxd 2025-08-24 by Juergen Weigert et al.
[exit 0]

$ uname -srm
Darwin 27.2.0 arm64
[exit 0]

$ date -u
Sat Dec 12 11:41:50 UTC 2026
[exit 0]

$ printf "Meet me at the fountain.\n" > note.txt
[exit 0]

$ cat note.txt
Meet me at the fountain.
[exit 0]

$ wc -c note.txt
      25 note.txt
[exit 0]

$ xxd note.txt
00000000: 4d65 6574 206d 6520 6174 2074 6865 2066  Meet me at the f
00000010: 6f75 6e74 6169 6e2e 0a                   ountain..
[exit 0]

$ openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42
[exit 0]

$ wc -c note.txt note.enc
      25 note.txt
      48 note.enc
      73 total
[exit 0]

$ xxd note.enc
00000000: 5361 6c74 6564 5f5f 9359 b56b dd13 06cc  Salted__.Y.k....
00000010: 475c 9ff9 4039 5f83 085e 55d7 a8f9 311f  G\..@9_..^U...1.
00000020: c8c5 b1e0 d02a 599b ca9b dc76 9644 ba59  .....*Y....v.D.Y
[exit 0]

$ head -c 8 note.enc; echo
Salted__
[exit 0]

$ strings note.enc
Salted__
[exit 0]

$ grep -c fountain note.enc
0
[exit 1]

$ openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out wrong.dec -pass pass:paper-tiger-43
bad decrypt
00D30BFB01000000:error:1C800064:Provider routines:ossl_cipher_unpadblock:bad decrypt:providers/implementations/ciphers/ciphercommon_block.c:107:
[exit 1]

$ wc -c wrong.dec
      16 wrong.dec
[exit 0]

$ xxd wrong.dec
00000000: 58cf 0388 8175 5385 8f32 9f14 8652 42f5  X....uS..2...RB.
[exit 0]

$ openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42
[exit 0]

$ cat note.dec
Meet me at the fountain.
[exit 0]

$ cmp note.txt note.dec && echo identical
identical
[exit 0]

$ openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-second.enc -pass pass:summer-rain-90
[exit 0]

$ wc -c note-second.enc
      48 note-second.enc
[exit 0]

$ xxd note-second.enc
00000000: 5361 6c74 6564 5f5f d716 e644 3bd6 6b8d  Salted__...D;.k.
00000010: 4d8b 23de c52a afa2 b326 1ecc 54e7 dace  M.#..*...&..T...
00000020: 83f6 0e6d 18de 5987 def3 45f5 e6f0 e915  ...m..Y...E.....
[exit 0]

$ cmp -l note.enc note-second.enc | wc -l
      39
[exit 0]

$ openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-again.enc -pass pass:paper-tiger-42
[exit 0]

$ wc -c note-again.enc
      48 note-again.enc
[exit 0]

$ xxd note-again.enc
00000000: 5361 6c74 6564 5f5f 59dc 04a4 84ed f1bf  Salted__Y.......
00000010: 71b3 966f 5631 3dec 14b5 8025 ef67 1e87  q..oV1=....%.g..
00000020: c9a9 5c00 e96c 8169 2823 2007 a000 664b  ..\..l.i(# ...fK
[exit 0]

$ cmp -l note.enc note-again.enc | wc -l
      40
[exit 0]

$ cp note.enc changed.enc
[exit 0]

$ printf "\x00" | dd of=changed.enc bs=1 seek=20 conv=notrunc status=none
[exit 0]

$ openssl enc -d -aes-256-cbc -pbkdf2 -in changed.enc -out changed.dec -pass pass:paper-tiger-42
[exit 0]

$ xxd changed.dec
00000000: ad14 80ee 3233 0c4e 4503 184a e04f 07e2  ....23.NE..J.O..
00000010: 6f75 6e74 2169 6e2e 0a                   ount!in..
[exit 0]

$ tail -c 9 changed.dec
ount!in.
[exit 0]

$ cmp note.txt changed.dec && echo identical
note.txt changed.dec differ: char 1, line 1
[exit 1]
```

What each status is:

| Example | Status | What it shows |
|---|---|---|
| The sentence locked with one command | real, reproducible (the locked bytes differ on every run) | 25 bytes in, 48 bytes out |
| The right secret phrase | real, reproducible | the sentence comes back; `cmp` says identical |
| The wrong secret phrase | real; the error line is this OpenSSL's | `bad decrypt`, exit status 1 |
| A second secret phrase; the same phrase again | real, reproducible | 48 bytes either way; 40 of the 48 bytes differ from the first file |
| One changed byte in the locked file | real, for one byte at one position | exit status 0, no message, a wrong file out |

Arithmetic (checked against the dump): `Meet me at the fountain.` is 24 characters, plus the line end = 25 bytes. The locked file is 8 bytes of marker (`Salted__`), 8 bytes of a random value, and 32 bytes of locked data. `grep -c fountain` counts 0. `cmp -l` lists 40 differing bytes: the 8 that match are the marker.

## Claims → sources

Class carries the claim's kind and its evidence label (`technical-research-and-fact-checking/references/evidence-classification.md`). The definitions are standards' words; the rest is what was demonstrated or what the tool's own documentation says.

| # | Claim in script | Primary source (URL + publication date) and exact section | Verbatim / value | Class | Scope / version | Caveat | Status |
|---|---|---|---|---|---|---|---|
| 1 | A text file holding one sentence is 25 bytes | `transcript.txt`, `wc -c note.txt` (2026-12-12) | `25 note.txt` | demonstrated · empirically observed | this file, this run | — | Verified |
| 2 | One command locks it, and the locked file is 48 bytes | `transcript.txt`, the `openssl enc` line and `wc -c note.txt note.enc` | exit 0 · `48 note.enc` | demonstrated · empirically observed | OpenSSL 3.6.2 | the locked bytes differ on every run; the size does not | Verified |
| 3 | The word *fountain* is not in the locked file | `transcript.txt`, `grep -c fountain note.enc` | `0` | demonstrated · empirically observed | this run | a search for the one word, not a proof about every word; the hex dump shows the rest | Verified |
| 4 | The locked file opens with a label, `Salted__`, that is not part of the sentence | `transcript.txt`, `head -c 8 note.enc` and the two dumps | `Salted__` · 40 of 48 bytes differ between two locked files | demonstrated · empirically observed | with `-salt` (the default) | the label is written whenever a salt is used | Verified |
| 5 | The first bytes of the locked file store a random value for unlocking later | openssl-enc(1), OpenSSL 3.6, *Notes* (living page, read 2026-12-12) | "When the salt is generated at random …, the first bytes of the encrypted data are reserved to store the salt for later decrypting." · `-saltlen`: "For compatibility reasons, the default is 8 bytes." | officially documented | OpenSSL 3.6; 3.x | the page does not print the word `Salted__`; the dump does | Verified |
| 6 | Why 48: the lock works on 32-byte pieces once the sentence is padded to fill one | openssl-enc(1), *Notes*; FIPS 197, *Abstract* (26 Nov 2001, updated 9 May 2023) | "All the block ciphers normally use PKCS#7 padding, also known as standard block padding." · "Each of them transforms data in blocks of 128 bits" | officially documented · specified | AES-256-CBC; 25 bytes padded to 32 | the sum 8 + 8 + 32 is this episode's reading of the dump and the two documents | Qualified |
| 7 | **Encryption** is the transformation of data into a form that conceals its meaning | RFC 4949 (IETF, Aug 2007), `$ encryption` 1; NIST CSRC Glossary, `encryption` (living page, read 2026-12-12) | "Cryptographic transformation of data (called "plain text") into a different form (called "cipher text") that conceals the data's original meaning and prevents the original form from being used." · "The cryptographic transformation of data to produce ciphertext." | definition · specified | — | — | Verified |
| 8 | **Decryption** is the reverse that restores the original form | RFC 4949, secondary definition under `$ encryption`; NIST CSRC Glossary, `encryption` (from SP 800-82r3) | "The corresponding reverse process is "decryption", a transformation that restores encrypted data to its original form." | definition · specified | — | NIST's own `decryption` page did not answer (HTTP 503), so the word is from the IETF glossary and inside NIST's `encryption` entry | Verified |
| 9 | **Plaintext** is the data that goes into the encryption | NIST CSRC Glossary, `plaintext` (from CNSSI 4009-2022, itself from RFC 4949; from SP 800-67 Rev. 2); RFC 4949, `$ plain text` 1 | "Data that is input to an encryption process." · "Intelligible data that has meaning and can be read or acted upon without the application of decryption." | definition · specified | — | — | Verified |
| 10 | **Ciphertext** is data in its encrypted form | NIST CSRC Glossary, `ciphertext` (from SP 800-12 Rev. 1, SP 800-57 Part 1 Rev. 5; from SP 800-38A) | "Data in its encrypted form." · "Encrypted data." | definition · specified | — | — | Verified |
| 11 | **Cryptography** is the discipline of transforming data to hide its meaning and of restoring it | NIST CSRC Glossary, `cryptography` (from CNSSI 4009-2022); RFC 4949, `$ cryptography` 1 | "Art or science concerning the principles, means, and methods for rendering plain information unintelligible and for restoring encrypted information to intelligible form." | definition · specified | — | both definitions also name two other jobs (preventing undetected change and unauthorized use); this episode shows the first only, and says so | Verified |
| 12 | A **key** is the input that varies what the transformation does | RFC 4949, `$ key` 1a (Aug 2007) | "An input parameter used to vary a transformation function performed by a cryptographic algorithm." | definition · specified | — | NIST's `key` page did not answer (HTTP 503): one tier-one source. The narration must not use the word *algorithm* | Verified |
| 13 | The command is given a secret phrase, and the tool makes the key from it | openssl-enc(1), *Description*, `-pass arg`, `-pbkdf2`; RFC 8018 (IETF, Jan 2017), §5.2 | "…using keys based on passwords or explicitly provided." · "-pass arg  The password source." · "Use PBKDF2 algorithm with a default iteration count of 10000" · "PBKDF2 applies a pseudorandom function … to derive keys." | officially documented · specified | OpenSSL 3.6; RFC 8018 | *how* is not taught here (C1 · 14) | Verified |
| 14 | With the right secret phrase the original file comes back, byte for byte | `transcript.txt`, `cmp note.txt note.dec && echo identical` | `identical` (exit 0) | demonstrated · empirically observed | this run | — | Verified |
| 15 | With a wrong secret phrase the tool stops: `bad decrypt` | `transcript.txt`, the `paper-tiger-43` line | `bad decrypt` · `error:1C800064:Provider routines:ossl_cipher_unpadblock:bad decrypt` · exit status 1 | demonstrated · empirically observed | OpenSSL 3.6.2; this run | a wrong key is **not always** noticed (claim 21), and the run left a 16-byte partial file | Qualified |
| 16 | `-d` is what unlocks | openssl-enc(1), `-e`, `-d` | "-e Encrypt the input data: this is the default." · "-d Decrypt the input data." | officially documented | OpenSSL 3.x | — | Verified |
| 17 | The same sentence does not give the same locked file twice, even with the same secret phrase | `transcript.txt`, `note-again.enc` | `48 note-again.enc` · `cmp -l note.enc note-again.enc \| wc -l` → `40` | demonstrated · empirically observed | with `-salt` (the default) | a different secret phrase gives a different file too (40 of 48), so a *different file* is no evidence about the key | Verified |
| 18 | The tool is meant to mix in a fresh random value each time | openssl-enc(1), *Notes* | "Without the salt option … the same password always generates the same encryption key." · "-salt Use salt (randomly generated or provide with -S option) when encrypting, this is the default." | officially documented | OpenSSL 3.x | — | Verified |
| 19 | On the secure line of Episode 0 the listener recorded bytes that said nothing | `build/ep05/sources.md` claim 2 and `wiretap-secure.log` (2026-12-11) | a 209-byte block `17 03 03 00 cc …`; `grep -c` → `0` | demonstrated (Episode 0) · empirically observed | that run | — | Verified |
| 20 | A secure connection is designed to stop eavesdropping, and its data records are encrypted | RFC 8446 (IETF, Aug 2018), *Abstract*; §4.2.10 | "TLS allows client/server applications to communicate over the Internet in a way that is designed to prevent eavesdropping, tampering, and message forgery." · records "with an external content type of "application_data" (indicating that they are encrypted)" | specified | TLS 1.3 | Episode 0's run used TLS 1.3; other versions are not claimed; the handshake itself is C1 · 16 | Verified |
| 21 | A wrong key is not always noticed by this command | openssl-enc(1), *Notes* | "This allows a rudimentary integrity or password check to be performed. However, since the chance of random data passing the test is better than 1 in 256 it isn't a very good test." | officially documented | this command, any 3.x | the script says only that a changed file got through (claim 23); it does not teach padding (C1 · 3) | Verified |
| 22 | This command is not built to check that a file is unchanged: its own check is rudimentary, and it does not support the modes that do | openssl-enc(1), *Notes* | "This command does not support authenticated encryption modes like CCM and GCM, and will not support such modes in the future." · "For bulk encryption of data, whether using authenticated encryption modes or other modes, openssl-cms(1) is recommended, as it provides a standard data format and performs the needed key/iv/nonce management." | officially documented | this command, 3.x | the same page also says: "A beginner is advised to just use a strong block cipher, such as AES, in CBC mode." So the script calls the command old and plain, not *unsafe*, and does not recommend another tool | Verified |
| 23 | One changed byte of the locked file was unlocked with no error, and gave a wrong file | `transcript.txt`, `changed.enc` | byte 21 set to `00` · exit status 0, nothing printed · `changed.dec` = `ad14 80ee 3233 0c4e 4503 184a e04f 07e2 6f75 6e74 2169 6e2e` · `cmp` → "differ: char 1, line 1" | demonstrated · empirically observed | one byte, one position, this run | with a change elsewhere the command might have stopped with `bad decrypt`; the claim is that a change *can* go unnoticed | Qualified |
| 24 | AES is a final FIPS; the 256 is the key's length in bits | FIPS 197, *Advanced Encryption Standard (AES)*, NIST (26 Nov 2001; updated 9 May 2023), Abstract; CSRC publication page, planning note 05/09/2023 | "Three members of the Rijndael family are specified in this Standard: AES-128, AES-192, and AES-256. Each of them transforms data in blocks of 128 bits, and the numerical suffix indicates the bit length of the associated cryptographic keys." · "This release updates the original publication of FIPS 197 (2001), but makes no technical changes to the algorithm specified in the standard." | specified | FIPS 197, final | status is shown on screen; *FIPS* is not spoken (C1 · 2) | Verified |
| 25 | CBC is defined by a final NIST recommendation, which is being revised | NIST SP 800-38A, *Recommendation for Block Cipher Modes of Operation: Methods and Techniques* (Dec 2001), §6.2; CSRC publication page, planning note 12/09/2026 | "The Cipher Block Chaining (CBC) mode is a confidentiality mode whose encryption process features the combining ("chaining") of the plaintext blocks with the previous ciphertext blocks." · "An initial public draft of Revision 1 has been posted for public comment through January 29, 2027." | specified | SP 800-38A (2001 Edition) | it is a NIST recommendation, not a FIPS; its Revision 1 is a first public draft, not a final text. Status shown on screen | Verified |
| 26 | PBKDF2 is an IETF specification | RFC 8018, *PKCS #5: Password-Based Cryptography Specification Version 2.1* (IETF, Jan 2017), §5.2 "PBKDF2"; openssl-enc(1), `-pbkdf2` | "PBKDF2 applies a pseudorandom function … to derive keys." · Category: Informational · Obsoletes: 2898 | specified | RFC 8018 | an Informational RFC: neither a FIPS, nor a draft, nor *selected*. Status shown on screen | Verified |
| 27 | The next episode's artifact is free for anyone to read | FIPS 197, inside cover (the PDF fetched 2026-12-12 with no account) | "This publication is available free of charge: https://doi.org/10.6028/NIST.FIPS.197-upd1" | demonstrated · officially documented | — | the film shows no address (AGENTS.md) | Verified |
| 28 | Episode pointers, the six terms and their episode | `docs/curriculum/cryptography.md` | row 1 "What Is Cryptography? Locking a Message in Plain Sight \| Artifact \| A file encrypted with one OpenSSL command; the ciphertext" · row 2 "The Secret That Isn't Secret — Kerckhoffs's Principle \| Myth \| FIPS 197, free for anyone to read" · glossary rows `C1 · 1` | curriculum | — | — | Verified |

## Primary sources

1. **RFC 4949 — *Internet Security Glossary, Version 2***, R. Shirey, IETF, August 2007 (Informational; obsoletes RFC 2828). https://www.rfc-editor.org/rfc/rfc4949 (entries `cryptography`, `plain text`, `encryption` and the secondary definition there, `key`; read 2026-12-12)
2. **NIST CSRC Glossary**, National Institute of Standards and Technology (living pages; read 2026-12-12) — https://csrc.nist.gov/glossary/term/plaintext · https://csrc.nist.gov/glossary/term/ciphertext · https://csrc.nist.gov/glossary/term/encryption · https://csrc.nist.gov/glossary/term/cryptography (their definitions are sourced from CNSSI 4009-2022, NIST SP 800-12 Rev. 1, SP 800-57 Part 1 Rev. 5, SP 800-38A and SP 800-67 Rev. 2)
3. ***openssl-enc(1)***, OpenSSL documentation, version 3.6 (living page; read 2026-12-12; the machine's OpenSSL is 3.6.2). https://docs.openssl.org/3.6/man1/openssl-enc/ (Description; Options `-e`, `-d`, `-pass`, `-pbkdf2`, `-salt`, `-saltlen`; Notes)
4. **FIPS 197 — *Advanced Encryption Standard (AES)***, NIST, 26 November 2001, updated 9 May 2023. https://doi.org/10.6028/NIST.FIPS.197-upd1 · https://csrc.nist.gov/pubs/fips/197/final (inside cover; Abstract; planning note of 05/09/2023)
5. **NIST SP 800-38A — *Recommendation for Block Cipher Modes of Operation: Methods and Techniques***, Morris Dworkin, NIST, December 2001 (2001 Edition). https://csrc.nist.gov/pubs/sp/800/38/a/final (§6.2 "The Cipher Block Chaining Mode"; planning note of 12/09/2026)
6. **RFC 8018 — *PKCS #5: Password-Based Cryptography Specification Version 2.1***, B. Kaliski, M. Moriarty (ed.), A. Rusch, IETF, January 2017 (Informational; obsoletes RFC 2898). https://www.rfc-editor.org/rfc/rfc8018 (§5.2 "PBKDF2")
7. **RFC 8446 — *The Transport Layer Security (TLS) Protocol Version 1.3***, E. Rescorla, IETF, August 2018 (Standards Track). https://www.rfc-editor.org/rfc/rfc8446 (Abstract; §4.2.10 "Early Data Indication")
8. **The record of this machine's run**: `build/ep03/artifacts/transcript.txt`, made by `build/ep03/artifacts/run.sh` on 2026-12-12 (not a publication; the evidence for every *demonstrated* claim)

## Caveats, honesty notes, and unverified items

- **"Forty-eight bytes that say nothing" — said carefully.** Episode 0's tease promised it. The first eight bytes are literally the word `Salted__` and the next eight are a random value; none of the sentence is in the file. This episode says the *sentence* is gone from the file and that the file opens with a label the tool writes; it never says every byte is meaningless.
- **A different locked file is no evidence about the key.** With the default salt the tool mixes in a fresh random value each run, so the same secret phrase twice gave two files differing in 40 of 48 bytes (claim 17). The episode therefore does not teach "a different key gives a different ciphertext" as its proof of what a key is. What the secret decides, and what the episode shows, is whether the sentence comes back.
- **`bad decrypt` is not a promise.** The tool's own page calls its check "a rudimentary integrity or password check … better than 1 in 256 … isn't a very good test" (claim 21). In this run a wrong phrase was caught. The episode says the tool *stopped*, in this run; it does not say a wrong key is always caught.
- **The wrong phrase left a partial file.** `wrong.dec`, 16 bytes of noise, was written before the tool gave up. The episode does not say "nothing was written".
- **One changed byte, one position.** The changed-file demonstration (claim 23) is for byte 21. It shows that a change *can* pass unnoticed. The episode says that and no more.
- **The command is old and plain, not *unsafe*.** Its documentation says it does not support authenticated encryption modes and recommends another tool for bulk data; the same page also advises a beginner to use AES in CBC mode with it. The episode uses the command to show what encryption is, states the limit once, and recommends nothing.
- **What cryptography is, beyond this episode.** Both glossaries define cryptography with three jobs: hiding meaning, preventing undetected change, preventing unauthorized use. This episode shows the first. The script says there are other jobs and hands them to later episodes; it never speaks *confidentiality*, *integrity* or *authentication*.
- **The names in the command are not taught.** AES, CBC and PBKDF2 appear only in the command line and in the status strip beside it, with their status (claims 24–26) and the words "later episodes". CBC's status is the delicate one: the 2001 recommendation is final, and its Revision 1 is a *first public draft* (comment to 29 January 2027).
- **Pages that did not answer, so their claims are not made:** NIST's glossary pages for `key` and `decryption` (HTTP 503, rate-limited, tried four times on 2026-12-12) — the definitions come from RFC 4949 and from inside NIST's `encryption` entry; and the CSRC page for SP 800-38A Rev. 1 (HTTP 503) — its state is taken from the planning note on the 2001 edition's page.
- **Script review, 2026-12-12.** An independent read of the approved script found three accuracy problems — the unlock step said the two files were "swapped"; the narration put the secret phrase where the recorded command did not have it; the limit was stated as *no* check — and fourteen smaller ones. Suren's word was "fix all findings". The script, the brief, the storyboard and this file carry the corrections, and the experiment was recorded again with the secret phrase last.
- **Not researched, so not said:** where the word *cryptography* comes from; how the tool turns the secret phrase into a key; what other operating systems print; whether any named product, app or website encrypts a file this way; how long a key would take to guess.
- **`strings` is not used on air.** In this run `strings note.enc` printed `Salted__K`, because the first random byte happened to be a readable `K`. The result depends on the run, so the film uses the hex dump and `grep -c` instead.
- **Data at rest and data in transit** keep Episode 0's plain definitions; NIST's glossary has no definition of either (noted there on 2026-12-11).
- **Length, measured after the build that followed the script review (2026-12-12):** 55 cues, 1,266 words, 522.7 s = 8:43 on the voice reference of 12 December (515.4 s = 8:35 on the previous voice), at 157.1 words per minute of speech (159.5) — the approved pace. The brief planned about 9 minutes and the script gate estimated 8:23.
- **Search was free and keyless:** every page above was fetched with `curl`; nothing was read from a paid search or reader tool.
- **Nothing personal.** The film, its captions and its description name no person, no repository, no path inside it and no site address. The transcript was checked: it carries no account name and no home path, and the film shows only the commands, never the error line's path inside OpenSSL.

## Research summary for the scriptwriter

**Say plainly:** what encryption, decryption, plaintext, ciphertext and key are (the glossaries' words, in plain ones); that one command locked a 25-byte file into 48 bytes and the right secret phrase brought the sentence back exactly; that a wrong secret phrase stopped the tool; that the locked file can be seen by anyone and still not say what it means — which is what Episode 0's listener saw on the secure line.

**Must be qualified:** "bad decrypt" happened in this run (not "a wrong key is always caught"); one changed byte got through unnoticed (not "it never notices changes"); the locked file starts with a label (not "48 meaningless bytes"); the command is old and plain (not "unsafe").

**Must not be said:** cipher, algorithm, password (say *secret phrase*), salt (say *a fresh random value*), padding, authenticated, integrity, confidentiality, symmetric, base64, encoded, code, hash — each belongs to a later episode; any claim about how strong the lock is; any named product; "unbreakable" or "completely secure".

**The limit, as the narration says it** (cues `limit`, `another-job`, `caution`): the command's check that a file is unchanged is weak, and a change can slip past it; the command was not built for that job. Never "it does not check at all": the `bad decrypt` this episode shows is that weak check firing.

**Do not teach as the proof of the key:** "a different key gives a different ciphertext". The same key gives a different ciphertext too on every run (claim 17). The key's proof is the unlock: right secret, sentence back; wrong secret, stopped.
