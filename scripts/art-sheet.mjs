import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

// Renders the illustration library — every picture in src/components/Art.tsx, with its name — to one
// sheet, so a picture can be found and looked at before an episode uses it:
//
//   npm run art                              → docs/artwork/image-library.png
//
// The sheet is the `ArtSheet` composition of src/Root.tsx, drawn by the same code the episodes draw
// with: nothing here is made by an image model.

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUTPUT = path.join(ROOT, "docs", "artwork", "image-library.png");

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
const browser = await openBrowser("chrome");
try {
  const composition = await selectComposition({ serveUrl, id: "ArtSheet", puppeteerInstance: browser });
  await renderStill({ composition, serveUrl, output: OUTPUT, imageFormat: "png", puppeteerInstance: browser });
} finally {
  await browser.close({ silent: true });
}
console.log(JSON.stringify({ sheet: path.relative(ROOT, OUTPUT).split(path.sep).join("/"), bytes: fs.statSync(OUTPUT).size }));
