# The picture library

Every screen draws at least one picture from this library (`src/components/Art.tsx`), and a thing has one
picture in the whole series. `npm run art` renders all of them to `docs/artwork/image-library.png`; look at
that sheet before adding a picture. The rule is in the design skill (*Every screen carries a picture*).

A picture is a square drawn in a 240 × 240 box, line weight 9, and takes a colour role as its `tone`:

| `tone` | Colour | Use it for |
| --- | --- | --- |
| `plain` | navy | the thing itself, when the narration is not on it |
| `info` | blue | what the narration is on right now |
| `warning` | red | an exposed, broken or stolen thing; the attacker |
| `success` | green | a protected thing; a file that came back whole |
| `muted` | grey | a part that is not there yet, or has been left behind |

## Locks and keys

| Name | What it is | Means | Options |
| --- | --- | --- | --- |
| `lock` | a padlock | encryption; the lock itself | `open`: 0 shut, 1 open |
| `unlock` | the same lock, open | decryption; the step run the other way | — |
| `key` | a key, pointing right | the key; the secret that unlocks | `turn`, `flip` |
| `phrase` | a field showing only dots | a secret phrase, typed | — |

## Files and documents

| Name | What it is | Means | Options |
| --- | --- | --- | --- |
| `file` | a sheet with lines of writing | plaintext; any readable file | — |
| `cipher` | a sheet of scraps with a lock on its corner | ciphertext; a locked file | `mark`: grows a red scrap — a changed byte |
| `certificate` | a document with a seal | a certificate; a standard; anything official | — |
| `tag` | a tag with a hole | a label a tool writes by default | — |
| `book` | an open book with writing on both pages | a public document; a source; a specification | — |
| `clipboard` | a clipboard with a tick | a list, an inventory, a checklist | — |

## Machines and places

| Name | What it is | Means |
| --- | --- | --- |
| `terminal` | a window with a prompt and a cursor | the command line; the tool that was run |
| `laptop` | a laptop with a file on its screen | data at rest; the user's machine |
| `server` | a rack of three units | a server; storage that is not yours |
| `cloud` | a cloud | someone else's storage |
| `phone` | a phone | a phone; a second device |
| `door` | a door | what a padlock is put on |
| `building` | columns under a pediment | a bank; an institution |
| `database` | a database | records kept in a store |
| `chip` | a chip | where an algorithm runs |

## Tools and events

| Name | What it is | Means |
| --- | --- | --- |
| `gear` | a gear | a process; a step that makes something |
| `dice` | a die | a random value |
| `send` | a paper plane | sending; in transit |
| `envelope` | an envelope | a message on its way, as it was written |
| `copier` | a photocopier | the machine a lock is not |
| `clock` | a clock | time; a deadline; a lifetime |
| `video` | a video with lines under it | this video, and its description |
| `trash` | a bin | deletion |

## People and acts

| Name | What it is | Means |
| --- | --- | --- |
| `person` | a head and shoulders | anyone — who is the caption's to say; red for the attacker |
| `eye` | an eye | seeing; watching; reading |
| `magnifier` | a magnifier | looking closely; checking |
| `fingerprint` | a fingerprint | a fingerprint; identity |
| `bug` | a bug | a weakness; a flaw |
| `shield` | a shield | protection |
| `globe` | a globe | the internet; the network |
| `wifi` | a wireless signal | a wireless network |

## Signs — laid over another picture or set beside one

| Name | What it is | Means |
| --- | --- | --- |
| `warning` | a triangle with a bar | a caution |
| `question` | a question mark in a ring | the unknown; the question the screen asks |
| `check` | a tick in a disc | right; done |
| `cross` | a cross in a disc | wrong; failed |
| `ban` | a ring with a bar | not allowed; not possible; not there — laid over the picture it rules out, at the same `x`, `y` and `size` |

## Combining pictures

- **Over:** a sign on its subject — `ban` over `key` (no key), `cross` over `file` (a wrong file), `eye` over
  `cipher` (seen, not understood). The sign is a third of the subject's size, on its lower corner.
- **In a row:** `pictureRow(count, size, gap)`, an `Arrow` between neighbours, one caption under each.
- **Two tones:** a picture changes `tone` when the narration reaches it (`tone={t >= at ? "info" : "muted"}`),
  and never moves.
