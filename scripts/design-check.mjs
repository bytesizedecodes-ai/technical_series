import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// The mechanical half of the design check. The visual half is the frame review of the stills, against
// the checklist of the `professional-technical-video-design` skill.
//
//   node scripts/design-check.mjs            every episode
//   node scripts/design-check.mjs ep05       one episode
//
// It fails when an episode with scenes
//   1. puts text on screen below the type scale's smallest size,
//   2. has a cue without a storyboard row, a row without a screen or a short idea, or storyboard screens
//      that do not match the <Screen> blocks its scenes declare,
//   3. has a screen that flashes: on screen for less than five seconds,
// and when any episode's script, storyboard, narration track or scene code
//   4. carries something a viewer could trace to the owner: the owner's name, the repository, a path inside
//      it, a home directory — or a placeholder left in what is spoken or shown.
// It runs as part of `npm run typecheck`, so nothing reaches the stills without passing it.

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const EPISODES = path.join(ROOT, "src/episodes");
const args = process.argv.slice(2);
const theme = fs.readFileSync(path.join(ROOT, "src/theme.ts"), "utf8");
const smallest = Number(/small:\s*(\d+)/.exec(theme)?.[1] ?? 22);
const MIN_SCREEN_SECONDS = 5;
const MAX_IDEA_WORDS = 16;
const CATEGORIES = ["A", "B", "C"];
// What no episode ever says or shows (Suren, 11 December 2026, after ep05's first masters named the
// repository and spoke a site address): a film carries nothing about the person or the project behind it.
const PRIVATE = [
  ["the owner's name", /suren/i],
  ["the repository", /bytesizedecodes|technical[-_ ]?series/i],
  ["a home-directory path", /\/(?:Users|home)\//],
  ["a path inside this project", /\b(?:build|src|docs|scripts|tools|voice|patchbay|\.agents)\/[\w.<]/],
];
// In what is spoken, shown as text or planned — not in a terminal line, where a real output may hold brackets.
const PLACEHOLDER = [["a placeholder", /\[[A-Z]{2,}\]/]];

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

const problems = [];
const report = [];

const excerpt = (text, index) => text.slice(Math.max(0, index - 24), index + 40).replace(/\s+/g, " ").trim();
const flag = (ep, where, rules, text) => {
  for (const [what, pattern] of rules) {
    const match = pattern.exec(text);
    if (match) problems.push(`${ep}: ${where} carries ${what}: "…${excerpt(text, match.index)}…"`);
  }
};

/** Every string and every piece of JSX text in a scene file — all a viewer can read — each with its line. */
const readable = (file) => {
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const strings = [];
  const jsx = [];
  const line = (node) => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const visit = (node) => {
    if (ts.isJsxText(node)) jsx.push({ text: node.text, line: line(node) });
    else if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) strings.push({ text: node.text, line: line(node) });
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { strings, jsx };
};

/** 4. Nothing personal: in the script, the storyboard, the built narration and the scene code. */
const nothingPersonal = (ep, dir) => {
  const script = readJson(path.join(dir, "script.json"));
  for (const scene of script?.scenes ?? []) {
    flag(ep, `scene "${scene.id}" label in script.json`, PRIVATE, scene.chapter ?? "");
    for (const caption of scene.captions) {
      const where = `cue "${caption.cue}" in script.json`;
      flag(ep, where, PRIVATE, caption.say ?? caption.show ?? "");
      flag(ep, where, PLACEHOLDER, caption.show ?? caption.say ?? "");
    }
  }
  const board = readJson(path.join(dir, "storyboard.json"));
  for (const item of [...(board?.screens ?? []), ...(board?.cues ?? [])]) {
    for (const field of ["title", "idea", "layout"]) {
      if (item[field]) flag(ep, `${field} in storyboard.json`, [...PRIVATE, ...PLACEHOLDER], item[field]);
    }
  }
  for (const caption of readJson(path.join(dir, "timeline.json"))?.scenes.flatMap((scene) => scene.captions) ?? []) {
    const where = `cue "${caption.cue}" in timeline.json — the narration was built from an older script; rebuild it`;
    flag(ep, where, [...PRIVATE, ...PLACEHOLDER], caption.show ?? "");
  }
  const scenes = fs.existsSync(path.join(dir, "scenes")) ? fs.readdirSync(path.join(dir, "scenes")).map((name) => path.join("scenes", name)) : [];
  for (const name of [...fs.readdirSync(dir), ...scenes].filter((name) => /\.tsx?$/.test(name))) {
    const { strings, jsx } = readable(path.join(dir, name));
    for (const { text, line } of strings) flag(ep, `src/episodes/${ep}/${name}:${line}`, PRIVATE, text);
    for (const { text, line } of jsx) flag(ep, `src/episodes/${ep}/${name}:${line}`, [...PRIVATE, ...PLACEHOLDER], text);
  }
};

const episodes = (args.length ? args : fs.readdirSync(EPISODES)).filter((id) => fs.existsSync(path.join(EPISODES, id, "script.json")));
const ids = episodes.filter((id) => fs.existsSync(path.join(EPISODES, id, "scenes")));
for (const ep of episodes.filter((id) => !ids.includes(id))) {
  nothingPersonal(ep, path.join(EPISODES, ep));
  report.push(`${ep}: script only · nothing personal`);
}
for (const ep of ids) {
  const dir = path.join(EPISODES, ep);
  const files = fs.readdirSync(path.join(dir, "scenes")).filter((name) => name.endsWith(".tsx"));
  const source = files.map((name) => fs.readFileSync(path.join(dir, "scenes", name), "utf8")).join("\n");

  // 1. Type sizes: every literal size an episode's scenes ask for.
  const sizes = [];
  for (const name of files) {
    const text = fs.readFileSync(path.join(dir, "scenes", name), "utf8");
    for (const match of text.matchAll(/(?:fontSize:\s*|\b(?:text|mono|heading)\(\s*|titleSize=\{?|size=\{?)(\d+)/g)) {
      if (Number(match[1]) < smallest) problems.push(`${ep}: scenes/${name} asks for ${match[1]} px text; the scale's smallest is ${smallest}`);
      sizes.push(Number(match[1]));
    }
  }

  // 2. The storyboard: one row per cue, screens that match the code.
  const script = readJson(path.join(dir, "script.json"));
  const timeline = readJson(path.join(dir, "timeline.json"));
  const board = readJson(path.join(dir, "storyboard.json"));
  const cues = script?.scenes.flatMap((scene) => scene.captions.map((caption) => caption.cue)) ?? [];
  const screens = new Map((board?.screens ?? []).map((screen) => [screen.id, screen]));
  const rows = new Map((board?.cues ?? []).map((row) => [row.cue, row]));
  if (!board) {
    problems.push(`${ep}: src/episodes/${ep}/storyboard.json is missing (every cue needs its screen, category and one idea)`);
  } else {
    for (const screen of screens.values()) {
      if (!CATEGORIES.includes(screen.category)) problems.push(`${ep}: screen "${screen.id}" has no category A, B or C`);
    }
    for (const cue of cues) {
      const row = rows.get(cue);
      if (!row) {
        problems.push(`${ep}: cue "${cue}" has no storyboard row`);
        continue;
      }
      const screen = screens.get(row.screen);
      if (!screen) problems.push(`${ep}: cue "${cue}" names an undeclared screen: "${row.screen}"`);
      const words = (row.idea ?? "").split(/\s+/).filter(Boolean).length;
      if (words === 0 || words > MAX_IDEA_WORDS) problems.push(`${ep}: cue "${cue}" needs one idea of at most ${MAX_IDEA_WORDS} words (${words || "none"} given)`);
    }
    for (const cue of rows.keys()) if (!cues.includes(cue)) problems.push(`${ep}: storyboard row "${cue}" is not a cue in script.json`);
    for (const id of screens.keys()) if (![...rows.values()].some((row) => row.screen === id) && !timeline?.scenes.some((scene) => scene.id === screens.get(id).scene)) {
      problems.push(`${ep}: screen "${id}" is declared for a scene that does not exist`);
    }
    const declared = (source.match(/<Screen\b/g) ?? []).length;
    if (declared !== screens.size) problems.push(`${ep}: the scenes declare ${declared} <Screen> blocks and the storyboard has ${screens.size} screens`);

    // 3. Flashes: a screen's first cue start to its last cue end.
    const timed = new Map(timeline?.scenes.flatMap((scene) => scene.captions.map((caption) => [caption.cue, caption])) ?? []);
    const span = new Map();
    for (const row of rows.values()) {
      const caption = timed.get(row.cue);
      if (!caption) continue;
      const current = span.get(row.screen) ?? { from: caption.start, to: caption.end };
      span.set(row.screen, { from: Math.min(current.from, caption.start), to: Math.max(current.to, caption.end) });
    }
    for (const [id, { from, to }] of span) {
      if (to - from < MIN_SCREEN_SECONDS) problems.push(`${ep}: screen "${id}" is on screen for ${(to - from).toFixed(1)} s, under ${MIN_SCREEN_SECONDS}`);
    }
  }

  const count = { A: 0, B: 0, C: 0 };
  for (const cue of cues) {
    const category = screens.get(rows.get(cue)?.screen)?.category;
    if (count[category] !== undefined) count[category]++;
  }
  // 4. Nothing personal in anything a viewer can read.
  nothingPersonal(ep, dir);

  report.push(
    `${ep}: ${screens.size} screens · ${cues.length} cues · A ${count.A} / B ${count.B} / C ${count.C} cues` +
      (sizes.length ? ` · smallest type ${Math.min(...sizes)} px` : "") +
      " · nothing personal",
  );
}

for (const line of report) console.log(line);
if (problems.length) {
  console.error(`\ndesign check: ${problems.length} problem${problems.length === 1 ? "" : "s"}`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
