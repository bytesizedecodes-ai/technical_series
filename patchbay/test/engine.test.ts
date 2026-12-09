import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { Engine, voiceCoverage } from "../server/engine.ts";
import { Hub } from "../server/events.ts";
import { STEPS } from "../server/pipeline.ts";
import type { RunOptions } from "../server/hermes.ts";
import { FakeRunner, PITCHES, SPEC, json, registerComposition, setup, tempRepo, writeScript, type FakeTurn } from "./helpers.ts";

/** An agent that does everything right. */
const happy = (options: RunOptions): FakeTurn => {
  switch (FakeRunner.stepOf(options)) {
    case "spec":
      return { text: json(SPEC) };
    case "script":
      return { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "Script written and sources checked.", files: ["build/ep02/sources.md"] }) };
    case "script_review":
    case "scenes_review":
      return { text: json({ verdict: "pass", summary: "Solid work.", findings: [] }) };
    case "scenes":
      return { write: (root) => registerComposition(root, "ep02"), text: json({ status: "done", composition_id: "ep02", typecheck: "pass" }) };
    case "package":
      return {
        write: (root) => {
          fs.mkdirSync(path.join(root, "build/ep02/youtube"), { recursive: true });
          fs.writeFileSync(path.join(root, "build/ep02/youtube/package.md"), "# Package\n");
        },
        text: json({ status: "done", file: "build/ep02/youtube/package.md", recommended_title: "Session cookies outlive passwords" }),
      };
    default:
      throw new Error(`Unexpected step ${options.sessionName}`);
  }
};

const status = (engine: Engine, step: string) => engine.stepRow("ep02", step).status;

test("runs from a written brief to the final sign-off, stopping at every gate", async () => {
  const { engine, runner, cleanup } = setup(happy);
  try {
    engine.createEpisode({ brief: "Why a session cookie keeps you logged in" });
    await engine.idle();

    assert.equal(status(engine, "pitch"), "skipped", "a written brief skips the pitches");
    assert.equal(status(engine, "spec"), "done");
    assert.equal(engine.episode("ep02").title, SPEC.title);
    assert.equal(engine.episode("ep02").slug, "ep02-session-cookie-life", "output files are named <episode>-<slug>");
    assert.equal(status(engine, "brief"), "needs_human");
    assert.equal(engine.episode("ep02").status, "waiting");
    assert.equal(status(engine, "script"), "pending", "nothing starts before the brief is signed");

    engine.approve("ep02", "thesis is sharp");
    await engine.idle();
    assert.equal(status(engine, "script_signoff"), "needs_human", "the critic passed it straight to the operator");
    assert.equal(status(engine, "scenes"), "pending");

    engine.approve("ep02");
    await engine.idle();
    assert.equal(status(engine, "visuals_signoff"), "needs_human");
    for (const step of ["voice_draft", "scenes", "stills", "scenes_review"]) assert.equal(status(engine, step), "done", step);
    assert.equal(engine.episode("ep02").composition_id, "ep02");

    engine.approve("ep02", "voice is draft TTS, fine for now");
    await engine.idle();
    assert.equal(status(engine, "final_signoff"), "needs_human");
    assert.equal(status(engine, "render"), "done");
    assert.equal(status(engine, "package"), "done");

    engine.approve("ep02");
    await engine.idle();
    assert.equal(engine.episode("ep02").status, "approved");
    assert.equal(engine.episode("ep02").current_step, null);

    engine.markPublished("ep02", "https://youtube.com/watch?v=x");
    assert.equal(engine.episode("ep02").status, "published");

    // Every agent ran once, and only the profile that owns the step.
    assert.deepEqual(
      runner.calls.map((call) => `${call.profile}:${FakeRunner.stepOf(call)}`),
      ["orchestrator:spec", "researcher:script", "critic:script_review", "builder:scenes", "critic:scenes_review", "critic:package"],
    );
    assert.ok(runner.calls.every((call) => !call.toolsets.includes("kanban") && call.yolo), "kanban tools are never offered");

    const detail = engine.episodeDetail("ep02");
    const kinds = detail.artifacts.map((artifact) => artifact.path);
    for (const file of ["build/ep02/sources.md", "src/episodes/ep02/script.json", "out/ep02-session-cookie-life.mp4", "build/ep02/youtube/package.md"]) {
      assert.ok(kinds.includes(file), `artifact ${file}`);
    }
    assert.equal(detail.decisions.filter((decision) => decision.action === "approve").length, 4, "four sign-offs on record");
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("loops critic findings back to the implementer before showing them", async () => {
  let reviews = 0;
  const { engine, runner, cleanup } = setup((options) => {
    const step = FakeRunner.stepOf(options);
    if (step === "spec") return { text: json(SPEC) };
    if (step === "script") return { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "v1" }) };
    if (step === "script_review") {
      reviews += 1;
      return reviews === 1
        ? { text: json({ verdict: "changes_requested", summary: "One claim is unsourced.", findings: [{ severity: "major", where: "cue a", issue: "Unsourced version number", fix: "Cite the RFC" }] }) }
        : { text: json({ verdict: "pass", summary: "Fixed.", findings: [] }) };
    }
    throw new Error(`Unexpected step ${step}`);
  });
  try {
    engine.createEpisode({ brief: "Something worth explaining" });
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();

    assert.equal(status(engine, "script_signoff"), "needs_human", "the operator only sees the script once the critic passes it");
    assert.equal(status(engine, "script_review"), "done");
    assert.equal(engine.stepRow("ep02", "script").fix_rounds, 1);
    const scriptCalls = runner.calls.filter((call) => FakeRunner.stepOf(call) === "script");
    assert.equal(scriptCalls.length, 2, "the researcher got a second turn");
    assert.equal(scriptCalls[1].resume, true, "the second turn continues the same thread");
    assert.equal(scriptCalls[1].sessionName, scriptCalls[0].sessionName);
    assert.match(scriptCalls[1].prompt, /Unsourced version number.*Cite the RFC/s, "the critic's finding is in the prompt");
    assert.match(scriptCalls[1].prompt, /changes requested by the critic/);
    assert.ok(engine.activity().some((event) => event.type === "auto_fix"));
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("gives up on automatic fixes after the configured rounds and lists the findings", async () => {
  const { engine, cleanup } = setup(
    (options) => {
      const step = FakeRunner.stepOf(options);
      if (step === "spec") return { text: json(SPEC) };
      if (step === "script") return { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "v" }) };
      return { text: json({ verdict: "changes_requested", summary: "Still wrong.", findings: [{ severity: "blocker", where: "cue b", issue: "Contradicted by the RFC", fix: "Rewrite the cue" }] }) };
    },
    { maxFixRounds: 1 },
  );
  try {
    engine.createEpisode({ brief: "Explain it" });
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();
    assert.equal(status(engine, "script_signoff"), "needs_human");
    assert.equal(engine.stepRow("ep02", "script").fix_rounds, 1);
    const unresolved = engine.stepOutput("ep02", "script_review").unresolved as { issue: string }[] | undefined;
    assert.equal(unresolved?.length, 1);
    assert.equal(unresolved[0].issue, "Contradicted by the RFC");
    assert.ok(engine.activity().some((event) => event.type === "warning"));
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("sends the operator's notes back from a sign-off and re-runs the review", async () => {
  const { engine, runner, cleanup } = setup((options) => {
    const step = FakeRunner.stepOf(options);
    if (step === "spec") return { text: json(SPEC) };
    if (step === "script") return { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "script" }) };
    if (step === "script_review") return { text: json({ verdict: "pass", summary: "ok", findings: [] }) };
    throw new Error(`Unexpected step ${step}`);
  });
  try {
    engine.createEpisode({ brief: "Explain it" });
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();

    assert.throws(() => engine.requestChanges("ep02", "scenes", "note"), /cannot be revised/);
    assert.throws(() => engine.requestChanges("ep02", "script", "   "), /Describe what should change/);
    engine.requestChanges("ep02", "script", "Cue b is too long to say in one breath.");
    await engine.idle();

    assert.equal(status(engine, "script_signoff"), "needs_human", "it comes back to the same sign-off");
    const fix = runner.calls.filter((call) => FakeRunner.stepOf(call) === "script")[1]!;
    assert.equal(fix.resume, true);
    assert.match(fix.prompt, /too long to say in one breath/);
    assert.match(fix.prompt, /changes requested by the channel owner/);
    assert.equal(engine.stepOutput("ep02", "script_review").review?.verdict, "pass", "the critic looked again");
    assert.equal(engine.episodeDetail("ep02").decisions[0].action, "request_changes");
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("pitches topics, waits for a choice, then briefs the chosen one", async () => {
  const { engine, runner, cleanup } = setup((options) => {
    const step = FakeRunner.stepOf(options);
    if (step === "pitch") return { text: json(PITCHES) };
    if (step === "spec") return { text: json(SPEC) };
    throw new Error(`Unexpected step ${step}`);
  });
  try {
    engine.createEpisode({ seed: "post quantum cryptography for working developers" });
    await engine.idle();
    assert.equal(status(engine, "pitch"), "needs_human", "choosing a topic is the operator's call");
    assert.equal(status(engine, "spec"), "pending");
    assert.match(runner.calls[0].prompt, /post quantum cryptography/);
    assert.match(runner.calls[0].prompt, /Reference episode/, "the researcher is told what already exists");

    assert.throws(() => engine.selectPitch("ep02", 9), /does not exist/);
    engine.selectPitch("ep02", 1);
    assert.equal(engine.episode("ep02").title, "Passkey replay", "the chosen pitch names the episode until the brief is drafted");
    await engine.idle();
    assert.equal(status(engine, "brief"), "needs_human");
    assert.match(runner.calls[1]!.prompt, /Passkey replay/, "the orchestrator briefs the chosen pitch");
    assert.doesNotMatch(runner.calls[1]!.prompt, /Harvest now/, "and only that one");
    assert.equal(engine.episode("ep02").title, SPEC.title, "the drafted brief carries its own working title");
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("asks the same thread for new pitches, or takes the operator's own brief", async () => {
  let n = 0;
  const { engine, runner, cleanup } = setup((options) => {
    if (FakeRunner.stepOf(options) === "pitch") {
      n += 1;
      return { text: json({ ...PITCHES, pitches: [{ ...PITCHES.pitches[0], title: `Pitch round ${n}` }] }) };
    }
    return { text: json(SPEC) };
  });
  try {
    engine.createEpisode({ seed: "browser security" });
    await engine.idle();
    engine.newPitches("ep02", "Too abstract. Something with a packet capture.");
    await engine.idle();
    assert.equal(status(engine, "pitch"), "needs_human");
    assert.equal(runner.calls[1].resume, true, "the researcher keeps its context");
    assert.match(runner.calls[1].prompt, /packet capture/);
    assert.equal((engine.stepOutput("ep02", "pitch").pitches as { title: string }[])[0].title, "Pitch round 2");

    engine.writeOwnBrief("ep02", "How HttpOnly actually stops cookie theft");
    await engine.idle();
    assert.equal(status(engine, "brief"), "needs_human");
    assert.match(runner.calls[2].prompt, /How HttpOnly actually stops cookie theft/);
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("marks a failed run and resumes the same thread on retry", async () => {
  let scripts = 0;
  const { engine, runner, cleanup } = setup((options) => {
    const step = FakeRunner.stepOf(options);
    if (step === "spec") return { text: json(SPEC) };
    if (step === "script") {
      scripts += 1;
      return scripts === 1 ? { exitCode: 1, text: "" } : { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "second try" }) };
    }
    if (step === "script_review") return { text: json({ verdict: "pass", summary: "ok", findings: [] }) };
    throw new Error(`Unexpected step ${step}`);
  });
  try {
    engine.createEpisode({ brief: "Explain it" });
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();
    assert.equal(status(engine, "script"), "failed");
    assert.equal(engine.episode("ep02").status, "failed");
    assert.equal(status(engine, "script_review"), "pending", "nothing runs downstream of a failure");

    engine.retry("ep02", "The phoneme check timed out. Finish the sheet.");
    await engine.idle();
    assert.equal(status(engine, "script_signoff"), "needs_human");
    const retry = runner.calls.filter((call) => FakeRunner.stepOf(call) === "script")[1];
    assert.equal(retry.resume, true);
    assert.match(retry.prompt, /cut off/);
    assert.match(retry.prompt, /phoneme check timed out/);
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("cancels a running step", async () => {
  const { engine, runner, cleanup } = setup((options) => (FakeRunner.stepOf(options) === "spec" ? { hold: true, text: json(SPEC) } : { text: json(SPEC) }));
  try {
    engine.createEpisode({ brief: "Explain it" });
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.equal(status(engine, "spec"), "running");
    assert.equal(engine.listEpisodes()[0].active?.profile, "orchestrator");

    await engine.cancelEpisode("ep02");
    await engine.idle();
    assert.equal(status(engine, "spec"), "cancelled");
    assert.equal((await runner.handles[0]!.done).cancelled, true, "the stream ended as a cancel");
    assert.equal(engine.episode("ep02").status, "failed");
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("parks in-flight steps as interrupted after a restart", async () => {
  const { cfg, store, runner, cleanup } = setup((options) => ({ hold: true, text: json(SPEC) }));
  const first = new Engine(cfg, store, new Hub(), runner);
  first.createEpisode({ brief: "Explain it" });
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(first.stepRow("ep02", "spec").status, "running");

  // A new process over the same database: nothing is streaming any more.
  const second = new Engine(cfg, store, new Hub(), runner, undefined, {} as never);
  assert.equal(second.stepRow("ep02", "spec").status, "interrupted");
  assert.equal(second.episode("ep02").status, "failed");
  assert.equal(store.get("SELECT COUNT(*) AS n FROM runs WHERE status = 'running'")?.n, 0);
  assert.ok(second.activity().some((event) => event.type === "interrupted"));
  await first.shutdown();
  cleanup();
});

test("restarts from an earlier step and redoes everything after it", async () => {
  const { engine, cleanup } = setup(happy);
  try {
    engine.createEpisode({ brief: "Explain it" });
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();
    assert.equal(status(engine, "visuals_signoff"), "needs_human");

    engine.restart("ep02", "script", "New evidence changed the story");
    await engine.idle();
    assert.equal(status(engine, "script_signoff"), "needs_human", "the reworked script comes back for a fresh sign-off");
    assert.equal(status(engine, "scenes"), "pending", "later stages were cleared");
    assert.equal(status(engine, "visuals_signoff"), "pending");
    assert.equal(engine.episode("ep02").composition_id, "ep02", "the composition registration is remembered");
    assert.ok(engine.episodeDetail("ep02").decisions.some((decision) => decision.action === "restart"));
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("flags files changed outside the step's scope", async () => {
  const { engine, cleanup } = setup((options) => {
    const step = FakeRunner.stepOf(options);
    if (step === "spec") {
      return {
        write: (root) => {
          fs.mkdirSync(path.join(root, "build/ep02"), { recursive: true });
          fs.writeFileSync(path.join(root, "build/ep02/notes.md"), "scratch");
          fs.writeFileSync(path.join(root, "README.md"), "edited by mistake");
          fs.appendFileSync(path.join(root, "src/episodes/ep01/script.json"), "\n");
        },
        text: json(SPEC),
      };
    }
    throw new Error(`Unexpected step ${step}`);
  });
  try {
    engine.createEpisode({ brief: "Explain it" });
    await engine.idle();
    const output = engine.stepOutput("ep02", "spec");
    assert.deepEqual((output.changes as { out_of_scope: string[] }).out_of_scope.sort(), ["README.md", "build/ep02/notes.md", "src/episodes/ep01/script.json"].sort(), "the brief step may not write anything");
    assert.match(String((output.warnings as string[])[0]), /3 file\(s\) changed outside this step's scope/);
    assert.ok(engine.activity().some((event) => event.type === "warning"));
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("refuses a scene build whose composition is not registered", async () => {
  const { engine, cleanup } = setup((options) => {
    const step = FakeRunner.stepOf(options);
    if (step === "spec") return { text: json(SPEC) };
    if (step === "script") return { write: (root) => writeScript(root, "ep02"), text: json({ status: "done", summary: "s" }) };
    if (step === "script_review") return { text: json({ verdict: "pass", summary: "ok", findings: [] }) };
    if (step === "scenes") return { text: json({ status: "done", composition_id: "ep02" }) };
    throw new Error(`Unexpected step ${step}`);
  });
  try {
    engine.createEpisode({ brief: "Explain it" });
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();
    assert.equal(status(engine, "scenes"), "failed");
    assert.match(String(engine.stepRow("ep02", "scenes").error), /not registered in src\/Root.tsx/);
    assert.equal(status(engine, "stills"), "pending");
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("keeps draft episodes that already have files, and imports episodes found on disk", async () => {
  const { engine, cleanup } = setup(happy);
  try {
    const imported = engine.importExisting();
    assert.equal(imported, 1, "ep01 is already in the repository");
    const ep01 = engine.episode("ep01");
    assert.equal(ep01.origin, "imported");
    assert.equal(ep01.composition_id, "Explainer");
    assert.equal(engine.stepRow("ep01", "script").status, "skipped");
    assert.equal(engine.existingEpisodes("ep02").length, 1);
    engine.importExisting();
    assert.equal(engine.allEpisodes().length, 1, "importing twice does not duplicate");

    engine.createEpisode({ brief: "Explain it" });
    await engine.idle();
    engine.approve("ep02");
    await engine.idle();
    assert.throws(() => engine.deleteDraft("ep02"), /Archive it instead/);
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("a draft with no files can be deleted", async () => {
  const { engine, store, cleanup } = setup((options) => ({ hold: true, text: json(SPEC) }));
  try {
    engine.createEpisode({ brief: "Explain it" });
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.throws(() => engine.deleteDraft("ep02"), /Cancel the running step first/);
    await engine.cancelEpisode("ep02");
    await engine.idle();
    engine.deleteDraft("ep02");
    assert.equal(store.get("SELECT COUNT(*) AS n FROM runs")?.n, 0, "runs go with the draft");
    assert.equal(store.get("SELECT COUNT(*) AS n FROM trace")?.n, 0);
    assert.equal(engine.allEpisodes().length, 0);
  } finally {
    await engine.shutdown();
    cleanup();
  }
});

test("the pipeline is a line that ends with a sign-off, and every agent step names its scope", () => {
  const gates = STEPS.filter((step) => step.kind === "gate");
  assert.deepEqual(
    gates.map((gate) => gate.id),
    ["brief", "script_signoff", "visuals_signoff", "final_signoff"],
  );
  for (const gate of gates) {
    assert.ok(gate.checklist?.length, `${gate.id} says what to verify`);
    assert.ok(gate.fixTargets?.length, `${gate.id} says where changes go`);
    assert.ok(STEPS.some((step) => step.id === gate.target), `${gate.id} signs off a real step`);
  }
  assert.equal(STEPS[STEPS.length - 1].kind, "gate");
  for (const step of STEPS.filter((s) => s.kind === "agent")) assert.ok(step.profile && step.scope, `${step.id}`);
  const order = STEPS.map((step) => step.id);
  assert.ok(order.indexOf("scenes") < order.indexOf("stills") && order.indexOf("stills") < order.indexOf("scenes_review"), "the critic sees stills that Patchbay rendered");
});

test("voice coverage counts per-cue recordings and whole-scene takes", () => {
  const { root, cleanup } = tempRepo();
  try {
    writeScript(root, "ep09");
    assert.equal(voiceCoverage(root, "ep09")?.human_cues, 0);
    fs.mkdirSync(path.join(root, "voice/ep09"), { recursive: true });
    fs.writeFileSync(path.join(root, "voice/ep09/a.m4a"), "x");
    let coverage = voiceCoverage(root, "ep09")!;
    assert.deepEqual([coverage.cues, coverage.human_cues, coverage.missing], [3, 1, ["b", "c"]]);
    fs.writeFileSync(path.join(root, "voice/ep09/scene-closing.wav"), "x");
    coverage = voiceCoverage(root, "ep09")!;
    assert.deepEqual([coverage.human_cues, coverage.missing, coverage.complete], [2, ["b"], false]);
    assert.equal(voiceCoverage(root, "ep404"), null);
  } finally {
    cleanup();
  }
});

test("jobs can be re-run without an agent, and a re-rendered master returns to the final sign-off", async () => {
  const { engine, runner, cfg, cleanup } = setup(happy);
  const jobs = engine.jobRunner as Record<string, unknown>;
  const realStills = jobs.stills;
  try {
    engine.createEpisode({ brief: "x" });
    await engine.idle();
    assert.throws(() => engine.startRerun("ep02", ["render"]), /no script yet/);
    assert.throws(() => engine.startRerun("ep02", ["nonsense"]), /Nothing to re-run/);

    engine.approve("ep02");
    await engine.idle();
    assert.throws(() => engine.startRerun("ep02", ["voice_draft"]), /No recordings found/);
    fs.mkdirSync(path.join(cfg.root, "voice", "ep02"), { recursive: true });
    fs.writeFileSync(path.join(cfg.root, "voice", "ep02", "scene-hook.m4a"), "audio");
    assert.throws(() => engine.startRerun("ep02", ["stills"]), /scenes have not been built/);

    // To the visuals sign-off, then apply the recording: the narration first, then fresh frames.
    engine.approve("ep02");
    await engine.idle();
    assert.equal(status(engine, "visuals_signoff"), "needs_human");
    const calls = runner.calls.length;
    await engine.startRerun("ep02", ["voice_draft", "stills"]);
    assert.equal(runner.calls.length, calls, "no agent is involved");
    const detail = engine.episodeDetail("ep02");
    assert.deepEqual(
      detail.runs.slice(0, 2).map((run) => [run.step_id, run.kind, run.status]),
      [
        ["stills", "job", "completed"],
        ["voice_draft", "job", "completed"],
      ],
      "both jobs ran, in order",
    );
    assert.equal(engine.stepOutput("ep02", "voice_draft").run_id, detail.runs[1].id, "the pipeline step shows the latest narration build");
    assert.equal(engine.stepOutput("ep02", "stills").run_id, detail.runs[0].id, "and the latest review frames");
    assert.equal(status(engine, "voice_draft"), "done", "a re-run does not reopen the step");
    assert.equal(status(engine, "visuals_signoff"), "needs_human", "the sign-off waits where it was");
    assert.equal(detail.adhoc, null);

    // A failing job stops the chain there.
    jobs.stills = async () => {
      throw new Error("ffmpeg is unhappy");
    };
    await engine.startRerun("ep02", ["voice_draft", "stills", "render"]);
    assert.equal(engine.episodeDetail("ep02").runs[0].step_id, "stills", "the chain stopped at the failing job");
    assert.equal(engine.episodeDetail("ep02").runs[0].status, "failed");
    jobs.stills = realStills;

    // While a re-run is in flight, nothing else starts for the episode.
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const realVoice = jobs.voice_draft;
    jobs.voice_draft = async () => {
      await gate;
      return (realVoice as () => Promise<unknown>)();
    };
    const running = engine.startRerun("ep02", ["voice_draft"]);
    assert.equal(engine.episodeDetail("ep02").adhoc, "voice_draft", "the episode page can see what is running");
    assert.throws(() => engine.startRerun("ep02", ["voice_draft"]), /already running/);
    jobs.voice_draft = realVoice;
    release();
    await running;

    // To the master, sign it off, then re-render it: it comes back for a fresh sign-off.
    engine.approve("ep02");
    await engine.idle();
    assert.equal(status(engine, "final_signoff"), "needs_human");
    engine.approve("ep02");
    await engine.idle();
    assert.equal(engine.episode("ep02").status, "approved");
    const before = engine.stepOutput("ep02", "render").run_id;
    await engine.startRerun("ep02", ["voice_draft", "render"]);
    assert.equal(engine.episode("ep02").current_step, "final_signoff", "the final sign-off is open again");
    assert.equal(status(engine, "final_signoff"), "needs_human");
    assert.equal(engine.episode("ep02").status, "waiting");
    assert.notEqual(engine.stepOutput("ep02", "render").run_id, before, "the master on show is the new render");

    engine.approve("ep02");
    await engine.idle();
    assert.equal(engine.episode("ep02").status, "approved", "signed off a second time");
    engine.markPublished("ep02", "https://youtube.com/watch?v=x");
    assert.throws(() => engine.startRerun("ep02", ["render"]), /already on YouTube/);
    assert.throws(() => engine.restart("ep02", "scenes", ""), /on YouTube/);
    engine.importExisting();
    assert.throws(() => engine.startRerun("ep01", ["render"]), /before Patchbay/);
  } finally {
    cleanup();
  }
});

test("restarting at a gate puts the episode back at that sign-off without running anything", async () => {
  const { engine, cleanup } = setup(happy);
  try {
    const approve = async () => {
      engine.approve("ep02");
      await engine.idle();
    };
    engine.createEpisode({ brief: "x" });
    await engine.idle();
    await approve();
    await approve();
    await approve();
    assert.equal(status(engine, "final_signoff"), "needs_human");
    const runs = engine.episodeDetail("ep02").runs.length;

    engine.restart("ep02", "final_signoff", "look at it once more");
    await engine.idle();
    assert.equal(status(engine, "final_signoff"), "needs_human", "a gate has nothing to run: it waits");
    assert.equal(engine.episodeDetail("ep02").runs.length, runs, "so no run was started for it");
    assert.equal(engine.episode("ep02").status, "waiting");

    await approve();
    assert.equal(engine.episode("ep02").status, "approved");
  } finally {
    await engine.shutdown();
    cleanup();
  }
});
