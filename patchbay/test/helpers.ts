// Shared fixtures: a throwaway repository shaped like the real one, a scripted stand-in for
// Hermes, and instant versions of the render jobs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_SETTINGS, type Config } from "../server/config.ts";
import { Store } from "../server/db.ts";
import { Hub } from "../server/events.ts";
import { Engine } from "../server/engine.ts";
import type { AgentRunner, GatewayStatus, HermesEvent, HermesOutcome, RunHandle, RunOptions } from "../server/hermes.ts";
import type { JobContext, JobOutput } from "../server/jobs.ts";

export type FakeTurn = {
  /** The agent's final reply. */
  text?: string;
  exitCode?: number;
  events?: HermesEvent[];
  /** Side effects on the throwaway repository, run before the reply. */
  write?: (root: string) => void;
  /** Stay in flight until the test releases or cancels the handle. */
  hold?: boolean;
};

export class FakeHandle implements RunHandle {
  static count = 1;
  readonly pid = 4242;
  readonly session = `local-fake-${FakeHandle.count++}`;
  #release: (() => void) | null = null;
  #resolve: ((outcome: HermesOutcome) => void) | null = null;
  #cancelled = false;
  readonly done: Promise<HermesOutcome>;
  #options: RunOptions;
  #turn: FakeTurn;

  constructor(options: RunOptions, turn: FakeTurn) {
    this.#options = options;
    this.#turn = turn;
    this.done = new Promise((resolve) => {
      this.#resolve = resolve;
    });
    void this.start();
  }

  sessionId = () => this.session;

  async start() {
    this.#options.onEvent({ type: "init", session_id: this.session, model: "fake" });
    try {
      if (this.#turn.hold) await new Promise<void>((resolve) => (this.#release = resolve));
      if (this.#cancelled) return;
      this.#turn.write?.(this.#options.cwd);
      for (const event of this.#turn.events ?? []) this.#options.onEvent(event);
      this.#finish(this.#turn.exitCode ?? 0);
    } catch (error) {
      // Like a crashed agent process: the run ends as a failure instead of hanging.
      this.#finish(1, (error as Error).message);
    }
  }

  #finish(exitCode: number, error = "The agent run failed.") {
    this.#resolve?.({
      ok: exitCode === 0,
      cancelled: exitCode === 130,
      exitCode,
      sessionId: this.session,
      text: this.#turn.text ?? "",
      error: exitCode === 0 ? null : error,
      tokens: { input: 100, output: 20, cached: 60 },
      durationMs: 5,
    });
  }

  /** Let a held turn finish, as an agent would when it is done. */
  release() {
    this.#release?.();
  }

  async cancel() {
    if (this.#cancelled) return;
    this.#cancelled = true;
    this.#release?.();
    this.#finish(130);
  }
}

export class FakeRunner implements AgentRunner {
  calls: RunOptions[] = [];
  handles: FakeHandle[] = [];

  #script: (options: RunOptions, index: number) => FakeTurn;

  /** `script` decides what the agent does for each call. */
  constructor(script: (options: RunOptions, index: number) => FakeTurn) {
    this.#script = script;
  }

  run(options: RunOptions): RunHandle {
    this.calls.push(options);
    const handle = new FakeHandle(options, this.#script(options, this.calls.length - 1));
    this.handles.push(handle);
    return handle;
  }

  async listGateways(): Promise<GatewayStatus[]> {
    return ["orchestrator", "researcher", "builder", "critic"].map((profile) => ({ profile, running: true }));
  }

  /** The step an in-flight or finished call belonged to, from its thread name `patchbay:<ep>:<step>:a<n>`. */
  static stepOf(options: RunOptions) {
    return options.sessionName.split(":")[2];
  }
}

export const json = (value: unknown) => `\nHere is my report.\n\`\`\`json\n${JSON.stringify(value)}\n\`\`\`\n`;

export const SPEC = {
  status: "done",
  summary: "A tight episode on one mechanism.",
  title: "Why session cookies outlive your password",
  slug: "session-cookie-life",
  thesis: "A session cookie is a bearer token that skips the login step entirely.",
  audience: "Developers who use cookies but have never read the headers.",
  target_seconds: 480,
  chapters: [
    { id: "hook", chapter: "01 / SET-COOKIE", purpose: "Show the header", artifacts: ["wire dump"] },
    { id: "closing", chapter: "02 / SUMMARY & SOURCES", purpose: "Close and cite", artifacts: ["source list"] },
  ],
  signature_artifacts: ["wire dump"],
  repetition_check: "Differs from ep01 by focusing on lifetime.",
};

export const PITCHES = {
  status: "done",
  summary: "Four pitches.",
  pitches: [
    { title: "Harvest now, decrypt later", thesis: "Recorded ciphertext today is plaintext once a quantum computer arrives.", why_now: "NIST standards finalised", artifacts: ["TLS handshake"], sources: ["https://csrc.nist.gov/pubs/fips/203/final"], risk: "Abstract" },
    { title: "Passkey replay", thesis: "A passkey is bound to an origin, so phishing it fails.", why_now: "Chrome ships passkeys", artifacts: ["WebAuthn JSON"], sources: ["https://www.w3.org/TR/webauthn-2/"], risk: "Crowded topic" },
  ],
};

export function writeScript(root: string, epId: string) {
  fs.mkdirSync(path.join(root, "src/episodes", epId), { recursive: true });
  fs.mkdirSync(path.join(root, "build", epId), { recursive: true });
  fs.writeFileSync(
    path.join(root, "src/episodes", epId, "script.json"),
    JSON.stringify({
      id: epId,
      title: "T",
      voice: "af_heart",
      speed: 0.86,
      leadIn: 1,
      tail: 3,
      scenes: [
        { id: "hook", chapter: "01 / A", captions: [{ cue: "a", say: "One.", show: "One." }, { cue: "b", say: "Two.", show: "Two." }] },
        { id: "closing", chapter: "02 / B", captions: [{ cue: "c", say: "Three.", show: "Three." }] },
      ],
    }),
  );
  fs.writeFileSync(path.join(root, "build", epId, "sources.md"), "# Sources\n\n- https://example.org/spec — checked 2026-12-09\n");
}

export function registerComposition(root: string, epId: string) {
  fs.appendFileSync(path.join(root, "src/Root.tsx"), `\nexport const ${epId.toUpperCase()}: FC = () => <Composition id="${epId}" component={Explainer} />;\n`);
}

export const fakeJobs = {
  async voice_draft(ctx: JobContext): Promise<JobOutput> {
    return { cues: 3, human_cues: 0, tts_cues: 3, scenes: 2, duration: 100, narration: `public/audio/${ctx.epId}/narration.wav`, timeline: `src/episodes/${ctx.epId}/timeline.json`, captions: `build/${ctx.epId}/captions.srt`, vo_sheet: `build/${ctx.epId}/voiceover-script.md`, all_human: false };
  },
  async stills(ctx: JobContext): Promise<JobOutput> {
    return { typecheck: "pass", composition_id: ctx.compositionId, frames: [`out/stills/${ctx.epId}/p-1/t1.png`, `out/stills/${ctx.epId}/p-1/t2.png`], sheet: `out/stills/${ctx.epId}/p-1/sheet.png`, samples: [] };
  },
  async render(ctx: JobContext): Promise<JobOutput> {
    return { video: `out/${ctx.slug}.mp4`, srt: `out/${ctx.slug}.srt`, sheet: `out/verify/${ctx.epId}/p-1/sheet.png`, closing_frame: `out/verify/${ctx.epId}/p-1/closing-frame.png`, frames: [], title_frame: `out/${ctx.slug}-title-frame.png`, duration: 100, human_cues: 0, tts_cues: 3, cues: 3, verification: { pass: true, checks: [] } };
  },
};

export function tempRepo(): { root: string; dataDir: string; cleanup: () => void } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "patchbay-test-"));
  const root = path.join(dir, "repo");
  fs.mkdirSync(path.join(root, "src/episodes/ep01"), { recursive: true });
  fs.mkdirSync(path.join(root, "scripts"), { recursive: true });
  fs.mkdirSync(path.join(root, "build"), { recursive: true });
  fs.mkdirSync(path.join(root, "public/fonts"), { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), '{"name":"repo","private":true}\n');
  fs.writeFileSync(path.join(root, "src/Root.tsx"), 'export const Root: FC = () => <Composition id="Explainer" component={Explainer} />;\n');
  fs.writeFileSync(path.join(root, "src/episodes/ep01/script.json"), JSON.stringify({ id: "ep01", title: "Reference episode", scenes: [] }));
  fs.writeFileSync(path.join(root, "src/episodes/ep01/timeline.json"), JSON.stringify({ id: "ep01", fps: 30, duration: 50, scenes: [] }));
  return { root, dataDir: path.join(dir, "data"), cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

export function setup(script: (options: RunOptions, index: number) => FakeTurn, settings: Partial<typeof DEFAULT_SETTINGS> = {}) {
  const { root, dataDir, cleanup } = tempRepo();
  const cfg: Config = {
    root,
    dataDir,
    host: "127.0.0.1",
    port: 0,
    hermesBin: "hermes",
    settings: { ...DEFAULT_SETTINGS, ...settings, toolsets: { ...DEFAULT_SETTINGS.toolsets } },
    settingsPath: path.join(dataDir, "settings.json"),
  };
  const store = new Store(":memory:");
  const hub = new Hub();
  const runner = new FakeRunner(script);
  const engine = new Engine(cfg, store, hub, runner, () => Math.floor(Date.now() / 1000), fakeJobs as unknown as Record<string, (ctx: JobContext) => Promise<JobOutput>>);
  return { cfg, store, hub, runner, engine, cleanup };
}
