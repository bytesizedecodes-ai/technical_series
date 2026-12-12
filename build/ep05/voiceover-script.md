# Voiceover Recording Sheet — How Cryptography Protects the Digital World — the Problem Before the Math (ep05)

## How to record & merge
- Drop your recordings into `voice/ep05/` (`.m4a`, `.wav`, `.mp3`, `.aac`, `.flac`, or `.ogg`).
- **Best animation sync (per cue):** save one short file per cue using the exact filename below (e.g. `login.m4a`).
- **Fastest recording (per scene):** save one continuous take per scene as `scene-<id>.m4a` (e.g. `scene-hook.m4a`).
- Then run `npm run voice -- ep05 && npm run render` — ffmpeg cleans desk rumble, trims dead air, normalises to −16 LUFS, and re-syncs all scene animations automatically.
- Pace tip: the approved narration runs at about 160 words per minute — slower than your normal conversation; pause half a beat on dashes and colons.
- Narration defaults to Suren's cloned voice (Qwen3-TTS, reference in voice/reference/); any recording in voice/ep05/ replaces it cue by cue.

## 1. 01 / THREE SITUATIONS  (`scene-hook.m4a`)

- **`three-things.m4a`**: A login page. A bank transfer. A company file in a cloud bucket — a storage folder in the cloud. Three things you used this week.
  - *Pronunciation note:* A login page. A bank transfer. A company file in a cloud bucket — a storage folder in the cloud. Three things you used this week.
- **`the-question.m4a`**: Somewhere on the network between them sits an attacker — anyone trying to get at data they are not meant to have.
  - *Pronunciation note:* Somewhere on the network between them sits an attacker — anyone trying to get at data they are not meant to have.
- **`the-puzzle.m4a`**: For each of the three, one question decides everything: can they read it?
  - *Pronunciation note:* For each of the three, one question decides everything: can they read it?
- **`thesis.m4a`**: Who can read your data is not luck, it has an answer you can work out — and that answer is where cryptography begins: the problem before the math.
  - *Pronunciation note:* Who can read your data is not luck, it has an answer you can work out — and that answer is where cryptography begins: the problem before the math.

## 2. 02 / WHAT A READ LOGIN COSTS  (`scene-stakes.m4a`)

- **`cost-1.m4a`**: Start with the login. Suppose the attacker reads it.
  - *Pronunciation note:* Start with the login. Suppose the attacker reads it.
- **`cost-2.m4a`**: The login is a username and a password. Whoever holds both can sign in as you.
  - *Pronunciation note:* The login is a username and a password. Whoever holds both can sign in as you.
- **`cost-3.m4a`**: They can read your messages, take your files, move your money.
  - *Pronunciation note:* They can read your messages, take your files, move your money.
- **`cost-4.m4a`**: And the read is silent: your login still works, and nothing looks wrong.
  - *Pronunciation note:* And the read is silent: your login still works, and nothing looks wrong.
- **`cost-5.m4a`**: One thought says: nobody would bother listening to me.
  - *Pronunciation note:* One thought says: nobody would bother listening to me.
- **`cost-6.m4a`**: Whoever taps the line does not choose. They copy everything that passes their spot on the path — every login, every transfer, everything that moves.
  - *Pronunciation note:* Whoever taps the line does not choose. They copy everything that passes their spot on the path — every login, every transfer, everything that moves.
- **`cost-7.m4a`**: So the question is never whether you are interesting. It is who can reach the data.
  - *Pronunciation note:* So the question is never whether you are interesting. It is who can reach the data.
- **`cost-8.m4a`**: Same person, same laptop, same network — and the answer can flip between readable and unreadable. The difference is not the person: it is where the data is, and how it moves.
  - *Pronunciation note:* Same person, same laptop, same network — and the answer can flip between readable and unreadable. The difference is not the person: it is where the data is, and how it moves.

## 3. 03 / THE LISTENER  (`scene-listener.m4a`)

- **`listen-1.m4a`**: So who is this attacker, and where do they sit?
  - *Pronunciation note:* So who is this attacker, and where do they sit?
- **`listen-2.m4a`**: Your data moves across a network: from your device, through boxes that pass it along, to the server — the machine on the other end.
  - *Pronunciation note:* Your data moves across a network: from your device, through boxes that pass it along, to the server — the machine on the other end.
- **`listen-3.m4a`**: Every box on the path can copy what passes — the router at the café, a machine in between, a box at the far end.
  - *Pronunciation note:* Every box on the path can copy what passes — the router at the café, a machine in between, a box at the far end.
- **`listen-4.m4a`**: A listener there is just a program that copies traffic and keeps it. In this episode's lab it has a name: the wiretap.
  - *Pronunciation note:* A listener there is just a program that copies traffic and keeps it. In this episode's lab it has a name: the wiretap.
- **`listen-4b.m4a`**: It does not take a specialist. A borrowed wifi, a machine already inside the path, an employer's own monitor — each is a listener.
  - *Pronunciation note:* It does not take a specialist. A borrowed wifi, a machine already inside the path, an employer's own monitor — each is a listener.
- **`listen-5.m4a`**: The wiretap sits between the two ends. It changes nothing. It records everything.
  - *Pronunciation note:* The wiretap sits between the two ends. It changes nothing. It records everything.
- **`listen-6.m4a`**: Its first recording: a login on a plain line — where every byte travels exactly as it was written.
  - *Pronunciation note:* Its first recording: a login on a plain line — where every byte travels exactly as it was written.

## 4. 04 / THE PLAIN LINE  (`scene-plain.m4a`)

- **`plain-1.m4a`**: Here is the wiretap's record of a real login, sent on a plain line.
  - *Pronunciation note:* Here is the wiretap's record of a real login, sent on a plain line.
- **`plain-2.m4a`**: Data moving across a network is called data in transit. This login was data in transit.
  - *Pronunciation note:* Data moving across a network is called data in transit. This login was data in transit.
- **`plain-3.m4a`**: Read the record from the top: the request line, where the login goes, the program's name, the sizes.
  - *Pronunciation note:* Read the record from the top: the request line, where the login goes, the program's name, the sizes.
- **`plain-4.m4a`**: Then the last line — the login itself: user=asha&password=river-lantern-77.
  - *Pronunciation note:* Then the last line — the login itself: username, asha; password, river lantern seventy seven.
- **`plain-5.m4a`**: Every letter the visitor typed, sitting in the record, readable by anyone on the path.
  - *Pronunciation note:* Every letter the visitor typed, sitting in the record, readable by anyone on the path.
- **`plain-6.m4a`**: And the server's answer came back just as readable: the Welcome page, word for word.
  - *Pronunciation note:* And the server's answer came back just as readable: the Welcome page, word for word.
- **`plain-7.m4a`**: Mark one: the login on a plain line — readable.
  - *Pronunciation note:* Mark one: the login on a plain line — readable.

## 5. 05 / THE SECURE LINE  (`scene-secure.m4a`)

- **`secure-1.m4a`**: Now the same login, sent on the secure line — the one that shows a padlock in the browser.
  - *Pronunciation note:* Now the same login, sent on the secure line — the one that shows a padlock in the browser.
- **`secure-2.m4a`**: Watch the address: instead of http, https — the S at the end stands for secure.
  - *Pronunciation note:* Watch the address: instead of H T T P, H T T P S — the S at the end stands for secure.
- **`secure-3.m4a`**: The wiretap recorded that login too. Same visitor, same password, seconds later.
  - *Pronunciation note:* The wiretap recorded that login too. Same visitor, same password, seconds later.
- **`secure-4.m4a`**: The record is blocks of bytes, and none of them is a letter of the login.
  - *Pronunciation note:* The record is blocks of bytes, and none of them is a letter of the login.
- **`secure-5.m4a`**: The wiretap still saw the connection happen: when it started, how big it was, how long it lasted. What it did not get is the login.
  - *Pronunciation note:* The wiretap still saw the connection happen: when it started, how big it was, how long it lasted. What it did not get is the login.
- **`secure-6.m4a`**: The protection on that line is a standard named TLS. Its current version was finished in 2018, and it is final.
  - *Pronunciation note:* The protection on that line is a standard named T L S. Its current version was finished in twenty eighteen, and it is final.
- **`secure-7.m4a`**: With the protections that are standard today, those bytes do not give up the login. Mark two: unreadable.
  - *Pronunciation note:* With the protections that are standard today, those bytes do not give up the login. Mark two: unreadable.

## 6. 06 / THE BUCKET  (`scene-bucket.m4a`)

- **`bucket-1.m4a`**: One more situation — and this one does not involve the wire at all.
  - *Pronunciation note:* One more situation — and this one does not involve the wire at all.
- **`bucket-2.m4a`**: Data sitting in storage — on a laptop, on a server, in the cloud — is called data at rest.
  - *Pronunciation note:* Data sitting in storage — on a laptop, on a server, in the cloud — is called data at rest.
- **`bucket-3.m4a`**: The lab holds a small stand-in for a cloud bucket: one company file, a shipment list.
  - *Pronunciation note:* The lab holds a small stand-in for a cloud bucket: one company file, a shipment list.
- **`bucket-4.m4a`**: The attacker never touches the wire. They do not log in. They just ask for the file by its address.
  - *Pronunciation note:* The attacker never touches the wire. They do not log in. They just ask for the file by its address.
- **`bucket-5.m4a`**: The answer comes back in full: every line of the shipment list.
  - *Pronunciation note:* The answer comes back in full: every line of the shipment list.
- **`bucket-6.m4a`**: There was nothing to break. No password guessed, no break-in — just a request.
  - *Pronunciation note:* There was nothing to break. No password guessed, no break-in — just a request.
- **`bucket-7.m4a`**: Mark three: the bucket — readable by anyone with the address, with no password at all.
  - *Pronunciation note:* Mark three: the bucket — readable by anyone with the address, with no password at all.

## 7. 07 / THE THREAT MODEL  (`scene-naming.m4a`)

- **`name-1.m4a`**: Put the three marks side by side, and a pattern appears.
  - *Pronunciation note:* Put the three marks side by side, and a pattern appears.
- **`name-2.m4a`**: Login, plain line: readable. Login, secure line: unreadable. Bucket, public: readable by anyone.
  - *Pronunciation note:* Login, plain line: readable. Login, secure line: unreadable. Bucket, public: readable by anyone.
- **`name-3.m4a`**: Whether data can be read is decided by two questions: is it moving or stored, and who can reach it?
  - *Pronunciation note:* Whether data can be read is decided by two questions: is it moving or stored, and who can reach it?
- **`name-3b.m4a`**: Read the table like an engineer: every row is a situation, and every mark is the two questions answered for that row.
  - *Pronunciation note:* Read the table like an engineer: every row is a situation, and every mark is the two questions answered for that row.
- **`name-4.m4a`**: The written list of who you are protecting against, and what each of them can reach, has a name in security engineering: a threat model.
  - *Pronunciation note:* The written list of who you are protecting against, and what each of them can reach, has a name in security engineering: a threat model.
- **`name-5.m4a`**: Naming who you protect against comes before any math. You cannot choose a defence before you name the attacker — that is the problem before the math.
  - *Pronunciation note:* Naming who you protect against comes before any math. You cannot choose a defence before you name the attacker — that is the problem before the math.

## 8. 08 / RUN IT YOURSELF  (`scene-proof.m4a`)

- **`proof-1.m4a`**: Every mark came from one lab. What you have seen is the record of that lab, step by step.
  - *Pronunciation note:* Every mark came from one lab. What you have seen is the record of that lab, step by step.
- **`proof-2.m4a`**: Step one. Start a small login server: a page with a username and a password box.
  - *Pronunciation note:* Step one. Start a small login server: a page with a username and a password box.
- **`proof-3.m4a`**: Step two. Start the wiretap between it and the visitor.
  - *Pronunciation note:* Step two. Start the wiretap between it and the visitor.
- **`proof-4.m4a`**: Step three. Log in on the plain line, and read the wiretap's record: the request and the answer, the username and the password, as plain letters.
  - *Pronunciation note:* Step three. Log in on the plain line, and read the wiretap's record: the request and the answer, the username and the password, as plain letters.
- **`proof-4b.m4a`**: Step four. Send the same login on the secure line. The record is bytes that say nothing.
  - *Pronunciation note:* Step four. Send the same login on the secure line. The record is bytes that say nothing.
- **`proof-5.m4a`**: Step five. Point a program at the bucket, with no password and no login — the file comes back whole.
  - *Pronunciation note:* Step five. Point a program at the bucket, with no password and no login — the file comes back whole.
- **`proof-honest.m4a`**: One honest detail. The bank transfer was not run. Real banks protect their transfers on a secure line, the way the secure login was protected — described, not demonstrated.
  - *Pronunciation note:* One honest detail. The bank transfer was not run. Real banks protect their transfers on a secure line, the way the secure login was protected — described, not demonstrated.
- **`proof-sum.m4a`**: Five steps, three marks, one wiretap — every mark came from a real run.
  - *Pronunciation note:* Five steps, three marks, one wiretap — every mark came from a real run.

## 9. 09 / TAKEAWAY  (`scene-takeaway.m4a`)

- **`take-1.m4a`**: Here is what you can do now. Pick any piece of data and ask the two questions.
  - *Pronunciation note:* Here is what you can do now. Pick any piece of data and ask the two questions.
- **`take-2.m4a`**: Is it moving or stored? Who can reach it?
  - *Pronunciation note:* Is it moving or stored? Who can reach it?
- **`take-2b.m4a`**: The padlock in the browser answers the moving question. It says nothing about the stored one.
  - *Pronunciation note:* The padlock in the browser answers the moving question. It says nothing about the stored one.
- **`take-3.m4a`**: The answers give you the marks: readable, or unreadable, and for whom.
  - *Pronunciation note:* The answers give you the marks: readable, or unreadable, and for whom.
- **`next-artifact.m4a`**: Next episode, the series takes its first lock apart: a sentence saved in a text file, and the one command that locks it.
  - *Pronunciation note:* Next episode, the series takes its first lock apart: a sentence saved in a text file, and the one command that locks it.

## 10. 10 / NEXT: THE LOCK  (`scene-bridge.m4a`)

- **`bridge.m4a`**: Every source I cited, and a plain definition of every term you just heard, are in the description of this video.
  - *Pronunciation note:* Every source I cited, and a plain definition of every term you just heard, are in the description of this video.
- **`next.m4a`**: Next episode: What Is Cryptography? Locking a Message in Plain Sight.
  - *Pronunciation note:* Next episode: What is cryptography? Locking a message in plain sight.
