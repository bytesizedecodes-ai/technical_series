// Narration builder: merges human voiceover recordings from voice/<ep>/
// (per-cue or per-scene) and falls back to local Kokoro-82M TTS for drafts.
//
//   node scripts/build-voice.mjs ep01            build narration + timeline + SRT + VO sheet
//   node scripts/build-voice.mjs ep01 --script   only export build/<ep>/voiceover-script.md
//   node scripts/build-voice.mjs ep01 --check    only print Kokoro phonemes (pronunciation check)
//
// Human voiceover drop-in folder: voice/<ep>/
//   Per-cue (tightest animation sync):   voice/<ep>/<cue>.m4a  (also .wav .mp3 .aac .flac .ogg)
//   Per-scene (one take per scene):      voice/<ep>/scene-<sceneId>.m4a
//
// Writes:
//   public/audio/<ep>/narration.wav      normalised (-16 LUFS, 48 kHz stereo) track
//   src/episodes/<ep>/timeline.json      start/end time of every caption and scene
//   build/<ep>/captions.srt              subtitles to upload to YouTube
//   build/<ep>/voiceover-script.md       clean reading sheet for recording human voiceover
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "@huggingface/transformers";
import { KokoroTTS, TextSplitterStream } from "kokoro-js";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const EP = process.argv[2] ?? "ep01";
const CHECK_ONLY = process.argv.includes("--check");
const SCRIPT_ONLY = process.argv.includes("--script");

// Keep the ~90 MB model outside node_modules, so reinstalling packages doesn't re-download it.
env.cacheDir = path.join(ROOT, "build/model-cache");

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
const FPS = 30;
const RATE = 24000; // internal working sample rate (final export is 48 kHz stereo)
const GAP = { caption: 0.35, scene: 0.9 }; // calm, unhurried silence between sentences / scenes
const SILENCE = 0.012; // samples below this count as silence when trimming edges
const EDGE_PAD = 0.05;
const AUDIO_EXTS = [".wav", ".m4a", ".mp3", ".aac", ".flac", ".ogg"];

const epDir = path.join(ROOT, "src/episodes", EP);
const script = JSON.parse(await fsp.readFile(path.join(epDir, "script.json"), "utf8"));
const SPEED = script.speed ?? 0.86;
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

/** Decode any user audio file (m4a/wav/mp3/...) into clean trimmed Float32 samples at RATE. */
const loadHumanAudio = (filePath) => {
  // Light high-pass filter removes desk/AC rumble without altering voice timbre.
  const raw = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      filePath,
      "-vn",
      "-af",
      "highpass=f=80",
      "-ac",
      "1",
      "-ar",
      String(RATE),
      "-f",
      "f32le",
      "-",
    ],
    { maxBuffer: 100 * 1024 * 1024 },
  );
  const samples = new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4));
  let a = 0;
  let b = samples.length;
  while (a < b && Math.abs(samples[a]) <= SILENCE) a++;
  while (b > a && Math.abs(samples[b - 1]) <= SILENCE) b--;
  const pad = Math.round(EDGE_PAD * RATE);
  const trimmed = new Float32Array(Math.max(1, b - a) + 2 * pad);
  if (b > a) trimmed.set(samples.subarray(a, b), pad);
  return trimmed;
};

/** Export a clean human reading sheet so the creator can record in Voice Memos / Audacity. */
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
    "- Pace tip: speak slightly slower than normal conversation (~140–155 wpm) and pause half a beat on dashes and colons.",
    "",
  ];
  for (const [si, scene] of script.scenes.entries()) {
    lines.push(`## ${si + 1}. ${scene.chapter}  (\`scene-${scene.id}.m4a\`)`);
    lines.push("");
    for (const cap of scene.captions) {
      lines.push(`- **\`${cap.cue}.m4a\`**: ${cap.show}`);
      if (cap.say !== cap.show) {
        lines.push(`  - *Pronunciation note:* ${cap.say}`);
      }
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
} else {
  let ttsInstance = null;
  const getTts = async () => {
    if (!ttsInstance) {
      ttsInstance = await KokoroTTS.from_pretrained(MODEL_ID, { dtype: "q8", device: "cpu" });
    }
    return ttsInstance;
  };

  const checkPhonemes = async () => {
    const tts = await getTts();
    for (const scene of script.scenes) {
      for (const cap of scene.captions) {
        // The splitter must be closed, otherwise the iterator waits for more text forever.
        const splitter = new TextSplitterStream();
        splitter.push(cap.say);
        splitter.close();
        let phonemes = "";
        for await (const part of tts.stream(splitter)) phonemes += (phonemes ? " | " : "") + part.phonemes;
        console.log(`${cap.cue}\n  text: ${cap.say}\n  say : ${phonemes}`);
      }
    }
  };

  const build = async () => {
    // One clip per caption, cached by text + voice + speed, so re-runs only redo what changed.
    const synthTts = async (text) => {
      const key = createHash("sha256").update(`${script.voice}|${SPEED}|${text}`).digest("hex").slice(0, 12);
      const file = path.join(buildDir, "chunks", `${key}.f32`);
      const cached = await fsp
        .readFile(file)
        .then((buf) => {
          // Raw float32 bytes. Node buffers may be unaligned slices of a pooled buffer, so copy first.
          const samples = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
          const seconds = samples.length / RATE;
          return buf.byteLength % 4 === 0 && seconds > 0.2 && seconds < 30 ? samples : null;
        })
        .catch(() => null);
      if (cached) return cached;

      const tts = await getTts();
      const { audio } = await tts.generate(text, { voice: script.voice, speed: SPEED });

      let a = 0;
      let b = audio.length;
      while (a < b && Math.abs(audio[a]) <= SILENCE) a++;
      while (b > a && Math.abs(audio[b - 1]) <= SILENCE) b--;
      const pad = Math.round(EDGE_PAD * RATE);
      const trimmed = new Float32Array(b - a + 2 * pad);
      trimmed.set(audio.subarray(a, b), pad);

      await fsp.mkdir(path.dirname(file), { recursive: true });
      await fsp.writeFile(file, Buffer.from(trimmed.buffer));
      return trimmed;
    };

    // Walk the script once: every clip's actual audio length decides what comes next.
    let t = script.leadIn;
    let humanCount = 0;
    let ttsCount = 0;
    const scenes = [];
    const pieces = [];

    for (const scene of script.scenes) {
      const captions = [];
      const start = scenes.length === 0 ? 0 : t - (scene.pre ?? 0);
      const sceneRec = findRecording(`scene-${scene.id}`);

      if (sceneRec) {
        // Single continuous human take for the whole scene: map cues proportionally by word count.
        const samples = loadHumanAudio(sceneRec);
        const totalDur = samples.length / RATE;
        pieces.push({ start: t, samples });
        const weights = scene.captions.map((c) => Math.max(1, c.show.trim().split(/\s+/).length));
        const weightSum = weights.reduce((a, b) => a + b, 0);
        let cursor = t;
        for (const [i, cap] of scene.captions.entries()) {
          const share = totalDur * (weights[i] / weightSum);
          captions.push({ cue: cap.cue, show: cap.show, start: round(cursor), end: round(cursor + share) });
          cursor += share;
          humanCount++;
        }
        console.log(`${scene.id.padEnd(11)} [HUMAN SCENE]   ${totalDur.toFixed(2)}s  ${path.basename(sceneRec)}`);
        t += totalDur;
      } else {
        for (const [i, cap] of scene.captions.entries()) {
          const cueRec = findRecording(cap.cue);
          const samples = cueRec ? loadHumanAudio(cueRec) : await synthTts(cap.say);
          const sourceTag = cueRec ? "HUMAN" : "TTS  ";
          if (cueRec) humanCount++;
          else ttsCount++;

          const dur = samples.length / RATE;
          captions.push({ cue: cap.cue, show: cap.show, start: round(t), end: round(t + dur) });
          pieces.push({ start: t, samples });
          const pause = i < scene.captions.length - 1 ? (cap.pause ?? GAP.caption) : 0;
          t += dur + pause;
          console.log(`${scene.id.padEnd(11)} ${cap.cue.padEnd(14)} [${sourceTag}] ${dur.toFixed(2)}s  ${cap.show}`);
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

    await fsp.mkdir(buildDir, { recursive: true });
    const raw = path.join(buildDir, "narration-raw.wav");
    const out = path.join(ROOT, "public", audioRel);
    writeWav(mix, RATE, raw);
    await fsp.mkdir(path.dirname(out), { recursive: true });
    // Speech-only track: normalise to -16 LUFS, 48 kHz stereo for YouTube upload.
    execFileSync("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-i",
      raw,
      "-af",
      "loudnorm=I=-16:TP=-1.5:LRA=11",
      "-ar",
      "48000",
      "-ac",
      "2",
      "-c:a",
      "pcm_s16le",
      out,
    ]);

    const srtTime = (s) => {
      const ms = Math.round(s * 1000);
      const p = (n, w = 2) => String(n).padStart(w, "0");
      return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
    };
    const all = scenes.flatMap((s) => s.captions);
    fs.writeFileSync(
      path.join(buildDir, "captions.srt"),
      all.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.show}\n`).join("\n"),
    );

    const timeline = { id: script.id, title: script.title, fps: FPS, audio: audioRel, duration, scenes };
    await fsp.writeFile(path.join(epDir, "timeline.json"), JSON.stringify(timeline, null, 2) + "\n");
    console.log(
      `\n${all.length} cues (${humanCount} human, ${ttsCount} TTS), ${scenes.length} scenes, ${duration.toFixed(1)}s -> ${path.relative(ROOT, out)}`,
    );
  };

  await (CHECK_ONLY ? checkPhonemes() : build());
}
