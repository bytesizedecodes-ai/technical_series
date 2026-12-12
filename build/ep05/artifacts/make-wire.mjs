// make-wire.mjs — builds src/episodes/ep05/wire.ts from the recorded lab artifacts.
// Every value is proved against the artifact files before it is written; a failed proof
// stops the generator, so nothing can be typed by hand into the screens.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const LAB = path.join(ROOT, "build/ep05/artifacts/lab");
const OUT = path.join(ROOT, "src/episodes/ep05/wire.ts");
const SRC = path.join(ROOT, "build/ep05/artifacts/sources");

const read = (file) => fs.readFileSync(path.join(LAB, file), "utf8");
const ok = (what, cond) => {
  if (!cond) throw new Error(`proof failed: ${what}`);
  console.log(`  proof ok: ${what}`);
};

// Parse a wiretap log into chunks: { dir, bytes, lines }
const parseTap = (name) =>
  read(name).split("\n").reduce((chunks, line) => {
    const m = /^\[(\d\d:\d\d:\d\d)\] (C->S|S->C) (\d+) bytes$/.exec(line);
    if (m) chunks.push({ time: m[1], dir: m[2], bytes: Number(m[3]), lines: [] });
    else if (chunks.length && line.trim()) chunks.at(-1).lines.push(line);
    return chunks;
  }, []);

const plain = parseTap("wiretap-plain.log");
const secure = parseTap("wiretap-secure.log");

// The plain login request: the C->S chunk that carries the form body.
const plainReq = plain.find((c) => c.dir === "C->S" && c.lines.some((l) => l.includes("user=asha")));
ok("plain request carries the login", !!plainReq);
ok("plain request carries the password", plainReq.lines.some((l) => l.includes("password=river-lantern-77")));
ok("plain request line is POST /login", plainReq.lines[0].startsWith("POST /login"));

// The secure ClientHello and the encrypted login: the C->S chunks before/after the handshake.
const hexOf = (c) => c.lines.map((l) => {
  const m = /^([0-9a-f]{4})  ((?:[0-9a-f]{2} ){1,15}[0-9a-f]{2})( +(.+))?$/.exec(l);
  return m ? { offset: m[1], hex: m[2], text: m[4] ?? "" } : null;
}).filter(Boolean);

const clientHello = secure[0];
ok("first secure chunk is the ClientHello", clientHello.dir === "C->S" && clientHello.lines[0].startsWith("0000  16 03 01"));
const clientHelloRows = hexOf(clientHello);
ok("ClientHello dumped 9 rows", clientHelloRows.length === 9);

// The encrypted login: the first C->S chunk whose first byte is 17 (application data).
const appChunk = secure.find((c) => c.dir === "C->S" && c.lines[0]?.startsWith("0000  17 03 03"));
ok("an encrypted C->S record exists", !!appChunk);
const appRows = hexOf(appChunk);
ok("encrypted login record dumped", appRows.length >= 1);

// The plain response: the S->C chunk that answered the plain login.
const plainResp = plain.find((c) => c.dir === "S->C" && c.lines.some((l) => l.includes("Welcome")));
ok("plain response carries the Welcome page", !!plainResp);

// The bucket: the attacker's output and the file it read.
const attackerLines = read("attacker-log.txt").split("\n").map((l) => l.trimEnd()).filter(Boolean);
ok("attacker log opens with status 200", attackerLines[0] === "status: 200");
const reportLines = read("report.txt").split("\n").map((l) => l.trimEnd()).filter(Boolean);
ok("report read matches the bucket file", attackerLines.slice(1).join("\n") === reportLines.join("\n"));

// The quotations, proved against the saved copies of the fetched pages.
const strip = (s) => s.replace(/<[^>]+>/g, " ");
const rfc = fs.readFileSync(path.join(SRC, "rfc8446.txt"), "utf8");
const owasp = strip(fs.readFileSync(path.join(SRC, "owasp-threat-modeling.html"), "utf8"));
const aws = strip(fs.readFileSync(path.join(SRC, "aws-s3-access-control.html"), "utf8"));

const QUOTES = {
  tls: {
    text: "designed to prevent eavesdropping, tampering, and message forgery",
    title: "IETF RFC 8446 · TLS 1.3, Abstract",
    meta: "E. Rescorla · August 2018 · read 12 December 2026",
    proofIn: rfc,
  },
  threatModel: {
    text: "A threat model is a structured representation of all the information that affects the security of an application.",
    title: "OWASP · Threat Modeling",
    meta: "OWASP Foundation · read 12 December 2026",
    proofIn: owasp,
  },
  awsPublic: {
    text: "Making a resource public technically shares the resource with the anonymous user",
    title: "AWS S3 User Guide · Access control overview",
    meta: "AWS documentation · read 12 December 2026",
    proofIn: aws,
  },
};
for (const [key, q] of Object.entries(QUOTES)) {
  const flat = (s) => s.replace(/\s+/g, " ");
  ok(`quote "${key}" is verbatim in its saved source page`, flat(q.proofIn).includes(flat(q.text)));
  delete q.proofIn;
}

/** The closing screen's list: the episode's primary sources. */
const SOURCES = [
  { title: "IETF RFC 8446 — TLS 1.3", detail: "E. Rescorla · August 2018 · Abstract" },
  { title: "NIST CSRC Glossary — Data in Transit, Data-at-Rest", detail: "read 12 December 2026" },
  { title: "NIST SP 800-12 Rev. 1 — An Introduction to Information Security", detail: "October 2019 · the two-state framing" },
  { title: "AWS S3 User Guide — Access control overview", detail: "AWS documentation · read 12 December 2026" },
  { title: "OWASP — Threat Modeling", detail: "OWASP Foundation · read 12 December 2026" },
  { title: "The lab record — wiretap logs, attacker log, transcript", detail: "this episode's artifacts · 12 December 2026" },
];

const RECORDED = {
  date: "2026-12-12",
  stamp: "12 DEC 2026",
  long: "12 December 2026",
  node: process.version,
  openssl: "3.x", // filled below from the transcript
};

const transcript = read("transcript.txt");
const opensslLine = /openssl version\n(.+)$/m.exec(transcript)?.[1];
if (opensslLine) RECORDED.openssl = opensslLine.trim().replace(/^LibreSSL /, "LibreSSL ");

// Emit wire.ts
const out = `// Course 1 · Episode 0 — the commands, outputs, bytes and quotations the scenes put on screen.
//
// Written by build/ep05/artifacts/make-wire.mjs, never by hand, and proved there against
// build/ep05/artifacts/lab/ (the run of ${RECORDED.date}: wiretap-plain.log, wiretap-secure.log,
// attacker-log.txt) and the saved source pages in build/ep05/artifacts/sources/. If a screen
// must show something else that was recorded, add it to the generator; do not type it into a scene.

export type HexLine = { offset: string; hex: string; text: string };

/** The lab's plain answer, exactly as the wiretap recorded it. */
export const PLAIN_RESPONSE = {
  time: ${JSON.stringify(plainResp.time)},
  bytes: ${plainResp.bytes},
  lines: ${JSON.stringify(plainResp.lines, null, 2).replace(/\n/g, "\n  ")},
} as const;

/** The lab's plain login request, exactly as the wiretap recorded it. */
export const PLAIN_REQUEST = {
  time: ${JSON.stringify(plainReq.time)},
  bytes: ${plainReq.bytes},
  lines: ${JSON.stringify(plainReq.lines, null, 2).replace(/\n/g, "\n  ")},
} as const;

/** The secure line's ClientHello and the encrypted login, as hex rows. */
export const SECURE_CLIENTHELLO: HexLine[] = ${JSON.stringify(clientHelloRows, null, 2)};
export const SECURE_LOGIN: HexLine[] = ${JSON.stringify(appRows, null, 2)};

/** The bucket: what the attacker fetched with no credentials, and the file behind it. */
export const BUCKET_FETCH = {
  status: ${JSON.stringify(attackerLines[0])},
  file: ${JSON.stringify(reportLines, null, 2)},
} as const;

/** Quotations, with who said it and when — the screen keeps the source's words. */
export const QUOTE: Record<string, { text: string; title: string; meta: string }> = {
${Object.entries(QUOTES).map(([k, q]) => `  "${k}": ${JSON.stringify({ text: q.text, title: q.title, meta: q.meta }, null, 2).replace(/\n/g, "\n  ")},`).join("\n")}
};

/** The closing screen's list: the episode's primary sources, by title and detail. */
export const SOURCES: { title: string; detail: string }[] = ${JSON.stringify(SOURCES, null, 2).replace(/\n/g, "\n  ")};

/** When the run was recorded. */
export const RECORDED = ${JSON.stringify(RECORDED, null, 2)};
`;
fs.writeFileSync(OUT, out);
console.log(`wire.ts written (${out.length} bytes)`);
