// Copies the open-licensed (OFL) webfonts into Remotion's public folder, so renders do not depend on which
// fonts are installed on the machine: Inter and IBM Plex Mono for the episodes, Urbanist for the thumbnails.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const faces = JSON.parse(await fs.readFile(path.join(ROOT, "src/fonts.json"), "utf8"));

const out = path.join(ROOT, "public/fonts");
await fs.mkdir(out, { recursive: true });
for (const face of faces) {
  // The package is named after the family: "IBM Plex Mono" → @fontsource/ibm-plex-mono.
  const pkg = `@fontsource/${face.family.toLowerCase().replace(/\s+/g, "-")}`;
  await fs.copyFile(path.join(ROOT, "node_modules", pkg, "files", face.file), path.join(out, face.file));
}
console.log(`Copied ${faces.length} font files to public/fonts`);
