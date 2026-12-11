# YouTube Upload Package — Course 1 · Episode 0

**How Cryptography Protects the Digital World — the Problem Before the Math** (folder id `ep05`, 11:48)

Prepared 2026-12-11 with the first master, before Suren's review of the film. If his feedback changes
the film, the chapter times below are regenerated from `timeline.json` and this file is updated.

## Before uploading (two things that are not ready yet)

- **`[SITE]` is a placeholder.** The bridge cue says and shows `[SITE]/crypto/1/ep05`. Give the real
  address and the cue is re-spoken and the film re-rendered (one cue, a few minutes).
- **The lab must be in the public repository.** The film says the script and its logs are in this
  course's public repository. Push `build/ep05/artifacts/lab/` to
  `github.com/bytesizedecodes-ai/technical_series` before the video goes public.

## 1. Title

**Who Can Read Your Data? How Cryptography Protects It**

Alternatives:
- How Cryptography Protects the Digital World
- Cryptography Before the Math: Who Can Read Your Data?

## 2. Description

A login page, a bank transfer and a file in a cloud bucket — each one sent through a real wiretap, to
answer a single question: who can read it?

This is Episode 0 of Course 1, Cryptography Foundations: the problem before the math. You will see, in bytes, what
a listener on the network can read when a password travels over a plain address, and what the same
listener sees over a secure one. Then the episode turns to the data that is not travelling at all — in
a bucket, on a bank's server, on your own disk — where there is no single mark to trust.

The takeaway is one habit. Before asking whether something is secure, ask what the data is, whether it
is moving or sitting still, and who is standing where.

Everything shown was recorded on this machine, and the script is in this course's public repository so
you can run it yourself.

**Chapters**
0:00 Three things you did this week
0:46 The listener on the line
1:57 Two states: in transit and at rest
3:18 Who can read it? The threat model
5:05 In transit: the address and its mark
6:54 At rest: no single mark
8:48 Run it yourself
10:22 Takeaway
11:10 Next: one command

**Check yourself** (answers are not in the video — put yours in the comments)
1. You back up your phone to a cloud drive protected by your password. Which state is the backup in,
   and who can read it?
2. A café's Wi-Fi has no password. Which of the three things from the opening are still unreadable to
   someone on that network, and why?
3. Write the threat model of the photo library on your own laptop in one sentence: the data, its
   state, and who can read it.

**Run it yourself:** `github.com/bytesizedecodes-ai/technical_series` → `build/ep05/artifacts/lab/`
(needs Node, curl and OpenSSL; about a minute on one machine).

**Written version, sources and a plain definition of every term:** `[SITE]/crypto/1/ep05`

**Primary sources**
- IETF RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3 (August 2018), Abstract —
  https://www.rfc-editor.org/rfc/rfc8446
- IETF RFC 6797 — HTTP Strict Transport Security (HSTS) (November 2012), Abstract, §1, §6.1.1 —
  https://www.rfc-editor.org/rfc/rfc6797
- Chromium blog — An Update on the Lock Icon (2 May 2023) —
  https://blog.chromium.org/2023/05/an-update-on-lock-icon.html
- Amazon S3 User Guide — Blocking public access to your Amazon S3 storage (read 11 December 2026) —
  https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html
- AWS News Blog — Amazon S3 security changes are coming in April of 2023 (13 December 2022, updated
  27 April 2023) — https://aws.amazon.com/blogs/aws/heads-up-amazon-s3-security-changes-are-coming-in-april-of-2023/
- 16 CFR § 314.4 — Standards for Safeguarding Customer Information (FTC Safeguards Rule) —
  https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-314/section-314.4
- NIST CSRC Glossary — threat modeling, from NIST SP 800-53 Rev. 5 (September 2020) —
  https://csrc.nist.gov/glossary/term/threat_modeling
- fast.ai — `fastai/data/external.py`, the library's dataset addresses (read 11 December 2026) —
  https://github.com/fastai/fastai/blob/master/fastai/data/external.py

Wiretap, bucket and header responses were recorded on this machine on 11 December 2026; the logs are
in the repository path above.

## 3. Tags

cryptography explained, what is cryptography, threat model, data at rest, data in transit, HTTPS
explained, cybersecurity for beginners, network security, encryption basics, who can read my data,
information security course

## 4. Thumbnail

`out/ep05-thumbnail.png` — title lines **WHO CAN READ / YOUR DATA?**, Course 1 · Episode 0.

## 5. Studio settings

| Field | For this episode |
| --- | --- |
| Video | `out/ep05-how-cryptography-protects-the-digital-world.mp4` |
| Thumbnail | `out/ep05-thumbnail.png` |
| Playlist | Course 1 — Cryptography Foundations: From Zero to Post-Quantum (Episode 0 first) |
| Audience | No, it's not made for kids |
| Age restriction | none |
| Altered content | **Suren's decision.** The narration is his own cloned voice, generated locally (Qwen3-TTS from his reference recording). This episode contains no human takes. |
| Automatic chapters | off — the description above supplies them |
| Tags | from section 3 |
| Language and captions | English; upload `out/ep05-how-cryptography-protects-the-digital-world.srt` as subtitles |
| License and distribution | Standard YouTube License; embedding allowed |
| Category | Science & Technology |
| Comments | on |
| Visibility and publish time | Suren's |
