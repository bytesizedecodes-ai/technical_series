// The pipeline engine. Patchbay owns the state machine: agents and jobs do one step each and
// report back, the critic's findings loop back automatically a bounded number of times, and no
// stage starts until the operator signs off the one before it.
import fs from "node:fs";
import path from "node:path";
import { episodePaths, type Config } from "./config.ts";
import { parse, type Store } from "./db.ts";
import type { Hub } from "./events.ts";
import type { AgentRunner, HermesEvent, HermesOutcome, RunHandle } from "./hermes.ts";
import { jobs as realJobs, readJson, readTimeline, type JobContext, type JobOutput } from "./jobs.ts";
import { LAST_STEP, ROLES, STAGES, nextStepId, scopeFor, stepDef, stepIndex, STEPS, type StepDef } from "./pipeline.ts";
import * as prompts from "./prompts.ts";
import * as scope from "./scopeGuard.ts";

export type EpisodeRow = {
  id: string;
  slug: string;
  title: string;
  seed: string | null;
  thesis: string | null;
  target_seconds: number | null;
  origin: string;
  status: string;
  current_step: string | null;
  spec_json: string | null;
  composition_id: string | null;
  duration: number | null;
  youtube_url: string | null;
  created_at: number;
  updated_at: number;
};

export type StepRow = {
  episode_id: string;
  id: string;
  status: string;
  attempt: number;
  fix_rounds: number;
  mode: string;
  input_json: string | null;
  output_json: string | null;
  report_json: string | null;
  error: string | null;
  started_at: number | null;
  ended_at: number | null;
  updated_at: number;
};

export type StepInput = { notes?: string[]; extra?: string; from?: "critic" | "operator"; selected_pitch?: prompts.Pitch; seed?: string; brief?: string };
export type StepOutput = Record<string, unknown> & { report?: prompts.DoneReport; review?: prompts.Review };

export class StepFailure extends Error {
  cancelled: boolean;
  constructor(message: string, options: { cancelled?: boolean } = {}) {
    super(message);
    this.cancelled = Boolean(options.cancelled);
  }
}

/** A step ends here and waits for the operator: a sign-off gate, or choosing one of the pitches. */
const HUMAN_WAITING = new Set(["needs_human"]);
/** Output files are named `<episode id>-<slug>.mp4`, as in out/ep01-session-cookie.mp4. */
const slugFor = (epId: string, slug: string) => `${epId}-${slug}`;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const AUDIO_EXTS = [".wav", ".m4a", ".mp3", ".aac", ".flac", ".ogg"];

export type VoiceCoverage = { cues: number; human_cues: number; scene_takes: string[]; recorded: string[]; missing: string[]; complete: boolean };

/** Which cues already have a human recording in `voice/<ep>/` (per cue, or a whole scene take). */
export function voiceCoverage(root: string, epId: string): VoiceCoverage | null {
  const script = readJson<{ scenes?: { id: string; captions: { cue: string }[] }[] }>(path.join(root, episodePaths(epId).script));
  if (!script?.scenes) return null;
  let files: string[] = [];
  try {
    files = fs.readdirSync(path.join(root, episodePaths(epId).voiceDir));
  } catch {
    files = [];
  }
  const has = (stem: string) => AUDIO_EXTS.some((ext) => files.includes(`${stem}${ext}`));
  const recorded: string[] = [];
  const missing: string[] = [];
  const sceneTakes: string[] = [];
  for (const scene of script.scenes) {
    if (has(`scene-${scene.id}`)) sceneTakes.push(`scene-${scene.id}`);
    for (const caption of scene.captions) {
      if (has(caption.cue) || has(`scene-${scene.id}`)) recorded.push(caption.cue);
      else missing.push(caption.cue);
    }
  }
  return { cues: recorded.length + missing.length, human_cues: recorded.length, scene_takes: sceneTakes, recorded, missing, complete: recorded.length > 0 && missing.length === 0 };
}

type AdhocJob = "voice_draft" | "stills" | "render";
const ADHOC_JOBS: AdhocJob[] = ["voice_draft", "stills", "render"];
const ADHOC_TEXT: Record<AdhocJob, { name: string; start: string; done: (output: Record<string, unknown>) => string }> = {
  voice_draft: { name: "Narration rebuild", start: "Rebuilding the narration from the voice recordings…", done: (o) => `Narration rebuilt: ${o.human_cues} human, ${o.tts_cues} draft TTS of ${o.cues} cues` },
  stills: { name: "Review frames", start: "Rendering a fresh review frame for every scene…", done: (o) => `Review frames rendered: ${Array.isArray(o.frames) ? o.frames.length : 0} scenes` },
  render: { name: "Render", start: "Rendering the master again…", done: (o) => `Master rendered again: ${o.video}` },
};

export type Inflight = { runId: number | null; kind: string; profile: string | null; startedAt: number; cancel: () => Promise<void> };

type RunSummary = Record<string, unknown> & { changes: scope.ChangeSet | null };

const publicRun = (key: string, run: Inflight) => ({ episode_id: key.split(":")[0], step: key.split(":")[1], run_id: run.runId, kind: run.kind, profile: run.profile, since: run.startedAt });

/** Which tracker stage a step belongs to. */
export const STAGE_OF: Record<string, string> = Object.fromEntries(STAGES.flatMap((stage) => stage.steps.map((step) => [step, stage.id])));

export class Engine {
  /** Running pipeline steps and ad-hoc jobs, keyed `<episode id>:<step id>`. */
  readonly inflight = new Map<string, Inflight>();
  readonly adhoc = new Map<string, { job: string; startedAt: number; runId: number }>();

  readonly cfg: Config;
  readonly store: Store;
  readonly hub: Hub;
  readonly runner: AgentRunner;
  readonly now: () => number;
  /** Pipeline jobs; tests substitute scripted ones instead of rendering for real. */
  readonly jobRunner: Record<string, (ctx: JobContext) => Promise<JobOutput>>;

  constructor(cfg: Config, store: Store, hub: Hub, runner: AgentRunner, now?: () => number, jobRunner?: Record<string, (ctx: JobContext) => Promise<JobOutput>>) {
    this.cfg = cfg;
    this.store = store;
    this.hub = hub;
    this.runner = runner;
    this.now = now ?? (() => Math.floor(Date.now() / 1000));
    this.jobRunner = jobRunner ?? realJobs;
    this.recover();
  }

  // ── Queries ─────────────────────────────────────────────────────────────────

  episode(id: string): EpisodeRow {
    const row = this.store.get("SELECT * FROM episodes WHERE id = ?", id) as EpisodeRow | undefined;
    if (!row) throw new Error(`Unknown episode: ${id}`);
    return row;
  }

  stepRow(epId: string, stepId: string): StepRow {
    const row = this.store.get("SELECT * FROM steps WHERE episode_id = ? AND id = ?", epId, stepId) as StepRow | undefined;
    if (!row) throw new Error(`Unknown step ${stepId} on ${epId}`);
    return row;
  }

  stepOutput(epId: string, stepId: string): StepOutput {
    return parse<StepOutput>(this.stepRow(epId, stepId).output_json, {});
  }

  stepInput(epId: string, stepId: string): StepInput {
    return parse<StepInput>(this.stepRow(epId, stepId).input_json, {});
  }

  allEpisodes(): EpisodeRow[] {
    return this.store.all("SELECT * FROM episodes ORDER BY created_at DESC, id DESC") as EpisodeRow[];
  }

  /** Every other episode the agents should know about: in the database, or simply present on disk. */
  existingEpisodes(excludeId?: string) {
    const known = new Map<string, { id: string; title: string; thesis: string | null }>();
    for (const ep of this.allEpisodes()) {
      if (ep.id !== excludeId && ep.status !== "archived") known.set(ep.id, { id: ep.id, title: ep.title, thesis: ep.thesis });
    }
    try {
      for (const id of fs.readdirSync(path.join(this.cfg.root, "src", "episodes"))) {
        if (!/^ep\d+$/.test(id) || id === excludeId || known.has(id)) continue;
        const script = readJson<{ title?: string }>(path.join(this.cfg.root, episodePaths(id).script));
        if (script) known.set(id, { id, title: String(script.title ?? id), thesis: null });
      }
    } catch {
      // No episodes directory yet.
    }
    return [...known.values()].sort((a, b) => a.id.localeCompare(b.id));
  }

  compositionId(ep: EpisodeRow): string {
    return ep.composition_id || (ep.id === "ep01" ? "Explainer" : ep.id);
  }

  /** Every episode with enough state to draw the list and its tracker. */
  listEpisodes() {
    return this.allEpisodes().map((ep) => {
      const steps = this.store.all("SELECT id, status FROM steps WHERE episode_id = ?", ep.id);
      const active = this.inflight.get(`${ep.id}:${ep.current_step}`);
      const adhoc = this.adhoc.get(ep.id);
      return {
        ...ep,
        spec: parse(ep.spec_json, null),
        stage: STAGE_OF[ep.current_step ?? ""] ?? null,
        steps: Object.fromEntries(steps.map((step) => [String(step.id), String(step.status)])),
        needs_human: steps.some((step) => HUMAN_WAITING.has(String(step.status))),
        active: active ? { kind: active.kind, profile: active.profile, since: active.startedAt } : adhoc ? { kind: adhoc.job, profile: null, since: adhoc.startedAt } : null,
        ...this.tokenUse("episode_id = ?", ep.id),
      };
    });
  }

  /** Tokens used, and the part of the input that was re-read from the provider's prompt cache. */
  private tokenUse(clause: string, ...params: unknown[]) {
    const row = this.store.get("SELECT COALESCE(SUM(tokens_in + tokens_out), 0) AS total, COALESCE(SUM(tokens_cached), 0) AS cached FROM runs WHERE " + clause, ...params);
    return { tokens: Number(row?.total ?? 0), tokens_cached: Number(row?.cached ?? 0) };
  }

  /** Everything the episode page needs in one round trip. */
  episodeDetail(id: string) {
    const ep = this.episode(id);
    const rows = this.store.all("SELECT * FROM steps WHERE episode_id = ?", id) as StepRow[];
    const byId = new Map(rows.map((row) => [row.id, row]));
    const steps = STEPS.map((def) => {
      const row = byId.get(def.id)!;
      return {
        ...row,
        input: parse<StepInput>(row.input_json, {}),
        output: parse<StepOutput>(row.output_json, {}),
        def: { kind: def.kind, label: def.label, title: def.title, profile: def.profile ?? null, target: def.target ?? null, checklist: def.checklist ?? [], fixTargets: def.fixTargets ?? [] },
      };
    });
    const runs = this.store
      .all("SELECT id, step_id, kind, profile, status, session_id, exit_code, error, tokens_in, tokens_out, tokens_cached, changes_json, started_at, ended_at FROM runs WHERE episode_id = ? ORDER BY id DESC LIMIT 40", id)
      .map((run): RunSummary => ({ ...run, changes: parse<scope.ChangeSet | null>(run.changes_json, null) }));
    const latest = runs[0] ?? null;
    return {
      episode: { ...ep, spec: parse(ep.spec_json, null) },
      steps,
      stage: STAGE_OF[ep.current_step ?? ""] ?? null,
      runs,
      latest_run: latest ? { ...latest, trace_count: Number(this.store.get("SELECT COUNT(*) AS n FROM trace WHERE run_id = ?", latest.id)?.n ?? 0) } : null,
      artifacts: this.store.all("SELECT * FROM artifacts WHERE episode_id = ? ORDER BY id DESC", id),
      decisions: this.store.all("SELECT * FROM decisions WHERE episode_id = ? ORDER BY id DESC LIMIT 50", id),
      events: this.store.all("SELECT * FROM events WHERE episode_id = ? ORDER BY id DESC LIMIT 40", id),
      ...this.tokenUse("episode_id = ?", id),
      voice: voiceCoverage(this.cfg.root, id),
      adhoc: this.adhoc.has(id) ? this.adhoc.get(id)!.job : null,
      inflight: [...this.inflight.entries()].filter(([key]) => key.startsWith(`${id}:`)).map(([key, run]) => publicRun(key, run)),
    };
  }

  /** A run's stream, oldest first. `data` is decoded so the browser gets the same shape as a live frame. */
  trace(runId: number, after = 0, limit = 600) {
    return this.store.all("SELECT seq, ts, type, data FROM trace WHERE run_id = ? AND seq > ? ORDER BY seq LIMIT ?", runId, after, limit).map((row) => ({ ...row, data: parse<unknown>(String(row.data), null) }));
  }

  /** One rack unit per Hermes profile: what it is doing now and how its last run went. */
  rack() {
    return Object.entries(ROLES).map(([profile, role]) => {
      const active = [...this.inflight.entries()].find(([, run]) => run.profile === profile);
      const last = this.store.get("SELECT episode_id, step_id, status, ended_at, error FROM runs WHERE profile = ? ORDER BY id DESC LIMIT 1", profile);
      return { profile, role, state: active ? "running" : "idle", active: active ? publicRun(active[0], active[1]) : null, last: last ?? null, ...this.tokenUse("profile = ?", profile) };
    });
  }

  activity(limit = 80) {
    return this.store.all("SELECT * FROM events ORDER BY id DESC LIMIT ?", limit);
  }

  // ── Episode lifecycle ────────────────────────────────────────────────────────

  /** ep01, ep02, …: one more than the highest id on disk or in the database. Ids are never reused. */
  nextEpisodeId(): string {
    let max = 0;
    try {
      for (const entry of fs.readdirSync(path.join(this.cfg.root, "src", "episodes"), { withFileTypes: true })) {
        const match = /^ep(\d+)$/.exec(entry.name);
        if (entry.isDirectory() && match) max = Math.max(max, Number(match[1]));
      }
    } catch {
      // No episodes directory yet.
    }
    for (const ep of this.store.all("SELECT id FROM episodes")) {
      const match = /^ep(\d+)$/.exec(String(ep.id));
      if (match) max = Math.max(max, Number(match[1]));
    }
    return `ep${String(max + 1).padStart(2, "0")}`;
  }

  /** Start an episode from a seed idea (the researcher pitches topics first) or a written brief (straight to the orchestrator). */
  createEpisode(input: { seed?: string; brief?: string; title?: string }): EpisodeRow {
    const id = this.nextEpisodeId();
    const seed = input.seed?.trim() || null;
    const brief = input.brief?.trim() || null;
    if (!seed && !brief) throw new Error("Give a seed idea or a brief to start an episode.");
    const start = brief ? "spec" : "pitch";
    const title = (input.title?.trim() || brief || seed || "").split("\n")[0].slice(0, 90);
    const now = this.now();
    this.store.txn(() => {
      this.store.run(
        "INSERT INTO episodes (id, slug, title, seed, target_seconds, origin, status, current_step, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'new', 'draft', ?, ?, ?)",
        id, slugFor(id, "untitled"), title, seed, 720, start, now, now,
      );
      for (const def of STEPS) {
        this.store.run(
          "INSERT INTO steps (episode_id, id, status, updated_at, input_json) VALUES (?, ?, ?, ?, ?)",
          id, def.id, def.id === start ? "ready" : def.id === "pitch" ? "skipped" : "pending", now, JSON.stringify({ seed, brief }),
        );
      }
    });
    this.emit("episode_created", id, "you", `Started ${id}: ${title}`, { start });
    this.kick();
    return this.episode(id);
  }

  /** Move the episode to `stepId` and reset everything from there on. */
  goTo(epId: string, stepId: string, options: { mode: "fresh" | "fix" | "resume"; notes?: string[]; extra?: string; from?: "critic" | "operator"; resetRounds?: boolean }) {
    const from = stepIndex(stepId);
    if (from < 0) throw new Error(`Unknown step: ${stepId}`);
    const now = this.now();
    this.store.txn(() => {
      for (const def of STEPS.slice(from)) {
        if (def.id === stepId) {
          // Keep the step's standing inputs (seed, brief, chosen pitch); only the notes are new.
          const { notes: _notes, extra: _extra, from: _from, ...standing } = this.stepInput(epId, stepId);
          this.setStep(epId, stepId, {
            // A gate has nothing to run: it waits for the operator as soon as the episode is on it.
            status: def.kind === "gate" ? "needs_human" : "ready",
            mode: options.mode,
            input_json: JSON.stringify({ ...standing, notes: options.notes ?? [], extra: options.extra ?? null, from: options.from ?? null }),
            output_json: null,
            report_json: null,
            error: null,
            started_at: null,
            ended_at: null,
            updated_at: now,
          });
        } else {
          this.setStep(epId, def.id, {
            status: "pending",
            mode: "fresh",
            input_json: null,
            output_json: null,
            report_json: null,
            error: null,
            started_at: null,
            ended_at: null,
            updated_at: now,
            ...(options.resetRounds ? { fix_rounds: 0 } : {}),
          });
        }
      }
      this.store.run("UPDATE episodes SET current_step = ?, updated_at = ? WHERE id = ?", stepId, now, epId);
    });
    this.refreshStatus(epId);
    this.emit("step", epId, "patchbay", `Moved to ${stepDef(stepId).title}`, { step: stepId, mode: options.mode });
    this.kick();
  }

  advance(epId: string, fromStepId: string) {
    const next = nextStepId(fromStepId);
    const now = this.now();
    if (!next) {
      this.store.run("UPDATE episodes SET current_step = NULL, status = 'approved', updated_at = ? WHERE id = ?", now, epId);
      this.emit("episode_approved", epId, "patchbay", "Master and package signed off. The film is ready to upload to YouTube Studio.", {});
      this.publishChange(epId);
      return;
    }
    const def = stepDef(next);
    this.store.run("UPDATE episodes SET current_step = ?, updated_at = ? WHERE id = ?", next, now, epId);
    if (def.kind === "gate") {
      this.setStep(epId, next, { status: "needs_human", updated_at: now });
      this.emit("needs_human", epId, "patchbay", `Waiting for your sign-off: ${def.label.replace("Sign-off: ", "")}`, { step: next });
    } else {
      this.setStep(epId, next, { status: "ready", updated_at: now });
    }
    this.refreshStatus(epId);
    this.kick();
  }

  private decide(epId: string, stepId: string, action: string, note: string | undefined | null, target?: string) {
    this.store.run("INSERT INTO decisions (ts, episode_id, step_id, action, target, note) VALUES (?, ?, ?, ?, ?, ?)", this.now(), epId, stepId, action, target ?? null, note?.trim() || null);
  }

  /** Require that the episode is waiting at the given kind of step, with nothing running. */
  private waitingAt(epId: string, kind: "gate" | "agent"): { ep: EpisodeRow; step: string } {
    const ep = this.episode(epId);
    const step = ep.current_step;
    if (!step || stepDef(step).kind !== kind || !HUMAN_WAITING.has(this.stepRow(epId, step).status)) {
      throw new Error(kind === "gate" ? "This episode is not waiting for a sign-off." : "This episode is not waiting for a choice here.");
    }
    return { ep, step };
  }

  /** The operator signs a stage off; the next one starts. */
  approve(epId: string, note?: unknown) {
    const { step } = this.waitingAt(epId, "gate");
    const comment = typeof note === "string" ? note.trim() : "";
    this.decide(epId, step, "approve", comment);
    this.setStep(epId, step, { status: "approved", ended_at: this.now() });
    this.emit("approved", epId, "you", `Signed off: ${stepDef(step).label.replace("Sign-off: ", "")}${comment ? ` — ${comment.slice(0, 160)}` : ""}`, { step });
    this.advance(epId, step);
  }

  /** The operator sends a signed-off stage back with notes. */
  requestChanges(epId: string, target: string, rawNote?: unknown) {
    const { step: gateId } = this.waitingAt(epId, "gate");
    const note = typeof rawNote === "string" ? rawNote.trim() : "";
    const fix = (stepDef(gateId).fixTargets ?? []).find((option) => option.step === target);
    if (!fix) throw new Error(`"${target}" cannot be revised from this sign-off.`);
    if (!note) throw new Error("Describe what should change before sending it back.");
    this.decide(epId, gateId, "request_changes", note, target);
    this.emit("request_changes", epId, "you", `${fix.label}: ${note.slice(0, 160)}`, { step: gateId, target });
    this.goTo(epId, target, { mode: "fix", notes: [note] });
  }

  /** Run the current step again after a failure; an agent thread resumes where it left off. */
  retry(epId: string, rawNote?: unknown) {
    const note = typeof rawNote === "string" ? rawNote.trim() : "";
    const ep = this.episode(epId);
    const step = ep.current_step;
    if (!step) throw new Error("This episode has no current step.");
    const row = this.stepRow(epId, step);
    if (!["failed", "cancelled", "interrupted"].includes(row.status)) throw new Error("Only a failed or cancelled step can be retried.");
    this.decide(epId, step, "retry", note || undefined);
    this.emit("retried", epId, "you", note ? `Retried with a note: ${note.slice(0, 160)}` : "Retried.", { step });
    this.goTo(epId, step, { mode: "resume", extra: note || undefined });
  }

  // ── Topic pitches ───────────────────────────────────────────────────────────

  private pitches(epId: string): prompts.Pitch[] {
    const pitches = this.stepOutput(epId, "pitch").pitches;
    return Array.isArray(pitches) ? (pitches as prompts.Pitch[]) : [];
  }

  /** The operator picks a topic; the orchestrator drafts the brief from it. */
  selectPitch(epId: string, index: number) {
    const { step } = this.waitingAt(epId, "agent");
    if (step !== "pitch") throw new Error("Topic pitches are not the current step.");
    const pitch = this.pitches(epId)[index];
    if (!pitch) throw new Error("That pitch does not exist.");
    this.store.run("UPDATE episodes SET title = ?, thesis = ?, updated_at = ? WHERE id = ?", pitch.title.slice(0, 120), pitch.thesis, this.now(), epId);
    this.store.run("UPDATE steps SET input_json = ? WHERE episode_id = ? AND id = 'spec'", JSON.stringify({ ...this.stepInput(epId, "spec"), selected_pitch: pitch, brief: null }), epId);
    this.setStep(epId, "pitch", { status: "done", ended_at: this.now() });
    this.decide(epId, "pitch", "select_pitch", pitch.title);
    this.emit("pitch_selected", epId, "you", `Topic chosen: ${pitch.title}`, { step: "pitch", index });
    this.goTo(epId, "spec", { mode: "fresh" });
  }

  /** None of the pitches will do: ask the same thread for different ones. */
  newPitches(epId: string, rawNote?: unknown) {
    const { step } = this.waitingAt(epId, "agent");
    const note = typeof rawNote === "string" ? rawNote.trim() : "";
    if (step !== "pitch") throw new Error("Topic pitches are not the current step.");
    if (!note) throw new Error("Say what the pitches got wrong or what to aim for instead.");
    this.decide(epId, "pitch", "new_pitches", note);
    this.emit("new_pitches", epId, "you", `Asked the researcher for new pitches: ${note.slice(0, 160)}`, { step: "pitch" });
    this.goTo(epId, "pitch", { mode: "fix", notes: [note] });
  }

  /** Skip the pitches and brief the episode in the operator's own words. */
  writeOwnBrief(epId: string, rawBrief?: unknown) {
    const { step } = this.waitingAt(epId, "agent");
    const brief = typeof rawBrief === "string" ? rawBrief.trim() : "";
    if (step !== "pitch") throw new Error("Topic pitches are not the current step.");
    if (!brief) throw new Error("Write the brief first.");
    this.store.run("UPDATE steps SET input_json = ? WHERE episode_id = ? AND id = 'spec'", JSON.stringify({ ...this.stepInput(epId, "spec"), selected_pitch: undefined, brief }), epId);
    this.store.run("UPDATE episodes SET title = ?, updated_at = ? WHERE id = ?", brief.split("\n")[0].slice(0, 90), this.now(), epId);
    this.setStep(epId, "pitch", { status: "done", ended_at: this.now() });
    this.decide(epId, "pitch", "own_brief", brief.slice(0, 500));
    this.emit("own_brief", epId, "you", "Wrote a brief instead of using a pitch", { step: "pitch" });
    this.goTo(epId, "spec", { mode: "fresh" });
  }

  /** Operator edits to the brief before it is signed off. */
  updateBrief(epId: string, patch: Record<string, unknown>) {
    const ep = this.episode(epId);
    if (!ep.current_step || !["spec", "brief"].includes(ep.current_step) || this.stepRow(epId, "spec").status === "running") {
      throw new Error("The brief can only be edited once it is drafted and before it is signed off.");
    }
    const current = parse<prompts.Spec>(ep.spec_json, prompts.parseSpec({ status: "done", summary: "", files: [], notes: [], open_questions: [] } as prompts.DoneReport, ep.title));
    const next: prompts.Spec = { ...current };
    if (typeof patch.title === "string" && patch.title.trim()) next.title = patch.title.trim().slice(0, 140);
    if (typeof patch.thesis === "string") next.thesis = patch.thesis.trim();
    if (typeof patch.audience === "string") next.audience = patch.audience.trim();
    if (patch.target_seconds != null) next.target_seconds = Math.min(3600, Math.max(60, Math.round(Number(patch.target_seconds) || current.target_seconds)));
    if (Array.isArray(patch.chapters)) {
      next.chapters = patch.chapters.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const c = item as Record<string, unknown>;
        const chapter = String(c.chapter ?? "").trim();
        return chapter ? [{ id: String(c.id ?? "").trim() || prompts.slugify(chapter.replace(/^\d+\s*\/\s*/, "")) || "scene", chapter, purpose: String(c.purpose ?? "").trim(), artifacts: Array.isArray(c.artifacts) ? c.artifacts.map(String) : [] }] : [];
      });
    }
    if (Array.isArray(patch.signature_artifacts)) next.signature_artifacts = patch.signature_artifacts.map(String).map((a) => a.trim()).filter(Boolean);
    if (typeof patch.repetition_check === "string") next.repetition_check = patch.repetition_check;
    const slug = prompts.slugify(String(patch.slug ?? next.slug));
    next.slug = slug || next.slug;
    this.store.run("UPDATE episodes SET title = ?, thesis = ?, target_seconds = ?, slug = ?, spec_json = ?, updated_at = ? WHERE id = ?", next.title, next.thesis, next.target_seconds, slugFor(epId, next.slug), JSON.stringify(next), this.now(), epId);
    // The record names what actually changed, not what the form happened to send.
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const changed: string[] = [];
    if (current.title !== next.title) changed.push("title");
    if (current.thesis !== next.thesis) changed.push("thesis");
    if (current.audience !== next.audience) changed.push("audience");
    if (current.target_seconds !== next.target_seconds) changed.push("target length");
    if (!same(current.chapters, next.chapters)) changed.push("chapters");
    if (!same(current.signature_artifacts, next.signature_artifacts)) changed.push("signature artifacts");
    if (current.repetition_check !== next.repetition_check) changed.push("repetition note");
    if (!same(current.slug, next.slug)) changed.push("slug");
    const note = changed.length ? `Brief edited: ${changed.join(", ")}` : "Brief saved without changes";
    this.decide(epId, ep.current_step, "edit_brief", note);
    this.emit("brief_edited", epId, "you", note, { step: ep.current_step });
  }

  // ── Later stages ────────────────────────────────────────────────────────────

  /** Run pipeline jobs again without any agent: re-merge the voiceover (and refresh the review frames), or re-render the master. */
  startRerun(epId: string, jobs: string[]): Promise<void> {
    const ep = this.episode(epId);
    const names = [...new Set(jobs)];
    if (!names.length || names.some((job) => !(ADHOC_JOBS as string[]).includes(job))) throw new Error("Nothing to re-run: choose the narration, the review frames or the master.");
    if (ep.origin === "imported") throw new Error("This episode was produced before Patchbay. Patchbay does not re-render it.");
    if (this.adhoc.has(epId) || this.runningKeys().some((key) => key.startsWith(`${epId}:`))) throw new Error("Something is already running for this episode.");
    if (!fs.existsSync(path.join(this.cfg.root, episodePaths(epId).script))) throw new Error("This episode has no script yet.");
    const scenesBuilt = this.stepRow(epId, "scenes").status === "done";
    if (names.some((job) => job !== "voice_draft") && !scenesBuilt) throw new Error("The scenes have not been built yet.");
    const coverage = voiceCoverage(this.cfg.root, epId);
    if (names.includes("voice_draft") && !coverage?.recorded.length) {
      throw new Error(`No recordings found in voice/${epId}/. Add them first: one file per cue named after the cue, or scene-<id> for a whole scene.`);
    }
    if (names.includes("render") && ep.status === "published") throw new Error("This episode is already on YouTube; re-rendering it would change a published film.");
    return this.runAdhoc(epId, names as AdhocJob[]).catch(() => undefined);
  }

  /** Rebuild the narration after new recordings land in the episode's voice folder. */
  rebuildNarration(epId: string): Promise<void> {
    return this.startRerun(epId, ["voice_draft"]);
  }

  /** Jobs re-run in order; each one updates its pipeline step's output, so the episode page shows the latest run. */
  private async runAdhoc(epId: string, jobs: AdhocJob[]) {
    for (const job of jobs) {
      const step = this.stepRow(epId, job);
      const runId = Number(this.store.run("INSERT INTO runs (episode_id, step_id, kind, status, started_at) VALUES (?, ?, 'job', 'running', ?)", epId, job, this.now()).lastInsertRowid);
      const controller = new AbortController();
      const key = `${epId}:${job}`;
      this.inflight.set(key, { runId, kind: "job", profile: null, startedAt: this.now(), cancel: async () => controller.abort() });
      this.adhoc.set(epId, { job, startedAt: this.now(), runId });
      this.emit("adhoc_start", epId, "patchbay", ADHOC_TEXT[job].start, { job });
      this.publishChange(epId);
      try {
        const runner = this.jobRunner[job];
        if (!runner) throw new StepFailure(`The ${job} job is not available.`);
        const output = await runner(this.jobContext(this.episode(epId), (line) => this.writeTrace(runId, epId, "log", { line }), controller.signal));
        this.store.run("UPDATE runs SET status = 'completed', ended_at = ?, report_json = ? WHERE id = ?", this.now(), JSON.stringify(output), runId);
        if (step.status === "done") this.setStep(epId, job, { output_json: JSON.stringify({ ...output, run_id: runId }), ended_at: this.now(), updated_at: this.now() });
        if (typeof output.duration === "number") this.store.run("UPDATE episodes SET duration = ?, updated_at = ? WHERE id = ?", output.duration, this.now(), epId);
        this.registerJobArtifacts(epId, job, runId, output);
        this.emit("adhoc_done", epId, "patchbay", ADHOC_TEXT[job].done(output), { job });
      } catch (error) {
        const cancelled = controller.signal.aborted || (error as Error).message === "Cancelled.";
        this.writeTrace(runId, epId, "log", { line: `${cancelled ? "CANCELLED" : "FAILED"}  ${String((error as Error).message).replace(/\s+/g, " ").slice(0, 600)}` });
        this.store.run("UPDATE runs SET status = ?, ended_at = ?, error = ? WHERE id = ?", cancelled ? "cancelled" : "failed", this.now(), String((error as Error).message).slice(0, 2000), runId);
        this.emit("adhoc_failed", epId, "patchbay", `${ADHOC_TEXT[job].name} ${cancelled ? "cancelled" : "failed"}: ${cancelled ? "" : (error as Error).message.split("\n")[0]}`, { job });
        return;
      } finally {
        this.inflight.delete(key);
        this.adhoc.delete(epId);
        this.publishChange(epId);
        this.kick();
      }
      // A re-rendered master is a new film: an episode that was already signed off goes back to the final sign-off.
      if (job === "render" && !this.episode(epId).current_step) this.reopenFinalGate(epId);
    }
  }

  private reopenFinalGate(epId: string) {
    const now = this.now();
    this.store.run("UPDATE episodes SET current_step = 'final_signoff', updated_at = ? WHERE id = ?", now, epId);
    this.setStep(epId, "final_signoff", { status: "needs_human", ended_at: null, updated_at: now });
    this.emit("needs_human", epId, "patchbay", "The master was rendered again and waits for your sign-off.", { step: "final_signoff" });
    this.refreshStatus(epId);
  }

  markPublished(epId: string, url: unknown) {
    const ep = this.episode(epId);
    if (ep.status !== "approved") throw new Error("Sign off the master before marking the episode as uploaded.");
    const clean = typeof url === "string" ? url.trim() : "";
    if (clean && !/^https?:\/\/\S+$/.test(clean)) throw new Error("The video URL must start with http:// or https://.");
    this.store.run("UPDATE episodes SET status = 'published', youtube_url = ?, updated_at = ? WHERE id = ?", clean || null, this.now(), epId);
    this.decide(epId, LAST_STEP, "published", clean);
    this.emit("published", epId, "you", clean ? `Marked as uploaded: ${clean}` : "Marked as uploaded.", {});
  }

  /** A draft can be deleted only while nothing has been written into its folders. */
  deleteDraft(epId: string) {
    const ep = this.episode(epId);
    if (ep.origin === "imported") throw new Error("Imported episodes are part of the repository and are not deleted from here.");
    if ([...this.inflight.keys()].some((key) => key.startsWith(`${epId}:`))) throw new Error("Cancel the running step first.");
    if (fs.existsSync(path.join(this.cfg.root, episodePaths(epId).script)) || fs.existsSync(path.join(this.cfg.root, "build", epId))) {
      throw new Error("Files for this episode already exist in the repository. Archive it instead.");
    }
    this.store.txn(() => {
      this.store.run("DELETE FROM trace WHERE run_id IN (SELECT id FROM runs WHERE episode_id = ?)", epId);
      for (const table of ["steps", "runs", "events", "decisions", "artifacts"]) this.store.run(`DELETE FROM ${table} WHERE episode_id = ?`, epId);
      this.store.run("DELETE FROM episodes WHERE id = ?", epId);
    });
    this.emit("episode_deleted", epId, "you", `Deleted draft ${epId}`, {});
    this.publishChange(epId);
  }

  archive(epId: string) {
    void this.cancelEpisode(epId);
    this.store.run("UPDATE episodes SET status = 'archived', updated_at = ? WHERE id = ?", this.now(), epId);
    this.emit("episode_archived", epId, "you", "Archived the episode.", {});
  }

  /** Send the episode back to an earlier step and redo everything from there. */
  restart(epId: string, stepId: string, rawReason?: unknown) {
    const reason = typeof rawReason === "string" ? rawReason.trim() : "";
    const ep = this.episode(epId);
    if (stepIndex(stepId) < 0) throw new Error(`Unknown step: ${stepId}`);
    // A later render would overwrite the master that is on YouTube.
    if (ep.status === "published") throw new Error("This episode is on YouTube, so its master stays as published. Start a new episode instead.");
    if ([...this.inflight.keys()].some((key) => key.startsWith(`${epId}:`))) throw new Error("Cancel the running step first.");
    this.decide(epId, stepId, "restart", reason);
    this.emit("restarted", epId, "you", `Back to ${stepDef(stepId).title}${reason ? ` — ${reason.slice(0, 160)}` : ""}`, { step: stepId });
    this.goTo(epId, stepId, { mode: "fresh", resetRounds: true });
  }

  async cancelEpisode(epId: string) {
    for (const [key, run] of this.inflight) if (key.startsWith(`${epId}:`)) await run.cancel();
  }

  /** Episodes already in the repository before Patchbay existed show up with their files. */
  importExisting(): number {
    let imported = 0;
    let dir: string[];
    try {
      dir = fs.readdirSync(path.join(this.cfg.root, "src", "episodes"));
    } catch {
      return 0;
    }
    for (const id of dir.sort()) {
      if (!/^ep\d+$/.test(id) || !fs.existsSync(path.join(this.cfg.root, episodePaths(id).script))) continue;
      if (this.store.get("SELECT 1 FROM episodes WHERE id = ?", id)) continue;
      const script = readJson<{ title?: string }>(path.join(this.cfg.root, episodePaths(id).script));
      const now = this.now();
      this.store.run(
        "INSERT INTO episodes (id, slug, title, origin, status, duration, composition_id, created_at, updated_at) VALUES (?, ?, ?, 'imported', 'imported', ?, ?, ?, ?)",
        id, this.importedSlug(id), String(script?.title ?? id), readTimeline(this.cfg.root, id)?.duration ?? null, id === "ep01" ? "Explainer" : id, now, now,
      );
      for (const def of STEPS) this.store.run("INSERT INTO steps (episode_id, id, status, updated_at) VALUES (?, ?, 'skipped', ?)", id, def.id, now);
      this.discoverImportedArtifacts(id);
      imported += 1;
    }
    return imported;
  }

  /** `out/ep01-session-cookie.mp4` makes the slug `ep01-session-cookie`. */
  private importedSlug(epId: string): string {
    try {
      const match = fs.readdirSync(path.join(this.cfg.root, "out")).find((name) => name.startsWith(`${epId}-`) && name.endsWith(".mp4"));
      if (match) return match.replace(/\.mp4$/, "");
    } catch {
      // No output directory.
    }
    return slugFor(epId, "untitled");
  }

  /** Anything on disk that belongs to an imported episode: outputs named after it, stills, sheets. */
  private discoverImportedArtifacts(epId: string) {
    const files = new Set<string>();
    const p = episodePaths(epId);
    for (const file of [p.script, p.timeline, p.sources, p.captions, p.voSheet, p.audio]) if (fs.existsSync(path.join(this.cfg.root, file))) files.add(file);
    const scan = (dir: string, pattern: RegExp) => {
      try {
        for (const name of fs.readdirSync(path.join(this.cfg.root, dir), { recursive: true })) {
          const rel = String(name).split(path.sep).join("/");
          if (pattern.test(rel)) files.add(`${dir}/${rel}`);
        }
      } catch {
        // Directory missing.
      }
    };
    scan("out", new RegExp(`^${epId}-[\\w-]+\\.(mp4|srt|png)$`));
    scan("out/stills", /^[\w-]+\.png$/);
    scan(`out/stills/${epId}`, /[\w./-]+\.png$/);
    for (const file of files) this.addArtifact(epId, "imported", null, file);
  }

  // ── Scheduling ───────────────────────────────────────────────────────────────

  /** After a restart: nothing Patchbay started is still streaming, so park those steps for a retry. */
  private recover() {
    const now = this.now();
    for (const step of this.store.all("SELECT episode_id, id FROM steps WHERE status = 'running'")) {
      const epId = String(step.episode_id);
      const stepId = String(step.id);
      this.setStep(epId, stepId, { status: "interrupted", error: "Patchbay restarted while this step was running. Retry resumes the same agent thread.", updated_at: now });
      this.emit("interrupted", epId, "patchbay", `Interrupted by a restart: ${stepDef(stepId).title}`, { step: stepId });
    }
    this.store.run("UPDATE runs SET status = 'interrupted', ended_at = COALESCE(ended_at, ?) WHERE status = 'running'", now);
    for (const ep of this.allEpisodes()) this.refreshStatus(ep.id);
  }

  /** Start every step that is ready, within the run limit. */
  kick() {
    let slots = this.cfg.settings.maxConcurrentRuns - this.inflight.size;
    for (const ep of this.allEpisodes()) {
      if (slots <= 0) break;
      if (ep.status === "archived" || !ep.current_step) continue;
      if (this.inflight.has(`${ep.id}:${ep.current_step}`) || this.adhoc.has(ep.id)) continue;
      if (this.stepRow(ep.id, ep.current_step).status !== "ready") continue;
      slots -= 1;
      void this.execute(ep.id, ep.current_step);
    }
  }

  private async execute(epId: string, stepId: string) {
    const key = `${epId}:${stepId}`;
    if (this.inflight.has(key)) return;
    const step = stepDef(stepId);
    const mode = this.stepRow(epId, stepId).mode as "fresh" | "fix" | "resume";
    this.setStep(epId, stepId, { status: "running", started_at: this.now(), error: null });
    this.refreshStatus(epId);
    try {
      const output = step.kind === "agent" ? await this.runAgent(epId, step, mode, key) : step.kind === "review" ? await this.runReview(epId, step, key) : await this.runJob(epId, step, key);
      if (this.stepRow(epId, stepId).status !== "running") return; // A restart moved the episode on meanwhile.
      await this.afterStep(epId, step, output);
    } catch (error) {
      const failure = error instanceof StepFailure ? error : new StepFailure((error as Error).message);
      if (this.stepRow(epId, stepId).status !== "running") return;
      this.setStep(epId, stepId, { status: failure.cancelled ? "cancelled" : "failed", error: failure.message.slice(0, 4000), ended_at: this.now() });
      this.emit(failure.cancelled ? "cancelled" : "failed", epId, "patchbay", `${step.title}: ${failure.message.split("\n")[0].slice(0, 200)}`, { step: stepId });
    } finally {
      this.inflight.delete(key);
      this.refreshStatus(epId);
      this.publishChange(epId);
      this.kick();
    }
  }

  private async runAgent(epId: string, step: StepDef, mode: "fresh" | "fix" | "resume", key: string): Promise<StepOutput> {
    const ep = this.episode(epId);
    const row = this.stepRow(epId, step.id);
    const input = parse<StepInput>(row.input_json, {});
    // A fix or a resume continues the thread that did the work; without one it is a fresh run.
    const lastRun = this.store.get("SELECT session_name FROM runs WHERE episode_id = ? AND step_id = ? AND session_name IS NOT NULL ORDER BY id DESC LIMIT 1", epId, step.id);
    const resumeFrom = mode === "fresh" ? null : (lastRun?.session_name as string | undefined) ?? null;
    const sessionName = resumeFrom ?? `patchbay:${epId}:${step.id}:a${row.attempt + 1}`;
    const promptText = resumeFrom
      ? prompts.buildFixPrompt({ step, epId, notes: input.notes ?? [], extra: input.extra, from: input.from === "critic" ? "critic" : "operator", interrupted: mode === "resume" })
      : prompts.buildPrompt(this.promptInput(step, ep));

    const runId = this.startRun(epId, step.id, resumeFrom ? `agent-${mode}` : "agent", step.profile ?? null, sessionName);
    this.emit("run_started", epId, step.profile ?? "agent", `${step.profile} started ${step.title}${resumeFrom ? ` (${mode})` : ""}`, { step: step.id, run_id: runId });
    const before = scope.snapshot(this.cfg.root);
    const handle = this.runner.run({
      profile: step.profile ?? "orchestrator",
      prompt: promptText,
      cwd: this.cfg.root,
      sessionName,
      resume: Boolean(resumeFrom),
      toolsets: this.cfg.settings.toolsets[step.profile ?? ""] ?? "file,terminal,skills",
      yolo: this.cfg.settings.yolo,
      promptDir: path.join(this.cfg.dataDir, "prompts"),
      onEvent: (event) => this.writeTrace(runId, epId, event.type === "init" ? "init" : event.type, event),
    });
    this.inflight.set(key, { runId, kind: "agent", profile: step.profile ?? null, startedAt: this.now(), cancel: () => handle.cancel() });
    this.publishChange(epId);
    const outcome = await this.awaitRun(handle);
    const changes = scope.diffSnapshots(before, scope.snapshot(this.cfg.root), scopeFor(step.id, epId));
    this.finishRun(runId, outcome, changes);
    if (!outcome.ok) throw new StepFailure(outcome.error ?? "The agent run failed.", { cancelled: outcome.cancelled });
    const report = prompts.parseDoneReport(outcome.text);
    this.store.run("UPDATE runs SET report_json = ? WHERE id = ?", JSON.stringify(report), runId);
    if (report.status === "blocked") {
      throw new StepFailure(`The ${step.profile} stopped and needs input:${report.open_questions.map((q) => `\n• ${q}`).join("") || `\n${report.summary}`}`);
    }
    if (!resumeFrom) this.setStep(epId, step.id, { attempt: row.attempt + 1 });
    const warnings = changes.out_of_scope.length ? [`${changes.out_of_scope.length} file(s) changed outside this step's scope: ${changes.out_of_scope.slice(0, 6).join(", ")}`] : [];
    return { report, run_id: runId, session_name: sessionName, session_id: outcome.sessionId, warnings, changes, pitches: report.pitches };
  }

  private async runReview(epId: string, step: StepDef, key: string): Promise<StepOutput> {
    const row = this.stepRow(epId, step.id);
    const stills = this.stepOutput(epId, "stills");
    const subject = step.id === "scenes_review" ? { stills: stills.frames ?? [], sheet: stills.sheet ?? null } : {};
    const promptText = prompts.buildReviewPrompt({ step, epId, subject, typecheck: stills.typecheck === "pass" ? "pass" : undefined });
    const sessionName = `patchbay:${epId}:${step.id}:a${row.attempt + 1}`;
    const runId = this.startRun(epId, step.id, "review", step.profile ?? null, sessionName);
    this.emit("run_started", epId, step.profile ?? "critic", `Critic reviewing ${stepDef(step.target ?? "").title}`, { step: step.id, run_id: runId });
    const before = scope.snapshot(this.cfg.root);
    const handle = this.runner.run({
      profile: step.profile ?? "critic",
      prompt: promptText,
      cwd: this.cfg.root,
      sessionName,
      resume: false,
      toolsets: this.cfg.settings.toolsets[step.profile ?? ""] ?? "file,terminal,vision",
      yolo: this.cfg.settings.yolo,
      promptDir: path.join(this.cfg.dataDir, "prompts"),
      onEvent: (event) => this.writeTrace(runId, epId, event.type === "init" ? "init" : event.type, event),
    });
    this.inflight.set(key, { runId, kind: "review", profile: step.profile ?? null, startedAt: this.now(), cancel: () => handle.cancel() });
    this.publishChange(epId);
    const outcome = await this.awaitRun(handle);
    // The critic must never write: any change at all is out of scope.
    const changes = scope.diffSnapshots(before, scope.snapshot(this.cfg.root), []);
    this.finishRun(runId, outcome, changes);
    if (!outcome.ok) throw new StepFailure(outcome.error ?? "The critic run failed.", { cancelled: outcome.cancelled });
    const review = prompts.parseReview(outcome.text);
    this.store.run("UPDATE runs SET report_json = ? WHERE id = ?", JSON.stringify(review), runId);
    this.setStep(epId, step.id, { attempt: row.attempt + 1 });
    const warnings = changes.out_of_scope.length ? [`The critic modified ${changes.out_of_scope.length} file(s), which it must never do: ${changes.out_of_scope.slice(0, 6).join(", ")}`] : [];
    return { review, run_id: runId, warnings, changes };
  }

  /** Wait for an agent run, stopping it if it exceeds the configured limit so a stuck run never holds a step forever. */
  private async awaitRun(handle: RunHandle): Promise<HermesOutcome> {
    let timedOut = false;
    const watchdog = setTimeout(() => {
      timedOut = true;
      void handle.cancel();
    }, this.cfg.settings.maxRunMinutes * 60_000);
    watchdog.unref();
    try {
      const outcome = await handle.done;
      if (timedOut) throw new StepFailure(`The run exceeded ${this.cfg.settings.maxRunMinutes} minutes and was stopped. Retry to resume the same agent thread.`, { cancelled: true });
      return outcome;
    } finally {
      clearTimeout(watchdog);
    }
  }

  private async runJob(epId: string, step: StepDef, key: string): Promise<JobOutput> {
    const ep = this.episode(epId);
    const job = this.jobRunner[step.id];
    if (!job) throw new StepFailure(`No job is defined for step ${step.id}.`);
    const runId = this.startRun(epId, step.id, "job", null, null);
    const controller = new AbortController();
    this.inflight.set(key, { runId, kind: "job", profile: null, startedAt: this.now(), cancel: async () => controller.abort() });
    this.emit("run_started", epId, "patchbay", `Running ${step.title}`, { step: step.id, run_id: runId });
    this.publishChange(epId);
    try {
      const output = await job(this.jobContext(ep, (line) => this.writeTrace(runId, epId, "log", { line }), controller.signal));
      this.store.run("UPDATE runs SET status = 'completed', ended_at = ?, report_json = ? WHERE id = ?", this.now(), JSON.stringify(output), runId);
      return { ...output, run_id: runId };
    } catch (error) {
      const cancelled = controller.signal.aborted || (error as Error).message === "Cancelled.";
      // The reason goes into the run log too, so it is read where the job's own output ended.
      this.writeTrace(runId, epId, "log", { line: `${cancelled ? "CANCELLED" : "FAILED"}  ${String((error as Error).message).replace(/\s+/g, " ").slice(0, 600)}` });
      this.store.run("UPDATE runs SET status = ?, ended_at = ?, error = ? WHERE id = ?", cancelled ? "cancelled" : "failed", this.now(), String((error as Error).message).slice(0, 3000), runId);
      throw new StepFailure((error as Error).message, { cancelled });
    }
  }

  /** What happens when a step finishes cleanly: store its output, then move on, loop back, or wait for the operator. */
  private async afterStep(epId: string, step: StepDef, output: StepOutput) {
    const warnings: string[] = [...((output.warnings as string[] | undefined) ?? [])];
    let stored = output;
    const p = episodePaths(epId);

    if (step.id === "spec" && output.report) {
      const spec = prompts.parseSpec(output.report, this.episode(epId).title);
      this.store.run("UPDATE episodes SET title = ?, thesis = ?, target_seconds = ?, slug = ?, spec_json = ?, updated_at = ? WHERE id = ?", spec.title, spec.thesis, spec.target_seconds, slugFor(epId, spec.slug), JSON.stringify(spec), this.now(), epId);
      if (!output.report.slug) warnings.push("The brief came without a slug, so one was derived from the title.");
    }
    if (step.id === "script") {
      if (!fs.existsSync(path.join(this.cfg.root, p.script))) throw new StepFailure("The researcher finished without writing script.json.");
      for (const file of [p.sources, p.script, p.voSheet]) if (fs.existsSync(path.join(this.cfg.root, file))) this.addArtifact(epId, step.id, Number(output.run_id), file);
    }
    if (step.id === "scenes") {
      const composition = String(output.report?.composition_id || epId);
      const rootTsx = fs.readFileSync(path.join(this.cfg.root, "src/Root.tsx"), "utf8");
      if (!rootTsx.includes(`id="${composition}"`)) throw new StepFailure(`Composition "${composition}" is not registered in src/Root.tsx.`);
      if (!rootTsx.includes('id="Explainer"')) warnings.push('src/Root.tsx no longer registers ep01 (id="Explainer").');
      this.store.run("UPDATE episodes SET composition_id = ? WHERE id = ?", composition, epId);
      stored = { ...output, composition_id: composition };
    }
    if (step.id === "package" && typeof output.report?.file === "string" && fs.existsSync(path.join(this.cfg.root, output.report.file))) {
      this.addArtifact(epId, step.id, Number(output.run_id), output.report.file);
    }
    if (step.kind === "job") this.registerJobArtifacts(epId, step.id, Number(output.run_id), output);
    if (typeof output.duration === "number") this.store.run("UPDATE episodes SET duration = ?, updated_at = ? WHERE id = ?", output.duration, this.now(), epId);

    // A review that sends work back loops to the implementer, up to the configured rounds.
    if (step.kind === "review") {
      const review = output.review!;
      const findings = prompts.actionable(review);
      if (review.verdict === "changes_requested" && findings.length) {
        const target = step.target!;
        const rounds = this.stepRow(epId, target).fix_rounds;
        if (rounds < this.cfg.settings.maxFixRounds) {
          this.setStep(epId, target, { fix_rounds: rounds + 1 });
          this.decide(epId, step.id, "auto_fix", prompts.notesFromFindings(findings).join("\n").slice(0, 2000), target);
          this.emit("auto_fix", epId, "patchbay", `Critic sent ${findings.length} finding(s) back to the ${stepDef(target).profile} (round ${rounds + 1} of ${this.cfg.settings.maxFixRounds})`, { step: step.id, target, findings });
          this.goTo(epId, target, { mode: "fix", notes: prompts.notesFromFindings(findings), from: "critic" });
          return;
        }
        warnings.push(`The critic still has ${findings.length} unresolved finding(s) after ${this.cfg.settings.maxFixRounds} fix round(s). They are listed for you at the sign-off.`);
        stored = { ...stored, unresolved: findings };
      } else if (review.findings.length) {
        stored = { ...stored, minor: review.findings };
      }
      if (review.images_viewed === false) stored = { ...stored, images_viewed: false };
    }

    this.store.run("UPDATE steps SET status = 'done', output_json = ?, report_json = ?, error = NULL, ended_at = ?, updated_at = ? WHERE episode_id = ? AND id = ?", JSON.stringify(stored), JSON.stringify(output.report ?? output.review ?? null), this.now(), this.now(), epId, step.id);
    if (warnings.length) this.emit("warning", epId, "patchbay", warnings.join(" | ").slice(0, 400), { step: step.id });
    this.emit("step_done", epId, step.profile ?? "patchbay", `${step.title} done`, { step: step.id });

    // The pitches are a choice, not a stage: wait for the operator to pick one.
    if (step.id === "pitch") {
      this.setStep(epId, step.id, { status: "needs_human", ended_at: this.now() });
      this.emit("needs_human", epId, "patchbay", "Choose a topic, write your own brief, or ask for new pitches.", { step: step.id });
      this.refreshStatus(epId);
      return;
    }
    this.advance(epId, step.id);
  }

  // ── Pieces shared by runs ────────────────────────────────────────────────────

  private promptInput(step: StepDef, ep: EpisodeRow): prompts.PromptInput {
    const specInput = this.stepInput(ep.id, "spec");
    return {
      step,
      epId: ep.id,
      epTitle: ep.title,
      seed: ep.seed,
      spec: parse<prompts.Spec | null>(ep.spec_json, null),
      selectedPitch: specInput.selected_pitch ?? null,
      brief: specInput.brief ?? null,
      episodes: this.existingEpisodes(ep.id),
      script: this.stepOutput(ep.id, "script").report ?? null,
      compositionId: this.compositionId(ep),
      render: this.stepOutput(ep.id, "render") as unknown as Record<string, unknown> | null,
    };
  }

  private jobContext(ep: EpisodeRow, log: (line: string) => void, signal: AbortSignal) {
    return { root: this.cfg.root, epId: ep.id, slug: ep.slug, compositionId: this.compositionId(ep), stamp: `${this.now().toString(36)}${String(process.pid % 1000).padStart(3, "0")}`, log, signal };
  }

  private startRun(epId: string, stepId: string, kind: string, profile: string | null, sessionName: string | null): number {
    return Number(this.store.run("INSERT INTO runs (episode_id, step_id, kind, profile, status, session_name, started_at) VALUES (?, ?, ?, ?, 'running', ?, ?)", epId, stepId, kind, profile, sessionName, this.now()).lastInsertRowid);
  }

  private finishRun(runId: number, outcome: { sessionId: string | null; exitCode: number | null; text: string; error: string | null; tokens: { input: number; output: number; cached?: number }; ok: boolean; cancelled: boolean }, changes: scope.ChangeSet) {
    this.store.run(
      "UPDATE runs SET status = ?, session_id = ?, exit_code = ?, final_text = ?, error = ?, tokens_in = ?, tokens_out = ?, tokens_cached = ?, changes_json = ?, ended_at = ? WHERE id = ?",
      outcome.ok ? "completed" : outcome.cancelled ? "cancelled" : "failed",
      outcome.sessionId,
      outcome.exitCode,
      outcome.text.slice(0, 200_000),
      outcome.error,
      outcome.tokens.input,
      outcome.tokens.output,
      Number(outcome.tokens.cached ?? 0),
      JSON.stringify(changes),
      this.now(),
      runId,
    );
  }

  private writeTrace(runId: number, epId: string, type: string, data: unknown) {
    const seq = Number(this.store.get("SELECT COALESCE(MAX(seq), 0) AS seq FROM trace WHERE run_id = ?", runId)?.seq ?? 0) + 1;
    const ts = this.now();
    this.store.run("INSERT INTO trace (run_id, seq, ts, type, data) VALUES (?, ?, ?, ?, ?)", runId, seq, ts, type, JSON.stringify(data));
    this.hub.publish({ type: "trace", episode_id: epId, run_id: runId, seq, event: type, data, ts });
  }

  kindOf(file: string): string {
    if (/\.(png|jpe?g|webp|gif)$/i.test(file)) return "image";
    if (/\.mp4$/i.test(file)) return "video";
    if (/\.(wav|m4a|mp3|aac|flac|ogg)$/i.test(file)) return "audio";
    if (/\.srt$/i.test(file)) return "captions";
    if (/\.json$/i.test(file)) return "data";
    if (/\.md$/i.test(file)) return "document";
    return "file";
  }

  addArtifact(epId: string, stepId: string, runId: number | null, file: string) {
    let size: number | null = null;
    let mtime: number | null = null;
    try {
      const stat = fs.statSync(path.join(this.cfg.root, file));
      size = stat.size;
      mtime = Math.floor(stat.mtimeMs / 1000);
    } catch {
      // Registered even if it vanished: the path is still part of the history.
    }
    this.store.run(
      "INSERT INTO artifacts (episode_id, step_id, run_id, kind, path, title, size, mtime, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(episode_id, step_id, path) DO UPDATE SET run_id = excluded.run_id, size = excluded.size, mtime = excluded.mtime, created_at = excluded.created_at",
      epId, stepId, runId, this.kindOf(file), file, path.basename(file), size, mtime, this.now(),
    );
  }

  private registerJobArtifacts(epId: string, stepId: string, runId: number, output: Record<string, unknown>) {
    const singles = ["narration", "timeline", "captions", "vo_sheet", "sheet", "closing_frame", "title_frame", "video", "srt"].map((key) => output[key]);
    for (const file of [...singles, ...(Array.isArray(output.frames) ? (output.frames as unknown[]) : [])]) {
      if (typeof file === "string" && file) this.addArtifact(epId, stepId, runId, file);
    }
  }

  private setStep(epId: string, stepId: string, patch: Record<string, unknown>) {
    const keys = Object.keys(patch);
    if (!keys.length) return;
    this.store.run(`UPDATE steps SET ${keys.map((key) => `${key} = ?`).join(", ")} WHERE episode_id = ? AND id = ?`, ...keys.map((key) => patch[key]), epId, stepId);
  }

  /** Derive the episode status from its current step so the two never disagree for long. */
  private refreshStatus(epId: string) {
    const ep = this.episode(epId);
    if (!ep.current_step) return;
    const row = this.stepRow(epId, ep.current_step);
    const status = HUMAN_WAITING.has(row.status) ? "waiting" : ["running", "ready"].includes(row.status) ? "running" : ["failed", "cancelled", "interrupted"].includes(row.status) ? "failed" : stepIndex(ep.current_step) <= stepIndex("brief") ? "draft" : "running";
    if (status !== ep.status) this.store.run("UPDATE episodes SET status = ?, updated_at = ? WHERE id = ?", status, this.now(), epId);
    this.publishChange(epId);
  }

  private emit(type: string, episodeId: string | null, actor: string, message: string, data: unknown) {
    const ts = this.now();
    this.store.run("INSERT INTO events (ts, episode_id, type, actor, message, data) VALUES (?, ?, ?, ?, ?, ?)", ts, episodeId, type, actor, message, data ? JSON.stringify(data) : null);
    this.hub.publish({ type: "event", episode_id: episodeId, event: { type, actor, message, ts, data: data ?? null } });
  }

  private publishChange(episodeId: string | null) {
    this.hub.publish({ type: "change", episode_id: episodeId });
  }

  private runningKeys(): string[] {
    return [...this.inflight.keys()];
  }

  /** Stop everything Patchbay started. Agent threads keep their context and can be resumed with Retry. */
  async shutdown() {
    for (const [, run] of this.inflight) await run.cancel();
  }

  /** Resolve once no run is in flight (tests and scripts). */
  async idle(timeoutMs = 600_000) {
    const deadline = Date.now() + timeoutMs;
    while (this.inflight.size > 0 && Date.now() < deadline) await sleep(25);
    await sleep(40);
  }
}
