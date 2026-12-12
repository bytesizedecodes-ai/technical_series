import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The mechanical half of the curriculum audit. The other half is the read in
// docs/curriculum/prerequisite-audit.md.
//
//   node scripts/check-curriculum.mjs
//
// It fails when the slate in docs/curriculum/cryptography.md:
//   1. does not have six sequential "## Course N — Level N · ..." headings,
//   2. has a heading count that disagrees with its rows,
//   3. repeats an episode number inside a level, or a row lacks a cell,
//   4. has a *Needs* reference to a missing, later or same-number episode,
//   5. introduces the same term twice (a term first heard as "(named)" may be
//      defined later, but two plain introductions are a defect),
//   6. has an episode without a term, a Learn source or a Verify source.
//
// The glossary is checked by scripts/check-script.mjs against real scripts; this
// file checks the slate before a script exists.

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const FILE = path.join(ROOT, "docs", "curriculum", "cryptography.md");
const text = fs.readFileSync(FILE, "utf8");
const lines = text.split("\n");
const problems = [];
const rows = [];
let course = 0;
let headingCount = 0;

const cellsOf = (line) => line.split("|").slice(1, -1).map((cell) => cell.trim());

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const heading = /^## Course (\d+) — Level (\d+) · .*?\((\d+)\)\s*$/.exec(line);
  if (heading) {
    course = Number(heading[1]);
    headingCount++;
    if (Number(heading[2]) !== course) problems.push(`line ${i + 1}: Course ${course} says Level ${heading[2]}`);
    if (course !== headingCount) problems.push(`line ${i + 1}: Course ${course} is heading ${headingCount}`);
    const declared = Number(heading[3]);
    // Count rows only inside this course, up to the next heading.
    let end = lines.length;
    for (let j = i + 1; j < lines.length; j++) if (/^## Course /.test(lines[j])) { end = j; break; }
    const counted = lines.slice(i + 1, end).filter((l) => /^\|\s*\d+\s*\|/.test(l)).length;
    if (declared !== counted) problems.push(`Course ${course}: heading says ${declared}, ${counted} rows`);
    continue;
  }
  if (!/^\|\s*\d+\s*\|/.test(line)) continue;
  const cells = cellsOf(line);
  if (cells.length !== 7) {
    problems.push(`line ${i + 1}: ${cells.length} cells, expected 7`);
    continue;
  }
  rows.push({
    line: i + 1,
    course,
    number: Number(cells[0]),
    title: cells[1],
    introduces: cells[4],
    needs: cells[5],
    sources: cells[6],
  });
}

if (headingCount !== 6) problems.push(`${headingCount} Course headings, expected 6`);

const seen = new Set();
for (const row of rows) {
  const key = `C${row.course}·${row.number}`;
  if (seen.has(key)) problems.push(`duplicate episode ${key}`);
  seen.add(key);
}

const episodeExists = (c, n) => rows.some((row) => row.course === c && row.number === n);
const earlier = (from, c, n) => c < from.course || (c === from.course && n < from.number);

for (const row of rows) {
  if (!row.introduces.trim()) problems.push(`${row.line}: ${row.title} introduces no term`);
  if (!/Learn:/.test(row.sources)) problems.push(`${row.line}: ${row.title} has no Learn source`);
  if (!/Verify:/.test(row.sources)) problems.push(`${row.line}: ${row.title} has no Verify source`);
  const refs = [...row.needs.matchAll(/C(\d+)\s*·\s*(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  for (const token of row.needs.split(",")) {
    const bare = /^\s*(\d+)(?:\s*·|$)/.exec(token);
    if (bare) refs.push([row.course, Number(bare[1])]);
  }
  for (const [c, n] of refs) {
    if (!episodeExists(c, n)) problems.push(`${row.line}: ${row.title} needs C${c} · ${n}, which does not exist`);
    else if (!earlier(row, c, n)) problems.push(`${row.line}: ${row.title} needs C${c} · ${n}, which is not earlier`);
  }
}

// A term first heard as "(named)" may be defined later; two plain introductions may not.
const introduced = new Map();
for (const row of rows) {
  for (const raw of row.introduces.split(",")) {
    const term = raw.replace(/\s*\([^)]*\)\s*$/, "").trim().toLowerCase();
    if (!term) continue;
    const named = /\([^)]*named[^)]*\)/.test(raw);
    const previous = introduced.get(term);
    if (previous && !previous.named) {
      problems.push(`${row.line}: "${term}" introduced at C${previous.course} · ${previous.number} and again here`);
    }
    if (!previous || (!named && previous.named)) introduced.set(term, { ...row, named });
  }
}

console.log(`curriculum: ${rows.length} episodes, ${introduced.size} terms`);
if (problems.length) {
  for (const problem of problems) console.log(`  PROBLEM ${problem}`);
  console.log(`PROBLEMS: ${problems.length}`);
  process.exit(1);
}
console.log("PROBLEMS: none");
