// Writes build/ep03/artifacts/excerpts.txt: for every quotation an episode screen will show, a passage
// cut by machine from the page that was fetched on 2026-12-12 (never typed by hand). make-wire.mjs then
// proves each quote on screen against its passage. Usage: node make-excerpts.js <folder of fetched pages>
const fs = require("node:fs");
const path = require("node:path");

const dir = process.argv[2];
const flat = (name) => fs.readFileSync(path.join(dir, name), "utf8").replace(/\s+/g, " ");
const html = (name) =>
  fs
    .readFileSync(path.join(dir, name), "utf8")
    .replace(/<(script|style|nav)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n")
    .replace(/\n+/g, " ");

const PASSAGES = [
  ["plaintextNist", "glossary-plaintext.html", "Data that is input to an encryption process."],
  ["ciphertextNist", "glossary-ciphertext.html", "Data in its encrypted form."],
  ["encryptionNist", "glossary-encryption.html", "The cryptographic transformation of data to produce ciphertext."],
  ["cryptographyNist", "glossary-cryptography.html", "Art or science concerning the principles, means, and methods for rendering plain information unintelligible and for restoring encrypted information to intelligible form."],
  ["keyRfc", "rfc4949.txt", "An input parameter used to vary a transformation function performed by a cryptographic algorithm."],
  ["decryptionRfc", "rfc4949.txt", "a transformation that restores encrypted data to its original form"],
  ["opensslNoAuth", "openssl-enc.txt", "This command does not support authenticated encryption modes like CCM and GCM, and will not support such modes in the future."],
  ["fips197Abstract", "fips197.html", "Three members of the Rijndael family are specified in this Standard: AES-128, AES-192, and AES-256."],
  ["fips197Free", "fips197.txt", "This publication is available free of charge"],
];

const rows = [];
for (const [id, file, needle] of PASSAGES) {
  const text = file.endsWith(".html") ? html(file) : flat(file);
  const at = text.indexOf(needle);
  if (at < 0) {
    console.error(`NOT FOUND in ${file}: ${needle}`);
    process.exit(1);
  }
  rows.push(`${id}\t${file}\t${text.slice(Math.max(0, at - 60), at + needle.length + 60)}`);
}
fs.writeFileSync(path.join(__dirname, "excerpts.txt"), rows.join("\n") + "\n");
console.log(`excerpts.txt: ${rows.length} passages, each found in its fetched page`);
