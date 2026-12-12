# Voiceover Recording Sheet — What Is Cryptography? Locking a Message in Plain Sight (ep03)

## How to record & merge
- Drop your recordings into `voice/ep03/` (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, or `.ogg`).
- **Best animation sync (per cue):** save one short file per cue using the exact filename below (e.g. `login.m4a`).
- **Fastest recording (per scene):** save one continuous take per scene as `scene-<id>.m4a` (e.g. `scene-hook.m4a`).
- Then run `npm run voice -- ep03 && npm run render` — ffmpeg cleans desk rumble, trims dead air, normalises to −16 LUFS, and re-syncs all scene animations automatically.
- Pace tip: the approved narration runs at about 160 words per minute — slower than your normal conversation; pause half a beat on dashes and colons.
- Narration defaults to Suren's cloned voice (Qwen3-TTS, reference in voice/reference/); any recording in voice/ep03/ replaces it cue by cue.

## 1. 01 / ONE COMMAND  (`scene-hook.m4a`)

- **`sentence.m4a`**: Here is the lock the last episode promised. One sentence, saved in a text file: meet me at the fountain.
  - *Pronunciation note:* Here is the lock the last episode promised. One sentence, saved in a text file: meet me at the fountain.
- **`one-command.m4a`**: One command locks it. You do not need its words yet. Run it, and out comes a second file: 48 bytes, and no trace of the sentence.
  - *Pronunciation note:* One command locks it. You do not need its words yet. Run it, and out comes a second file: forty-eight bytes, and no trace of the sentence.
- **`search.m4a`**: Search that file for the word fountain, and the answer is 0. The file is right there, in plain sight. What it means is not.
  - *Pronunciation note:* Search that file for the word fountain, and the answer is zero. The file is right there, in plain sight. What it means is not.
- **`thesis.m4a`**: This is cryptography at work. It hides what data means, not the data itself.
  - *Pronunciation note:* This is cryptography at work. It hides what data means, not the data itself.

## 2. 02 / WHY IT MATTERS  (`scene-stakes.m4a`)

- **`last-time.m4a`**: In the last episode, a listener on the line read a login as plain letters. The same login on the secure line came out as blocks of bytes that said nothing.
  - *Pronunciation note:* In the last episode, a listener on the line read a login as plain letters. The same login on the secure line came out as blocks of bytes that said nothing.
- **`difference.m4a`**: The difference was the kind of lock you just saw. One login travelled as it was written. The other travelled encrypted.
  - *Pronunciation note:* The difference was the kind of lock you just saw. One login travelled as it was written. The other travelled encrypted.
- **`at-rest.m4a`**: A file saved on a laptop is data at rest, and a laptop can be taken. The thief holds the file. Whether they hold what it means depends on the lock.
  - *Pronunciation note:* A file saved on a laptop is data at rest, and a laptop can be taken. The thief holds the file. Whether they hold what it means depends on the lock.
- **`promise.m4a`**: By the end of this episode you will name the three parts of that lock, and see them in any file locked this way.
  - *Pronunciation note:* By the end of this episode you will name the three parts of that lock, and see them in any file locked this way.
- **`start.m4a`**: So take the lock apart, and give every part its name.
  - *Pronunciation note:* So take the lock apart, and give every part its name.

## 3. 03 / FIRST NAMES  (`scene-names.m4a`)

- **`plaintext.m4a`**: Start with the file before the lock. It holds the sentence, and anyone who opens it can read it. Data like that is called plaintext.
  - *Pronunciation note:* Start with the file before the lock. It holds the sentence, and anyone who opens it can read it. Data like that is called plaintext.
- **`ciphertext.m4a`**: Then the file after the lock: 48 bytes. Open it, and you cannot read it. Data in its locked form is called ciphertext.
  - *Pronunciation note:* Then the file after the lock: forty-eight bytes. Open it, and you cannot read it. Data in its locked form is called ciphertext.
- **`encryption.m4a`**: And the step from one to the other is encryption: changing data so that it hides what it used to mean.
  - *Pronunciation note:* And the step from one to the other is encryption: changing data so that it hides what it used to mean.
- **`read-like.m4a`**: Plaintext, encryption, ciphertext. Already you can describe what happened: the text file was encrypted, so the new file is ciphertext.
  - *Pronunciation note:* Plaintext, encryption, ciphertext. Already you can describe what happened: the text file was encrypted, so the new file is ciphertext.
- **`label.m4a`**: One honest detail. The first 16 bytes are not the sentence. They hold a label the tool writes by default, and a fresh random value. The locked sentence comes after.
  - *Pronunciation note:* One honest detail. The first sixteen bytes are not the sentence. They hold a label the tool writes by default, and a fresh random value. The locked sentence comes after.
- **`craft.m4a`**: Now the word for the whole craft. Cryptography is the art of changing data so that its meaning is hidden, and of bringing that meaning back.
  - *Pronunciation note:* Now the word for the whole craft. Cryptography is the art of changing data so that its meaning is hidden, and of bringing that meaning back.
- **`other-jobs.m4a`**: Cryptography has other jobs too, and later episodes take them one by one. This episode is about the first one: hiding what data means.
  - *Pronunciation note:* Cryptography has other jobs too, and later episodes take them one by one. This episode is about the first one: hiding what data means.
- **`question.m4a`**: Which leaves one question, and the command line already showed the answer. What was the lock given, to turn plaintext into ciphertext?
  - *Pronunciation note:* Which leaves one question, and the command line already showed the answer. What was the lock given, to turn plaintext into ciphertext?

## 4. 04 / THE KEY  (`scene-key.m4a`)

- **`pass.m4a`**: Look at the end of the command, the line you type. After the word pass comes a colon, then a secret phrase. It was typed on the command line, and the locked file never stores it.
  - *Pronunciation note:* Look at the end of the command, the line you type. After the word pass comes a colon, then a secret phrase. It was typed on the command line, and the locked file never stores it.
- **`other-names.m4a`**: The rest of the line holds names you do not need yet. They are for later episodes. Today only the secret phrase matters.
  - *Pronunciation note:* The rest of the line holds names you do not need yet. They are for later episodes. Today only the secret phrase matters.
- **`key.m4a`**: From that phrase the tool makes the key. A key is the input the lock needs to turn data into ciphertext, and back. Without it, the file stays ciphertext.
  - *Pronunciation note:* From that phrase the tool makes the key. A key is the input the lock needs to turn data into ciphertext, and back. Without it, the file stays ciphertext.
- **`keep.m4a`**: So the secret phrase is the thing to keep. The file can travel anywhere and be seen by anyone. The phrase stays with you.
  - *Pronunciation note:* So the secret phrase is the thing to keep. The file can travel anywhere and be seen by anyone. The phrase stays with you.
- **`decides.m4a`**: And here is one thing the secret phrase does not decide: what the locked file looks like. This tool stirs a fresh random value into every file it locks.
  - *Pronunciation note:* And here is one thing the secret phrase does not decide: what the locked file looks like. This tool stirs a fresh random value into every file it locks.
- **`twice.m4a`**: Lock the same sentence twice, with the same phrase, and you get two different files. So a file that looks different tells you nothing about the key.
  - *Pronunciation note:* Lock the same sentence twice, with the same phrase, and you get two different files. So a file that looks different tells you nothing about the key.
- **`really-decides.m4a`**: What the secret phrase decides is whether the sentence comes back. For that, the lock needs to run the other way.
  - *Pronunciation note:* What the secret phrase decides is whether the sentence comes back. For that, the lock needs to run the other way.

## 5. 05 / UNLOCKING  (`scene-unlock.m4a`)

- **`the-d.m4a`**: Unlocking is the same command, with one letter added near the front: d, for decrypt. The locked file goes in, a new file comes out. And the secret phrase is the same.
  - *Pronunciation note:* Unlocking is the same command, with one letter added near the front: d, for decrypt. The locked file goes in, a new file comes out. And the secret phrase is the same.
- **`result.m4a`**: Run it. Open the new file: meet me at the fountain. It is the original file, all 25 bytes.
  - *Pronunciation note:* Run it. Open the new file: meet me at the fountain. It is the original file, all twenty-five bytes.
- **`decryption.m4a`**: That step is decryption: turning ciphertext back into the plaintext it came from.
  - *Pronunciation note:* That step is decryption: turning ciphertext back into the plaintext it came from.
- **`wrong-phrase.m4a`**: Now change the secret phrase by one character. The last number is 43 instead of 42.
  - *Pronunciation note:* Now change the secret phrase by one character. The last number is forty-three instead of forty-two.
- **`bad-decrypt.m4a`**: This time the tool stops, with two words: bad decrypt. The sentence does not come back.
  - *Pronunciation note:* This time the tool stops, with two words: bad decrypt. The sentence does not come back.
- **`no-memory.m4a`**: So a locked file does not remember its secret. Anyone can hold the 48 bytes. Without the phrase, it says nothing to them.
  - *Pronunciation note:* So a locked file does not remember its secret. Anyone can hold the forty-eight bytes. Without the phrase, it says nothing to them.
- **`both.m4a`**: Encryption and decryption. Two directions, one key.
  - *Pronunciation note:* Encryption and decryption. Two directions, one key.
- **`full-circle.m4a`**: That is the whole lock: plaintext, a key, ciphertext, and the same key to get back.
  - *Pronunciation note:* That is the whole lock: plaintext, a key, ciphertext, and the same key to get back.

## 6. 06 / IN PLAIN SIGHT  (`scene-sight.m4a`)

- **`padlock.m4a`**: The easy picture is a padlock. But a padlock keeps people away from what it protects. This lock does not.
  - *Pronunciation note:* The easy picture is a padlock. But a padlock keeps people away from what it protects. This lock does not.
- **`copy.m4a`**: Anyone can copy the locked file, send it, store it on a server. In transit or at rest, it is in plain sight the whole way. Without the key, they cannot read it.
  - *Pronunciation note:* Anyone can copy the locked file, send it, store it on a server. In transit or at rest, it is in plain sight the whole way. Without the key, they cannot read it.
- **`title.m4a`**: That is what the title means. Locking a message in plain sight: the data is visible, and its meaning is not.
  - *Pronunciation note:* That is what the title means. Locking a message in plain sight: the data is visible, and its meaning is not.
- **`listener.m4a`**: It is what the listener in the last episode ran into. They recorded every byte of the secure login. The bytes that carried it were ciphertext, locked in front of them.
  - *Pronunciation note:* It is what the listener in the last episode ran into. They recorded every byte of the secure login. The bytes that carried it were ciphertext, locked in front of them.
- **`limit.m4a`**: Now the limit, and it matters. This command's check that the file is unchanged is weak, and a change can slip past it.
  - *Pronunciation note:* Now the limit, and it matters. This command's check that the file is unchanged is weak, and a change can slip past it.
- **`changed.m4a`**: I changed one byte of the locked file, then unlocked it with the right phrase. No error. Out came a file, and the file was wrong.
  - *Pronunciation note:* I changed one byte of the locked file, then unlocked it with the right phrase. No error. Out came a file, and the file was wrong.
- **`another-job.m4a`**: So locking is one job. Noticing a change is another, and this command was never built for it. Its own manual says so.
  - *Pronunciation note:* So locking is one job. Noticing a change is another, and this command was never built for it. Its own manual says so.

## 7. 07 / RUN IT YOURSELF  (`scene-proof.m4a`)

- **`now-you.m4a`**: Now you. Everything here ran in a terminal. Locking and unlocking took one tool, OpenSSL. You can run the lock and the unlock yourself.
  - *Pronunciation note:* Now you. Everything here ran in a terminal. Locking and unlocking took one tool, Open S S L. You can run the lock and the unlock yourself.
- **`step-one.m4a`**: Step one. Save a sentence in a text file. Mine says: meet me at the fountain. That is 25 bytes: the letters, the spaces, the full stop, and the mark that ends the line.
  - *Pronunciation note:* Step one. Save a sentence in a text file. Mine says: meet me at the fountain. That is twenty-five bytes: the letters, the spaces, the full stop, and the mark that ends the line.
- **`step-two.m4a`**: Step two. Lock it with this command. Today you need only one part of it: pass, a colon, and your own secret phrase. The other names belong to later episodes.
  - *Pronunciation note:* Step two. Lock it with this command. Today you need only one part of it: pass, a colon, and your own secret phrase. The other names belong to later episodes.
- **`enter.m4a`**: Press enter. Nothing is printed. Ask for the size: this sentence takes 25 bytes in, and 48 out.
  - *Pronunciation note:* Press enter. Nothing is printed. Ask for the size: this sentence takes twenty-five bytes in, and forty-eight out.
- **`step-three.m4a`**: Step three. Unlock it: the same line, with a d added, the locked file going in, a new file coming out, and the same secret phrase. Open the result, and there is your sentence.
  - *Pronunciation note:* Step three. Unlock it: the same line, with a d added, the locked file going in, a new file coming out, and the same secret phrase. Open the result, and there is your sentence.
- **`compare.m4a`**: Compare the two files to be sure. When there is no difference, this line prints the word identical.
  - *Pronunciation note:* Compare the two files to be sure. When there is no difference, this line prints the word identical.
- **`step-four.m4a`**: Step four. Run the unlock once with a phrase that is wrong. Expect it to stop: bad decrypt.
  - *Pronunciation note:* Step four. Run the unlock once with a phrase that is wrong. Expect it to stop: bad decrypt.
- **`step-five.m4a`**: Step five, and do not be surprised. Lock the same sentence again, with the same phrase. The new file differs from the first.
  - *Pronunciation note:* Step five, and do not be surprised. Lock the same sentence again, with the same phrase. The new file differs from the first.
- **`why-different.m4a`**: That is the fresh random value doing its job. The lock is not a photocopier. It never has to give the same file twice.
  - *Pronunciation note:* That is the fresh random value doing its job. The lock is not a photocopier. It never has to give the same file twice.
- **`count.m4a`**: Five steps. You turned plaintext into ciphertext, and ciphertext back into plaintext, with one key.
  - *Pronunciation note:* Five steps. You turned plaintext into ciphertext, and ciphertext back into plaintext, with one key.
- **`caution.m4a`**: One caution. This command is good for learning what encryption is. Keep the limit you just saw in mind.
  - *Pronunciation note:* One caution. This command is good for learning what encryption is. Keep the limit you just saw in mind.

## 8. 08 / TAKEAWAY  (`scene-takeaway.m4a`)

- **`takeaway.m4a`**: Here is what you can do now. Look at a locked file and name its three parts: the plaintext it came from, the key it needs, and the ciphertext in front of you.
  - *Pronunciation note:* Here is what you can do now. Look at a locked file and name its three parts: the plaintext it came from, the key it needs, and the ciphertext in front of you.
- **`remember.m4a`**: And remember what a lock does not do. It does not hide the data. It hides what the data means.
  - *Pronunciation note:* And remember what a lock does not do. It does not hide the data. It hides what the data means.
- **`next-artifact.m4a`**: Next episode opens the public document that defines the lock inside this very command, free for anyone to read.
  - *Pronunciation note:* Next episode opens the public document that defines the lock inside this very command, free for anyone to read.

## 9. 09 / NEXT: THE DOCUMENT  (`scene-bridge.m4a`)

- **`bridge.m4a`**: Every source I cited, and a plain definition of every term you just heard, are in the description of this video.
  - *Pronunciation note:* Every source I cited, and a plain definition of every term you just heard, are in the description of this video.
- **`next.m4a`**: Next episode: The Secret That Isn't Secret — Kerckhoffs's Principle.
  - *Pronunciation note:* Next episode: The Secret That Isn't Secret — Kerk-hoff-siz principle.
