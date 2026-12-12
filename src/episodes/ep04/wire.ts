// Course 1 · Episode 2 — the commands, outputs and quotations the scenes put on screen.
//
// Copied from build/ep04/artifacts/lab/transcript.txt (the run of 2026-12-12), the FIPS 197 text and the
// preserved 1883 / 1949 pages, and proved against them by build/ep04/artifacts/lab/make-wire.mjs — never
// typed from memory into a scene.

export const RECORDED = {
  stamp: "12 DEC 2026",
  long: "12 December 2026",
  openssl: "OpenSSL 3.6.2",
} as const;

export const CMD = {
  writeFile: "printf \"Meet me at the fountain.\\n\" > note.txt",
  lock: "openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42",
  unlock: "openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42",
  compare: "cmp note.txt note.dec && echo identical",
} as const;

export const DOC = {
  title: "Advanced Encryption Standard (AES)",
  publisher: "National Institute of Standards and Technology",
  short: "NIST",
  published: "Published November 26, 2001",
  updated: "Updated May 9, 2023",
  free: "This publication is available free of charge",
  pages: "46 pages",
  bytes: "1,184,436 bytes",
  versionKeys: ["128 bits", "192 bits", "256 bits"],
} as const;

export const KERCKHOFFS = {
  paper: "La cryptographie militaire",
  journal: "Journal des sciences militaires, vol. IX, January 1883",
  second: "Il faut qu'il n'exige pas le secret, et qu'il puisse sans inconvénient tomber entre les mains de l'ennemi ;",
  secondPlain: "the system must not require secrecy, and must be able to fall into the enemy's hands without inconvenience",
  third: "La clef doit pouvoir en être communiquée et retenue sans le secours de notes écrites, et être changée ou modifiée au gré des correspondants ;",
  thirdPlain: "the key must be able to be communicated, and remembered without written notes, and changed at will",
} as const;

export const SHANNON = {
  paper: "Communication Theory of Secrecy Systems",
  journal: "Bell System Technical Journal, October 1949, p. 662",
  knows: "To make the problem mathematically tractable we shall assume that the enemy knows the system being used.",
  ordinary: "It is pessimistic and hence safe, but in the long run realistic, since one must expect his system to be found out eventually.",
} as const;

export const PROCESS = {
  call: "1997",
  fifteen: "20 August 1998",
  selected: "2 October 2000",
  draft: "February 2001",
  published: "26 November 2001",
  standard: "FIPS 197",
} as const;

export const SOURCES: { title: string; detail: string }[] = [
  { title: "FIPS 197 — Advanced Encryption Standard (AES)", detail: "NIST, published 2001, updated 2023 — final" },
  { title: "La cryptographie militaire", detail: "A. Kerckhoffs, Journal des sciences militaires, 1883" },
  { title: "Communication Theory of Secrecy Systems", detail: "C. E. Shannon, Bell System Technical Journal, 1949" },
  { title: "NIST CSRC Glossary — algorithm", detail: "definition used for the word algorithm" },
  { title: "RFC 4949 — Internet Security Glossary", detail: "IETF, 2007 — algorithm, cryptographic algorithm" },
  { title: "NIST CSRC AES project page", detail: "the 1997 call, 15 candidates, selection of 2000" },
  { title: "openssl-enc(1), OpenSSL 3.6", detail: "the command run in the proof beat" },
  { title: "Commands recorded on this machine", detail: "the lab run of 12 December 2026" },
];
