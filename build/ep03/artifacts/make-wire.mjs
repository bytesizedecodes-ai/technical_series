// Writes src/episodes/ep03/wire.ts — the commands, outputs, bytes and quotations the episode's scenes put
// on screen — and proves every copy:
//   · each command and output line is compared with transcript.txt, the record of the run;
//   · each dump line's bytes are re-assembled and compared with the file itself, and its text column is
//     recomputed from the bytes (xxd's rule: a printable character, or a dot);
//   · each quotation is looked up in excerpts.txt, which make-excerpts.js cut from the fetched pages;
//   · the previous episode's recalled bytes are compared with its own data module;
//   · the module that was written is read back and compared with the data it was written from.
// Nothing on a screen of this episode is retyped. Usage, from the repository root:
//   node build/ep03/artifacts/make-wire.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const WIRE = path.join(ROOT, "src/episodes/ep03/wire.ts");

let proved = 0;
const check = (ok, what) => {
  if (!ok) {
    console.error(`NOT PROVED: ${what}`);
    process.exit(1);
  }
  proved += 1;
};

// ── 1. The record of the run ────────────────────────────────────────────────────────────────────────
const lines = fs.readFileSync(path.join(HERE, "transcript.txt"), "utf8").split("\n");
const blocks = new Map();
let current = null;
for (const line of lines) {
  if (line.startsWith("$ ")) {
    current = { cmd: line.slice(2), out: [], exit: null };
    check(!blocks.has(current.cmd), `one block per command (${current.cmd})`);
    blocks.set(current.cmd, current);
  } else if (current && line.startsWith("[exit ")) {
    current.exit = Number(/\d+/.exec(line)[0]);
    current = null;
  } else if (current && line.trim()) current.out.push(line);
}
const block = (cmd) => {
  const found = blocks.get(cmd);
  check(found !== undefined, `the command was run: ${cmd}`);
  return found;
};
const one = (cmd) => {
  const out = block(cmd).out;
  check(out.length === 1, `one line of output from: ${cmd}`);
  return out[0];
};

const CMD = {
  writeFile: 'printf "Meet me at the fountain.\\n" > note.txt',
  lock: "openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42",
  unlock: "openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42",
  unlockWrong: "openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out wrong.dec -pass pass:paper-tiger-43",
  unlockChanged: "openssl enc -d -aes-256-cbc -pbkdf2 -in changed.enc -out changed.dec -pass pass:paper-tiger-42",
  lockSecond: "openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-second.enc -pass pass:summer-rain-90",
  lockAgain: "openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-again.enc -pass pass:paper-tiger-42",
  copy: "cp note.enc changed.enc",
  changeByte: 'printf "\\x00" | dd of=changed.enc bs=1 seek=20 conv=notrunc status=none',
  grep: "grep -c fountain note.enc",
  show: "cat note.txt",
  sizeTxt: "wc -c note.txt",
  showDec: "cat note.dec",
  sizes: "wc -c note.txt note.enc",
  compare: "cmp note.txt note.dec && echo identical",
  compareChanged: "cmp note.txt changed.dec && echo identical",
  diffCount: "cmp -l note.enc note-again.enc | wc -l",
};
for (const [name, cmd] of Object.entries(CMD)) check(blocks.has(cmd), `command "${name}" is in the record`);

const version = one("openssl version");
check(/^OpenSSL \d+\.\d+\.\d+ /.test(version), "the OpenSSL version line");
const bytesOf = (file) => {
  // The first two were counted together, in one command.
  const line = file === "note.txt" || file === "note.enc" ? block(CMD.sizes).out.find((out) => out.trim().endsWith(file)) : block(`wc -c ${file}`).out[0];
  const [count, name] = line.trim().split(/\s+/);
  check(name === file && /^\d+$/.test(count), `the size of ${file}`);
  return Number(count);
};
const OUT = {
  sentence: one("cat note.txt"),
  grepCount: one(CMD.grep),
  sizes: block(CMD.sizes).out.map((line) => line.trim()),
  sizeTxt: one(CMD.sizeTxt).trim(),
  badDecrypt: block(CMD.unlockWrong).out[0],
  identical: one(CMD.compare),
  differ: one(CMD.compareChanged),
  diffCount: one(CMD.diffCount).trim(),
  version,
};
const BYTES = { noteTxt: bytesOf("note.txt"), noteEnc: bytesOf("note.enc"), secondEnc: bytesOf("note-second.enc"), againEnc: bytesOf("note-again.enc"), wrongDec: bytesOf("wrong.dec") };
const EXIT = { unlockWrong: block(CMD.unlockWrong).exit, unlockChanged: block(CMD.unlockChanged).exit, grep: block(CMD.grep).exit };
check(EXIT.unlockWrong === 1 && EXIT.unlockChanged === 0 && block(CMD.unlock).exit === 0, "the exit statuses the narration speaks of");
check(OUT.sentence === "Meet me at the fountain." && OUT.grepCount === "0" && OUT.badDecrypt === "bad decrypt" && OUT.identical === "identical", "the four outputs the narration names");
check(block(CMD.unlockChanged).out.length === 0, "the changed file was unlocked with nothing printed");

// ── 2. The bytes, as xxd printed them, proved against the files ────────────────────────────────────
const xxdText = (byte) => (byte >= 0x20 && byte <= 0x7e ? String.fromCharCode(byte) : ".");
const dumpOf = (file) => {
  const rows = block(`xxd ${file}`).out.map((line) => {
    // xxd's line is fixed-width: an eight-digit offset, ": ", a 39-character byte area, two spaces, the text.
    // It is read by position, because a byte that is a space puts a space at the start of the text column.
    const laid = /^([0-9a-f]{8}): ([0-9a-f ]{39})  (.*)$/.exec(line.padEnd(51));
    check(laid !== null, `an xxd line of ${file}: ${line}`);
    const bytes = laid[2].trim().replace(/ /g, "").match(/.{2}/g).map((hex) => parseInt(hex, 16));
    const text = laid[3];
    check(text.length === bytes.length && text === bytes.map(xxdText).join(""), `the text column of ${file} at ${laid[1]}`);
    // The series' dump format: an eight-digit offset, sixteen bytes a line, one space between bytes.
    return { offset: laid[1], hex: bytes.map((byte) => byte.toString(16).padStart(2, "0")).join(" "), text };
  });
  const shown = Buffer.from(rows.flatMap((row) => row.hex.split(" ").map((hex) => parseInt(hex, 16))));
  const real = fs.readFileSync(path.join(HERE, file));
  check(shown.equals(real), `the bytes shown for ${file} are the file's ${real.length} bytes`);
  check(rows.every((row) => row.hex.split(" ").length === (row === rows.at(-1) ? real.length % 16 || 16 : 16)), `sixteen bytes a line in ${file}, the last line as long as the file`);
  return rows;
};
const DUMP = {
  noteTxt: dumpOf("note.txt"),
  noteEnc: dumpOf("note.enc"),
  noteSecondEnc: dumpOf("note-second.enc"),
  noteAgainEnc: dumpOf("note-again.enc"),
  wrongDec: dumpOf("wrong.dec"),
  changedDec: dumpOf("changed.dec"),
};
// The sentence, the marker and the one changed byte — read from the bytes, not typed.
const encBytes = fs.readFileSync(path.join(HERE, "note.enc"));
const marker = encBytes.subarray(0, 8).toString("latin1");
const changedAt = [...fs.readFileSync(path.join(HERE, "note.enc"))].findIndex((byte, i) => byte !== fs.readFileSync(path.join(HERE, "changed.enc"))[i]);
check(marker === "Salted__" && changedAt === 20 && DUMP.noteEnc.length === 3, "the marker, and which byte was changed");
const differs = DUMP.noteEnc.reduce((n, row, r) => n + row.hex.split(" ").filter((hex, i) => hex !== DUMP.noteAgainEnc[r].hex.split(" ")[i]).length, 0);
check(String(differs) === OUT.diffCount, "the count of differing bytes is the command's");

// ── 3. The quotations, each looked up in its passage ────────────────────────────────────────────────
const passages = new Map(
  fs.readFileSync(path.join(HERE, "excerpts.txt"), "utf8").trim().split("\n").map((line) => {
    const [id, file, passage] = line.split("\t");
    return [id, { file, passage }];
  }),
);
const QUOTE = {};
const quote = (name, id, text, title, meta) => {
  const found = passages.get(id);
  check(found !== undefined && found.passage.includes(text), `quotation "${name}" is in the passage cut from ${id}`);
  QUOTE[name] = { text, title, meta };
};
quote("plaintext", "plaintextNist", "Data that is input to an encryption process.", "NIST CSRC Glossary · plaintext", "CNSSI 4009-2022 · read 12 December 2026");
quote("ciphertext", "ciphertextNist", "Data in its encrypted form.", "NIST CSRC Glossary · ciphertext", "NIST SP 800-12 Rev. 1 · read 12 December 2026");
quote("encryption", "encryptionNist", "The cryptographic transformation of data to produce ciphertext.", "NIST CSRC Glossary · encryption", "CNSSI 4009-2022 · read 12 December 2026");
quote("cryptography", "cryptographyNist", "Art or science concerning the principles, means, and methods for rendering plain information unintelligible and for restoring encrypted information to intelligible form.", "NIST CSRC Glossary · cryptography", "CNSSI 4009-2022 · read 12 December 2026");
quote("key", "keyRfc", "An input parameter used to vary a transformation function performed by a cryptographic algorithm.", "IETF RFC 4949 · key", "Internet Security Glossary, Version 2 · August 2007");
quote("decryption", "decryptionRfc", "a transformation that restores encrypted data to its original form", "IETF RFC 4949 · encryption", "Internet Security Glossary, Version 2 · August 2007");
quote("noAuthentication", "opensslNoAuth", "This command does not support authenticated encryption modes like CCM and GCM, and will not support such modes in the future.", "openssl-enc(1) · Notes", `OpenSSL documentation, version 3.6 · read 12 December 2026`);
quote("nextDocument", "fips197Abstract", "Three members of the Rijndael family are specified in this Standard: AES-128, AES-192, and AES-256.", "FIPS 197 · Advanced Encryption Standard (AES)", "NIST · 26 November 2001 · updated 9 May 2023");

// ── 4. The previous episode's secure block, from its own module ────────────────────────────────────
const ep05 = fs.readFileSync(path.join(ROOT, "src/episodes/ep05/wire.ts"), "utf8");
const secure = /export const SECURE_BLOCK: WireLine\[\] = \[\s*\{ offset: "([^"]+)", hex: "([^"]+)", text: "([^"]+)" ?\},?/.exec(ep05);
check(secure !== null && secure[2].split(" ").length === 16 && secure[3].length === 16, "the first line of the previous episode's secure block");
const EP05_SECURE_BLOCK = [{ offset: secure[1], hex: secure[2], text: secure[3] }];
// The same login as the plain line carried it: the three lines the previous episode marked, joined as the
// bytes run, and decoded again from those bytes so the letters shown are the bytes that crossed.
const request = /export const PLAIN_REQUEST: WireLine\[\] = \[([\s\S]*?)\n\];/.exec(ep05);
const marks = /export const PLAIN_MARKS: Record<string, \[number, number\]> = (\{.*\});/.exec(ep05);
check(request !== null && marks !== null, "the previous episode's plain request, and the marks on it");
const plain = [...request[1].matchAll(/\{ offset: "([^"]+)", hex: "([^"]+)", text: "([^"]+)" ?\}/g)].map((m) => ({ offset: m[1], hex: m[2], text: m[3] }));
const PLAIN_MARKS = JSON.parse(marks[1]);
check(plain.length === 12, "the plain request's twelve lines");
const marked = Object.keys(PLAIN_MARKS).sort().map((offset) => {
  const row = plain.find((item) => item.offset === offset);
  const [from, to] = PLAIN_MARKS[offset];
  check(row !== undefined && to <= row.text.length, `a marked line of the plain request: ${offset}`);
  return { text: row.text.slice(from, to), hex: row.hex.split(" ").slice(from, to) };
});
const EP05_PLAIN_LOGIN = { text: marked.map((part) => part.text).join(""), hex: marked.flatMap((part) => part.hex).join(" ") };
check(
  EP05_PLAIN_LOGIN.text === EP05_PLAIN_LOGIN.hex.split(" ").map((byte) => String.fromCharCode(parseInt(byte, 16))).join(""),
  `the plain login's letters are its bytes: ${EP05_PLAIN_LOGIN.text}`,
);

// ── 5. The closing screen's list, from the evidence file's Primary sources ─────────────────────────
const SOURCES = [
  { title: "IETF RFC 4949 — Internet Security Glossary, Version 2", detail: "R. Shirey · August 2007 · cryptography, plain text, encryption, key" },
  { title: "NIST CSRC Glossary — plaintext, ciphertext, encryption, cryptography", detail: "read 12 December 2026" },
  { title: "openssl-enc(1) — the OpenSSL documentation", detail: "version 3.6 · Description, Options, Notes · read 12 December 2026" },
  { title: "FIPS 197 — Advanced Encryption Standard (AES)", detail: "NIST · 26 November 2001 · updated 9 May 2023" },
  { title: "NIST SP 800-38A — Recommendation for Block Cipher Modes of Operation", detail: "M. Dworkin · December 2001 · §6.2, the CBC mode" },
  { title: "IETF RFC 8018 — PKCS #5: Password-Based Cryptography Specification Version 2.1", detail: "B. Kaliski, M. Moriarty, A. Rusch · January 2017 · §5.2, PBKDF2" },
  { title: "IETF RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3", detail: "E. Rescorla · August 2018 · Abstract" },
];
const evidence = fs.readFileSync(path.join(ROOT, "build/ep03/sources.md"), "utf8");
// The evidence file writes the IETF's documents without "IETF" in front; the screen adds who issued them.
for (const source of SOURCES) check(evidence.includes(source.title.split(" — ")[0].replace(/^IETF /, "")), `the closing list names a source of the evidence file: ${source.title}`);
const recorded = /Recorded (\d{4}-\d{2}-\d{2}) ([\d:]+) UTC/.exec(evidence);
check(recorded !== null, "when the run was recorded");
// The date as a window's note shows it: 12 DEC 2026.
const [, y, m, d] = /^(\d{4})-(\d{2})-(\d{2})/.exec(recorded[1]);
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// `stamp` is the date as a window's note shows it; `long`, as a sentence says it.
const RECORDED = {
  date: recorded[1],
  stamp: `${d} ${MONTHS[Number(m) - 1]} ${y}`,
  long: `${Number(d)} ${MONTHS_LONG[Number(m) - 1]} ${y}`,
  openssl: version.split(" ").slice(0, 2).join(" "),
};

// ── 6. Write the module, then read it back and compare ──────────────────────────────────────────────
const body = `// Course 1 · Episode 1 — the commands, outputs, bytes and quotations the scenes put on screen.
//
// Written by build/ep03/artifacts/make-wire.mjs, never by hand, and proved there against
// build/ep03/artifacts/transcript.txt (the run of 2026-12-12), the files that run left beside it, the
// passages cut from the fetched pages (excerpts.txt) and the previous episode's wire.ts. If a screen must
// show something else that was recorded, add it to the generator; do not type it into a scene.

export type HexLine = { offset: string; hex: string; text: string };

/** Commands exactly as they were run, without the prompt. */
export const CMD = ${JSON.stringify(CMD, null, 2)} as const;

/** What the run printed. */
export const OUT = ${JSON.stringify(OUT, null, 2)} as const;

/** File sizes in bytes, as wc counted them. */
export const BYTES = ${JSON.stringify(BYTES, null, 2)} as const;

/** Exit statuses the narration speaks of. */
export const EXIT = ${JSON.stringify(EXIT, null, 2)} as const;

/** Files as xxd listed them, in the series' dump format; each byte proved against the file. */
export const DUMP: Record<string, HexLine[]> = ${JSON.stringify(DUMP, null, 2)};

/** The first line of the block the previous episode's listener recorded on the secure line. */
export const EP05_SECURE_BLOCK: HexLine[] = ${JSON.stringify(EP05_SECURE_BLOCK, null, 2)};

/** The same login on the previous episode's plain line: its letters, and the bytes that carried them. */
export const EP05_PLAIN_LOGIN = ${JSON.stringify(EP05_PLAIN_LOGIN, null, 2)} as const;

/** A quotation, with who wrote it and when — the screen keeps the source's words. */
export const QUOTE: Record<string, { text: string; title: string; meta: string }> = ${JSON.stringify(QUOTE, null, 2)};

/** The closing screen's list: the evidence file's primary sources, by title, author, date and section. */
export const SOURCES: { title: string; detail: string }[] = ${JSON.stringify(SOURCES, null, 2)};

/** When the run was recorded, and with which OpenSSL. */
export const RECORDED = ${JSON.stringify(RECORDED, null, 2)} as const;
`;
fs.writeFileSync(WIRE, body);

const written = fs.readFileSync(WIRE, "utf8");
const DATA = { CMD, OUT, BYTES, EXIT, EP05_SECURE_BLOCK, EP05_PLAIN_LOGIN, QUOTE, SOURCES, RECORDED };
for (const name of Object.keys(DATA)) {
  const match = new RegExp(`export const ${name}[^=]*= ([\\s\\S]*?);\\n`).exec(written);
  check(match !== null, `${name} was written`);
  check(JSON.stringify(JSON.parse(match[1].replace(/ as const$/, ""))) === JSON.stringify(DATA[name]), `${name} reads back as it was written`);
}
const dumps = /export const DUMP: Record<string, HexLine\[\]> = (\{[\s\S]*?\n\});/.exec(written);
check(dumps !== null && JSON.stringify(JSON.parse(dumps[1])) === JSON.stringify(DUMP), "DUMP reads back as it was written");
for (const value of [...Object.values(QUOTE).map((q) => q.text)]) check(written.includes(JSON.stringify(value).slice(1, -1)), `the quotation is in the module: ${value.slice(0, 40)}…`);
console.log(`wire.ts written and proved: ${proved} checks · ${Object.keys(DUMP).length} dumps (${Object.values(DUMP).flat().length} lines) · ${Object.keys(QUOTE).length} quotations · ${SOURCES.length} sources`);
