// Prints what the design check counts, screen by screen, for one episode: its title, the words of the
// episode's own it carries, and the pictures it draws by literal name.
//
//   node scripts/screen-words.mjs ep03
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const [ep] = process.argv.slice(2);
if (!ep) {
  console.error("usage: node scripts/screen-words.mjs <ep>");
  process.exit(2);
}

const ARTIFACTS = new Set(["Window", "Dump", "Quote", "Gloss"]);
const NOT_WORDS = new Set(["name", "icon", "category", "chapter", "cue", "kind", "tone", "align", "id", "style"]);
const wordsOf = (text) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

const dir = path.join(ROOT, "src/episodes", ep, "scenes");
for (const name of fs.readdirSync(dir).filter((file) => file.endsWith(".tsx"))) {
  const source = ts.createSourceFile(name, fs.readFileSync(path.join(dir, name), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const tag = (node) => (ts.isIdentifier(node.tagName) ? node.tagName.text : "");
  const named = (node, property) =>
    node.attributes.properties.find((attribute) => ts.isJsxAttribute(attribute) && attribute.name.getText(source) === property)?.initializer;
  const count = (node) => {
    let words = 0;
    ts.forEachChild(node, (child) => {
      if ((ts.isJsxSelfClosingElement(child) || ts.isJsxOpeningElement(child)) && ARTIFACTS.has(tag(child))) return;
      if (ts.isJsxAttribute(child) && NOT_WORDS.has(child.name.getText(source))) return;
      if (ts.isJsxText(child)) words += wordsOf(child.text);
      else if (ts.isStringLiteralLike(child) && !ts.isCallExpression(child.parent)) words += wordsOf(child.text);
      else if (ts.isTemplateHead(child) || ts.isTemplateMiddle(child) || ts.isTemplateTail(child)) words += wordsOf(child.text);
      else words += count(child);
    });
    return words;
  };
  const visit = (node) => {
    if (ts.isJsxSelfClosingElement(node) && tag(node) === "Screen") {
      const block = ts.isJsxElement(node.parent) ? node.parent : node;
      const pictures = new Set();
      const scan = (child) => {
        const element = ts.isJsxSelfClosingElement(child) || ts.isJsxOpeningElement(child);
        const picture = element && tag(child) === "Step" ? "icon" : element && (tag(child) === "Pic" || tag(child) === "Art") ? "name" : null;
        const value = picture ? named(child, picture) : undefined;
        if (value && ts.isStringLiteral(value)) pictures.add(value.text);
        ts.forEachChild(child, scan);
      };
      scan(block);
      const title = named(node, "title");
      console.log(`${name.slice(0, -4)} | ${title && ts.isStringLiteral(title) ? title.text : "(no title)"} | words ${count(block)} | ${[...pictures].join(" ")}`);
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}
