import { prog } from "../../../anim";
import { Definition, Quote, TONES, Takeaway } from "../../../components/Blocks";
import { Window } from "../../../components/Code";
import { Arrow, Node } from "../../../components/Diagram";
import { FILL, Screen, Show, heading, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";
import { BYTES, CMD, DUMP, OUT, QUOTE, RECORDED } from "../wire";
import { AT, CommandLine, Dump, LABEL } from "../parts";
import { said } from "../timing";

// 03 / FIRST NAMES — the five words, each on the file it names, then the question the key answers.
// A · A · B · A · C · A · A · B. The bytes, the command and the quoted definitions are the recorded ones.

/** The file before the lock and the file after it: one screen twice, so the pair reads as a pair. */
const FILES = [
  {
    cue: "plaintext",
    title: "Before the lock, the file is plaintext",
    file: "note.txt",
    bytes: BYTES.noteTxt,
    when: "BEFORE THE LOCK",
    lines: DUMP.noteTxt,
    sentence: OUT.sentence,
    plain: 13,
    plainText: "Anyone who opens it can read it.",
    named: 20,
    quote: QUOTE.plaintext,
  },
  {
    cue: "ciphertext",
    title: "After the lock, the file is ciphertext",
    file: "note.enc",
    bytes: BYTES.noteEnc,
    when: "AFTER THE LOCK",
    lines: DUMP.noteEnc,
    sentence: undefined,
    plain: 9,
    plainText: "Open it, and you cannot read it.",
    named: 16,
    quote: QUOTE.ciphertext,
  },
];

const DEFINITIONS = [
  { term: "plaintext", quote: QUOTE.plaintext },
  { term: "encryption", quote: QUOTE.encryption },
  { term: "ciphertext", quote: QUOTE.ciphertext },
];

/** What the three runs of the locked file are, in its own bytes. */
const RUNS = [
  { word: 15, tone: "info", bytes: "BYTES 0–7", what: "A label the tool writes by default." },
  { word: 22, tone: "info", bytes: "BYTES 8–15", what: "A fresh random value." },
  { word: 26, tone: "success", bytes: `BYTES 16–${BYTES.noteEnc - 1}`, what: "The locked sentence." },
] as const;

/** The jobs the glossaries give cryptography; the first is this episode. */
const JOBS = [
  { what: "Hiding what data means", when: "this episode" },
  { what: "Preventing an undetected change", when: "a later episode" },
  { what: "Preventing an unauthorized use", when: "a later episode" },
];

type NamedFile = (typeof FILES)[number];

/** The file itself, on the left: its bytes, and its readable line when it has one. */
const FileBody: React.FC<{ t: number; file: NamedFile }> = ({ t, file }) => (
  <div style={{ position: "absolute", left: 96, top: 330, width: 1160 }}>
    <Dump
      t={t}
      title={file.file}
      meta={`${file.bytes} BYTES · ${file.when}`}
      lines={file.lines}
      size={24}
      head={file.sentence && <div style={{ ...mono(44, C.navy, 500), marginBottom: 12 }}>{file.sentence}</div>}
    />
  </div>
);

/** What anyone can do with it, then what it is called: on the right, as the narration reaches each. */
const FileAside: React.FC<{ t: number; atWord: (cue: string, word?: number) => number; file: NamedFile }> = ({ t, atWord, file }) => (
  <div style={{ position: "absolute", left: 1320, top: 356, width: 504 }}>
    <Show t={t} from={atWord(file.cue, file.plain)} out={atWord(file.cue, file.named) - 0.3} dist={0} style={{ ...text(40, C.navy, 500), lineHeight: 1.3 }}>
      {file.plainText}
    </Show>
    <Show t={t} from={atWord(file.cue, file.named)} dist={0}>
      <div style={heading(64)}>{file.quote.title.split(" · ").pop()}</div>
      <div style={{ ...text(32, C.charcoal), lineHeight: 1.4, marginTop: 18 }}>
        <span style={{ color: C.muted }}>“</span>
        {file.quote.text}
        <span style={{ color: C.muted }}>”</span>
      </div>
      <div style={{ ...text(T.small, C.muted), marginTop: 14 }}>
        {file.quote.title} · {file.quote.meta}
      </div>
    </Show>
  </div>
);

const JOB_CARD = { position: "absolute", top: 320, width: 544, height: 320, boxSizing: "border-box", borderRadius: L.radius, padding: "36px 40px" } as const;
/** A file's name as a diagram gives it: in the mono face, at the size of the line it sits in. */
const fileAt = (size: number) => (name: string) => <span style={mono(size, "inherit", 500)}>{name}</span>;
const fileName = fileAt(40);
const fileSub = fileAt(T.label);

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
        <Screen category="A" chapter={scene.chapter} title={FILES[0].title} />
        <FileBody t={t} file={FILES[0]} />
        <FileAside t={t} atWord={w} file={FILES[0]} />
      </Show>

      {/* Ciphertext: the file after it */}
      <Show t={t} from={at("ciphertext")} out={step} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title={FILES[1].title} />
        <FileBody t={t} file={FILES[1]} />
        <FileAside t={t} atWord={w} file={FILES[1]} />
      </Show>

      {/* Encryption: the step from one file to the other */}
      <Show t={t} from={step} out={read} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Encryption turns plaintext into ciphertext" />
        <Node x={96} y={470} w={520} h={150} title={fileName("note.txt")} sub={`PLAINTEXT · ${BYTES.noteTxt} BYTES`} />
        <Arrow x1={616} x2={1296} y={545} progress={prog(t, w("encryption", 3), 0.7)} label="ENCRYPTION" labelColour={C.accentInk} labelDy={-50} />
        <Node x={1304} y={470} w={520} h={150} title={fileName("note.enc")} sub={`CIPHERTEXT · ${BYTES.noteEnc} BYTES`} faded={t < w("encryption", 3) + 0.6} />
        <Show t={t} from={w("encryption", 11)} style={{ position: "absolute", left: 480, top: 650, width: 960 }}>
          <div style={{ ...text(32, C.charcoal), textAlign: "center", lineHeight: 1.35 }}>Changing data so that it hides what it used to mean.</div>
        </Show>
      </Show>

      {/* The three words as the glossary defines them */}
      <Show t={t} from={read} out={honest} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Each word says exactly what happened" />
        <div style={{ ...AT, top: 222 }}>
          {DEFINITIONS.map((row, i) => (
            <Show key={row.term} t={t} from={read + 0.3 + i * 0.45} dist={0}>
              <Definition term={row.term}>{row.quote.text}</Definition>
            </Show>
          ))}
        </div>
        <Show t={t} from={w("read-like", 4)} dist={0} style={{ ...AT, top: 538 }}>
          <div style={{ ...text(T.small, C.muted) }}>{DEFINITIONS.map((row) => row.quote.title).join("  ·  ")} — read {RECORDED.long}</div>
        </Show>
        <Show t={t} from={w("read-like", 10)} style={{ ...AT, top: 616 }}>
          <Takeaway size={40}>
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
        <div style={{ position: "absolute", left: 1320, top: 316, width: 504 }}>
          {RUNS.map((run, i) => (
            <Show key={run.bytes} t={t} from={w("label", run.word)} style={{ display: "flex", gap: 20, marginTop: i ? 40 : 0 }}>
              <div style={{ width: 5, borderRadius: 3, background: TONES[run.tone].bar, flexShrink: 0 }} />
              <div>
                <div style={LABEL}>{run.bytes}</div>
                <div style={{ ...text(T.body, C.navy, 500), lineHeight: 1.3, marginTop: 6 }}>{run.what}</div>
              </div>
            </Show>
          ))}
        </div>
      </Show>

      {/* The word for the whole craft, in the glossary's words */}
      <Show t={t} from={craft} out={jobs} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Cryptography is the craft behind the lock" />
        <Show t={t} from={craft} dist={0} style={{ ...AT, top: 250 }}>
          <Quote title={QUOTE.cryptography.title} meta={QUOTE.cryptography.meta} size={44} veiled={t < w("craft", 8)}>
            {QUOTE.cryptography.text}
          </Quote>
        </Show>
        <Show t={t} from={w("craft", 13)} style={{ ...AT, top: 600, ...text(44, C.navy, 500), lineHeight: 1.3 }}>
          Changing data so that its meaning is hidden,
        </Show>
        <Show t={t} from={w("craft", 22)} style={{ ...AT, top: 670, ...text(44, C.accentInk, 600), lineHeight: 1.3 }}>
          and bringing that meaning back.
        </Show>
      </Show>

      {/* Cryptography's other jobs — and the one this episode is about */}
      <Show t={t} from={jobs} out={at("question")} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Cryptography has other jobs too" />
        {JOBS.map((job, i) => {
          const on = i === 0 && t >= first;
          return (
            <div
              key={job.what}
              style={{ ...JOB_CARD, left: 96 + i * 592, background: on ? C.accentSoft : C.surface, border: `1.5px solid ${on ? C.accent : C.line}` }}
            >
              <div style={{ ...mono(56, on ? C.accent : C.muted, 500) }}>0{i + 1}</div>
              <div style={{ ...text(38, C.navy, 600), lineHeight: 1.25, marginTop: 20 }}>{job.what}</div>
              <div style={{ ...text(T.label, on ? C.accentInk : C.muted, 600), marginTop: 18, letterSpacing: "0.06em" }}>{job.when.toUpperCase()}</div>
            </div>
          );
        })}
      </Show>

      {/* The question the rest of the episode answers */}
      <Show t={t} from={at("question")} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="What was the lock given, to do that?" />
        <Node x={96} y={380} w={480} h={150} title="PLAINTEXT" sub={fileSub("note.txt")} />
        <Arrow x1={576} x2={1344} y={455} progress={prog(t, w("question", 19), 0.6)} />
        <Node x={1352} y={380} w={472} h={150} title="CIPHERTEXT" sub={fileSub("note.enc")} />
        <Show t={t} from={w("question", 13)} dist={0} style={FILL}>
          <Node x={760} y={392} w={400} h={126} title="?" size={72} tone="info" />
        </Show>
        <div style={{ ...AT, top: 660 }}>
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
