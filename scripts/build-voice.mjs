// Narration builder: speaks every cue with Qwen3-TTS 1.7B running locally through mlx-audio, in
// Suren's own cloned voice, and merges any real human recordings from voice/<ep>/ over it.
//
//   node scripts/build-voice.mjs ep03            build narration + timeline + SRT + VO sheet
//   node scripts/build-voice.mjs ep03 --script   only export build/<ep>/voiceover-script.md
//   node scripts/build-voice.mjs ep03 --check    only print what each cue will say (no synthesis)
//
// Voice reference (Suren's clone): voice/reference/suren-reference.wav with the exact transcript in
// suren-reference.txt. Missing either -> a clear error; the build never falls back to another voice.
//
// Human voiceover drop-in folder: voice/<ep>/
//   Per-cue (tightest animation sync):   voice/<ep>/<cue>.m4a  (also .wav .mp3 .aac .flac .ogg)
//   Per-scene (one take per scene):      voice/<ep>/scene-<sceneId>.m4a
// A human take always replaces the cloned voice for its cue or scene.
//
// Writes:
//   public/audio/<ep>/narration.wav      normalised (-16 LUFS, 48 kHz stereo) track
//   src/episodes/<ep>/timeline.json      start/end time of every caption and scene
//   build/<ep>/captions.srt              subtitles to upload to YouTube
//   build/<ep>/voiceover-script.md       clean reading sheet for recording human voiceover
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const EP = process.argv[2];
if (!EP) {
  console.error("Usage: npm run voice -- <ep>     e.g. npm run voice -- ep03");
  process.exit(1);
}
const CHECK_ONLY = process.argv.includes("--check");
const SCRIPT_ONLY = process.argv.includes("--script");

const FPS = 30;
const RATE = 24000; // internal working sample rate (final export is 48 kHz stereo)
const GAP = { caption: 0.35, scene: 0.9 }; // calm, unhurried silence between sentences / scenes
const SILENCE = 0.012; // samples below this count as silence when trimming edges
const EDGE_PAD = 0.05;
const AUDIO_EXTS = [".wav", ".m4a", ".mp3", ".aac", ".flac", ".ogg"];

const epDir = path.join(ROOT, "src/episodes", EP);
const script = JSON.parse(await fsp.readFile(path.join(epDir, "script.json"), "utf8"));
// The cloned voice speaks at its natural pace; `speed` in script.json applies only when set. It is a
// time-stretch laid over cached speech, so changing it re-times the narration without speaking again.
const SPEED = script.speed ?? 1;
const REF_AUDIO = path.join(ROOT, "voice/reference/suren-reference.wav");
const REF_TEXT = path.join(ROOT, "voice/reference/suren-reference.txt");
// Fingerprint of the reference audio, folded into the chunk cache key, so a new
// reference re-speaks every cue without the cache silently keeping the old voice.
let refTag = "no-reference";
const buildDir = path.join(ROOT, "build", EP);
const voiceDir = path.join(ROOT, "voice", EP);
const audioRel = `audio/${EP}/narration.wav`;

const round = (n) => Math.round(n * 1000) / 1000;

const findRecording = (stem) => {
  for (const ext of AUDIO_EXTS) {
    const candidate = path.join(voiceDir, `${stem}${ext}`);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
};

/** Decode any audio file (m4a/wav/mp3/...) into clean trimmed Float32 samples at RATE. */
const loadAudio = (filePath) => {
  // Light high-pass filter removes desk/AC rumble without altering voice timbre.
  const raw = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", filePath, "-vn", "-af", "highpass=f=80", "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-"],
    { maxBuffer: 100 * 1024 * 1024 },
  );
  return trimPad(new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4)));
};

/** Cut the silence off the edges and leave a 50 ms breather on each side. */
const trimPad = (samples) => {
  let a = 0;
  let b = samples.length;
  while (a < b && Math.abs(samples[a]) <= SILENCE) a++;
  while (b > a && Math.abs(samples[b - 1]) <= SILENCE) b--;
  const pad = Math.round(EDGE_PAD * RATE);
  const out = new Float32Array(Math.max(1, b - a) + 2 * pad);
  if (b > a) out.set(samples.subarray(a, b), pad);
  return out;
};

/** Time-stretch generated samples with ffmpeg's atempo when script.json asks for a pace of its own. */
const applySpeed = (samples) => {
  if (SPEED === 1) return samples;
  const tmp = path.join(buildDir, "speed-tmp.wav");
  writeWav(samples, RATE, tmp);
  const raw = execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmp, "-af", `atempo=${SPEED}`, "-f", "f32le", "-"], { maxBuffer: 100 * 1024 * 1024 });
  fs.rmSync(tmp, { force: true });
  return new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4));
};

/** A 16-bit PCM WAV writer, so the mix and the speed helper never need a temp file format. */
const writeWav = (samples, rate, file) => {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  }
  fs.writeFileSync(file, buf);
};

/** The reference recording and its exact transcript; the clone is only as good as these two files. */
const readReference = () => {
  if (!fs.existsSync(REF_AUDIO) || !fs.existsSync(REF_TEXT)) {
    console.error(`\nNo voice reference yet. Record about a minute of you reading naturally, then:`);
    console.error(`  mkdir -p voice/reference`);
    console.error(`  ffmpeg -i your-recording.m4a -ac 1 -ar 24000 -c:a pcm_s16le ${path.relative(ROOT, REF_AUDIO)}`);
    console.error(`  Write the exact words of the recording into ${path.relative(ROOT, REF_TEXT)}`);
    console.error(`Then run this script again.`);
    process.exit(1);
  }
  return { ref_audio: REF_AUDIO, ref_text: fs.readFileSync(REF_TEXT, "utf8").trim() };
};

/** Speaks the cues that are not cached yet: one model load, one batch, through tools/qwen-tts. */
const speakUncached = async (jobs, reference) => {
  if (!jobs.length) return;
  const uv = spawnSync("uv", ["--version"], { encoding: "utf8" });
  if (uv.error || uv.status !== 0) {
    console.error(`\n'uv' was not found. The narration engine needs it: brew install uv`);
    process.exit(1);
  }
  console.log(`Synthesizing ${jobs.length} cue${jobs.length === 1 ? "" : "s"} with Qwen3-TTS (first run downloads the model)…`);
  const jobsFile = path.join(buildDir, "chunks", "jobs.json");
  await fsp.mkdir(path.dirname(jobsFile), { recursive: true });
  await fsp.writeFile(jobsFile, JSON.stringify({ ...reference, jobs }, null, 2));
  const run = spawnSync("uv", ["run", "--project", path.join(ROOT, "tools/qwen-tts"), "python", path.join(ROOT, "tools/qwen-tts/batch.py"), jobsFile], {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "ignore", "pipe"],
  });
  if (run.stderr) process.stderr.write(run.stderr);
  if (run.status !== 0) {
    console.error(`\nThe narration engine failed (uv run --project tools/qwen-tts python batch.py, exit ${run.status}).`);
    process.exit(1);
  }
  for (const job of jobs) {
    if (!fs.existsSync(job.out)) throw new Error(`The engine wrote no file for ${JSON.stringify(job.text.slice(0, 40))}`);
    // The engine writes raw 24 kHz float32, and that is what the cache holds: trimming and pace
    // come later, per build (see cueChunk).
  }
};

/** Export a clean reading sheet so Suren can record any cue in Voice Memos when he prefers his own take. */
const exportVoiceoverSheet = async () => {
  await fsp.mkdir(buildDir, { recursive: true });
  const lines = [
    `# Voiceover Recording Sheet — ${script.title} (${EP})`,
    "",
    "## How to record & merge",
    `- Drop your recordings into \`voice/${EP}/\` (\`.m4a\`, \`.wav\`, \`.mp3\`, \`.aac\`, \`.flac\`, or \`.ogg\`).`,
    "- **Best animation sync (per cue):** save one short file per cue using the exact filename below (e.g. `login.m4a`).",
    "- **Fastest recording (per scene):** save one continuous take per scene as `scene-<id>.m4a` (e.g. `scene-hook.m4a`).",
    `- Then run \`npm run voice -- ${EP} && npm run render\` — ffmpeg cleans desk rumble, trims dead air, normalises to −16 LUFS, and re-syncs all scene animations automatically.`,
    "- Pace tip: the approved narration runs at about 160 words per minute — slower than your normal conversation; pause half a beat on dashes and colons.",
    `- Narration defaults to Suren's cloned voice (Qwen3-TTS, reference in voice/reference/); any recording in voice/${EP}/ replaces it cue by cue.`,
    "",
  ];
  for (const [si, scene] of script.scenes.entries()) {
    lines.push(`## ${si + 1}. ${scene.chapter}  (\`scene-${scene.id}.m4a\`)`);
    lines.push("");
    for (const cap of scene.captions) {
      lines.push(`- **\`${cap.cue}.m4a\`**: ${cap.show ?? cap.say}`);
      if (cap.say !== cap.show) lines.push(`  - *Pronunciation note:* ${cap.say}`);
    }
    lines.push("");
  }
  const sheetPath = path.join(buildDir, "voiceover-script.md");
  await fsp.writeFile(sheetPath, lines.join("\n"));
  console.log(`Voiceover sheet -> ${path.relative(ROOT, sheetPath)}`);
};

await exportVoiceoverSheet();
if (SCRIPT_ONLY) {
  process.exitCode = 0;
} else if (CHECK_ONLY) {
  console.log(`What the narration will say (voice: Suren's clone via Qwen3-TTS${SPEED === 1 ? "" : `, speed ${SPEED}`}):`);
  for (const scene of script.scenes) {
    for (const cap of scene.captions) {
      console.log(`  ${cap.cue.padEnd(14)} ${cap.say ?? cap.show}`);
    }
  }
} else {
  const hash = (key) => createHash("sha256").update(key).digest("hex").slice(0, 12);
  // The engine's own output for a line: keyed by voice and text only, never by speed.
  const rawPath = (text) => path.join(buildDir, "chunks", `${hash(`qwen3-1.7b|${refTag}|raw|${text}`)}.f32`);
  // Clips cached before pace was separated from the cache, keyed with the speed they were finished at.
  const oldPath = (text, speed) => path.join(buildDir, "chunks", `${hash(`qwen3-1.7b|${refTag}|${speed}|${text}`)}.f32`);

  const readChunk = async (file) =>
    fsp
      .readFile(file)
      .then((buf) => {
        const samples = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
        const seconds = samples.length / RATE;
        return buf.byteLength % 4 === 0 && seconds > 0.2 && seconds < 30 ? samples : null;
      })
      .catch(() => null);

  /** The finished clip for one cloned line at this script's pace; null until the engine has spoken it. */
  const cueChunk = async (text) => {
    const raw = await readChunk(rawPath(text));
    if (raw) return trimPad(applySpeed(raw));
    const finished = await readChunk(oldPath(text, SPEED));
    if (finished) return finished;
    // An older clip at natural pace is as good a starting point for the stretch as the raw output.
    const natural = SPEED === 1 ? null : await readChunk(oldPath(text, 1));
    return natural ? trimPad(applySpeed(natural)) : null;
  };

  const build = async () => {
    const reference = readReference();
    refTag = createHash("sha256").update(fs.readFileSync(REF_AUDIO)).digest("hex").slice(0, 12);

    // Phase 1: what the engine must speak (cache misses; human takes never reach it).
    const jobs = [];
    for (const scene of script.scenes) {
      if (findRecording(`scene-${scene.id}`)) continue;
      for (const cap of scene.captions) {
        if (findRecording(cap.cue)) continue;
        const text = cap.say ?? cap.show;
        if (await cueChunk(text)) continue;
        jobs.push({ text, out: rawPath(text) });
      }
    }

    await speakUncached(jobs, reference);

    // Phase 2: walk the script; every clip's actual audio length decides what comes next.
    let t = script.leadIn ?? 0;
    let humanCount = 0;
    let cloneCount = 0;
    const scenes = [];
    const pieces = [];

    for (const scene of script.scenes) {
      const captions = [];
      const start = scenes.length === 0 ? 0 : t - (scene.pre ?? 0);
      const sceneRec = findRecording(`scene-${scene.id}`);

      if (sceneRec) {
        // Single continuous human take for the whole scene: cues share it by word count.
        const samples = loadAudio(sceneRec);
        const totalDur = samples.length / RATE;
        pieces.push({ start: t, samples });
        const weights = scene.captions.map((c) => Math.max(1, (c.show ?? c.say).trim().split(/\s+/).length));
        const weightSum = weights.reduce((a, b) => a + b, 0);
        let cursor = t;
        for (const [i, cap] of scene.captions.entries()) {
          const share = totalDur * (weights[i] / weightSum);
          captions.push({ cue: cap.cue, show: cap.show ?? cap.say, start: round(cursor), end: round(cursor + share) });
          cursor += share;
          humanCount++;
        }
        console.log(`${scene.id.padEnd(11)} [HUMAN SCENE]   ${totalDur.toFixed(2)}s  ${path.basename(sceneRec)}`);
        t += totalDur;
      } else {
        for (const [i, cap] of scene.captions.entries()) {
          const cueRec = findRecording(cap.cue);
          const samples = cueRec ? loadAudio(cueRec) : await cueChunk(cap.say ?? cap.show);
          const sourceTag = cueRec ? "HUMAN" : "CLONE";
          if (cueRec) humanCount++;
          else cloneCount++;

          const dur = samples.length / RATE;
          captions.push({ cue: cap.cue, show: cap.show ?? cap.say, start: round(t), end: round(t + dur) });
          pieces.push({ start: t, samples });
          const pause = i < scene.captions.length - 1 ? (cap.pause ?? GAP.caption) : 0;
          t += dur + pause;
          console.log(`${scene.id.padEnd(11)} ${cap.cue.padEnd(14)} [${sourceTag}] ${dur.toFixed(2)}s  ${cap.show ?? cap.say}`);
        }
      }

      const end = t + (scene.hold ?? 0) + (scene.gap ?? GAP.scene);
      scenes.push({ id: scene.id, chapter: scene.chapter, start: round(start), end: round(end), captions });
      t = end;
    }
    const lastGap = script.scenes[script.scenes.length - 1]?.gap ?? GAP.scene;
    const duration = round(t - lastGap + script.tail);

    const mix = new Float32Array(Math.ceil(duration * RATE));
    for (const { start, samples } of pieces) mix.set(samples, Math.round(start * RATE));

    await fsp.mkdir(buildDir, { recursive: true });
    const raw = path.join(buildDir, "narration-raw.wav");
    const out = path.join(ROOT, "public", audioRel);
    writeWav(mix, RATE, raw);
    await fsp.mkdir(path.dirname(out), { recursive: true });
    // Speech-only track: normalise to -16 LUFS, 48 kHz stereo for YouTube upload.
    // loudnorm runs twice, the second time with the first pass's measurements: in one pass it stops about
    // 1.3 LU short of its target (the narration's peaks are tall, so it holds back). The result is then
    // measured and the last of the difference applied as plain gain behind a look-ahead limiter, which
    // lands the track on -16.0 within a tenth of a LU.
    const stderrOf = (args) => spawnSync("ffmpeg", ["-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 26 }).stderr;
    const first = JSON.parse(stderrOf(["-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).match(/\{[\s\S]*\}/)[0]);
    execFileSync("ffmpeg", [
      "-y", "-loglevel", "error", "-i", raw,
      "-af", `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${first.input_i}:measured_TP=${first.input_tp}:measured_LRA=${first.input_lra}:measured_thresh=${first.input_thresh}:offset=${first.target_offset}`,
      "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
      out,
    ]);
    const lufsOf = (file) => {
      const read = [...stderrOf(["-i", file, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]).matchAll(/\bI:\s+(-?[\d.]+) LUFS/g)];
      return read.length ? Number(read.at(-1)[1]) : NaN;
    };
    const trim = Number((-16 - lufsOf(out)).toFixed(2));
    if (Number.isFinite(trim) && Math.abs(trim) > 0.05) {
      const trimmed = `${out}.trim.wav`;
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", out, "-af", `volume=${trim}dB,alimiter=limit=0.794:attack=5:release=50:level=false`, "-c:a", "pcm_s16le", trimmed]);
      await fsp.rename(trimmed, out);
    }
    console.log(`narration normalised: ${lufsOf(out).toFixed(1)} LUFS integrated (two loudnorm passes, then ${trim >= 0 ? "+" : ""}${trim} dB)`);

    const srtTime = (s) => {
      const ms = Math.round(s * 1000);
      const p = (n, w = 2) => String(n).padStart(w, "0");
      return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
    };
    const all = scenes.flatMap((s) => s.captions);
    fs.writeFileSync(
      path.join(buildDir, "captions.srt"),
      all.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.show ?? c.say}\n`).join("\n"),
    );

    const timeline = { id: script.id, title: script.title, fps: FPS, audio: audioRel, duration, scenes };
    await fsp.writeFile(path.join(epDir, "timeline.json"), JSON.stringify(timeline, null, 2) + "\n");
    console.log(
      `\n${all.length} cues (${humanCount} human, ${cloneCount} cloned), ${scenes.length} scenes, ${duration.toFixed(1)}s -> ${path.relative(ROOT, out)}`,
    );
  };

  await build();
}
