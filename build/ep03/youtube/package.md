# YouTube Upload Package — Course 1 · Episode 1

**What Is Cryptography? Locking a Message in Plain Sight** (folder id `ep03`, 8:43)

Prepared 2026-12-12 and confirmed against the fourth master of that day — the first measured −17.3 LUFS, the
narration was normalised again and the film rendered again at −16.0 LUFS; then, at Suren's word, every screen
was made again with a picture drawn in code on each and fewer words, and the film was rendered a fourth time —
before Suren's review of the film. If his feedback changes the film, the chapter times below are regenerated
from `timeline.json` and this file is updated. The fourth master has the same script, the same narration and
the same chapter times as the third (the cloned voice on the reference of 12 December, −16.0 LUFS, 55 of 55
caption windows with audio); only its screens changed.

## Before uploading

- **Nothing personal, by Suren's word (11 December 2026).** No episode names him, the repository, a path
  inside it or a site address. The film, its captions and the description below carry none of them, and
  `npm run typecheck` fails if one appears.
- **No viewer-facing link was given for this episode.** The film shows every command on screen; the
  description points at no script, repository or site.
- **Narration source**, as the last voice build reported it: 55 cues, all Suren's own cloned voice
  (generated locally with Qwen3-TTS from his reference recording); no human takes in this episode.
- **The title is proposed, not yet chosen.** Section 1 gives the one to use and two alternatives.

## 1. Title

**What Is Cryptography? Locking a Message in Plain Sight** (54 characters)

Alternatives:
- What Is Cryptography? Encrypt a File With One Command (53)
- Plaintext, Key, Ciphertext: What Cryptography Really Does (57)

## 2. Description

One sentence in a text file. One command. The file turns into forty-eight bytes that say nothing —
and the same command, with the right secret, turns it back.

This is Episode 1 of Course 1, Cryptography Foundations: From Zero to Post-Quantum. Episode 0 asked
who can read your data; this one shows the lock. You will see, on a real file, what encryption does:
what plaintext, the key and ciphertext are, how the same command runs the lock the other way, what a
wrong secret does, and why locked data can sit in plain sight and still keep its meaning. It ends
with one limit you should know about, and five steps you can run yourself.

Everything shown was recorded on this machine on 12 December 2026, with OpenSSL 3.6.2.

**Chapters**
0:00 One command locks a file
0:37 Why it matters
1:19 First names: plaintext, ciphertext, encryption
2:41 The key
3:54 Unlocking
4:58 In plain sight — and one limit
6:08 Run it yourself: five steps
8:00 Takeaway
8:27 Sources and next episode

**Check yourself** (put your answers in the comments)
1. A sentence file was encrypted and is now 48 bytes. What is the file before the lock called, what
   is the file after it called, and what is the step between them called?
2. You lock the same sentence twice with the same secret phrase and get two different locked files.
   Does that mean the key changed? What does the secret phrase actually decide?
3. You change one byte of a locked file and then unlock it with the right secret phrase. Does this
   command warn you? What does its own manual say about how good that check is?

**Terms in this episode**
- **Cryptography** — the craft of changing data so that its meaning is hidden, and of bringing that
  meaning back.
- **Plaintext** — the data that goes into the lock: anyone who opens it can read it.
- **Encryption** — the step that changes plaintext into ciphertext.
- **Ciphertext** — the data in its locked form.
- **Key** — the input the lock needs to turn data into ciphertext, and back. Here the tool makes it
  from a secret phrase.
- **Decryption** — the step that turns ciphertext back into the plaintext it came from.
- **Secret phrase** — the words typed after `pass:` on the command line. It is never stored in the
  locked file.
- **Command line** — the line you type in a terminal.
- **Byte** — the small unit a file is measured in. The sentence in this episode is 25 bytes.
- **OpenSSL** — the tool that runs the `openssl` command.
- **AES** — the name of the lock this command uses. It is defined in a public standard, FIPS 197; a
  later episode takes it apart.
- **CBC** — a way of applying that lock to a file piece by piece, so that identical pieces do not
  produce identical results. A later episode.
- **PBKDF2** — the step that turns the secret phrase into a key. Later in the course.
- **Data at rest** — data that is waiting: on a laptop, on a server, in a backup.
- **Data in transit** — data that is moving: from your machine to another one.
- **Listener on the line** — someone who can read whatever crosses a network.

**Primary sources**
- IETF RFC 4949 — Internet Security Glossary, Version 2 (R. Shirey, August 2007) —
  https://www.rfc-editor.org/rfc/rfc4949
- NIST CSRC Glossary — plaintext, ciphertext, encryption, cryptography (read 12 December 2026) —
  https://csrc.nist.gov/glossary/term/plaintext
  https://csrc.nist.gov/glossary/term/ciphertext
  https://csrc.nist.gov/glossary/term/encryption
  https://csrc.nist.gov/glossary/term/cryptography
- OpenSSL documentation — openssl-enc(1), version 3.6: Description, Options, Notes (read 12 December
  2026) — https://docs.openssl.org/3.6/man1/openssl-enc/
- NIST FIPS 197 — Advanced Encryption Standard (AES) (26 November 2001, updated 9 May 2023) —
  https://csrc.nist.gov/pubs/fips/197/final
- NIST SP 800-38A — Recommendation for Block Cipher Modes of Operation (December 2001), §6.2 —
  https://csrc.nist.gov/pubs/sp/800/38/a/final
- IETF RFC 8018 — PKCS #5: Password-Based Cryptography Specification Version 2.1 (January 2017),
  §5.2 — https://www.rfc-editor.org/rfc/rfc8018
- IETF RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3 (August 2018), Abstract —
  https://www.rfc-editor.org/rfc/rfc8446

## 3. Tags

what is cryptography, cryptography explained, encryption explained, plaintext ciphertext key, openssl
encrypt file, encryption for beginners, cryptography tutorial, cybersecurity for beginners, AES
explained, data at rest, information security course

## 4. Thumbnail

`out/course-1/00.episode1/thumbnail.png` — title lines **WHAT IS / CRYPTOGRAPHY?**, Course 1 · Episode 1.

## 5. Studio settings

| Field | For this episode |
| --- | --- |
| Video | `out/course-1/00.episode1/what-is-cryptography.mp4` |
| Thumbnail | `out/course-1/00.episode1/thumbnail.png` |
| Playlist | Course 1 — Cryptography Foundations: From Zero to Post-Quantum (after Episode 0) |
| Audience | No, it's not made for kids |
| Age restriction | none |
| Altered content | **Suren's decision.** The narration is his own cloned voice, generated locally (Qwen3-TTS from his reference recording). This episode contains no human takes. |
| Automatic chapters | off — the description above supplies them |
| Tags | from section 3 |
| Language and captions | English; upload `out/course-1/00.episode1/what-is-cryptography.srt` as subtitles |
| License and distribution | Standard YouTube License; embedding allowed |
| Category | Science & Technology |
| Comments | on |
| Visibility and publish time | Suren's |

## What is a requirement, what is a practice, what is Suren's

- **Required by the platform:** the file formats in the table above (the film 1920×1080, H.264 and AAC;
  the thumbnail 3840×2160 PNG under 50 MB), the description under 5,000 characters, the audience
  setting.
- **Recommended by this channel's reference:** chapters of our own with automatic chapters off, the
  course playlist, the Science & Technology category.
- **Suren's decisions:** the altered-content box, the visibility and the publish time, and any
  viewer-facing link (none was given for this episode). The picture is code-rendered diagrams and line
  drawings made in code, which YouTube's guidance does not count as realistic synthetic content; the
  narration is a cloned voice, which he may or may not choose to disclose.

The policy lines above come from the channel's monetization reference, last checked against YouTube
Help on 2026-12-11; they were not re-read on 2026-12-12.
