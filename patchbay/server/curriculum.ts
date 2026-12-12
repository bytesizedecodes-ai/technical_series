// A curriculum document (docs/curriculum/<course>.md): a title, an introduction, and one section per
// course (level), each made of modules that hold one table of episodes. Everything else in the document
// (a glossary, the sources) is kept as markdown for the page to render.

export type PlannedEpisode = { number: number; title: string; hook: string; artifact: string; terms: string[] };
export type Module = { title: string; episodes: PlannedEpisode[] };
export type Level = { number: number | null; title: string; declared: number | null; modules: Module[]; episodes: PlannedEpisode[] };
export type Section = { title: string; markdown: string };
export type Course = { id: string; doc: string; title: string; intro: string; levels: Level[]; sections: Section[] };

/** Course headings open with a coloured dot in the document. The app draws its own markers, so the characters go. */
export const stripEmoji = (text: string) => text.replace(/\p{Extended_Pictographic}/gu, "").replace(/[\uFE0F\u200D]/g, "").trim();
export const plain = (text: string) => stripEmoji(text).replace(/\s+/g, " ").trim();

const cells = (line: string) => {
  const inner = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const out: string[] = [];
  let current = "";
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === "\\" && inner[i + 1] === "|") {
      current += "|";
      i++;
    } else if (inner[i] === "|") {
      out.push(current.trim());
      current = "";
    } else current += inner[i];
  }
  out.push(current.trim());
  return out;
};

const isRow = (line: string) => /^\s*\|.*\|\s*$/.test(line);
const isSeparator = (line: string) => /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(line);

type Table = { header: string[]; rows: string[][] };

/** Every table in a block of lines: the header cells, then the rows under it. */
function tables(lines: string[]): Table[] {
  const found: Table[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!isRow(lines[i]) || !isSeparator(lines[i + 1] ?? "")) continue;
    const header = cells(lines[i]);
    const rows: string[][] = [];
    for (i += 2; i < lines.length && isRow(lines[i]); i++) rows.push(cells(lines[i]));
    i -= 1;
    found.push({ header, rows });
  }
  return found;
}

/** `| # | Title | Hook | On-screen artifact | Introduces |` is an episode table; a glossary is not. */
const isEpisodeTable = (table: Table) => table.header.includes("#") && table.header.some((cell) => cell.toLowerCase() === "title");

const column = (header: string[], ...names: string[]) => header.findIndex((cell) => {
  const lower = cell.toLowerCase();
  return names.some((name) => lower === name || lower.startsWith(name));
});

function plannedEpisodes(table: Table): PlannedEpisode[] {
  const header = table.header.map((cell) => cell.toLowerCase());
  const at = {
    number: header.indexOf("#"),
    title: header.indexOf("title"),
    hook: header.indexOf("hook"),
    artifact: column(table.header, "on-screen", "artifact"),
    terms: column(table.header, "introduces", "terms"),
  };
  const pick = (row: string[], index: number) => (index >= 0 ? (row[index] ?? "").replace(/`/g, "") : "");
  return table.rows.flatMap((row) => {
    const title = pick(row, at.title);
    if (!title) return [];
    return [{
      number: Number(pick(row, at.number)) || 0,
      title,
      hook: pick(row, at.hook),
      artifact: pick(row, at.artifact),
      terms: pick(row, at.terms)
        .split(",")
        .map((term) => term.replace(/\s*\(named\)$/i, "").trim())
        .filter(Boolean),
    }];
  });
}

/**
 * `Course 1 — Level 1 · Beginner — Cryptography Fundamentals (27)`, and the older
 * `Course 1 — Cryptography Foundations: From Zero to Post-Quantum (30)`.
 */
function levelHeading(text: string): { number: number | null; title: string; declared: number | null } {
  let heading = plain(text);
  const count = /\s*\((\d+)\)\s*$/.exec(heading);
  const declared = count ? Number(count[1]) : null;
  if (count) heading = heading.slice(0, count.index).trim();

  const course = /^course\s+(\d+)\s*(?:[—–-]\s*)?(.*)$/i.exec(heading);
  let number = course ? Number(course[1]) : null;
  let title = course ? course[2].trim() : heading;

  // The six-level slate writes both numbers in one heading: `Course 1 — Level 1 · …`.
  const level = /^level\s+(\d+)\s*[·:—–-]\s*(.*)$/i.exec(title);
  if (level) {
    title = level[2].trim();
    if (number == null) number = Number(level[1]);
  }
  return { number, title, declared };
}

/** Splits a block of lines where the `marker` headings are; the text before the first heading comes first. */
function splitOn(lines: string[], marker: RegExp): { heading: string | null; lines: string[] }[] {
  const out: { heading: string | null; lines: string[] }[] = [{ heading: null, lines: [] }];
  for (const line of lines) {
    const match = marker.exec(line);
    if (match) out.push({ heading: match[1], lines: [] });
    else out[out.length - 1].lines.push(line);
  }
  return out;
}

const episodeTables = (lines: string[]) => tables(lines).filter(isEpisodeTable);

export function parseCourse(id: string, source: string): Course {
  const lines = source.replace(/\r/g, "").split("\n");
  const titleLine = lines.find((line) => /^#\s+/.test(line)) ?? "";
  const chunks = splitOn(lines.filter((line) => line !== titleLine), /^##\s+(.*)$/);
  const intro = chunks[0].lines
    .join("\n")
    .split(/\n\s*\n/)
    .map((paragraph) => stripEmoji(paragraph.trim()))
    .filter((paragraph) => paragraph && paragraph !== "---")
    .join("\n\n");
  const levels: Level[] = [];
  const sections: Section[] = [];
  for (const chunk of chunks.slice(1)) {
    const heading = plain(chunk.heading ?? "");
    if (!episodeTables(chunk.lines).length) {
      sections.push({ title: heading, markdown: chunk.lines.join("\n").trim() });
      continue;
    }
    const { number, title, declared } = levelHeading(chunk.heading ?? "");
    const modules = splitOn(chunk.lines, /^###\s+(.*)$/)
      .filter((part) => part.heading != null || episodeTables(part.lines).length)
      .map((part) => ({ title: plain(part.heading ?? ""), episodes: episodeTables(part.lines).flatMap(plannedEpisodes) }));
    levels.push({ number, title, declared, modules, episodes: modules.flatMap((module) => module.episodes) });
  }
  // A course whose levels are not numbered still shows them in order.
  levels.forEach((level, index) => {
    if (level.number == null) level.number = index + 1;
  });
  return { id, doc: `docs/curriculum/${id}.md`, title: plain(titleLine.replace(/^#\s+/, "")), intro, levels, sections };
}

/** Titles as the app compares them: letters and digits only, so punctuation and case cannot break the match. */
export const titleKey = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "");
