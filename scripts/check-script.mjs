import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The mechanical half of the script review. The other half is an independent read of the script with the
// checklist in technical-instructional-script/references/script-quality-checklist.md.
//
//   node scripts/check-script.mjs            every episode that has a script
//   node scripts/check-script.mjs ep03       one episode            (npm run script -- ep03)
//
// It fails when a script
//   1. does not set the approved pace ("speed": 0.86), a lead-in or a tail,
//   2. repeats a cue id, or has a scene or a cue without an id or text,
//   3. speaks or shows a term the glossary gives to a later episode (the term rule of
//      docs/curriculum/README.md, read from docs/curriculum/<course>.md) — the bridge cue is excused,
//      because it speaks the next episode's title,
//   4. lacks the bridge cue in its fixed wording,
//   5. makes an absolute safety claim, says "imagine", or carries a site address.
// When the narration is built (timeline.json) it also reports the pace of the film: about 160 words per
// minute of speech is the approved pace, and about 188 means speed is missing. Cues far from ten seconds,
// and clips the build could not speak cleanly, are listed to re-word or re-speak; they do not fail it.
// Nothing personal and no placeholder is the design check's half (`npm run typecheck`).

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const EPISODES = path.join(ROOT, "src", "episodes");
const args = process.argv.slice(2);
const ids = args.length ? args : fs.readdirSync(EPISODES).filter((id) => /^ep\d+$/.test(id)).sort();

const SPEED = 0.86;
const SPEECH_WPM = 160;
const FILM_WPM = 150;
const BRIDGE = "Every source I cited, and a plain definition of every term you just heard, are in the description of this video.";
const WORDING = [
  ["an absolute safety claim", /\bunbreakable|\bcompletely secure|\bfoolproof|\b100% secure|\bcannot be (?:broken|cracked|hacked)\b/i],
  ["“imagine”", /\bimagine\b|\bthink of it like\b/i],
  ["a site address", /\bhttps?:\/\/|\bwww\.|\b[\w-]+\.(?:com|org|net|io|dev)\b|\bdot (?:com|org|net)\b/i],
];
// Everyday uses of a word the glossary also gives a technical meaning: excused.
const EVERYDAY = [
  ["sign", /\bsign(?:s|ed|ing)? (?:in|out|up|off|on)\b/i],
  ["break", /\bbreak(?:s|ing)? (?:in|into|out|up|down|even|free)\b/i],
  ["broken", /\bbroken (?:in|into|out|up|down)\b/i],
];
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const words = (text) => text.trim().split(/\s+/).filter(Boolean);
const count = (text) => words(text).length;
const minutes = (wordCount) => `${Math.floor(wordCount / FILM_WPM)}:${String(Math.round((wordCount / FILM_WPM) % 1 * 60)).padStart(2, "0")}`;

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

/** A term as a pattern: its words in order, a space or a hyphen between them, an ending on the last word. */
const termPattern = (term) => {
  const parts = term.split(/\s+/).map(escapeRe);
  const last = parts.pop();
  const endings = [last];
  if (/ing$/.test(last)) endings.push(`${last.slice(0, -3)}ed`, `${last.slice(0, -3)}e`);
  else endings.push(`${last}s`, `${last}es`, `${last}ed`, `${last}ing`);
  // A name written in capitals is matched as written: "MAC" is not "Mac", "IV" is not "iv".
  const acronym = /^[A-Z0-9-]+$/.test(term);
  const head = parts.length ? `${parts.join("[\\s-]+")}[\\s-]+` : "";
  return new RegExp(`(?:^|[^\\w-])${head}(?:${endings.join("|")})(?!\\w)`, acronym ? "" : "i");
};

/** The glossary of a course: every term with the episode that introduces it. */
const glossaryOf = (course) => {
  const file = path.join(ROOT, "docs", "curriculum", `${course}.md`);
  const text = fs.readFileSync(file, "utf8");
  const table = /## Glossary[\s\S]*?\n\n([\s\S]*?)(?:\n\n## |\n*$)/.exec(text)?.[1] ?? "";
  return table
    .split("\n")
    .filter((line) => line.startsWith("|") && !/^\|\s*-/.test(line) && !/^\|\s*Term\b/.test(line))
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      const episodes = [...cells[2].matchAll(/C(\d+)\s*·\s*(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      const terms = cells[1]
        .split(" — ")[0]
        .split(",")
        .map((term) => term.replace(/\([^)]*\)/g, "").trim())
        .filter(Boolean);
      return { terms, episode: episodes[0] };
    })
    .filter((row) => row.episode);
};

const after = (episode, here) => episode && (episode[0] > here[0] || (episode[0] === here[0] && episode[1] > here[1]));

let failed = 0;
for (const id of ids) {
  const dir = path.join(EPISODES, id);
  const script = readJson(path.join(dir, "script.json"));
  if (!script?.scenes) continue;
  const meta = readJson(path.join(dir, "meta.json"));
  const here = [Number(meta?.level ?? 1), Number(meta?.number ?? 0)];
  const cues = script.scenes.flatMap((scene) => scene.captions.map((cue) => ({ ...cue, scene: scene.id })));
  const spoken = cues.map((cue) => cue.say ?? cue.show ?? "");
  const total = spoken.reduce((n, text) => n + count(text), 0);
  const notes = [];
  const problems = [];

  // 1. The header
  if (script.speed !== SPEED) problems.push(`speed is ${script.speed}, not ${SPEED} — the narration would be about 18% faster than the pace Suren approved`);
  if (script.leadIn == null) problems.push("leadIn is missing");
  if (script.tail == null) problems.push("tail is missing: the sources screen would not hold");

  // 2. Ids and text
  const seen = new Map();
  for (const scene of script.scenes) {
    if (!scene.id || !scene.chapter) problems.push(`scene "${scene.id}" lacks an id or a chapter`);
    for (const cue of scene.captions) if (!cue.cue || !(cue.say ?? cue.show)?.trim()) problems.push(`a cue in "${scene.id}" lacks an id or text`);
  }
  for (const cue of cues) {
    if (seen.has(cue.cue)) problems.push(`cue id repeated: "${cue.cue}" (${seen.get(cue.cue)} and ${cue.scene})`);
    seen.set(cue.cue, cue.scene);
  }

  // 3. Terms that belong to a later episode
  const course = meta?.course ? glossaryOf(meta.course) : [];
  if (!course.length) problems.push(`no glossary found for course "${meta?.course}"`);
  const known = new Set(course.filter((row) => !after(row.episode, here)).flatMap((row) => row.terms)); // this episode's and earlier
  const later = course
    .filter((row) => after(row.episode, here))
    .flatMap((row) => row.terms.map((term) => ({ term, pattern: termPattern(term) })))
    .filter((row) => !known.has(row.term));
  const everyday = (term, text) => EVERYDAY.filter(([word]) => word === term).reduce((plain, [, pattern]) => plain.replace(pattern, " "), text);
  for (const cue of cues) {
    if (cue.scene === "bridge") continue; // it speaks the next episode's title
    for (const { term, pattern } of later) {
      if (pattern.test(everyday(term, cue.say ?? "")) || pattern.test(everyday(term, cue.show ?? ""))) problems.push(`"${term}" belongs to a later episode, in cue "${cue.cue}" (${cue.scene})`);
    }
  }

  // 4. The bridge cue
  if (!spoken.includes(BRIDGE)) problems.push(`the bridge cue is missing or not in its fixed wording: "${BRIDGE}"`);

  // 5. Wording
  for (const cue of cues) {
    for (const [what, pattern] of WORDING) if (pattern.test(cue.say ?? "") || pattern.test(cue.show ?? "")) problems.push(`${what} in cue "${cue.cue}"`);
  }

  console.log(`${id}: speed ${script.speed ?? 1} · ${script.scenes.length} scenes · ${cues.length} cues · ${total.toLocaleString("en-US")} words · estimate ${(total / SPEECH_WPM).toFixed(1)} min of speech, ${minutes(total)} of film`);
  console.log(`  terms checked: ${later.length} of the glossary's ${course.reduce((n, row) => n + row.terms.length, 0)} belong to a later episode`);

  const timeline = readJson(path.join(dir, "timeline.json"));
  if (timeline?.scenes) {
    const built = timeline.scenes.flatMap((scene) => scene.captions);
    const seconds = built.reduce((n, cue) => n + cue.end - cue.start, 0);
    const wpm = (total / seconds) * 60;
    console.log(`  built: ${built.length} cues · ${wpm.toFixed(1)} words per minute of speech (about ${SPEECH_WPM} is the approved pace; about 188 means speed is missing) · ${Math.round((total / timeline.duration) * 60)} per minute of film · film ${timeline.duration.toFixed(1)} s`);
    if (Math.abs(wpm - SPEECH_WPM) > 12) problems.push(`the built narration runs at ${wpm.toFixed(1)} words per minute of speech, not about ${SPEECH_WPM}`);
    for (const cue of built) if (cue.end - cue.start < 0.5 || cue.end - cue.start > 15) notes.push(`RE-SPEAK ${cue.cue}: ${(cue.end - cue.start).toFixed(2)} s`);
  }

  for (const cue of cues) {
    const n = count(cue.say ?? cue.show);
    if (n < 6) notes.push(`SHORT ${cue.cue}: ${n} words`);
    if (n > 36) notes.push(`LONG ${cue.cue}: ${n} words`);
  }
  for (const scene of script.scenes) notes.push(`${scene.id}: ${scene.captions.length} cues, ${scene.captions.reduce((n, cue) => n + count(cue.say ?? cue.show), 0)} words`);
  for (const note of notes) console.log(`  ${note}`);
  if (problems.length) {
    failed += 1;
    console.log(`PROBLEMS (${problems.length}):\n  - ${problems.join("\n  - ")}`);
  } else console.log("PROBLEMS: none");
}

process.exit(failed ? 1 : 0);
