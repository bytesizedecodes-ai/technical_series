# ep03 — What Is Cryptography? Locking a Message in Plain Sight

Course 1 · Module A · Episode 1 (`C1 · 1`) · slug `what-is-cryptography` · hook: **Artifact**
Dossier verified 2026-12-10 by researcher against live primary sources. Every number below was produced by a command run on this machine.

## Scope and term check

- **Introduces** (glossary row `C1 · 1`): cryptography, plaintext, ciphertext, key, encryption, decryption.
- **Named on screen, not taught** — glossary row added at `C1 · 1`: `AES (named)`, `CBC (named)`, `PBKDF2 (named)`. These appear only inside the `openssl enc` command line and are spoken as "the name of the lock".
- **Deliberately deferred, never spoken:** salt (C1 · 17), IV / padding / mode of operation (C1 · 3), key derivation (C1 · 14), authentication (C1 · 9). The `Salted__` header is acknowledged on screen as "OpenSSL's own label — ignore it for now" so the viewer does not read "not a word is readable" as a contradiction.
- Non-glossary vocabulary glossed at first use in-script: byte, hexadecimal, exit code, error stream.

## Artifacts — commands actually run

Tool: **OpenSSL 3.6.2 (7 Apr 2026)** at `/opt/homebrew/bin/openssl`. The macOS system `openssl` is **LibreSSL 3.3.6** and was *not* used (its `enc` prints `bad decrypt` when asked for `-aes-256-gcm`).
Working directory: `build/ep03/artifacts/`. Files kept: `message.txt` (31 B), `message.enc` (48 B), `message.dec` (31 B), `transcript.txt` (full session), `base64-transcript.txt`, `wrong.err`.

```
$ openssl version
OpenSSL 3.6.2 7 Apr 2026 (Library: OpenSSL 3.6.2 7 Apr 2026)

$ printf 'Meet me at the bridge at nine.\n' > message.txt
$ cat message.txt
Meet me at the bridge at nine.
$ wc -c message.txt
31 message.txt
$ file message.txt
message.txt: ASCII text
$ xxd message.txt
00000000: 4d65 6574 206d 6520 6174 2074 6865 2062  Meet me at the b
00000010: 7269 6467 6520 6174 206e 696e 652e 0a    ridge at nine..

$ openssl enc -aes-256-cbc -pbkdf2 -in message.txt -out message.enc -pass pass:river-lantern-77
$ wc -c message.enc
48 message.enc
$ file message.enc
message.enc: openssl enc'd data with salted password
$ xxd message.enc
00000000: 5361 6c74 6564 5f5f c5c3 80e1 d9bc ef1a  Salted__........
00000010: c7ae 466d be7c bca3 4a98 5e82 75e7 dc25  ..Fm.|..J.^.u..%
00000020: ca35 ba17 665b 8600 29ae 998b ef74 a4ce  .5..f[..)....t..

$ openssl enc -d -aes-256-cbc -pbkdf2 -in message.enc -out message.dec -pass pass:river-lantern-77
$ cat message.dec
Meet me at the bridge at nine.
$ cmp message.txt message.dec && echo "IDENTICAL"
IDENTICAL

$ openssl enc -d -aes-256-cbc -pbkdf2 -in message.enc -out /dev/null -pass pass:river-lantern-78
bad decrypt
001347F401000000:error:1C800064:Provider routines:ossl_cipher_unpadblock:bad decrypt:providers/implementations/ciphers/ciphercommon_block.c:107:
exit=1

$ openssl enc -aes-256-cbc -pbkdf2 -P -S C5C380E1D9BCEF1A -pass pass:river-lantern-77   (not used on air; reproduces the key used for THIS file)
salt=C5C380E1D9BCEF1A
key=0BF207E204AD35F95DAFCA3A453ABCB5BA9449185EA66EB7F67CE1C98836D09D
iv =C5FABEB32AD82174AD59E502ADE1C619

$ openssl enc -aes-256-cbc -pbkdf2 -P -S C5C380E1D9BCEF1A -pass pass:river-lantern-78   (same salt, wrong password)
salt=C5C380E1D9BCEF1A
key=7DA369721E4787DBE7EB763C7F205932762E3741C28CE9081E93FBE553641484
iv =3390C66E7EAD8C684699D86A6A82847D
# Note: -P without -S generates a fresh random salt each run, so only the fixed-salt runs above reproduce the file's key.

$ base64 -i message.txt
TWVldCBtZSBhdCB0aGUgYnJpZGdlIGF0IG5pbmUuCg==
$ base64 -i message.txt | base64 -d
Meet me at the bridge at nine.
```

Byte arithmetic (checked with `wc -c`): `"Meet me at the bridge at nine."` = 30 characters; `+ \n` = 31 bytes. Ciphertext file = 16-byte OpenSSL header (`Salted__` + 8-byte salt) + 32-byte encrypted body = 48 bytes. The 16-byte header is visible in the dump and acknowledged in the script but not explained (salt is C1 · 17).

Hex values spoken in the script: `4D` = `M`, `65` = `e`, `2E` = `.`, `0A` = newline (ASCII, verified by the dump above).

## Claims → sources

| # | Claim in script | Primary source | Verbatim / value |
|---|---|---|---|
| 1 | `openssl enc` encrypts a file with a password-derived key; `-pbkdf2` derives the key; `-in`/`-out`/`-pass` | OpenSSL 3.6 `openssl-enc(1)` | "-pbkdf2: Use PBKDF2 algorithm with a default iteration count of 10000"; "-e: Encrypt the input data: this is the default"; "-d: Decrypt the input data"; "-pass: The password source" |
| 2 | "exactly thirty-two bytes" key; "one character different, and the key … is a completely different thirty-two bytes" | `openssl enc -P -S C5C380E1D9BCEF1A` (the file's own salt), run with both passwords | `key=0BF207E2…6D09D` vs `key=7DA36972…41484` — 64 hex chars = 32 bytes each; no byte shared |
| 2b | "The password you typed appears nowhere in that output" | `strings message.enc \| grep -c river` → `0` | password string absent from the ciphertext file |
| 3 | 31 bytes plaintext, 48 bytes ciphertext; `ASCII text` vs `openssl enc'd data with salted password` | `wc -c`, `file` (this machine) | 31 / 48; strings as quoted |
| 4 | Decrypt with the right password → byte-identical | `cmp` | `IDENTICAL` |
| 5 | Wrong password → `bad decrypt`, exit code 1 | stderr captured above | `bad decrypt` + `001347F401000000:error:1C800064:Provider routines:ossl_cipher_unpadblock:…`; `$?` = 1 |
| 6 | OpenSSL 3.6.2, April 2026 | `openssl version` | `OpenSSL 3.6.2 7 Apr 2026` |
| 7 | Base64 is reversible with no key | `base64` / `base64 -d` (this machine) | round trip shown |
| 8 | Bitwarden "has no way to access, retrieve, or reset your master password" | Bitwarden Help, *Forgot My Master Password* | "Bitwarden operates with zero-knowledge encryption. This means that **Bitwarden has no way to access, retrieve, or reset your master password**." |
| 9 | No way for Bitwarden to recover the account or its data | same page | "If none of these options grant you access to your account, there is no way for Bitwarden to recover the account or its data." |
| 10 | Bitwarden never stores and cannot access your cryptographic keys; encryption is done locally | Bitwarden Security Whitepaper | "**Zero knowledge encryption:** Bitwarden team members cannot see your passwords. … Bitwarden never stores and cannot access your master password or your cryptographic keys." · "All cryptographic keys are generated and managed by the client on your devices, and all encryption is done locally." |
| 11 | Definition of cryptography (closing card) | NIST CSRC Glossary, *cryptography* (CNSSI 4009-2022) | "Art or science concerning the principles, means, and methods for rendering plain information unintelligible and for restoring encrypted information to intelligible form." |

## Primary sources

1. **OpenSSL 3.6 — `openssl-enc(1)`** man page. https://docs.openssl.org/3.6/man1/openssl-enc/ (accessed 2026-12-10).
2. **NIST CSRC Glossary — "cryptography"** (definitions sourced from CNSSI 4009-2022; NIST SP 800-175B Rev. 1). https://csrc.nist.gov/glossary/term/cryptography
3. **Bitwarden Help — "Forgot My Master Password."** https://bitwarden.com/help/forgot-master-password/
4. **Bitwarden — Security Whitepaper.** https://bitwarden.com/help/bitwarden-security-white-paper/

## Caveats, honesty notes, and unverified items

- **`openssl enc` is a teaching instrument here, not a recommendation.** The same man page says: *"This command does not support authenticated encryption modes like CCM and GCM, and will not support such modes in the future… For bulk encryption of data, whether using authenticated encryption modes or other modes, openssl-cms(1) is recommended, as it provides a standard data format and performs the needed key/iv/nonce management."* The script never claims this is how to protect a real file; the takeaway says plainly that the command "is the simplest shape of encryption" and that "what it leaves out is what the rest of this course adds." No forward *term* is spoken.
- **Salt / IV / padding** are visible in the artifacts (header bytes, 48 vs 31) and intentionally unexplained until C1 · 3 and C1 · 17.
- **`Salted__` cue:** the narration calls it "OpenSSL's own label for the file". Accurate: it is the 8-byte magic string `openssl enc` writes before the salt.
- **Bitwarden stakes beat:** claims 8–10 are quoted from Bitwarden's own documentation; no third-party characterization is used. The sentence "the company never holds the key" is the script's paraphrase of whitepaper claim 10.
- **`[SITE]`** in the bridge cue is the curriculum placeholder; it must be replaced in both `say` and `show` once the channel domain is confirmed. The page `[SITE]/crypto/1/ep03` must exist before publish (critic checklist).
- **Reproducibility:** the ciphertext bytes will differ on any other machine because the salt is random; every other number (31, 48, 32-byte key, error text, exit 1) reproduces exactly with OpenSSL 3.x. LibreSSL output differs.
- **Not verified / not claimed:** no etymology of "cryptography" is given on air (no primary source was pulled for it), so none is needed.
