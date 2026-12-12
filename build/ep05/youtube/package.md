# YouTube Upload Package — Course 1 · Episode 0

**How Cryptography Protects the Digital World — the Problem Before the Math** (folder id `ep05`, 11:44)

Prepared 2026-12-11 with the third master, before Suren's review of the film. If his feedback changes
the film, the chapter times below are regenerated from `timeline.json` and this file is updated.

## Before uploading

- **Nothing personal, by Suren's word (11 December 2026).** No episode names him, the repository, a path
  inside it or a site address. The film, its captions and the description below carry none of them, and
  `npm run typecheck` fails if one appears.
- **The script has no public link.** The film shows the six steps and names the three files, and says
  nowhere where to get them. If he wants viewers to run it, a link goes into the description — the link
  he gives, nowhere else.

## 1. Title

**Who Can Read Your Data? How Cryptography Protects It**

Alternatives:
- How Cryptography Protects the Digital World
- Cryptography Before the Math: Who Can Read Your Data?

## 2. Description

A login page, a bank transfer and a file in a cloud bucket — each one sent through a real wiretap, to
answer a single question: who can read it?

This is Episode 0 of Course 1, Cryptography Foundations: the problem before the math. You will see, in
bytes, what a listener on the network can read when a password travels over a plain address, and what
the same listener sees over a secure one. Then the episode turns to the data that is not travelling at
all — in a bucket, on a bank's server, on your own disk — where there is no single mark to trust.

The takeaway is one habit. Before asking whether something is secure, ask what the data is, whether it
is moving or sitting still, and who is standing where.

Everything shown was recorded on this machine.

**Chapters**
0:00 Three things you did this week
0:46 The listener on the line
1:57 Two states: in transit and at rest
3:18 Who can read it? The threat model
5:05 In transit: the address and its mark
6:54 At rest: no single mark
8:48 Run it yourself
10:23 Takeaway
11:12 Next: one command

**Check yourself** (answers are not in the video — put yours in the comments)
1. You back up your phone to a cloud drive protected by your password. Which state is the backup in,
   and who can read it?
2. A café's Wi-Fi has no password. Which of the three things from the opening are still unreadable to
   someone on that network, and why?
3. Write the threat model of the photo library on your own laptop in one sentence: the data, its
   state, and who can read it.

**Terms in this episode**
- **Attacker** — the person able to read your data: on the path it travels, or inside the place it is
  kept.
- **Data in transit** — data that is moving: from your laptop to the bank, or from your phone to a
  website.
- **Data at rest** — data that is waiting: on the bank's server, in a cloud bucket, or on your own disk.
- **Server** — a computer somewhere else that holds a page, or your data.
- **Cloud bucket** — a folder that is stored on a company's machines instead of on yours.
- **Threat model** — what you are protecting, and who can reach it in each state.
- **Encryption** — the tool that does the protecting: it turns data into a form that is unreadable
  without a secret.
- **Cryptography** — the whole field of protections like encryption.
- **HTTPS** — the secure version of a web address. Over it, the browser and the website scramble
  everything between them.
- **TLS** — the tool the browser and the website use to do that scrambling.
- **Strict transport security** — a line a site sends to browsers: reach me only over the secure version
  for the next year, and do not let anyone talk you out of it.
- **Bytes** — the small units a network carries.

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

Wiretap, bucket and header responses were recorded on this machine on 11 December 2026.

## 3. Tags

cryptography explained, what is cryptography, threat model, data at rest, data in transit, HTTPS
explained, cybersecurity for beginners, network security, encryption basics, who can read my data,
information security course

## 4. Thumbnail

`out/course-1/00.episode0/thumbnail.png` — title lines **WHO CAN READ / YOUR DATA?**, Course 1 · Episode 0.

## 5. Studio settings

| Field | For this episode |
| --- | --- |
| Video | `out/course-1/00.episode0/how-cryptography-protects-the-digital-world.mp4` |
| Thumbnail | `out/course-1/00.episode0/thumbnail.png` |
| Playlist | Course 1 — Cryptography Foundations: From Zero to Post-Quantum (Episode 0 first) |
| Audience | No, it's not made for kids |
| Age restriction | none |
| Altered content | **Suren's decision.** The narration is his own cloned voice, generated locally (Qwen3-TTS from his reference recording). This episode contains no human takes. |
| Automatic chapters | off — the description above supplies them |
| Tags | from section 3 |
| Language and captions | English; upload `out/course-1/00.episode0/how-cryptography-protects-the-digital-world.srt` as subtitles |
| License and distribution | Standard YouTube License; embedding allowed |
| Category | Science & Technology |
| Comments | on |
| Visibility and publish time | Suren's |
