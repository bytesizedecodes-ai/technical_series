# Voiceover Recording Sheet — How Cryptography Protects the Digital World — the Problem Before the Math (ep05)

## How to record & merge
- Drop your recordings into `voice/ep05/` (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, or `.ogg`).
- **Best animation sync (per cue):** save one short file per cue using the exact filename below (e.g. `login.m4a`).
- **Fastest recording (per scene):** save one continuous take per scene as `scene-<id>.m4a` (e.g. `scene-hook.m4a`).
- Then run `npm run voice -- ep05 && npm run render` — ffmpeg cleans desk rumble, trims dead air, normalises to −16 LUFS, and re-syncs all scene animations automatically.
- Pace tip: speak slightly slower than normal conversation (~140–155 wpm) and pause half a beat on dashes and colons.
- Narration defaults to Suren's cloned voice (Qwen3-TTS, reference in voice/reference/); any recording in voice/ep05/ replaces it cue by cue.

## 1. 01 / THREE THINGS  (`scene-hook.m4a`)

- **`three.m4a`**: Three things you probably did this week: logged in to a website, sent money from your bank's app, opened a file someone shared from the cloud.
  - *Pronunciation note:* Three things you probably did this week: logged in to a website, sent money from your bank's app, opened a file someone shared from the cloud.
- **`attacker.m4a`**: Now picture one person sitting on the network between you and each of those, able to read whatever passes. Call that person the attacker.
  - *Pronunciation note:* Now picture one person sitting on the network between you and each of those, able to read whatever passes. Call that person the attacker.
- **`puzzle.m4a`**: Here is the puzzle. Which of the three can the attacker read: the login, the transfer, or the file?
  - *Pronunciation note:* Here is the puzzle. Which of the three can the attacker read: the login, the transfer, or the file?
- **`thesis.m4a`**: And here is the idea this whole course stands on. Every piece of your data is either travelling or sitting still, and which of the two it is decides who can read it.
  - *Pronunciation note:* And here is the idea this whole course stands on. Every piece of your data is either travelling or sitting still, and which of the two it is decides who can read it.
- **`test.m4a`**: We will test it, not guess: a real login page, a real file store, and a listener on the line.
  - *Pronunciation note:* We will test it, not guess: a real login page, a real file store, and a listener on the line.

## 2. 02 / THE LISTENER  (`scene-wiretap.m4a`)

- **`password.m4a`**: Start with the login. This is a password on its way to a login page, exactly as the network carries it.
  - *Pronunciation note:* Start with the login. This is a password on its way to a login page, exactly as the network carries it.
- **`clear.m4a`**: A username and a password, in plain letters. Not a mock-up: a real login that I sent through a listener I ran myself.
  - *Pronunciation note:* A username and a password, in plain letters. Not a mock up: a real login that I sent through a listener I ran myself.
- **`takeover.m4a`**: Anyone who can read that can sign in as you, and read whatever your account can read.
  - *Pronunciation note:* Anyone who can read that can sign in as you, and read whatever your account can read.
- **`secure.m4a`**: Now the same login, to the same page, over the secure version of the address. This is what the listener recorded this time.
  - *Pronunciation note:* Now the same login, to the same page, over the secure version of the address. This is what the listener recorded this time.
- **`blocks.m4a`**: Same password, same listener. This time it recorded a brief hello, and then blocks of bytes, the small units a network carries, that say nothing at all.
  - *Pronunciation note:* Same password, same listener. This time it recorded a brief hello, and then blocks of bytes, the small units a network carries, that say nothing at all.
- **`count.m4a`**: Search the whole recording for the password: 1 hit on the plain line, 0 on the secure one.
  - *Pronunciation note:* Search the whole recording for the password, and it turns up once on the plain line, and zero times on the secure one.
- **`norm.m4a`**: The secure version is now the norm. In 2023, Chrome reported that over 95% of page loads on Windows were on secure connections.
  - *Pronunciation note:* The secure version is now the norm. In twenty twenty-three, Chrome reported that over ninety-five percent of page loads on Windows were on secure connections.
- **`file.m4a`**: And the file in the cloud? The secure address protects its journey too. But a file spends most of its life sitting still, and that is a different kind of exposure.
  - *Pronunciation note:* And the file in the cloud? The secure address protects its journey too. But a file spends most of its life sitting still, and that is a different kind of exposure.

## 3. 03 / TWO STATES  (`scene-states.m4a`)

- **`letter.m4a`**: So first, name the two situations. Think of a secret as a letter: at any moment it is either in the mailbag, or in the drawer.
  - *Pronunciation note:* So first, name the two situations. Think of a secret as a letter: at any moment it is either in the mailbag, or in the drawer.
- **`transit.m4a`**: When it is moving, from your laptop to the bank, or from your phone to a website, it is called data in transit.
  - *Pronunciation note:* When it is moving, from your laptop to the bank, or from your phone to a website, it is called data in transit.
- **`rest.m4a`**: When it is waiting, on the bank's server, in a cloud bucket, or on your own disk, it is called data at rest.
  - *Pronunciation note:* When it is waiting, on the bank's server, in a cloud bucket, or on your own disk, it is called data at rest.
- **`server.m4a`**: Two words in that sentence deserve a plain meaning. A server is a computer somewhere else that holds a page, or your data.
  - *Pronunciation note:* Two words in that sentence deserve a plain meaning. A server is a computer somewhere else that holds a page, or your data.
- **`bucket.m4a`**: And a cloud bucket is a folder that is stored on a company's machines instead of on yours.
  - *Pronunciation note:* And a cloud bucket is a folder that is stored on a company's machines instead of on yours.
- **`journey.m4a`**: Now follow your login. The moment it leaves your device for the website, it is data in transit.
  - *Pronunciation note:* Now follow your login. The moment it leaves your device for the website, it is data in transit.
- **`stored.m4a`**: The website then keeps a record of you. From then on, that record is data at rest, on the website's server.
  - *Pronunciation note:* The website then keeps a record of you. From then on, that record is data at rest, on the website's server.
- **`transfer.m4a`**: The bank transfer has the same shape: in transit from your app to the bank, then at rest in the bank's records.
  - *Pronunciation note:* The bank transfer has the same shape: in transit from your app to the bank, then at rest in the bank's records.
- **`cloud.m4a`**: And the file in the cloud is at rest whenever nobody is downloading it. Each time you open it, it makes a short journey: in transit.
  - *Pronunciation note:* And the file in the cloud is at rest whenever nobody is downloading it. Each time you open it, it makes a short journey: in transit.
- **`places.m4a`**: Two states, and they need different protection, because the attacker is standing in a different place: on the path for one, and inside the store for the other.
  - *Pronunciation note:* Two states, and they need different protection, because the attacker is standing in a different place: on the path for one, and inside the store for the other.

## 4. 04 / WHO CAN READ IT  (`scene-threatmodel.m4a`)

- **`law.m4a`**: This is so basic that the law writes it down. Here is the rule that American financial institutions must follow for their customers' information.
  - *Pronunciation note:* This is so basic that the law writes it down. Here is the rule that American financial institutions must follow for their customers' information.
- **`rule.m4a`**: “Protect by encryption all customer information held or transmitted by you both in transit over external networks and at rest.” — 16 CFR § 314.4(c)(3)
  - *Pronunciation note:* Protect it by encryption both in transit over external networks, and at rest.
- **`named.m4a`**: Encryption is the tool that does the protecting, and it is the next episode. Cryptography, the name of this course, is the whole field of protections like it.
  - *Pronunciation note:* Encryption is the tool that does the protecting, and it is the next episode. Cryptography, the name of this course, is the whole field of protections like it.
- **`question.m4a`**: So the right question is never: is this data secure? It is: who could read this, and where are they standing?
  - *Pronunciation note:* So the right question is never: is this data secure? It is: who could read this, and where are they standing?
- **`path.m4a`**: For the login in transit, it is everyone on the path: the café's router, your internet provider, whoever owns the wires. Any of them could read it, if it travels as plain letters.
  - *Pronunciation note:* For the login in transit, it is everyone on the path: the café's router, your internet provider, whoever owns the wires. Any of them could read it, if it travels as plain letters.
- **`open-bucket.m4a`**: For the file at rest, it is whoever can walk up to the bucket and ask. Sometimes that is anyone at all.
  - *Pronunciation note:* For the file at rest, it is whoever can walk up to the bucket and ask. Sometimes that is anyone at all.
- **`bank.m4a`**: For the bank's records at rest, it is the bank's own staff and systems, plus anyone who has broken in.
  - *Pronunciation note:* For the bank's records at rest, it is the bank's own staff and systems, plus anyone who has broken in.
- **`name.m4a`**: A description like that, what you are protecting and who can reach it, is called a threat model.
  - *Pronunciation note:* A description like that, what you are protecting and who can reach it, is called a threat model.
- **`nist.m4a`**: America's standards institute defines it as a form of risk assessment that models the attack and the defence sides of something: a piece of data, an application, a computer, a system, an environment.
  - *Pronunciation note:* America's standards institute defines it as a form of risk assessment that models the attack and the defence sides of something: a piece of data, an application, a computer, a system, an environment.
- **`first.m4a`**: Notice what comes first in that list: a piece of data. You start from what needs protecting, then work out who can reach it in each state.
  - *Pronunciation note:* Notice what comes first in that list: a piece of data. You start from what needs protecting, then work out who can reach it in each state.
- **`table.m4a`**: No math yet; that is in the lock, later. A threat model is a description, and here it fits in three columns: the data, in transit or at rest, and who can read it.
  - *Pronunciation note:* No math yet; that is in the lock, later. A threat model is a description, and here it fits in three columns: the data, in transit or at rest, and who can read it.

## 5. 05 / IN TRANSIT  (`scene-transit.m4a`)

- **`address.m4a`**: Column by column. For data in transit, the protection has a name you have typed a thousand times: the address that begins with https, instead of http.
  - *Pronunciation note:* Column by column. For data in transit, the protection has a name you have typed a thousand times: the address that begins with H T T P S, instead of H T T P.
- **`tls.m4a`**: The extra letter means the browser and the website scramble everything between them, using a tool called TLS. Episode 16 shows it working, step by step.
  - *Pronunciation note:* The extra letter means the browser and the website scramble everything between them, using a tool called T L S. Episode sixteen shows it working, step by step.
- **`rfc.m4a`**: The standard for that tool states its purpose in one sentence: it lets applications communicate over the Internet in a way that is designed to prevent eavesdropping, tampering, and message forgery.
  - *Pronunciation note:* The standard for that tool states its purpose in one sentence: it lets applications communicate over the Internet in a way that is designed to prevent eavesdropping, tampering, and message forgery.
- **`designed.m4a`**: Designed to. No protection is a promise. It is an engineering answer to a specific threat, and here the threat is someone listening on the path.
  - *Pronunciation note:* Designed to. No protection is a promise. It is an engineering answer to a specific threat, and here the threat is someone listening on the path.
- **`mark.m4a`**: So how do you know you have the protection? The address starts with https, and the browser marks the connection as secure.
  - *Pronunciation note:* So how do you know you have the protection? The address starts with H T T P S, and the browser marks the connection as secure.
- **`icon.m4a`**: Chrome used to draw a small lock there. In 2023 it announced a settings icon instead, to make the point that a secure connection should be the normal state.
  - *Pronunciation note:* Chrome used to draw a small lock there. In twenty twenty-three it announced a settings icon instead, to make the point that a secure connection should be the normal state.
- **`meaning.m4a`**: That announcement is clear about what the mark means: a secure channel between the browser and the site, which cannot be tampered with or listened in on by third parties.
  - *Pronunciation note:* That announcement is clear about what the mark means: a secure channel between the browser and the site, which cannot be tampered with or listened in on by third parties.
- **`header.m4a`**: There is a second clue, and it comes from the website itself. Here is part of the answer a real login page sends back.
  - *Pronunciation note:* There is a second clue, and it comes from the website itself. Here is part of the answer a real login page sends back.
- **`hsts.m4a`**: One line, strict-transport-security, is the site telling browsers: reach me only over the secure version for the next year, and do not let anyone talk you out of it.
  - *Pronunciation note:* One line, strict transport security, is the site telling browsers: reach me only over the secure version for the next year, and do not let anyone talk you out of it.
- **`moved.m4a`**: And if you ask for the same page over the plain address, it will not answer. It sends back one line: moved. The new address is the secure one.
  - *Pronunciation note:* And if you ask for the same page over the plain address, it will not answer. It sends back one line: moved. The new address is the secure one.

## 6. 06 / AT REST  (`scene-rest.m4a`)

- **`nomark.m4a`**: Now data at rest. Here there is no single mark like the secure address. Whether stored data is readable depends on where it sits, and on how that place is set up.
  - *Pronunciation note:* Now data at rest. Here there is no single mark like the secure address. Whether stored data is readable depends on where it sits, and on how that place is set up.
- **`request.m4a`**: Take the cloud bucket. This is a request for a file, sent with no account, no password, nothing.
  - *Pronunciation note:* Take the cloud bucket. This is a request for a file, sent with no account, no password, nothing.
- **`answer.m4a`**: The server answers: 200 OK, which is its way of saying “here it is”. About 1.5 GB, all yours.
  - *Pronunciation note:* The server answers: two hundred, which is its way of saying, here it is. About one and a half gigabytes, all yours.
- **`public.m4a`**: Nothing is wrong with that bucket: it is a public file that anyone is allowed to fetch. The point is what the server asked for before answering. Nothing.
  - *Pronunciation note:* Nothing is wrong with that bucket: it is a public file that anyone is allowed to fetch. The point is what the server asked for before answering. Nothing.
- **`default.m4a`**: Amazon, which runs this storage, states the default in one line: new buckets do not allow public access. But, it goes on, users can change that.
  - *Pronunciation note:* Amazon, which runs this storage, states the default in one line: new buckets do not allow public access. But, it goes on, users can change that.
- **`april.m4a`**: And since April 2023, every new bucket gets Amazon's block against public access switched on automatically.
  - *Pronunciation note:* And since April twenty twenty-three, every new bucket gets Amazon's block against public access switched on automatically.
- **`inside.m4a`**: So for data at rest, the threat model has to include the inside: the people and the settings where the data sleeps, not only the attacker on the network.
  - *Pronunciation note:* So for data at rest, the threat model has to include the inside: the people and the settings where the data sleeps, not only the attacker on the network.
- **`how.m4a`**: What protects it? The same idea as in transit: the data is stored in a form that is unreadable without a secret. The next episode shows how.
  - *Pronunciation note:* What protects it? The same idea as in transit: the data is stored in a form that is unreadable without a secret. The next episode shows how.
- **`laptop.m4a`**: Your laptop counts too: a file on your disk is data at rest. Anyone who gets the disk can read it, unless it is protected. Episode 19 shows where.
  - *Pronunciation note:* Your laptop counts too: a file on your disk is data at rest. Anyone who gets the disk can read it, unless it is protected. Episode nineteen shows where.
- **`verdict.m4a`**: So back to the puzzle. Anything sent over the secure address is unreadable on the network. The login was. A transfer sent the same way is too.
  - *Pronunciation note:* So back to the puzzle. Anything sent over the secure address is unreadable on the network. The login was. A transfer sent the same way is too.
- **`verdict-file.m4a`**: The file was readable. Not because anything broke on the way, but because it was at rest in a public place.
  - *Pronunciation note:* The file was readable. Not because anything broke on the way, but because it was at rest in a public place.

## 7. 07 / RUN IT YOURSELF  (`scene-proof.m4a`)

- **`repo.m4a`**: Here is the whole experiment, so that you do not have to take my word for any of it. Every file is in this course's public repository.
  - *Pronunciation note:* Here is the whole experiment, so that you do not have to take my word for any of it. Every file is in this course's public repository.
- **`step-one.m4a`**: Step one. Start the login page on your own machine. One command, and it is listening on two addresses: one plain, one secure.
  - *Pronunciation note:* Step one. Start the login page on your own machine. One command, and it is listening on two addresses: one plain, one secure.
- **`step-two.m4a`**: Step two. Start the wiretap: a small program that forwards every byte, and writes down what it saw.
  - *Pronunciation note:* Step two. Start the wiretap: a small program that forwards every byte, and writes down what it saw.
- **`step-three.m4a`**: Step three. Send a login through the wiretap to the plain address.
  - *Pronunciation note:* Step three. Send a login through the wiretap to the plain address.
- **`read.m4a`**: Then read the wiretap's log. The request, then your username, then your password.
  - *Pronunciation note:* Then read the wiretap's log. The request, then your username, then your password.
- **`step-four.m4a`**: Step four. Send the same login to the secure address.
  - *Pronunciation note:* Step four. Send the same login to the secure address.
- **`block.m4a`**: This time the log shows a short hello, and then this block: 209 bytes, starting 17 03 03. Not one readable letter.
  - *Pronunciation note:* This time the log shows a short hello, and then this block: two hundred and nine bytes, starting with the numbers seventeen, three, three. Not one readable letter.
- **`nothing.m4a`**: Search the recording for the password, and there is nothing. The wiretap knows that bytes crossed, and how many. It cannot see what they said.
  - *Pronunciation note:* Search the recording for the password, and there is nothing. The wiretap knows that bytes crossed, and how many. It cannot see what they said.
- **`step-five.m4a`**: Step five. Ask the public bucket for its file, with no account.
  - *Pronunciation note:* Step five. Ask the public bucket for its file, with no account.
- **`step-six.m4a`**: 200: readable. Step six. Ask the real login page for its rules.
  - *Pronunciation note:* Two hundred: readable. Step six. Ask the real login page for its rules.
- **`year.m4a`**: There is the line: secure transport only, for 31,536,000 seconds. That is one year.
  - *Pronunciation note:* There is the line: secure transport only, for thirty one million, five hundred and thirty six thousand seconds. That is one year.
- **`done.m4a`**: Six steps, three logs, and the four answers you saw in this episode, in one script you can run yourself.
  - *Pronunciation note:* Six steps, three logs, and the four answers you saw in this episode, in one script you can run yourself.

## 8. 08 / TAKEAWAY  (`scene-takeaway.m4a`)

- **`three-words.m4a`**: Three words now have exact meanings. Data in transit: moving. Data at rest: waiting. A threat model: what you are protecting, and who can reach it in each of those states.
  - *Pronunciation note:* Three words now have exact meanings. Data in transit: moving. Data at rest: waiting. A threat model: what you are protecting, and who can reach it in each of those states.
- **`q1.m4a`**: So whenever someone says that a system is secure, ask two questions. First: is the data travelling, or sitting still?
  - *Pronunciation note:* So whenever someone says that a system is secure, ask two questions. First: is the data travelling, or sitting still?
- **`q2.m4a`**: And second: who is standing where, able to read it? The answer is a different person for each state.
  - *Pronunciation note:* And second: who is standing where, able to read it? The answer is a different person for each state.
- **`unasked.m4a`**: Take the cloud file: at rest, in a public place, readable by anyone. The math is not failing there. Its threat model simply says: everyone.
  - *Pronunciation note:* Take the cloud file: at rest, in a public place, readable by anyone. The math is not failing there. Its threat model simply says: everyone.
- **`before.m4a`**: The same login gave the listener two different answers. That is why the question always comes before the lock.
  - *Pronunciation note:* The same login gave the listener two different answers. That is why the question always comes before the lock.

## 9. 09 / NEXT: ONE COMMAND  (`scene-bridge.m4a`)

- **`next-artifact.m4a`**: Next comes the lock itself: one sentence in a text file and one command, and the file turns into forty-eight bytes that say nothing, until the right secret reads them again.
  - *Pronunciation note:* Next comes the lock itself: one sentence in a text file and one command, and the file turns into forty-eight bytes that say nothing, until the right secret reads them again.
- **`bridge.m4a`**: The written version of this episode, every source I cited, and a plain definition of every term you just heard are at [SITE]/crypto/1/ep05.
  - *Pronunciation note:* The written version of this episode, every source I cited, and a plain definition of every term you just heard are at [SITE] slash crypto slash one slash E P zero five.
- **`next.m4a`**: Next episode: What Is Cryptography? Locking a Message in Plain Sight.
  - *Pronunciation note:* Next episode: What Is Cryptography? Locking a Message in Plain Sight.
