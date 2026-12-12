// The bucket of ep05's lab: a tiny object store. It holds one file and asks for
// no password at all — anyone with the address can read it. This is the lab's
// simplified stand-in for a public cloud bucket.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const port = process.argv[2] ?? "9000";

http.createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/plain" });
  res.end(fs.readFileSync(path.join(here, "report.txt")));
}).listen(Number(port), "127.0.0.1", () =>
  console.log(`bucket on 127.0.0.1:${port} - no password, no login`),
);
