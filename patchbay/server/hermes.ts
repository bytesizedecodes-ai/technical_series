// Talks to the local Hermes profiles. A run is `hermes -p <profile> chat --format stream-json`:
// the turn executes inside that profile's gateway and streams structured events to this process.
// Cancelling needs the gateway itself (killing the CLI only detaches it), so `cancel` interrupts
// the session over the gateway's WebSocket using the execution generation from `session.resume`.
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export type HermesEvent =
  | { type: "init"; session_id: string; model: string }
  | { type: "text"; text: string }
  | { type: "tool_use"; name: string; tool_call_id?: string; input?: unknown }
  | { type: "tool_result"; name: string; tool_call_id?: string; output: string; duration_ms?: number; is_error?: boolean };

export type HermesOutcome = {
  ok: boolean;
  cancelled: boolean;
  exitCode: number | null;
  sessionId: string | null;
  /** The agent's final reply. */
  text: string;
  error: string | null;
  /** `cached` is the part of `input` that was re-read from the provider's prompt cache and billed far lower. */
  tokens: { input: number; output: number; cached: number };
  durationMs: number;
};

export type RunOptions = {
  profile: string;
  prompt: string;
  cwd: string;
  /** Thread title. Unique per fresh run so a new run never appends to an old thread. */
  sessionName: string;
  /** true: continue the named session (keeps the agent's context); false: create it. */
  resume: boolean;
  toolsets: string;
  yolo: boolean;
  promptDir: string;
  onEvent: (event: HermesEvent) => void;
};

export type RunHandle = {
  pid: number | undefined;
  sessionId: () => string | null;
  done: Promise<HermesOutcome>;
  /** Interrupt the turn at the gateway; the stream then ends with exit code 130. */
  cancel: () => Promise<void>;
};

export type GatewayStatus = { profile: string; running: boolean };

/** What the engine needs from an agent runtime. Tests substitute a scripted fake. */
export interface AgentRunner {
  run(options: RunOptions): RunHandle;
  listGateways(): Promise<GatewayStatus[]>;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Parse one stdout line of the stream-json protocol. Returns null for blank or malformed lines. */
export function parseStreamLine(line: string): HermesEvent | { type: "result"; record: Record<string, unknown> } | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("{")) return null;
  let record: Record<string, unknown>;
  try {
    record = JSON.parse(trimmed);
  } catch {
    return null;
  }
  const type = record.type;
  if (type === "system" && record.subtype === "init") {
    return { type: "init", session_id: String(record.session_id ?? ""), model: String(record.model ?? "") };
  }
  if (type === "text") return { type: "text", text: String(record.text ?? "") };
  if (type === "tool_use") {
    return {
      type: "tool_use",
      name: String(record.name ?? "unknown"),
      tool_call_id: typeof record.tool_call_id === "string" ? record.tool_call_id : undefined,
      input: record.input,
    };
  }
  if (type === "tool_result") {
    return {
      type: "tool_result",
      name: String(record.name ?? "unknown"),
      tool_call_id: typeof record.tool_call_id === "string" ? record.tool_call_id : undefined,
      output: String(record.output ?? ""),
      duration_ms: typeof record.duration_ms === "number" ? record.duration_ms : undefined,
      is_error: Boolean(record.is_error),
    };
  }
  if (type === "result") return { type: "result", record };
  return null;
}

/** `Session: <id>` is printed on stderr as soon as the gateway assigns the thread. */
export function parseSessionId(stderrText: string): string | null {
  const match = /(?:^|\n)Session:\s*(\S+)/.exec(stderrText);
  return match ? match[1] : null;
}

/** How long prose may collect before it is released to the run log while the agent is still talking. */
export const TEXT_INTERVAL_MS = 700;

/**
 * Shapes the CLI's stream into what the run log shows. Prose arrives one token at a time and is released in
 * pieces, so the log reads as sentences and the trace stays small. The session is announced once: the start
 * record on stdout carries no id, the id is printed on stderr, and which of them comes first varies.
 */
export class StreamAssembly {
  onEvent: (event: HermesEvent) => void;
  intervalMs: number;
  #prose = "";
  #timer: ReturnType<typeof setTimeout> | null = null;
  #announced = false;

  constructor(onEvent: (event: HermesEvent) => void, intervalMs = TEXT_INTERVAL_MS) {
    this.onEvent = onEvent;
    this.intervalMs = intervalMs;
  }

  /** A parsed line from stdout. */
  push(event: HermesEvent) {
    if (event.type === "init") {
      if (event.session_id) this.#announce(event.session_id, event.model);
      return;
    }
    if (event.type === "text") {
      if (!event.text) return;
      this.#prose += event.text;
      if (!this.#timer) this.#timer = setTimeout(() => this.flush(), this.intervalMs);
      return;
    }
    this.flush();
    this.#announce("", "");
    this.onEvent(event);
  }

  /** The session id as printed on stderr. */
  session(sessionId: string) {
    this.#announce(sessionId, "");
  }

  /** Release the prose collected so far. */
  flush() {
    if (this.#timer) {
      clearTimeout(this.#timer);
      this.#timer = null;
    }
    if (!this.#prose) return;
    const text = this.#prose;
    this.#prose = "";
    this.onEvent({ type: "text", text });
  }

  /** The stream is over. */
  end() {
    this.flush();
  }

  #announce(sessionId: string, model: string) {
    if (this.#announced) return;
    this.#announced = true;
    this.onEvent({ type: "init", session_id: sessionId, model });
  }
}

export class HermesRunner implements AgentRunner {
  #hermesBin: string;

  constructor(hermesBin: string) {
    this.#hermesBin = hermesBin;
  }

  run(options: RunOptions): RunHandle {
    const started = Date.now();
    fs.mkdirSync(options.promptDir, { recursive: true });
    // The prompt goes through a file so nothing in it is ever shell-interpreted.
    const promptFile = path.join(options.promptDir, `prompt-${process.pid}-${started}.txt`);
    fs.writeFileSync(promptFile, options.prompt);
    const args = [
      "-p",
      options.profile,
      "chat",
      "--query-file",
      promptFile,
      "--format",
      "stream-json",
      "--source",
      "tool",
      "-t",
      options.toolsets,
      "--in",
      options.cwd,
      "--continue",
      options.sessionName,
    ];
    if (!options.resume) args.push("--create-if-missing");
    if (options.yolo) args.push("--yolo");

    const child = spawn(this.#hermesBin, args, { cwd: options.cwd, stdio: ["ignore", "pipe", "pipe"] });
    let sessionId: string | null = null;
    let stderrTail = "";
    let resultRecord: Record<string, unknown> | null = null;
    let exited = false;
    let cancelRequested = false;
    let resolveExit: () => void = () => {};
    const exitPromise = new Promise<void>((resolve) => {
      resolveExit = resolve;
    });
    let resolveDone: (outcome: HermesOutcome) => void = () => {};
    let rejectDone: (err: Error) => void = () => {};
    const done = new Promise<HermesOutcome>((resolve, reject) => {
      resolveDone = resolve;
      rejectDone = reject;
    });
    const stream = new StreamAssembly(options.onEvent);

    const finish = (exitCode: number | null) => {
      exited = true;
      stream.end();
      resolveExit();
      const errorText = stderrTail.replace(/^Session:.*$/m, "").replace(/session_id:.*$/m, "").trim();
      if (resultRecord) {
        const tokens = (resultRecord.tokens ?? {}) as Record<string, unknown>;
        const code = typeof resultRecord.exit_code === "number" ? resultRecord.exit_code : (exitCode ?? 1);
        resolveDone({
          ok: code === 0,
          cancelled: code === 130,
          exitCode: code,
          sessionId: sessionId || String(resultRecord.session_id || "") || null,
          text: String(resultRecord.text ?? ""),
          error: resultRecord.error ? String(resultRecord.error) : code === 0 ? null : `Agent run ended with exit code ${code}.`,
          tokens: { input: Number(tokens.input ?? 0), output: Number(tokens.output ?? 0), cached: Number(tokens.cache_read ?? 0) },
          durationMs: Date.now() - started,
        });
        return;
      }
      resolveDone({
        // No terminal record: the process was killed or crashed before the gateway reported.
        ok: false,
        cancelled: cancelRequested,
        exitCode,
        sessionId,
        text: "",
        error: cancelRequested
          ? "Run cancelled."
          : `Hermes exited with code ${exitCode ?? "signal"} before reporting a result.${errorText ? `\n${errorText.slice(-1200)}` : ""}`,
        tokens: { input: 0, output: 0, cached: 0 },
        durationMs: Date.now() - started,
      });
    };

    let stdoutBuffer = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdoutBuffer += chunk;
      let newline = stdoutBuffer.indexOf("\n");
      while (newline >= 0) {
        const line = stdoutBuffer.slice(0, newline);
        stdoutBuffer = stdoutBuffer.slice(newline + 1);
          const event = parseStreamLine(line);
          if (event?.type === "result") resultRecord = event.record;
          else if (event) stream.push(event);
        newline = stdoutBuffer.indexOf("\n");
      }
    });
    let stderrBuffer = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => {
      stderrBuffer += chunk;
      let newline = stderrBuffer.indexOf("\n");
      while (newline >= 0) {
        const line = stderrBuffer.slice(0, newline);
        stderrBuffer = stderrBuffer.slice(newline + 1);
        stderrTail = (stderrTail + line + "\n").slice(-4000);
          if (!sessionId) {
            const found = parseSessionId(line);
            if (found) {
              sessionId = found;
              stream.session(found);
            }
          }
        newline = stderrBuffer.indexOf("\n");
      }
    });
    child.on("error", (err) => {
      if (!exited) {
        exited = true;
        resolveExit();
        rejectDone(new Error(`Could not start Hermes (${this.#hermesBin}): ${err.message}`));
      }
    });
    child.on("close", (code) => {
      if (!exited) finish(code);
    });

    return {
      pid: child.pid,
      sessionId: () => sessionId,
      done,
      cancel: async () => {
        cancelRequested = true;
        if (exited) return;
        if (sessionId) {
          try {
            await this.interrupt(options.profile, sessionId);
          } catch {
            // The gateway could not be reached: fall through to stopping the CLI process.
          }
        }
        await Promise.race([exitPromise, sleep(8000)]);
        if (!exited) child.kill("SIGTERM");
        await Promise.race([exitPromise, sleep(5000)]);
        if (!exited) child.kill("SIGKILL");
      },
    };
  }

  /** Interrupt a live turn: attach to the profile's gateway, resume the session for its generation, interrupt it. */
  async interrupt(profile: string, sessionId: string, timeoutMs = 20_000): Promise<void> {
    const { stdout } = await execFileAsync(this.#hermesBin, ["-p", profile, "gateway", "attach", "--json"], {
      timeout: 30_000,
    });
    const attach = JSON.parse(stdout) as { url: string; protocols: string[] };
    await new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(attach.url, attach.protocols);
      const pending = new Map<number, (value: unknown) => void>();
      let nextId = 1;
      const call = (method: string, params: object) =>
        new Promise((res, rej) => {
          const id = nextId++;
          pending.set(id, res as (value: unknown) => void);
          ws.addEventListener("message", function onReply(event) {
            const message = JSON.parse(String(event.data));
            if (message.id === id) {
              ws.removeEventListener("message", onReply);
              if (message.error) rej(new Error(`${method}: ${message.error.message}`));
              else res(message.result);
            }
          });
          ws.send(JSON.stringify({ jsonrpc: "2.0", id, method, params }));
        });
      const timer = setTimeout(() => {
        ws.close();
        reject(new Error("Gateway interrupt timed out."));
      }, timeoutMs);
      ws.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("Gateway WebSocket connection failed."));
      });
      ws.addEventListener("open", () => {
        call("session.resume", { session_id: sessionId })
          .then((snapshot) => {
            const generation = (snapshot as { execution_generation?: number } | null)?.execution_generation;
            return call("session.interrupt", { session_id: sessionId, ...(generation != null ? { execution_generation: generation } : {}) });
          })
          .then(() => {
            clearTimeout(timer);
            // Stay attached briefly so the interrupt is acknowledged before the socket closes.
            setTimeout(() => {
              ws.close();
              resolve();
            }, 400);
          })
          .catch((err: Error) => {
            clearTimeout(timer);
            ws.close();
            reject(err);
          });
      });
    });
  }

  /** Which profile gateways are up, parsed from `hermes gateway list` (one line per profile). */
  async listGateways(): Promise<GatewayStatus[]> {
    const { stdout } = await execFileAsync(this.#hermesBin, ["gateway", "list"], { timeout: 30_000 });
    const statuses: GatewayStatus[] = [];
    for (const line of stdout.split("\n")) {
      const match = /^[^\w]*([\w-]+)\s*(?:\(current\))?\s*—\s*(?:PID\s+(\d+)|(.+))$/.exec(line.trim());
      if (!match) continue;
      statuses.push({ profile: match[1], running: Boolean(match[2]) });
    }
    return statuses;
  }
}
