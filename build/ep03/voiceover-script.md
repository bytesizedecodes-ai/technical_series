# Voiceover Recording Sheet — What Is Cryptography? Locking a Message in Plain Sight (ep03)

## How to record & merge
- Drop your recordings into `voice/ep03/` (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, or `.ogg`).
- **Best animation sync (per cue):** save one short file per cue using the exact filename below (e.g. `login.m4a`).
- **Fastest recording (per scene):** save one continuous take per scene as `scene-<id>.m4a` (e.g. `scene-hook.m4a`).
- Then run `npm run voice -- ep03 && npm run render` — ffmpeg cleans desk rumble, trims dead air, normalises to −16 LUFS, and re-syncs all scene animations automatically.
- Pace tip: speak slightly slower than normal conversation (~140–155 wpm) and pause half a beat on dashes and colons.
- Narration defaults to Suren's cloned voice (Qwen3-TTS, reference in voice/reference/); any recording in voice/ep03/ replaces it cue by cue.

## 1. 01 / ONE COMMAND  (`scene-hook.m4a`)

- **`plain.m4a`**: Here is a sentence, sitting in a file called message.txt: meet me at the bridge at nine.
  - *Pronunciation note:* Here is a sentence, sitting in a file called message dot T X T: meet me at the bridge at nine.
- **`encrypt.m4a`**: One command later, the file reads like this: 48 bytes, and not a word of it is readable.
  - *Pronunciation note:* One command later, the file reads like this: forty-eight bytes, and not a word of it is readable.
- **`decrypt.m4a`**: The same command in reverse, with the same password, hands the sentence back exactly.
  - *Pronunciation note:* The same command in reverse, with the same password, hands the sentence back exactly.
- **`wrong.m4a`**: With a password that is wrong by one digit, it refuses with two words: bad decrypt.
  - *Pronunciation note:* With a password that is wrong by one digit, it refuses with two words: bad decrypt.
- **`thesis.m4a`**: That is cryptography: transforming a readable message into unreadable ciphertext with a key, so that only someone holding the right key can read it.
  - *Pronunciation note:* That is cryptography: transforming a readable message into unreadable ciphertext with a key, so that only someone holding the right key can read it.

## 2. 02 / WHAT IT COSTS  (`scene-stakes.m4a`)

- **`vault.m4a`**: A password manager keeps every login you own inside one encrypted file, called a vault, and the only way in is your master password.
  - *Pronunciation note:* A password manager keeps every login you own inside one encrypted file, called a vault, and the only way in is your master password.
- **`forgot.m4a`**: Forget the master password, and the company cannot get your data back, and that is not a bug.
  - *Pronunciation note:* Forget the master password, and the company cannot get your data back, and that is not a bug.
- **`quote.m4a`**: Bitwarden's documentation says it plainly: it has "no way to access, retrieve, or reset your master password."
  - *Pronunciation note:* Bitwarden's documentation says it plainly: it has, quote, no way to access, retrieve, or reset your master password.
- **`keys.m4a`**: Its security whitepaper adds that it never stores, and cannot access, your cryptographic keys.
  - *Pronunciation note:* Its security white paper adds that it never stores, and cannot access, your cryptographic keys.
- **`why.m4a`**: Your vault is ciphertext; the key comes from that password; and the company never holds the key.
  - *Pronunciation note:* Your vault is ciphertext; the key comes from that password; and the company never holds the key.
- **`thief.m4a`**: The same fact cuts the other way: someone who copies the vault file walks away with ciphertext, not your logins.
  - *Pronunciation note:* The same fact cuts the other way: someone who copies the vault file walks away with ciphertext, not your logins.
- **`rule.m4a`**: Whoever holds the key can read the message; everyone else gets what you saw in the first scene.
  - *Pronunciation note:* Whoever holds the key can read the message; everyone else gets what you saw in the first scene.
- **`scale.m4a`**: Every algorithm, every protocol, and every headline in the rest of this course comes back to that one rule.
  - *Pronunciation note:* Every algorithm, every protocol, and every headline in the rest of this course comes back to that one rule.

## 3. 03 / PLAINTEXT  (`scene-plaintext.m4a`)

- **`name.m4a`**: So let's name what you just saw, piece by piece, starting with the sentence itself before any command touched it.
  - *Pronunciation note:* So let's name what you just saw, piece by piece, starting with the sentence itself before any command touched it.
- **`plaintext.m4a`**: The readable original, the thing you could open in any text editor, is called the plaintext.
  - *Pronunciation note:* The readable original, the thing you could open in any text editor, is called the plaintext.
- **`xxd.m4a`**: The tool xxd prints a file the way the computer stores it: two hexadecimal characters per byte.
  - *Pronunciation note:* The tool X X D prints a file the way the computer stores it: two hexadecimal characters per byte.
- **`anyfile.m4a`**: It already ships with every Mac and almost every Linux machine, so you can do this to any file you own.
  - *Pronunciation note:* It already ships with every Mac and almost every Linux machine, so you can do this to any file you own.
- **`read.m4a`**: 4D is the code for a capital M; 65 is a lowercase e; the column on the right just shows those same bytes as letters.
  - *Pronunciation note:* Four-D is the code for a capital M; sixty-five is a lowercase e; the column on the right just shows those same bytes as letters.
- **`bytes.m4a`**: A byte is one character's worth of storage; this file is 31 bytes, which is the 30 characters of the sentence plus a newline at the end.
  - *Pronunciation note:* A byte is one character's worth of storage; this file is thirty-one bytes, which is the thirty characters of the sentence plus a newline at the end.
- **`newline.m4a`**: That 2E near the end is the full stop, and the 0A after it is the newline.
  - *Pronunciation note:* That two-E near the end is the full stop, and the zero-ay after it is the newline.
- **`plaintext2.m4a`**: Because every byte maps straight to a letter, anyone can read this file; no key is required; that is what plaintext means.
  - *Pronunciation note:* Because every byte maps straight to a letter, anyone can read this file; no key is required; that is what plaintext means.
- **`point.m4a`**: The reason to look at it this way: a file is just bytes, and bytes are just numbers, and that is all the computer ever sees.
  - *Pronunciation note:* The reason to look at it this way: a file is just bytes, and bytes are just numbers, and that is all the computer ever sees.

## 4. 04 / ENCRYPTION  (`scene-encryption.m4a`)

- **`command.m4a`**: Now the command that turned it into the unreadable version, one flag at a time.
  - *Pronunciation note:* Now the command that turned it into the unreadable version, one flag at a time.
- **`parts.m4a`**: openssl enc selects the encryption tool; -aes-256-cbc names the lock; -pbkdf2 turns the password into a key.
  - *Pronunciation note:* Open S S L enc selects the encryption tool; dash A E S two fifty-six C B C names the lock; dash P B K D F two turns the password into a key.
- **`later.m4a`**: You do not need those last two yet; they get their own episodes later; today they are just the name of the lock.
  - *Pronunciation note:* You do not need those last two yet; they get their own episodes later; today they are just the name of the lock.
- **`in.m4a`**: -in is the plaintext file; -out is where the result goes; -pass is the password.
  - *Pronunciation note:* Dash in is the plaintext file; dash out is where the result goes; dash pass is the password.
- **`enter.m4a`**: Press enter, and nothing is printed; a second file just appears on disk: message.enc.
  - *Pronunciation note:* Press enter, and nothing is printed; a second file just appears on disk: message dot E N C.
- **`size.m4a`**: 48 bytes, where the original was 31; encrypted files are not smaller, and sometimes they are a little larger.
  - *Pronunciation note:* Forty-eight bytes, where the original was thirty-one; encrypted files are not smaller, and sometimes they are a little larger.
- **`ciphertext.m4a`**: This is the ciphertext: the same message, transformed so that the bytes no longer mean anything as text.
  - *Pronunciation note:* This is the ciphertext: the same message, transformed so that the bytes no longer mean anything as text.
- **`file.m4a`**: The file command agrees: the original was ASCII text; this one is "openssl enc'd data with salted password".
  - *Pronunciation note:* The file command agrees: the original was ay ess see eye eye text; this one is OpenSSL enc'd data.
- **`salted.m4a`**: The first eight bytes spell out "Salted__"; that is OpenSSL's own label for the file, not part of your message; ignore it for now.
  - *Pronunciation note:* The first eight bytes spell out the word salted with two underscores; that is OpenSSL's own label for the file, not part of your message; ignore it for now.
- **`gibberish.m4a`**: Everything after that label is punctuation and gibberish in the right-hand column; there is no line of text left to read.
  - *Pronunciation note:* Everything after that label is punctuation and gibberish in the right-hand column; there is no line of text left to read.
- **`nopass.m4a`**: The password you typed appears nowhere in that output; OpenSSL used it to build the key, and then dropped it.
  - *Pronunciation note:* The password you typed appears nowhere in that output; OpenSSL used it to build the key, and then dropped it.
- **`transformed.m4a`**: Nothing was hidden or scrambled for show; the bytes were transformed, and the only way back is the key.
  - *Pronunciation note:* Nothing was hidden or scrambled for show; the bytes were transformed, and the only way back is the key.

## 5. 05 / THE KEY  (`scene-key.m4a`)

- **`key.m4a`**: Which leaves the key: the one part of this whole exchange that is secret, and the only part that has to be.
  - *Pronunciation note:* Which leaves the key: the one part of this whole exchange that is secret, and the only part that has to be.
- **`pass.m4a`**: You typed a password, river-lantern-77, and OpenSSL turned it into a key: exactly 32 bytes, no matter how long the password is.
  - *Pronunciation note:* You typed a password, river lantern seventy-seven, and OpenSSL turned it into a key: exactly thirty-two bytes, no matter how long the password is.
- **`same.m4a`**: How that happens is a topic of its own later; what matters now is that the same password always produces the same key.
  - *Pronunciation note:* How that happens is a topic of its own later; what matters now is that the same password always produces the same key.
- **`lock.m4a`**: The key is the one value that fits this lock; it is not something you type into a website; it is a number the cipher mixes into every byte it outputs.
  - *Pronunciation note:* The key is the one value that fits this lock; it is not something you type into a website; it is a number the cipher mixes into every byte it outputs.
- **`notstored.m4a`**: Notice what OpenSSL did not do: it did not store the key anywhere in the file; the file holds ciphertext and a label, nothing more.
  - *Pronunciation note:* Notice what OpenSSL did not do: it did not store the key anywhere in the file; the file holds ciphertext and a label, nothing more.
- **`decryptcmd.m4a`**: So reverse it: the same command with -d for decrypt, the same lock, and the same password.
  - *Pronunciation note:* So reverse it: the same command with dash D for decrypt, the same lock, and the same password.
- **`identical.m4a`**: Out comes the original sentence, and cmp confirms it is byte-for-byte identical to message.txt.
  - *Pronunciation note:* Out comes the original sentence, and compare confirms it is byte-for-byte identical to message dot T X T.
- **`change.m4a`**: Now change the password's last digit from a seven to an eight; one character different, and the key that comes out is a completely different thirty-two bytes.
  - *Pronunciation note:* Now change the password's last digit from a seven to an eight; one character different, and the key that comes out is a completely different thirty-two bytes.
- **`error.m4a`**: OpenSSL refuses: "bad decrypt" on the error stream, and an exit code of 1, which is a program's way of saying it failed.
  - *Pronunciation note:* OpenSSL refuses: bad decrypt on the error stream, and an exit code of one, which is a program's way of saying it failed.
- **`longline.m4a`**: The long line underneath is OpenSSL's internal location for the failure; you do not need to read it; the two words at the top are the message.
  - *Pronunciation note:* The long line underneath is OpenSSL's internal location for the failure; you do not need to read it; the two words at the top are the message.
- **`whyfail.m4a`**: The wrong key still transforms the bytes; the result just is not your message, and the tool can tell.
  - *Pronunciation note:* The wrong key still transforms the bytes; the result just is not your message, and the tool can tell.
- **`cantell.m4a`**: It cannot tell you what the right key is, or how close you were; only that this one is not it.
  - *Pronunciation note:* It cannot tell you what the right key is, or how close you were; only that this one is not it.
- **`notcorrupt.m4a`**: And bad decrypt does not mean the file is damaged; the file is exactly as it was; it means the key is wrong.
  - *Pronunciation note:* And bad decrypt does not mean the file is damaged; the file is exactly as it was; it means the key is wrong.
- **`anywhere.m4a`**: So the ciphertext can sit anywhere: on a server, in a backup, in a thief's copy; it stays unreadable as long as the key stays with you.
  - *Pronunciation note:* So the ciphertext can sit anywhere: on a server, in a backup, in a thief's copy; it stays unreadable as long as the key stays with you.

## 6. 06 / NOT ENCRYPTION  (`scene-notencoding.m4a`)

- **`contrast.m4a`**: One thing this is not: encoding, which is a word that gets used interchangeably and should not be.
  - *Pronunciation note:* One thing this is not: encoding, which is a word that gets used interchangeably and should not be.
- **`base64.m4a`**: Base64 is a common way to turn bytes into printable letters, and here is the same sentence through it.
  - *Pronunciation note:* Base sixty-four is a common way to turn bytes into printable letters, and here is the same sentence through it.
- **`looks.m4a`**: It looks scrambled, and it is a little longer than the original, but it is not encrypted, because there is no key anywhere in it.
  - *Pronunciation note:* It looks scrambled, and it is a little longer than the original, but it is not encrypted, because there is no key anywhere in it.
- **`reverse.m4a`**: Anyone can run it backwards and get the sentence out; that is the whole point of it: it moves bytes through systems that only accept text.
  - *Pronunciation note:* Anyone can run it backwards and get the sentence out; that is the whole point of it: it moves bytes through systems that only accept text.
- **`hexnot.m4a`**: The hex dump from the plaintext scene is not encryption either, for the same reason: it is the same bytes written in a different notation.
  - *Pronunciation note:* The hex dump from the plaintext scene is not encryption either, for the same reason: it is the same bytes written in a different notation.
- **`rule2.m4a`**: So here is the test: if it can be reversed without a key, it is encoding; if it cannot, it is encryption.
  - *Pronunciation note:* So here is the test: if it can be reversed without a key, it is encoding; if it cannot, it is encryption.
- **`ask.m4a`**: A box anyone can open is not a lock; remember that, because it comes up every time a product calls something encrypted.
  - *Pronunciation note:* A box anyone can open is not a lock; remember that, because it comes up every time a product calls something encrypted.
- **`full.m4a`**: Now put all three names on one screen, plaintext, key, ciphertext, and run the whole thing from the top.
  - *Pronunciation note:* Now put all three names on one screen, plaintext, key, ciphertext, and run the whole thing from the top.

## 7. 07 / THE FULL RUN  (`scene-proof.m4a`)

- **`start.m4a`**: Here is the complete run, in order, exactly as it happened on this machine, with nothing left out.
  - *Pronunciation note:* Here is the complete run, in order, exactly as it happened on this machine, with nothing left out.
- **`version.m4a`**: OpenSSL 3.6.2, from April 2026.
  - *Pronunciation note:* OpenSSL three point six point two, from April two thousand twenty-six.
- **`p1.m4a`**: The plaintext: 31 bytes, ASCII text, readable by anyone.
  - *Pronunciation note:* The plaintext: thirty-one bytes, ay ess see eye eye text, readable by anyone.
- **`p2.m4a`**: Encrypt with the password river-lantern-77.
  - *Pronunciation note:* Encrypt with the password river lantern seventy-seven.
- **`p3.m4a`**: The ciphertext: 48 bytes, "openssl enc'd data with salted password", unreadable.
  - *Pronunciation note:* The ciphertext: forty-eight bytes, OpenSSL enc'd data, unreadable.
- **`p4.m4a`**: Decrypt with the same password; the sentence comes back; cmp says identical.
  - *Pronunciation note:* Decrypt with the same password; the sentence comes back; compare says identical.
- **`p5.m4a`**: Decrypt with river-lantern-78 instead: "bad decrypt", exit code 1.
  - *Pronunciation note:* Decrypt with river lantern seventy-eight instead: bad decrypt, exit code one.
- **`p6.m4a`**: Same file, same command, one digit different in the key, and the outcome flips from a sentence to an error.
  - *Pronunciation note:* Same file, same command, one digit different in the key, and the outcome flips from a sentence to an error.
- **`p7.m4a`**: Nothing here depended on the message being short or the password being special; a ten-gigabyte file goes through the same two commands.
  - *Pronunciation note:* Nothing here depended on the message being short or the password being special; a ten-gigabyte file goes through the same two commands.
- **`p8.m4a`**: Every number in this run is in the artifacts folder for this episode, so you can reproduce it yourself.
  - *Pronunciation note:* Every number in this run is in the artifacts folder for this episode, so you can reproduce it yourself.
- **`count.m4a`**: Count what it took: two commands, one password, one file in, one file out; that is the entire mechanism.
  - *Pronunciation note:* Count what it took: two commands, one password, one file in, one file out; that is the entire mechanism.
- **`p9.m4a`**: That is the claim, shown rather than asserted, and you can run every line of it yourself.
  - *Pronunciation note:* That is the claim, shown rather than asserted, and you can run every line of it yourself.

## 8. 08 / TAKEAWAY  (`scene-takeaway.m4a`)

- **`three.m4a`**: Three words now have exact meanings: plaintext is the readable original; ciphertext is the transformed result; the key is what makes the transformation reversible.
  - *Pronunciation note:* Three words now have exact meanings: plaintext is the readable original; ciphertext is the transformed result; the key is what makes the transformation reversible.
- **`verbs.m4a`**: Encryption is the transformation in one direction; decryption is the same transformation back, with the key.
  - *Pronunciation note:* Encryption is the transformation in one direction; decryption is the same transformation back, with the key.
- **`scope.m4a`**: This command is the simplest shape of encryption there is: a password, a lock, a file; what it leaves out is what the rest of this course adds.
  - *Pronunciation note:* This command is the simplest shape of encryption there is: a password, a lock, a file; what it leaves out is what the rest of this course adds.
- **`failure.m4a`**: And you have now met the one failure that matters at this level: not a broken lock, but a key nobody can produce again.
  - *Pronunciation note:* And you have now met the one failure that matters at this level: not a broken lock, but a key nobody can produce again.
- **`recognize.m4a`**: From here on, when someone says a file is encrypted, you know what to ask: where is the key, and who holds it.
  - *Pronunciation note:* From here on, when someone says a file is encrypted, you know what to ask: where is the key, and who holds it.

## 9. 09 / WRITTEN VERSION  (`scene-bridge.m4a`)

- **`bridge.m4a`**: The written version of this episode, every source I cited, and a plain definition of every term you just heard are at [SITE]/crypto/1/ep03.
  - *Pronunciation note:* The written version of this episode, every source I cited, and a plain definition of every term you just heard are at [SITE] slash crypto slash one slash E P zero three.
- **`next.m4a`**: Next episode: The Secret That Isn't Secret — Kerckhoffs's Principle.
  - *Pronunciation note:* Next episode: The Secret That Isn't Secret: Kerkoffs's Principle.
