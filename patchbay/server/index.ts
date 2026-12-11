// Patchbay — a viewer for the Technical Series repository. It shows what is on disk: screens, videos,
// courses, pitches. ZCode makes the files; Patchbay only reads them.
//   npm start                 → http://127.0.0.1:4173 (opens the browser)
//   npm start -- --no-open    → same, without opening a browser tab
import { execFile } from "node:child_process";
import type { Server } from "node:http";
import { loadConfig } from "./config.ts";
import { Hub } from "./events.ts";
import { createApp } from "./http.ts";
import { watchCatalog } from "./watch.ts";

/** Listen on the configured port, stepping forward if something already uses it. */
async function listen(server: Server, port: number, host: string): Promise<number> {
  for (let candidate = port; candidate < port + 10; candidate += 1) {
    const bound = await new Promise<boolean>((resolve) => {
      const onError = () => {
        server.off("listening", onListening);
        resolve(false);
      };
      const onListening = () => {
        server.off("error", onError);
        resolve(true);
      };
      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(candidate, host);
    });
    if (bound) return candidate;
  }
  throw new Error(`No free port from ${port} to ${port + 9}.`);
}

async function main() {
  const cfg = loadConfig();
  const hub = new Hub();
  const catalog = watchCatalog(cfg.root, () => hub.publish({ type: "change" }));
  const server = createApp(cfg, catalog, hub);
  const port = await listen(server, cfg.port, cfg.host);
  const url = `http://${cfg.host}:${port}`;
  const first = catalog.current;
  console.log(`\n  Patchbay — Technical Series\n  ${url}\n\n  Reading ${cfg.root}\n  ${first.episodes.length} episode${first.episodes.length === 1 ? "" : "s"} on disk, ${first.courses.length} course${first.courses.length === 1 ? "" : "s"}, ${first.pitches.length} pitch set${first.pitches.length === 1 ? "" : "s"}\n`);

  const openBrowser = !process.argv.includes("--no-open") && process.env.PATCHBAY_NO_OPEN !== "1" && process.stdout.isTTY;
  if (openBrowser) execFile("open", [url], () => undefined);
  else console.log("  Open the address above in a browser.\n");

  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    console.log("\n  Stopping Patchbay…");
    catalog.stop();
    server.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error: Error) => {
  console.error(`Patchbay could not start: ${error.message}`);
  process.exit(1);
});
