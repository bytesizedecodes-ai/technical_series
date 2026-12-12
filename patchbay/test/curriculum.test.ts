import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseCourse, plain, stripEmoji, titleKey } from "../server/curriculum.ts";
import { COURSE, EP01_TITLE } from "./fixtures.ts";

const course = parseCourse("cryptography", COURSE);

test("a course document is a title, an introduction and numbered levels of modules and episodes", () => {
  assert.equal(course.id, "cryptography");
  assert.equal(course.doc, "docs/curriculum/cryptography.md");
  assert.equal(course.title, "Cryptography — Three-Course Curriculum", "the emoji of the heading is dropped");
  assert.equal(course.intro, "Every episode opens on a real artifact, as the method in `README.md` says.\n\nA second paragraph.", "the introduction is its paragraphs, without emoji and without the rule");
  assert.deepEqual(
    course.levels.map((level) => [level.number, level.title, level.declared, level.modules.map((module) => module.episodes.length)]),
    [
      [1, "Cryptography Foundations: From Zero to Post-Quantum", 30, [2, 1]],
      [2, "Applied Cryptography: Build, Break, Migrate", null, [1]],
    ],
    "a level heading names its number, its title and, when it has one, how many episodes it declares",
  );
  assert.deepEqual(course.levels[0].modules.map((module) => module.title), ["Module A — What Cryptography Is", "Module B — Ciphers"]);
});

test("an episode row is its number, title, hook, artifact and terms", () => {
  const [first, second] = course.levels[0].modules[0].episodes;
  assert.deepEqual(first, { number: 1, title: EP01_TITLE, hook: "Artifact", artifact: "A file encrypted with one OpenSSL command; the ciphertext", terms: ["cryptography", "plaintext", "AES"] }, "a term marked (named) keeps only its name");
  assert.equal(second.artifact, "sha256sum of an ISO | with a pipe", "an escaped pipe stays inside its cell, and the code marks are dropped");
  assert.equal(second.title, "The Secret That Isn't Secret", "text between two tables is not an episode");
  // The same rows a second time, in reading order: every level holds all the episodes of its modules.
  assert.deepEqual(course.levels[0].episodes.map((episode) => episode.number), [1, 2, 3]);
  assert.equal(course.levels[1].episodes[0].number, 7);
});

test("a table that does not number episodes is a section, not a level", () => {
  assert.equal(course.levels.length, 2, "the glossary is not a third level");
  assert.equal(course.sections.length, 1);
  assert.equal(course.sections[0].title, "Glossary — the terms the episodes introduce");
  assert.match(course.sections[0].markdown, /\| cryptography \| C1 · 1 \|/);
});

test("a level without a number keeps its place in the document", () => {
  const doc = parseCourse("x", "# X\n\nIntro.\n\n## Foundations\n\n| # | Title | Hook | On-screen artifact | Introduces |\n|---|---|---|---|---|\n| 1 | A | Myth | B | c |\n\n## Deeper\n\n| # | Title | Hook | On-screen artifact | Introduces |\n|---|---|---|---|---|\n| 2 | D | Tour | E | f |\n");
  assert.deepEqual(doc.levels.map((level) => [level.number, level.title, level.declared]), [[1, "Foundations", null], [2, "Deeper", null]]);
  assert.equal(doc.intro, "Intro.");
});

test("a level heading is read in either letter case", () => {
  const doc = parseCourse("x", "# X\n\n## course 3 — Advanced Cryptography: Proofs, Internals, Quantum Frontier (15)\n\n| # | Title | Hook | On-screen artifact | Introduces |\n|---|---|---|---|---|\n| 1 | A | Myth | B | c |\n");
  assert.deepEqual([doc.levels[0].number, doc.levels[0].title, doc.levels[0].declared], [3, "Advanced Cryptography: Proofs, Internals, Quantum Frontier", 15]);
});

test("a six-level heading names the course once, without repeating its level", () => {
  const doc = parseCourse("x", "# X\n\n## Course 4 — Level 4 · PQC Foundations — Understanding the Quantum Threat (16)\n\n| # | Title | Hook | On-screen artifact | Introduces |\n|---|---|---|---|---|\n| 1 | A | Myth | B | c |\n");
  assert.deepEqual([doc.levels[0].number, doc.levels[0].title, doc.levels[0].declared], [4, "PQC Foundations — Understanding the Quantum Threat", 16]);
});

test("the repository's slate is the six-level programme Patchbay shows", () => {
  const root = fileURLToPath(new URL("../..", import.meta.url));
  const slate = parseCourse("cryptography", fs.readFileSync(path.join(root, "docs/curriculum/cryptography.md"), "utf8"));
  assert.deepEqual(
    slate.levels.map((level) => [level.number, level.title, level.declared, level.episodes.length]),
    [
      [1, "Beginner — Cryptography Fundamentals", 27, 27],
      [2, "Beginner to Intermediate — Public-Key Cryptography", 18, 18],
      [3, "Intermediate — Cryptographic Engineering", 33, 33],
      [4, "PQC Foundations — Understanding the Quantum Threat", 16, 16],
      [5, "Advanced PQC — Post-Quantum Algorithms", 22, 22],
      [6, "Advanced Engineering — Real-World PQC Implementation and Migration", 23, 23],
    ],
    "every level is a course, and the counts match the slate",
  );
  assert.equal(slate.levels.reduce((n, level) => n + level.episodes.length, 0), 139);
});

test("text helpers drop the emoji the headings open with and squeeze the whitespace", () => {
  assert.equal(stripEmoji("  🟦 Course 1 "), "Course 1");
  assert.equal(plain("  two   words\n\nmore  "), "two words more");
  assert.equal(titleKey("What Is Cryptography? Locking a Message — in Plain Sight!"), titleKey("what is cryptography locking a message in plain sight"));
  assert.equal(titleKey("Kerckhoffs’s Principle"), titleKey("kerckhoffss principle"), "a curly apostrophe is not a letter");
});
