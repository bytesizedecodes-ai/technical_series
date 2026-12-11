// Guards for how Patchbay is built. The server and its tests run on Node's own TypeScript stripping
// (`node server/index.ts`, `node --test`), with no build step, so nothing may use syntax that needs a
// transform. The web app is plain ES modules with no bundler, so every import has to name a file that
// exists and a name that file really exports.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const PATCHBAY = path.resolve(import.meta.dirname, "..");
const REPO = path.resolve(PATCHBAY, "..");
const tsFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? tsFiles(path.join(dir, entry.name)) : entry.name.endsWith(".ts") ? [path.join(dir, entry.name)] : []));
const webFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? webFiles(path.join(dir, entry.name)) : entry.name.endsWith(".js") ? [path.join(dir, entry.name)] : []));
const serverAndTest = (): string[] => [...tsFiles(path.join(PATCHBAY, "server")), ...tsFiles(path.join(PATCHBAY, "test"))];
const read = (file: string) => fs.readFileSync(file, "utf8");

test("the server runs on Node's own TypeScript stripping: no syntax that needs a transform", () => {
  const files = serverAndTest();
  assert.ok(files.length > 10, "the walk found the sources");
  for (const file of files) {
    const source = read(file);
    const name = path.relative(PATCHBAY, file);
    assert.doesNotMatch(source, /constructor\s*\([^)]*\b(?:public|private|protected|readonly)\s+\w+\s*[:,)]/s, `${name}: parameter properties are not supported by type stripping`);
    assert.doesNotMatch(source, /^\s*(?:export\s+)?enum\s+\w+/m, `${name}: enums are not supported by type stripping`);
    assert.doesNotMatch(source, /^\s*(?:export\s+)?namespace\s+\w+/m, `${name}: namespaces are not supported by type stripping`);
  }
});

test("every relative import names a file that exists, with its extension", () => {
  for (const file of [...serverAndTest(), ...webFiles(path.join(PATCHBAY, "web"))]) {
    const source = read(file);
    for (const match of source.matchAll(/(?:from\s+|import\s+)["'](\.{1,2}\/[^"']+)["']/g)) {
      const target = match[1];
      assert.match(target, /\.(ts|js|json)$/, `${path.relative(PATCHBAY, file)}: "${target}" must end in .ts, .js or .json`);
      assert.ok(fs.existsSync(path.resolve(path.dirname(file), target)), `${path.relative(PATCHBAY, file)}: ${target} does not exist`);
    }
  }
});

test("the browser app imports names that their modules really export", () => {
  const exported = (file: string) => {
    const names = new Set<string>();
    for (const match of read(file).matchAll(/^export\s+(?:async\s+)?(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)/gm)) names.add(match[1]);
    for (const match of read(file).matchAll(/^export\s*\{([^}]+)\}/gm)) {
      for (const part of match[1].split(",")) {
        const pieces = part.trim().split(/\s+as\s+/);
        if (pieces[0]) names.add(pieces[1] ?? pieces[0]);
      }
    }
    return names;
  };
  for (const file of webFiles(path.join(PATCHBAY, "web"))) {
    for (const match of read(file).matchAll(/^import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+["'](\.{1,2}\/[^"']+)["']/gm)) {
      const names = exported(path.resolve(path.dirname(file), match[2]));
      for (const raw of match[1].split(",")) {
        const wanted = raw.trim().split(/\s+as\s+/)[0];
        if (!wanted) continue;
        assert.ok(names.has(wanted), `${path.relative(PATCHBAY, file)} imports ${wanted} from ${match[2]}, which does not export it`);
      }
    }
  }
});

test("a component is never called with a node in the place of its props object", () => {
  // `Card(CardHeader(…))` loses the header without a word: the first argument is read as the props.
  const components = [...read(path.join(PATCHBAY, "web", "components.js")).matchAll(/^export\s+(?:const|function)\s+([A-Za-z_$][\w$]*)/gm)].map((match) => match[1]);
  const call = new RegExp(`\\b(${components.join("|")})\\(\\s*(?:${components.join("|")}|h)\\(`, "g");
  for (const file of webFiles(path.join(PATCHBAY, "web"))) {
    const source = read(file);
    for (const match of source.matchAll(call)) {
      const line = source.slice(0, match.index).split("\n").length;
      assert.fail(`${path.relative(PATCHBAY, file)}:${line}: ${match[0].replace(/\s+/, " ")} needs {} before its children`);
    }
  }
});

test("the browser app uses no name it did not import", { timeout: 60_000 }, () => {
  // app.js reaches every view. With `checkJs` the type checker reports an unknown identifier as TS2304.
  let output = "";
  try {
    execFileSync(
      process.execPath,
      [path.join(REPO, "node_modules", "typescript", "bin", "tsc"), "--noEmit", "--allowJs", "--checkJs", "--target", "es2022", "--module", "esnext", "--moduleResolution", "bundler", "--lib", "es2022,dom,dom.iterable", "--skipLibCheck", "patchbay/web/app.js"],
      { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    );
  } catch (error) {
    output = `${(error as { stdout?: string }).stdout ?? ""}${(error as { stderr?: string }).stderr ?? ""}`;
  }
  const broken = output.split("\n").filter((line) => /TS(?:2304|2305|2552|2724|2729|2307)/.test(line) && !/vendor\/tailwind-merge/.test(line));
  assert.deepEqual(broken, [], "a name is used that nothing imports or exports");
});

test("nothing of the agent pipeline is left in the server or its scripts", () => {
  for (const file of [...tsFiles(path.join(PATCHBAY, "server"))]) {
    assert.doesNotMatch(read(file), /\bhermes\b/i, `${path.relative(PATCHBAY, file)} still mentions Hermes`);
  }
  for (const gone of ["engine", "hermes", "prompts", "scopeGuard", "db", "rehearsal", "envcheck", "jobs", "pipeline"]) {
    assert.equal(fs.existsSync(path.join(PATCHBAY, "server", `${gone}.ts`)), false, `server/${gone}.ts is back`);
  }
  assert.equal(fs.existsSync(path.join(PATCHBAY, "server", "jobs")), false, "server/jobs is back");
  const scripts = JSON.parse(read(path.join(PATCHBAY, "package.json"))).scripts as Record<string, string>;
  assert.equal(scripts.rehearse, undefined, "the rehearsal script went with the pipeline");
  assert.match(scripts.start, /server\/index\.ts$/);
  assert.match(scripts.test, /node --test/);
});
