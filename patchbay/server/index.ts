// Patchbay — production control for the Technical Series channel.
//   npm start                 → http://127.0.0.1:4173 (opens the browser)
//   npm start -- --no-open    → same, without opening a browser tab
import { execFile } from "node:child_process";
import type { Server } from "node:http";
import path from "node:path";
import { loadConfig } from "./config.ts";
import { Store } from "./db.ts";
import { Hub } from "./events.ts";
import { Engine } from "./engine.ts";
import { environment } from "./envcheck.ts";
import { HermesRunner } from "./hermes.ts";
import { createApp } from "./http.ts";
import { ROLES } from "./pipeline.ts";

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
  const store = new Store(path.join(cfg.dataDir, "patchbay.db"));
  const hub = new Hub();
  const engine = new Engine(cfg, store, hub, new HermesRunner(cfg.hermesBin));
  const imported = engine.importExisting();
  const server = createApp(cfg, engine, hub);
  const port = await listen(server, cfg.port, cfg.host);
  const url = `http://${cfg.host}:${port}`;
  console.log(`\n  Patchbay — Technical Series production control\n  ${url}\n`);
  if (imported) console.log(`  Imported ${imported} episode(s) already in the repository.\n`);

  const openBrowser = !process.argv.includes("--no-open") && process.env.PATCHBAY_NO_OPEN !== "1" && process.stdout.isTTY;
  if (openBrowser) execFile("open", [url], () => undefined);
  else console.log("  Open the address above in a browser.\n");

  // Pre-flight runs in the background so the server answers immediately; the Rack panel shows the details.
  void environment(cfg, Object.keys(ROLES)).then((result) => {
    const failed = result.checks.filter((check) => check.status === "fail");
    if (!failed.length) return;
    console.log("  Pre-flight found problems (see the Rack panel):\n");
    for (const check of failed) console.log(`  x ${check.name}: ${check.detail}`);
    console.log("");
  });

  let stopping = false;
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    console.log("\n  Stopping Patchbay…");
    await engine.shutdown();
    server.close();
    store.close();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((error: Error) => {
  console.error(`Patchbay could not start: ${error.message}`);
  process.exit(1);
});
