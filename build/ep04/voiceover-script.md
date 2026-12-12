# Voiceover Recording Sheet — The Secret That Isn't Secret — Kerckhoffs's Principle (ep04)

## How to record & merge
- Drop your recordings into `voice/ep04/` (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, or `.ogg`).
- **Best animation sync (per cue):** save one short file per cue using the exact filename below (e.g. `login.m4a`).
- **Fastest recording (per scene):** save one continuous take per scene as `scene-<id>.m4a` (e.g. `scene-hook.m4a`).
- Then run `npm run voice -- ep04 && npm run render` — ffmpeg cleans desk rumble, trims dead air, normalises to −16 LUFS, and re-syncs all scene animations automatically.
- Pace tip: the approved narration runs at about 160 words per minute — slower than your normal conversation; pause half a beat on dashes and colons.
- Narration defaults to Suren's cloned voice (Qwen3-TTS, reference in voice/reference/); any recording in voice/ep04/ replaces it cue by cue.

## 1. 01 / THE PUBLIC DOCUMENT  (`scene-hook.m4a`)

- **`the-document.m4a`**: Here is the public document the last episode promised. It describes, step by step, the very lock inside that command.
  - *Pronunciation note:* Here is the public document the last episode promised. It describes, step by step, the very lock inside that command.
- **`free-to-read.m4a`**: Anyone can read it. No account, no payment. Its title page says so, in plain words: this publication is available free of charge.
  - *Pronunciation note:* Anyone can read it. No account, no payment. Its title page says so, in plain words: this publication is available free of charge.
- **`the-myth.m4a`**: Old advice said the opposite: keep how a lock is built secret, and nobody can open it. This document does the reverse.
  - *Pronunciation note:* Old advice said the opposite: keep how a lock is built secret, and nobody can open it. This document does the reverse.
- **`still-holds.m4a`**: The lock it describes is the one from the last episode. The sentence locked with it still says nothing to anyone without the secret phrase.
  - *Pronunciation note:* The lock it describes is the one from the last episode. The sentence locked with it still says nothing to anyone without the secret phrase.
- **`thesis.m4a`**: The instructions are public, and the lock still holds, provided the key stays secret. Its strength lives in the key, not in secrecy about how it works.
  - *Pronunciation note:* The instructions are public, and the lock still holds, provided the key stays secret. Its strength lives in the key, not in secrecy about how it works.

## 2. 02 / THE MYTH  (`scene-stakes.m4a`)

- **`older-idea.m4a`**: There is an older idea about locks like this one. It says: keep how the lock is built secret, and nobody can open it.
  - *Pronunciation note:* There is an older idea about locks like this one. It says: keep how the lock is built secret, and nobody can open it.
- **`same-design.m4a`**: Notice what that idea rests on. The design, meaning how the lock is built, is the same for every user. One leak, and the trust of all of them is gone at once.
  - *Pronunciation note:* Notice what that idea rests on. The design, meaning how the lock is built, is the same for every user. One leak, and the trust of all of them is gone at once.
- **`the-question.m4a`**: So the question worth asking of any lock is simple. What, exactly, is the secret here: the design, or the key?
  - *Pronunciation note:* So the question worth asking of any lock is simple. What, exactly, is the secret here: the design, or the key?
- **`line.m4a`**: By the end of this episode you will be able to answer it for any lock you meet, and to say which answer is the safe one.
  - *Pronunciation note:* By the end of this episode you will be able to answer it for any lock you meet, and to say which answer is the safe one.
- **`start.m4a`**: Start with the document itself, and give its parts their names.
  - *Pronunciation note:* Start with the document itself, and give its parts their names.

## 3. 03 / THE DOCUMENT  (`scene-names.m4a`)

- **`title-page.m4a`**: The title page names the document: Advanced Encryption Standard. Below it, the publisher: the National Institute of Standards and Technology, shortened to NIST.
  - *Pronunciation note:* The title page names the document: Advanced Encryption Standard. Below it, the publisher: the National Institute of Standards and Technology, shortened to N I S T.
- **`dates.m4a`**: Two dates sit under the title. Published November 26, 2001. Updated May 9, 2023. The update changed no technical detail.
  - *Pronunciation note:* Two dates sit under the title. Published November twenty-six, two thousand and one. Updated May nine, twenty twenty-three. The update changed no technical detail.
- **`standard.m4a`**: A document like this is called a standard. It describes something exactly, so that anyone who builds it builds the same thing. This one is a FIPS: a Federal Information Processing Standard.
  - *Pronunciation note:* A document like this is called a standard. It describes something exactly, so that anyone who builds it builds the same thing. This one is a F I P S: a Federal Information Processing Standard.
- **`final.m4a`**: It is final: the finished, settled version, not a draft. A draft is a version still open for comment, before it settles.
  - *Pronunciation note:* It is final: the finished, settled version, not a draft. A draft is a version still open for comment, before it settles.
- **`algorithm.m4a`**: And the instructions inside the document have their own name. An algorithm is a finite set of step-by-step instructions: feed something in, follow the steps, get a result out.
  - *Pronunciation note:* And the instructions inside the document have their own name. An algorithm is a finite set of step-by-step instructions: feed something in, follow the steps, get a result out.
- **`three.m4a`**: The document specifies three versions of the lock, named by the length of their keys, in bits: 128 bits, 192 bits, and 256 bits.
  - *Pronunciation note:* The document specifies three versions of the lock, named by the length of their keys, in bits: one hundred twenty-eight bits, one ninety-two bits, and two hundred fifty-six bits.
- **`where-the-key-sits.m4a`**: Read closely, and one thing stands out. The document spends its pages on the instructions. The key is a short input, handed to those instructions.
  - *Pronunciation note:* Read closely, and one thing stands out. The document spends its pages on the instructions. The key is a short input, handed to those instructions.
- **`question.m4a`**: Which leaves the real question. If the instructions were secret, and one day they leaked, what would be left to protect the sentence?
  - *Pronunciation note:* Which leaves the real question. If the instructions were secret, and one day they leaked, what would be left to protect the sentence?

## 4. 04 / THE PRINCIPLE  (`scene-principle.m4a`)

- **`eighteen-eighty-three.m4a`**: The answer was written down long before this lock existed. In 1883, a paper on military cryptography listed what a good system must satisfy.
  - *Pronunciation note:* The answer was written down long before this lock existed. In eighteen eighty-three, a paper on military cryptography listed what a good system must satisfy.
- **`second-condition.m4a`**: Its second condition, in the original French, says the system must not require secrecy, and must be able to fall into the enemy's hands without inconvenience.
  - *Pronunciation note:* Its second condition, in the original French, says the system must not require secrecy, and must be able to fall into the enemy's hands without inconvenience.
- **`plain-words.m4a`**: In plain words: assume the attacker studies your lock. Build it so that even knowing every step, opening it still needs the key.
  - *Pronunciation note:* In plain words: assume the attacker studies your lock. Build it so that even knowing every step, opening it still needs the key.
- **`third-condition.m4a`**: Its third condition is about the key, the one thing kept secret. The key must be able to be communicated, and remembered without written notes, and changed at will by the people using it.
  - *Pronunciation note:* Its third condition is about the key, the one thing kept secret. The key must be able to be communicated, and remembered without written notes, and changed at will by the people using it.
- **`why.m4a`**: Two reasons sit underneath. The design is shared by everyone who uses the lock, so a leak ruins everyone at once. A key belongs to one user, so a leak means changing one thing.
  - *Pronunciation note:* Two reasons sit underneath. The design is shared by everyone who uses the lock, so a leak ruins everyone at once. A key belongs to one user, so a leak means changing one thing.
- **`two-secrets.m4a`**: So there are two things that could be kept secret. The design, and the key. This paper says: choose the key. It is the one that can be changed.
  - *Pronunciation note:* So there are two things that could be kept secret. The design, and the key. This paper says: choose the key. It is the one that can be changed.
- **`the-name.m4a`**: That demand has a name, after its author. Kerckhoffs's principle: the system must be built to stay safe even when everything about it except the key is public, provided the key stays secret.
  - *Pronunciation note:* That demand has a name, after its author. Kerk-hoff-siz principle: the system must be built to stay safe even when everything about it except the key is public, provided the key stays secret.
- **`obscurity.m4a`**: And relying on the other secret, the secrecy of the design, has a name too. Security through obscurity: safe only while nobody looks.
  - *Pronunciation note:* And relying on the other secret, the secrecy of the design, has a name too. Security through obscurity: safe only while nobody looks.

## 5. 05 / THE WORKING RULE  (`scene-shannon.m4a`)

- **`nineteen-forty-nine.m4a`**: Sixty-six years later, a paper on the theory of secrecy systems made the same demand its working rule.
  - *Pronunciation note:* Sixty-six years later, a paper on the theory of secrecy systems made the same demand its working rule.
- **`knows-the-system.m4a`**: Its sentence is short. Assume that the enemy knows the system being used.
  - *Pronunciation note:* Its sentence is short. Assume that the enemy knows the system being used.
- **`objection.m4a`**: That sounds unrealistic. Often the attacker does not know what system was used. The paper raises that objection itself, and answers it twice.
  - *Pronunciation note:* That sounds unrealistic. Often the attacker does not know what system was used. The paper raises that objection itself, and answers it twice.
- **`answer-one.m4a`**: First answer: the demand is weaker than it looks. If you do not know which of several systems was used, you can treat that choice as part of the key.
  - *Pronunciation note:* First answer: the demand is weaker than it looks. If you do not know which of several systems was used, you can treat that choice as part of the key.
- **`answer-two.m4a`**: Second answer: the demand is the one already ordinary in cryptographic studies. It is pessimistic, and hence safe. In the long run it is realistic, because any system is eventually found out.
  - *Pronunciation note:* Second answer: the demand is the one already ordinary in cryptographic studies. It is pessimistic, and hence safe. In the long run it is realistic, because any system is eventually found out.
- **`games.m4a`**: So the rule for builders is blunt. Never let your safety rest on the hope that nobody has looked at how your lock is built.
  - *Pronunciation note:* So the rule for builders is blunt. Never let your safety rest on the hope that nobody has looked at how your lock is built.

## 6. 06 / CHOSEN IN THE OPEN  (`scene-process.m4a`)

- **`call.m4a`**: This lock was not picked in private. In 1997, NIST called publicly for submitted algorithms, designs offered for a new standard.
  - *Pronunciation note:* This lock was not picked in private. In nineteen ninety-seven, N I S T called publicly for submitted algorithms, designs offered for a new standard.
- **`fifteen.m4a`**: Submissions arrived from the cryptographic community around the world. On August 20, 1998, NIST announced fifteen of them.
  - *Pronunciation note:* Submissions arrived from the cryptographic community around the world. On August twenty, nineteen ninety-eight, N I S T announced fifteen of them.
- **`five.m4a`**: Public comment followed. From the fifteen, five finalists were selected for deeper analysis. The field was invited to attack every one of them.
  - *Pronunciation note:* Public comment followed. From the fifteen, five finalists were selected for deeper analysis. The field was invited to attack every one of them.
- **`selected.m4a`**: On October 2, 2000, the selection was announced. One design was chosen. A draft standard was then published for public review, in February 2001.
  - *Pronunciation note:* On October two, two thousand, the selection was announced. One design was chosen. A draft standard was then published for public review, in February two thousand and one.
- **`final-again.m4a`**: On November 26, 2001, the final standard was published: FIPS 197. The document you saw at the start.
  - *Pronunciation note:* On November twenty-six, two thousand and one, the final standard was published: FIPS one ninety-seven. The document you saw at the start.
- **`the-point.m4a`**: Fifteen became five became one, each step in public. Nobody's safety rested on the design staying secret. It rested on the key staying yours.
  - *Pronunciation note:* Fifteen became five became one, each step in public. Nobody's safety rested on the design staying secret. It rested on the key staying yours.

## 7. 07 / SEE IT YOURSELF  (`scene-proof.m4a`)

- **`now-you.m4a`**: Now you. Open the document yourself. Its title page gives the full title and the publisher, the two dates, and the line saying it is available free of charge.
  - *Pronunciation note:* Now you. Open the document yourself. Its title page gives the full title and the publisher, the two dates, and the line saying it is available free of charge.
- **`read-the-design.m4a`**: Read a little of the design. The steps are written out for anyone: how the data is transformed, step by step. Nothing there is hidden.
  - *Pronunciation note:* Read a little of the design. The steps are written out for anyone: how the data is transformed, step by step. Nothing there is hidden.
- **`rerun.m4a`**: Then run the lock from the last episode, exactly as before. Same sentence file, same command, same secret phrase.
  - *Pronunciation note:* Then run the lock from the last episode, exactly as before. Same sentence file, same command, same secret phrase.
- **`identical.m4a`**: Unlock it with the same phrase. Compare the files. They are identical, as before. The design being public changed nothing.
  - *Pronunciation note:* Unlock it with the same phrase. Compare the files. They are identical, as before. The design being public changed nothing.
- **`the-test.m4a`**: That is the test this whole episode taught. Hand the design to the attacker. Keep only the key. The sentence still cannot be read without it. That is where the secret lives.
  - *Pronunciation note:* That is the test this whole episode taught. Hand the design to the attacker. Keep only the key. The sentence still cannot be read without it. That is where the secret lives.
- **`caution.m4a`**: And one caution, carried over from the last episode. This command is for learning. Its check that a file is unchanged stays weak, design or no design.
  - *Pronunciation note:* And one caution, carried over from the last episode. This command is for learning. Its check that a file is unchanged stays weak, design or no design.

## 8. 08 / TAKEAWAY  (`scene-takeaway.m4a`)

- **`takeaway.m4a`**: Here is what you can do now. When someone claims a lock is safe, ask one question: is the secret the design, or is it the key?
  - *Pronunciation note:* Here is what you can do now. When someone claims a lock is safe, ask one question: is the secret the design, or is it the key?
- **`remember.m4a`**: And remember which secret a good lock uses. The design can be public, tested, and known to the attacker. The key is yours alone, and it can be changed.
  - *Pronunciation note:* And remember which secret a good lock uses. The design can be public, tested, and known to the attacker. The key is yours alone, and it can be changed.
- **`next-artifact.m4a`**: Next episode takes this same lock apart. The same file will be locked two different ways, so you can see what the way of locking changes.
  - *Pronunciation note:* Next episode takes this same lock apart. The same file will be locked two different ways, so you can see what the way of locking changes.

## 9. 09 / NEXT: TWO WAYS TO LOCK  (`scene-bridge.m4a`)

- **`bridge.m4a`**: Every source I cited, and a plain definition of every term you just heard, are in the description of this video.
  - *Pronunciation note:* Every source I cited, and a plain definition of every term you just heard, are in the description of this video.
- **`next.m4a`**: Next episode: Anatomy of a Cipher — Plaintext, Key, Ciphertext, Mode.
  - *Pronunciation note:* Next episode: Anatomy of a Cipher — Plaintext, Key, Ciphertext, Mode.
