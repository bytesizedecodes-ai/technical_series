# YouTube Upload Package — Course 1 · Episode 0

**Who Can Read Your Data? The Problem Before the Math** (folder id `ep05`, 7:24)

Prepared 2026-12-12, after the narration was rebuilt on the reference take Suren recorded that day, and
before his review of the film. If his feedback changes the film, the chapter times below are regenerated from
`timeline.json` and this file is updated.

## Before uploading

- **Nothing personal, by Suren's word (11 December 2026).** No episode names him, the repository, a path
  inside it or a site address of his. The film, its captions and the description below carry none of them,
  and `npm run typecheck` fails if one appears.
- **No viewer-facing link was given for this episode.** The description cites the episode's sources by their
  public addresses and nothing else.
- **Narration source**, as the last voice build reported it: 61 cues, all Suren's own cloned voice (generated
  locally with Qwen3-TTS from the take he recorded on 12 December 2026); no human takes in this episode.
- **The title** is the one proposed beside the thumbnail at Gate 2; the two alternatives are in section 1.

## 1. Title

**Who Can Read Your Data? The Problem Before the Math** (51 characters)

Alternatives:

- Before the Math: Who Can Read Your Data? (40)
- Who Can Read Your Data? Cryptography's First Question (53)

## 2. Description

A login page. A bank transfer. A file in a cloud bucket. For each one, the same question: can someone on
the network read it?

This is Episode 0 of Course 1, Cryptography Foundations: From Zero to Post-Quantum. Before any math, it
shows what cryptography is for. You will watch a real login cross a network twice: once on a plain line,
where a wiretap records the password as plain letters, and once on a secure line, where the same wiretap
records only bytes. Then a file is read from a cloud bucket with no password at all. From those three
results comes the first tool of security engineering: a threat model.

Everything shown was recorded on this machine on 12 December 2026. The bank transfer is described, not
demonstrated; the film says so.

**Chapters**

0:00 Three situations, one question
0:34 What a read login costs
1:29 The listener on the network
2:22 The wiretap's record of the plain login
3:07 The same login, on the secure line
3:59 The bucket: no password needed
4:44 The three marks, and the threat model
5:32 The lab, step by step
6:37 Takeaway: two questions
7:07 Sources and next episode

**Check yourself** (put your answers in the comments)

1. On the same laptop and the same network, a listener on the line reads one login and cannot read
   another. What is the difference between the two?
2. What two questions decide who can read a piece of data?
3. In one sentence, what is a threat model?

**Terms in this episode**

- **Threat model** — the written list of who you are protecting against, and what each of them can reach.
- **Data in transit** — data that is moving: across a network, from your device to another machine.
- **Data at rest** — data that is waiting: on a laptop, on a server, in the cloud.
- **Attacker** — anyone trying to get at data they are not meant to have.
- **Listener** — a program on the path that copies the traffic passing it and keeps a record. The one in
  this episode is called the wiretap.
- **Plain line** — a connection on which every byte travels exactly as it was written, so anyone on the
  path can read it.
- **Secure line** — a connection protected by TLS. Its address begins with https.
- **TLS** — the standard that protects a secure line. Its current version was finished in 2018. A later
  episode takes it apart.
- **HTTPS** — a web address that begins with https: the S stands for secure, and the page travels on a
  secure line. A later episode.
- **Cryptography** — the craft of changing data so that its meaning is hidden, and of bringing that
  meaning back.
- **Cloud bucket** — a storage folder in the cloud, with an address of its own.
- **Byte** — the small unit data is measured in. On the secure line the wiretap records bytes that say
  nothing.

**Primary sources**

- IETF RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3 (E. Rescorla, August 2018),
  Abstract — https://www.rfc-editor.org/rfc/rfc8446
- NIST CSRC Glossary — Data in Transit and Data-at-Rest (read 12 December 2026) —
  https://csrc.nist.gov/glossary/term/data_in_transit
  https://csrc.nist.gov/glossary/term/data_at_rest
- NIST SP 800-12 Rev. 1 — An Introduction to Information Security (October 2019) —
  https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-12r1.pdf
- Amazon S3 User Guide — Access control overview (read 12 December 2026) —
  https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-overview.html
- OWASP — Threat Modeling (read 12 December 2026) — https://owasp.org/www-community/Threat_Modeling
- The lab record — the wiretap logs and the bucket fetch shown in this episode, 12 December 2026. Shown
  in the film; not linked.

## 3. Tags

who can read your data, data in transit, data at rest, threat model explained, cryptography for beginners,
what is TLS, HTTPS explained, network security basics, cybersecurity for beginners, information security
course, wiretap

## 4. Thumbnail

`out/course-1/00.episode0/thumbnail.png` — title lines **ON THE WIRE, / WHO READS / YOUR DATA?**, Course 1 ·
Episode 0.

## 5. Studio settings

| Field | For this episode |
| --- | --- |
| Video | `out/course-1/00.episode0/how-cryptography-protects-the-digital-world.mp4` |
| Thumbnail | `out/course-1/00.episode0/thumbnail.png` |
| Playlist | Course 1 — Cryptography Foundations: From Zero to Post-Quantum (first in the playlist) |
| Audience | No, it's not made for kids |
| Age restriction | none |
| Altered content | **Suren's decision.** The narration is his own cloned voice, generated locally (Qwen3-TTS from the take he recorded on 12 December 2026); no human takes. YouTube's guidance, read on 12 December 2026, lists "Cloning one's own voice to create voice overs or dubs" among the content creators do not need to disclose. |
| Automatic chapters | off — the description above supplies them |
| Tags | from section 3 |
| Language and captions | English; upload `out/course-1/00.episode0/how-cryptography-protects-the-digital-world.srt` as subtitles |
| License and distribution | Standard YouTube License; embedding allowed |
| Category | Science & Technology |
| Comments | on |
| Visibility and publish time | Suren's |

## What is a requirement, what is a practice, what is Suren's

- **Required by the platform:** the file formats in the table above (the film 1920×1080, H.264 and AAC; the
  thumbnail JPG or PNG, under the size limit), the description under 5,000 characters, the title under 100,
  the audience setting.
- **Recommended by this channel's reference:** chapters of our own with automatic chapters off, the course
  playlist, the Science & Technology category.
- **Suren's decisions:** the altered-content setting, the visibility and the publish time, and any
  viewer-facing link (none was given for this episode). The picture is code-rendered diagrams, which
  YouTube's guidance does not count as realistic synthetic content.

The policy lines above were read on YouTube Help on 12 December 2026:

- `support.google.com/youtube/answer/72431` — YouTube recommends 3840 × 2160 for video thumbnails, JPG or
  PNG; the size limit is 50 MB on desktop and on mobile.
- `support.google.com/youtube/answer/57404` — titles up to 100 characters, descriptions up to 5,000, and
  the made-for-kids setting is required.
- `support.google.com/youtube/answer/14328491` — disclosure is for content that seems realistic; the list
  of what creators do not need to disclose includes "Cloning one's own voice to create voice overs or dubs".
- `support.google.com/youtube/answer/1311392` — the three inauthentic-content categories of the channel's
  monetization reference are current.
