// Runs one external command for a job, streaming its output lines to the job log.
import { spawn, type ChildProcess } from "node:child_process";

export type CommandOptions = {
  cwd?: string;
  signal?: AbortSignal;
  onLine?: (line: string, stream: "stdout" | "stderr") => void;
  env?: NodeJS.ProcessEnv;
  /** Keep the whole output instead of only its tail (for binary output such as decoded PCM). */
  fullOutput?: boolean;
};

export type CommandResult = { code: number | null; stdout: string; stderr: string; stdoutBuffer: Buffer; aborted: boolean };

const TAIL = 400_000;

/** Kill the whole process group so a render takes its headless browser with it. */
function terminate(child: ChildProcess) {
  const pid = child.pid;
  if (!pid) return;
  try {
    process.kill(-pid, "SIGTERM");
  } catch {
    child.kill("SIGTERM");
  }
  setTimeout(() => {
    try {
      process.kill(-pid, "SIGKILL");
    } catch {
      child.kill("SIGKILL");
    }
  }, 5000).unref();
}

export function runCommand(file: string, args: string[], options: CommandOptions = {}): Promise<CommandResult> {
  return new Promise((resolve) => {
    const child = spawn(file, args, { cwd: options.cwd, env: options.env ?? process.env, stdio: ["ignore", "pipe", "pipe"], detached: true });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    let aborted = false;
    const onAbort = () => {
      aborted = true;
      terminate(child);
    };
    options.signal?.addEventListener("abort", onAbort, { once: true });

    const collect = (stream: NodeJS.ReadableStream, chunks: Buffer[], name: "stdout" | "stderr") => {
      let pending = "";
      stream.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
        if (!options.onLine) return;
        // Progress bars redraw with carriage returns; treat them as line breaks.
        pending += chunk.toString("utf8");
        const lines = pending.split(/\r\n|\r|\n/);
        pending = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) options.onLine?.(line.slice(0, 2000), name);
      });
      stream.on("end", () => {
        if (pending.trim()) options.onLine?.(pending.slice(0, 2000), name);
      });
    };
    collect(child.stdout, out, "stdout");
    collect(child.stderr, err, "stderr");

    const settle = (code: number | null) => {
      const stdoutBuffer = Buffer.concat(out);
      const stderrBuffer = Buffer.concat(err);
      const text = (buffer: Buffer) => (options.fullOutput ? buffer.toString("utf8") : buffer.toString("utf8").slice(-TAIL));
      resolve({ code, stdout: text(stdoutBuffer), stderr: text(stderrBuffer), stdoutBuffer, aborted: aborted || Boolean(options.signal?.aborted) });
    };
    child.on("error", (error) => {
      err.push(Buffer.from(`\nCould not start ${file}: ${error.message}`));
      settle(null);
    });
    child.on("close", settle);
  });
}
