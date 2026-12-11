// Where Patchbay looks. It is a viewer: it reads the repository and never writes to it.
import path from "node:path";
import { fileURLToPath } from "node:url";

export type Config = {
  /** Repository root: the Remotion project whose files Patchbay shows. */
  root: string;
  host: string;
  port: number;
};

const PATCHBAY_DIR = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

const num = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    root: path.resolve(env.PATCHBAY_ROOT ?? path.join(PATCHBAY_DIR, "..")),
    host: env.PATCHBAY_HOST ?? "127.0.0.1",
    port: num(env.PATCHBAY_PORT, 4173),
  };
}

/** The Remotion composition that plays an episode: ep01 keeps its original id, every later one is registered under its episode id. */
export const compositionId = (epId: string) => (epId === "ep01" ? "Explainer" : epId);
