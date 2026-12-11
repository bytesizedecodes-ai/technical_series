# ep05 — How Cryptography Protects the Digital World — the Problem Before the Math

Course 1 · Module A · Episode 0 (`C1 · 0`) · slug `how-cryptography-protects-the-digital-world` · hook: **Puzzle**
Dossier verified 2026-12-11 by researcher against live primary sources and a live experiment. Every number below was produced by a command run on this machine (`build/ep05/artifacts/lab/transcript.txt`).

## Scope and term check

- **Introduces** (glossary row `C1 · 0`): data at rest, data in transit, threat model (named, with a plain definition and a three-column table; the method itself is never taught here).
- **Named, not taught** — glossary row added at `C1 · 0`: `cryptography (named)`, `encryption (named)`, `TLS (named)`, `HTTPS (named)`. They appear only as the course's title word, as the law's own word for the protection, and as the names inside a web address and a connection report. Each is explicitly handed to a later episode on air (cryptography and encryption → C1 · 1, TLS → C1 · 16).
- **Deliberately never spoken:** key, plaintext, ciphertext, cipher (C1 · 1); NIST, FIPS (C1 · 2); confidentiality, integrity (C1 · 6); handshake, certificate (C1 · 15–16); metadata (C1 · 18). Where a source's verbatim words contain one of them, the quote stays on screen and the narration paraphrases without it.
- **Non-glossary vocabulary, glossed at first use in the script:** attacker, server, cloud bucket, byte, wiretap (an on-path listener), `https` address, "200" (a server's "here it is").
- **Not spoken on purpose:** "data in use" (the third state, while a program is working on data) — it is outside this episode's three terms and is left for the episodes that need it.

## Artifacts — commands actually run

The whole experiment is one script, `build/ep05/artifacts/lab/run.sh` (Node, curl, OpenSSL; nothing else). It starts a login page on 127.0.0.1 in two versions (plain `http://127.0.0.1:8081`, secure `https://127.0.0.1:8443` with a certificate made for the run and thrown away with its key), puts a **wiretap** (`relay.mjs`: a relay that forwards every byte and logs them) in front of each, and sends the same login through both. Everything stays on this machine except two HEAD requests. Files kept: `transcript.txt` (2011 B), `wiretap-plain.log` (2232 B), `wiretap-secure.log` (32800 B), and the three program files.

Recorded 2026-12-11 12:10 UTC on Darwin 27.2.0 arm64 · node v25.8.1 · OpenSSL 3.6.2 · curl 8.7.1 (SecureTransport, LibreSSL 3.3.6).

```
$ curl -s -d 'user=asha&password=river-lantern-77' http://127.0.0.1:8080/login
signed in as asha
$ grep -c 'password=river-lantern-77' wiretap-plain.log
1

$ curl -sk -d 'user=asha&password=river-lantern-77' https://127.0.0.1:8442/login
signed in as asha
$ grep -c 'password=river-lantern-77' wiretap-secure.log
0
$ curl -skv https://127.0.0.1:8442/login -d '…' -o /dev/null 2>&1 | grep -i -E 'SSL connection|subject:|issuer:'
* SSL connection using TLSv1.3 / AEAD-AES256-GCM-SHA384 / [blank] / UNDEF
*  subject: CN=localhost
*  issuer: CN=localhost

$ curl -sI https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz     # no account, no password
HTTP/1.1 200 OK
x-amz-request-id: XAVDXEJJT6K5MGS8
Server: AmazonS3
Date: Fri, 11 Dec 2026 12:10:08 GMT
Last-Modified: Sat, 06 Feb 2021 19:57:24 GMT
Content-Length: 1557161267
Content-Type: application/x-tar

$ curl -sI https://github.com/login | grep -i -E "^(HTTP|strict-transport-security|server:)"
HTTP/2 200
strict-transport-security: max-age=31536000; includeSubdomains; preload
server: github.com
$ curl -sI http://github.com/login | grep -i -E "^(HTTP|location)"
HTTP/1.1 301 Moved Permanently
Location: https://github.com/login
```

**What the plain wiretap saw** (`wiretap-plain.log`, one block of 187 bytes from client to server):

```
000090  6f 64 65 64 0d 0a 0d 0a 75 73 65 72 3d 61 73 68  oded....user=ash
0000a0  61 26 70 61 73 73 77 6f 72 64 3d 72 69 76 65 72  a&password=river
0000b0  2d 6c 61 6e 74 65 72 6e 2d 37 37                 -lantern-77
printable: POST /login HTTP/1.1..Host: 127.0.0.1:8080..User-Agent: curl/8.7.1..Accept: */*..Content-Length: 35..Content-Type: application/x-www-form-urlencoded....user=asha&password=river-lantern-77
```

**What the secure wiretap saw** (`wiretap-secure.log`): a 301-byte hello that begins `16 03 01 01 28 …` (only `h2` and `http/1.1` readable at its end), then nothing readable. The block that carries the same login request is one of 209 bytes:

```
--- you → server: 209 bytes ---
000000  17 03 03 00 cc 4d 4a f7 a0 29 d4 9c 02 0e 04 2f  .....MJ..)...../
```

Arithmetic (checked): the login body `user=asha&password=river-lantern-77` = 35 bytes; `max-age=31536000` seconds = exactly 365 days; `Content-Length: 1557161267` = 1.56 GB (1.45 GiB) → "about one and a half gigabytes".

## Claims → sources

| # | Claim in script | Primary source | Verbatim / value | Class |
|---|---|---|---|---|
| 1 | A login sent over the plain address is readable by anyone on the path | `wiretap-plain.log` (this machine) | `POST /login HTTP/1.1 … user=asha&password=river-lantern-77` in 187 bytes; `grep -c` → `1` | demonstrated |
| 2 | The same login over the secure address is not | `wiretap-secure.log` | the request travels as a 209-byte block `17 03 03 00 cc …`; `grep -c` → `0` | demonstrated |
| 3 | Both logins worked | transcript | `signed in as asha` twice | demonstrated |
| 4 | The secure connection used TLS 1.3 | transcript | `SSL connection using TLSv1.3 / AEAD-AES256-GCM-SHA384` | demonstrated |
| 5 | What the tool is for: "designed to prevent eavesdropping, tampering, and message forgery" | RFC 8446, *Abstract* | "TLS allows client/server applications to communicate over the Internet in a way that is designed to prevent eavesdropping, tampering, and message forgery." | standard |
| 6 | `https` is HTTP over TLS | RFC 6797, §1 | "[RFC2818] specifies how HTTP is layered onto TLS and defines the Uniform Resource Identifier (URI) scheme of 'https'" | standard |
| 7 | A real login page insists on the secure version for the next year | `curl -sI https://github.com/login` (2026-12-11) | `HTTP/2 200` · `strict-transport-security: max-age=31536000; includeSubdomains; preload` · `server: github.com` | demonstrated |
| 8 | Over the plain address the same page refuses and redirects | `curl -sI http://github.com/login` | `HTTP/1.1 301 Moved Permanently` · `Location: https://github.com/login` | demonstrated |
| 9 | What that line does | RFC 6797, *Abstract* and §6.1.1 | "a mechanism enabling web sites to declare themselves accessible only via secure connections" · "the number of seconds, after the reception of the STS header field, during which the UA regards the host … as a Known HSTS Host" | standard |
| 10 | Chrome announced replacing the lock with a settings icon, because security should be the default | Chromium blog, *An Update on the Lock Icon* (2 May 2023) | "we will be replacing the lock icon in Chrome with a variant of the tune icon … commonly associated with settings or other controls" · "to emphasize that security should be the default state" · "scheduled to launch in Chrome 117, which releases in early September 2023" | vendor statement |
| 11 | What the mark means | same post | "The lock icon is meant to indicate that the network connection is a secure channel between the browser and site and that the network connection cannot be tampered with or eavesdropped on by third parties" | vendor statement |
| 12 | Over 95 % of page loads were on secure connections | same post | "over 95% of page loads in Chrome on Windows are over a secure channel using HTTPS" (as of May 2023; the script says so) | vendor statistic |
| 13 | A public bucket hands a file to a request with no account | `curl -sI https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz` | `HTTP/1.1 200 OK` · `Server: AmazonS3` · `Content-Length: 1557161267` | demonstrated |
| 14 | New buckets do not allow public access; users can change that | Amazon S3 User Guide, *Blocking public access* | "By default, new buckets, access points, and objects don't allow public access. However, users can modify bucket policies, access point policies, or object permissions to allow public access." | vendor documentation |
| 15 | Since April 2023 every new bucket gets Amazon's block against public access switched on automatically | AWS News Blog, 13 Dec 2022 (update 27 Apr 2023) | "Update (4/27/2023): Amazon S3 now automatically enables S3 Block Public Access and disables S3 access control lists (ACLs) for all new S3 buckets in all AWS Regions." | vendor statement |
| 16 | American financial institutions must protect customer information in transit and at rest | 16 CFR § 314.4(c)(3), FTC Standards for Safeguarding Customer Information | "Protect by encryption all customer information held or transmitted by you both in transit over external networks and at rest." (with an infeasibility clause) | policy requirement |
| 17 | The rule starts with working out who could read it | 16 CFR § 314.4(b) | "… identify reasonably foreseeable internal and external risks to the security, confidentiality, and integrity of customer information …" | policy requirement |
| 18 | Definition of threat modeling | NIST CSRC Glossary, *threat modeling* (source: NIST SP 800-53 Rev. 5) | "A form of risk assessment that models aspects of the attack and defense sides of a logical entity, such as a piece of data, an application, a host, a system, or an environment." | standard |
| 19 | Next episode's artifact: 48 bytes that say nothing | `build/ep03/sources.md` and its kept files | `message.txt` 31 B → `message.enc` 48 B with one `openssl enc` command | demonstrated (ep03) |
| 20 | The public file is one anyone is allowed to fetch (a dataset, not a leak) | fast.ai library source, `fastai/data/external.py` ("Global constants for dataset and model URLs.") | `S3 = 'https://s3.amazonaws.com/fast-ai-'` · `S3_IMAGE = f'{S3}imageclas/'` · `IMAGENETTE = f'{S3_IMAGE}imagenette2.tgz'` | source code |
| 21 | Episode pointers: TLS is C1 · 16, device storage is C1 · 19; next episode's title | `docs/curriculum/cryptography.md` | row 16 "How HTTPS Works — The TLS 1.3 Handshake" · row 19 "Where Encryption Lives on Your Devices" · row 1 "What Is Cryptography? Locking a Message in Plain Sight" | curriculum |

## Primary sources

1. **RFC 8446 — *The Transport Layer Security (TLS) Protocol Version 1.3***, IETF, August 2018. https://www.rfc-editor.org/rfc/rfc8446 (Abstract)
2. **RFC 6797 — *HTTP Strict Transport Security (HSTS)***, IETF, November 2012. https://www.rfc-editor.org/rfc/rfc6797 (Abstract, §1, §6.1.1)
3. **Chromium blog — *An Update on the Lock Icon***, 2 May 2023. https://blog.chromium.org/2023/05/an-update-on-lock-icon.html
4. **Amazon S3 User Guide — *Blocking public access to your Amazon S3 storage*** (living page, read 2026-12-11). https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html
5. **AWS News Blog — *Heads-Up: Amazon S3 Security Changes are Coming in April of 2023***, Jeff Barr, 13 Dec 2022, updated 27 Apr 2023. https://aws.amazon.com/blogs/aws/heads-up-amazon-s3-security-changes-are-coming-in-april-of-2023/
6. **16 CFR § 314.4 — *Standards for Safeguarding Customer Information*** (FTC Safeguards Rule), eCFR, title 16 issue dated 2026-11-18, read 2026-12-11. https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-314/section-314.4
7. **NIST CSRC Glossary — *threat modeling*** (sourced from NIST SP 800-53 Rev. 5, *Security and Privacy Controls for Information Systems and Organizations*, September 2020, incl. updates as of 12-10-2020). https://csrc.nist.gov/glossary/term/threat_modeling · https://doi.org/10.6028/NIST.SP.800-53r5
8. **fast.ai — `fastai/data/external.py`**, the library's own list of dataset download addresses (living file, last commit 2026-12-01, read 2026-12-11). https://github.com/fastai/fastai/blob/master/fastai/data/external.py

## Caveats, honesty notes, and unverified items

- **The bank transfer is not demonstrated.** Only the login and the bucket are. The script says of the transfer only what follows from the standard: *anything* sent over the secure address is unreadable on the network. No bank is named and no bank's app is claimed to use it.
- **The wiretap is a relay, not a passive tap.** It forwards every byte unchanged, so it sees exactly what a machine on the path sees; it never changes or injects anything. It is run only between programs on this machine.
- **It can still count.** The secure wiretap sees how many bytes crossed and when (301, 1402, 80, 209 …). The script says so. It does **not** claim the wiretap can see which machine was contacted: this capture went to an IP address, so no host name appears in it.
- **The `-k` flag.** The secure login uses a certificate made for the run, so curl is told to skip checking it. Checking certificates is C1 · 15–16 and is not mentioned on air.
- **The public bucket is a public file, not a leak.** The script says plainly that nothing is wrong with it. The file is fast.ai's Imagenette sample dataset: the fast.ai library publishes this exact address as the place it downloads that dataset from (claim 20), and it still answered `200 OK` on 2026-12-11. The narration does not name the dataset; the on-screen request shows the address. The script does **not** claim to know why the bucket is public — only that it is, and that the server asked for nothing.
- **The bank transfer is conditional, not demonstrated.** The script says a transfer is unreadable *if it is sent over the secure address*; it does not say that any named bank sends it that way.
- **Cut during script review (2026-12-11), because no source supports them:** that the wiretap difference is *why* HTTPS became the norm; that April 2023 turns on Amazon's *strongest* block; that the experiment takes "about a minute" (never timed); that "most people guess all three, or none" (nobody measured that); and that the public bucket is "a question that nobody had asked" (a claim about its owner's intent).
- **Length, measured after the build (2026-12-11):** 75 cues, 1,781 words, 704.1 s = 11:44, inside the recipe's 10–15 minutes. The clone's natural pace is about 188 words per minute. The narration Suren approved for ep03 runs at `speed: 0.86` (about 160 words per minute), so this episode is built at the same setting; at natural pace it came to 615.1 s = 10:15, which is why the estimate at the script gate (~13 minutes, made from ep03's pace) was high.
- **NIST's glossary has no definition of "data at rest" or "data in transit"** — only acronym entries (DAR, DIT). The two definitions on air are this course's plain ones; they are anchored by the law's wording (claim 16) and by the two demonstrated cases.
- **Chrome's icon.** The source is the May 2023 announcement ("scheduled to launch in Chrome 117"). The script says "announced", not "has replaced"; whether every viewer's browser shows that icon today is not claimed. Other browsers are not described.
- **Not verified today, so not claimed:** any real-world breach or fine (the justice-department, bank-regulator and securities-filing pages did not answer to automated access; eCFR and NIST pages needed a browser or their API), and the names of NIST's two controls for information at rest and in transmission.
- **Nothing personal (Suren's word, 11 December 2026, after the first two masters).** The film, its captions and its description name no person, no repository, no path inside it and no site address. The bridge cue therefore points at the video's description, which must hold the sources and the episode's terms (it does: `youtube/package.md`). The closing screen no longer names the repository: cue `files` lists the three files of the experiment and says nowhere where they are kept. `npm run typecheck` fails if any of these comes back.
- **Reproducibility:** every number reproduces (1, 0, 187, 209, 35, 200, 31536000, 1557161267). The secure wiretap's bytes and sizes differ on every run; its two log files also contain a second, identical session from the verbose `curl -skv` call.
- **Opening hook chain:** this is the first episode of the series, so its opener has no previous episode to call back to. Its closing beat teases C1 · 1's artifact (cue `next-artifact`).
