import { prog } from "../../../anim";
import { ArtName, Caption, Pic, pictureRow } from "../../../components/Art";
import { Takeaway } from "../../../components/Blocks";
import { Window } from "../../../components/Code";
import { Arrow } from "../../../components/Diagram";
import { FILL, Screen, Show, heading, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { BYTES, CMD, DUMP, OUT, QUOTE, RECORDED } from "../wire";
import { AT, CommandLine, Dump, Gloss, Step } from "../parts";
import { said } from "../timing";

// 03 / FIRST NAMES — the words, each on the picture it names, then the question the key answers.
// A · A · B · A · C · A · A · B. The bytes, the command and the quoted definitions are the recorded ones.

/** What the three runs of the locked file are, in its own bytes. */
const RUNS = [
  { word: 15, tone: "info", icon: "tag", bytes: "BYTES 0–7", what: "A LABEL THE TOOL WRITES" },
  { word: 22, tone: "info", icon: "dice", bytes: "BYTES 8–15", what: "A FRESH RANDOM VALUE" },
  { word: 26, tone: "success", icon: "lock", bytes: `BYTES 16–${BYTES.noteEnc - 1}`, what: "THE LOCKED SENTENCE" },
] as const;

/** The jobs the glossaries give cryptography; the first is this episode. */
const JOBS: { icon: ArtName; what: string }[] = [
  { icon: "lock", what: "HIDING WHAT DATA MEANS" },
  { icon: "magnifier", what: "PREVENTING AN UNDETECTED CHANGE" },
  { icon: "shield", what: "PREVENTING AN UNAUTHORIZED USE" },
];

const pair = pictureRow(2, 380, 560);
const trio = pictureRow(3, 320, 384);
const BYTES_LABEL = { ...text(24, C.muted, 600), letterSpacing: "0.06em" };

export const NamesScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const step = at("encryption");
  const read = at("read-like");
  const honest = at("label");
  const craft = at("craft");
  const jobs = at("other-jobs");
  const first = w("other-jobs", 18);

  return (
    <>
      {/* Plaintext: the file before the lock */}
      <Show t={t} from={at("plaintext")} out={at("ciphertext")} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Before the lock: plaintext" />
        <Pic t={t} from={at("plaintext")} name="file" x={140} y={250} size={500} />
        <div style={{ position: "absolute", left: 90, top: 780, width: 600, textAlign: "center", ...mono(40, C.navy, 500) }}>{OUT.sentence}</div>
        <Caption x={90} top={744} width={600} tone="muted">
          note.txt · {BYTES.noteTxt} BYTES
        </Caption>
        <Pic t={t} from={w("plaintext", 13)} name="eye" tone="info" x={860} y={250} size={240} />
        <Show t={t} from={w("plaintext", 13)} dist={0} style={FILL}>
          <Caption x={820} top={510} width={320} tone="info">
            ANYONE CAN READ IT
          </Caption>
        </Show>
        <Show t={t} from={w("plaintext", 20)} style={{ position: "absolute", left: 1220, top: 270, width: 604 }}>
          <div style={heading(88)}>PLAINTEXT</div>
          <Gloss quote={QUOTE.plaintext} style={{ marginTop: 30 }} />
        </Show>
      </Show>

      {/* Ciphertext: the file after it */}
      <Show t={t} from={at("ciphertext")} out={step} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="After the lock: ciphertext" />
        <Pic t={t} from={at("ciphertext")} name="cipher" x={140} y={250} size={500} />
        <div style={{ position: "absolute", left: 90, top: 800, width: 600, textAlign: "center", ...mono(40, C.navy, 500) }}>{BYTES.noteEnc} bytes</div>
        <Caption x={90} top={764} width={600} tone="muted">
          note.enc
        </Caption>
        <Pic t={t} from={w("ciphertext", 9)} name="eye" tone="muted" x={860} y={250} size={240} />
        <Pic t={t} from={w("ciphertext", 9) + 0.3} name="ban" tone="warning" x={860} y={250} size={240} />
        <Show t={t} from={w("ciphertext", 9)} dist={0} style={FILL}>
          <Caption x={820} top={510} width={320} tone="warning">
            CANNOT BE READ
          </Caption>
        </Show>
        <Show t={t} from={w("ciphertext", 16)} style={{ position: "absolute", left: 1220, top: 270, width: 604 }}>
          <div style={heading(88)}>CIPHERTEXT</div>
          <Gloss quote={QUOTE.ciphertext} style={{ marginTop: 30 }} />
        </Show>
      </Show>

      {/* Encryption: the step from one file to the other */}
      <Show t={t} from={step} out={read} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Encryption turns plaintext into ciphertext" />
        <Pic t={t} from={step} name="file" x={pair.lefts[0]} y={400} size={380} />
        <Step t={t} from={w("encryption", 3)} x1={720} x2={1280} y={590} label="ENCRYPTION" icon="lock" tone="info" />
        <Pic t={t} from={w("encryption", 3) + 0.6} name="cipher" x={pair.lefts[1]} y={400} size={380} />
        <Show t={t} from={step + 0.3} dist={0} style={FILL}>
          <Caption x={pair.lefts[0] - 80} top={800} width={540} tone="muted">
            PLAINTEXT · note.txt
          </Caption>
        </Show>
        <Show t={t} from={w("encryption", 3) + 0.6} dist={0} style={FILL}>
          <Caption x={pair.lefts[1] - 80} top={800} width={540} tone="muted">
            CIPHERTEXT · note.enc
          </Caption>
        </Show>
        <Show t={t} from={w("encryption", 11)} style={{ position: "absolute", left: 360, top: 860, width: 1200 }}>
          <Gloss quote={QUOTE.encryption} />
        </Show>
      </Show>

      {/* The three words as the glossary defines them */}
      <Show t={t} from={read} out={honest} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Each word says exactly what happened" />
        <Pic t={t} from={read} name="file" x={pair.lefts[0]} y={330} size={380} />
        <Step t={t} from={read + 0.75} x1={720} x2={1280} y={520} label="ENCRYPTION" icon="lock" tone="info" />
        <Pic t={t} from={read} name="cipher" x={pair.lefts[1]} y={330} size={380} />
        <Show t={t} from={read + 0.3} dist={0} style={FILL}>
          <Caption x={pair.lefts[0] - 80} top={730} width={540} tone="muted">
            PLAINTEXT
          </Caption>
        </Show>
        <Show t={t} from={read + 1.2} dist={0} style={FILL}>
          <Caption x={pair.lefts[1] - 80} top={730} width={540} tone="muted">
            CIPHERTEXT
          </Caption>
        </Show>
        <Show t={t} from={w("read-like", 10)} style={{ position: "absolute", left: 260, top: 820, width: 1400 }}>
          <Takeaway size={38}>
            The text file was <span style={{ color: C.accentInk }}>encrypted</span>, so the new file is{" "}
            <span style={{ color: C.accentInk }}>ciphertext</span>.
          </Takeaway>
        </Show>
      </Show>

      {/* One honest detail: what the first sixteen bytes are */}
      <Show t={t} from={honest} out={craft} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The first sixteen bytes are not the sentence" />
        <div style={{ position: "absolute", left: 96, top: 290, width: 1160 }}>
          <Dump
            t={t}
            title="note.enc"
            meta={`${BYTES.noteEnc} BYTES · RECORDED ${RECORDED.stamp}`}
            lines={DUMP.noteEnc}
            size={24}
            cuts={[{ line: 0, after: 8, at: w("label", 22) }]}
            marks={[
              { line: 0, from: 0, to: 16, at: w("label", 6), tone: "info" },
              { line: 1, from: 0, to: 16, at: w("label", 26), tone: "success" },
              { line: 2, from: 0, to: 16, at: w("label", 26), tone: "success" },
            ]}
          />
        </div>
        {RUNS.map((run, i) => (
          <div key={run.bytes} style={FILL}>
            <Pic t={t} from={w("label", run.word)} name={run.icon} x={1320} y={300 + i * 190} size={130} tone={run.tone} />
            <Show t={t} from={w("label", run.word)} dist={0} style={{ position: "absolute", left: 1480, top: 310 + i * 190, width: 344 }}>
              <div style={BYTES_LABEL}>{run.bytes}</div>
              <div style={{ ...text(28, C.navy, 600), lineHeight: 1.25, marginTop: 6 }}>{run.what}</div>
            </Show>
          </div>
        ))}
      </Show>

      {/* The word for the whole craft: hide the meaning, and bring it back */}
      <Show t={t} from={craft} out={jobs} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Cryptography is the craft behind the lock" />
        <Pic t={t} from={craft} name="file" x={300} y={350} size={280} />
        <Pic t={t} from={craft + 0.2} name="cipher" x={1340} y={350} size={280} />
        <Step t={t} from={w("craft", 8)} x1={620} x2={1300} y={460} label="HIDES THE MEANING" icon="lock" tone="info" />
        {/* The way back: the arrow runs the other way, and the key is under it. */}
        <Step t={t} from={w("craft", 22)} x1={1300} x2={620} y={590} label="BRINGS IT BACK" icon="key" tone="success" below turn={180} />
        <Show t={t} from={craft} dist={0} style={{ position: "absolute", left: 360, top: 886, width: 1200, textAlign: "center" }}>
          <Gloss quote={QUOTE.cryptography} size={26} />
        </Show>
      </Show>

      {/* Cryptography's other jobs — and the one this episode is about */}
      <Show t={t} from={jobs} out={at("question")} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Cryptography has other jobs too" />
        {JOBS.map((job, i) => (
          <div key={job.what} style={FILL}>
            <Pic t={t} from={jobs + i * 0.25} name={job.icon} x={trio.lefts[i]} y={300} size={320} tone={i === 0 ? "info" : t >= first ? "muted" : "plain"} />
            <Show t={t} from={jobs + i * 0.25 + 0.3} dist={0} style={FILL}>
              <Caption x={trio.lefts[i] - 120} top={660} width={560} tone={i === 0 ? "info" : t >= first ? "muted" : "plain"}>
                {job.what}
              </Caption>
              <Caption x={trio.lefts[i] - 120} top={744} width={560} tone={i === 0 ? "info" : "muted"}>
                {i === 0 ? "THIS EPISODE" : "A LATER EPISODE"}
              </Caption>
            </Show>
          </div>
        ))}
      </Show>

      {/* The question the rest of the episode answers */}
      <Show t={t} from={at("question")} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="What was the lock given?" />
        <Pic t={t} from={at("question")} name="file" x={200} y={330} size={340} />
        <Pic t={t} from={at("question")} name="cipher" x={1380} y={330} size={340} />
        <Arrow x1={560} x2={1360} y={500} progress={prog(t, w("question", 19), 0.7)} />
        <Pic t={t} from={w("question", 13)} name="question" tone="muted" x={830} y={360} size={280} />
        <div style={{ ...AT, top: 760 }}>
          <Window title="THE COMMAND LINE" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine
              t={t}
              text={CMD.lock}
              at={w("question", 6)}
              parts={[
                { word: 0, span: 9, at: w("question", 6), tone: "muted" },
                { word: 9, span: 2, at: w("question", 10), tone: "info" },
              ]}
            />
          </Window>
        </div>
      </Show>
    </>
  );
};
