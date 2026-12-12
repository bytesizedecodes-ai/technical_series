import { Art, Caption, Pic, pictureRow } from "../../../components/Art";
import type { ArtName } from "../../../components/Art";
import { Arrow, Tag } from "../../../components/Diagram";
import { Terminal, Window } from "../../../components/Code";
import { FILL, Screen, Show, mono, stageAt, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { prog } from "../../../anim";
import { C, L, T } from "../../../theme";
import { BYTES, CMD, DUMP, OUT, RECORDED } from "../wire";
import { AT, CommandLine, LABEL } from "../parts";
import { said } from "../timing";

// 07 / RUN IT YOURSELF — the whole run as five steps in one terminal, every line the recorded one. A: what
// the episode ran on · C: the five steps · A: what the viewer just did · A: the one caution.

const RAIL: { cue: string; icon: ArtName; label: string }[] = [
  { cue: "step-one", icon: "file", label: "Save a sentence" },
  { cue: "step-two", icon: "lock", label: "Lock it" },
  { cue: "step-three", icon: "unlock", label: "Unlock it" },
  { cue: "step-four", icon: "key", label: "A wrong phrase" },
  { cue: "step-five", icon: "dice", label: "Lock it again" },
];

/** What the sentence file holds, counted from its own bytes: the full stop, the mark that ends the line. */
const FILE_BYTES = DUMP.noteTxt.flatMap((line) => line.hex.split(" "));
const counted = (byte: string) => FILE_BYTES.filter((held) => held === byte).length;
const FULL_STOPS = counted("2e");
const LINE_ENDS = counted("0a");

const row = pictureRow(3, 300, 330);

export const ProofScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const s1 = at("step-one");
  const s2 = at("step-two");
  const s3 = at("step-three");
  const compare = at("compare");
  const s4 = at("step-four");
  const s5 = at("step-five");
  const why = at("why-different");
  const done = at("count");
  const caution = at("caution");
  const step = stageAt(t, [s1, s2, s3, s4, s5]);
  // One sentence under the terminal, for each place the run reaches.
  const looking = [
    { from: s1, text: `One sentence in a text file — ${BYTES.noteTxt} bytes.` },
    { from: s2, text: "One command. Only pass: and your phrase matter today." },
    { from: w("enter", 3), text: `Nothing printed. ${BYTES.noteTxt} bytes in; ${BYTES.noteEnc} out.` },
    { from: s3, text: "The same line with a d." },
    { from: w("step-three", 27), text: "Open the result: your sentence." },
    { from: compare, text: "No difference — identical." },
    { from: s4, text: "The wrong phrase: bad decrypt." },
    { from: s5, text: "Same sentence, same phrase — a different file." },
    { from: why, text: "A fresh random value, every time." },
  ];
  const limit = w("caution", 12);

  return (
    <>
      {/* What the episode ran on */}
      <Show t={t} from={0} out={s1} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Now you" />
        <Pic t={t} from={0.2} name="terminal" x={220} y={300} size={460} />
        <Show t={t} from={0.5} dist={0} style={FILL}>
          <Caption x={170} top={790} width={560} tone="muted">
            EVERYTHING HERE RAN IN A TERMINAL
          </Caption>
        </Show>
        <Show t={t} from={w("now-you", 9)} dist={0} style={{ position: "absolute", left: 880, top: 250, ...LABEL }}>
          ONE TOOL, BOTH DIRECTIONS
        </Show>
        <Show t={t} from={w("now-you", 15)} dist={0} style={{ position: "absolute", left: 880, top: 300 }}>
          <div style={mono(96, C.accentInk, 600)}>{RECORDED.openssl.split(" ")[0]}</div>
        </Show>
        <Show t={t} from={w("now-you", 15) + 0.4} dist={0} style={{ position: "absolute", left: 880, top: 424 }}>
          <div style={mono(26, C.muted)}>{RECORDED.openssl}</div>
        </Show>
        <Pic t={t} from={w("now-you", 23)} name="lock" tone="info" x={880} y={530} size={200} />
        <Arrow x1={1104} x2={1340} y={630} progress={prog(t, w("now-you", 23) + 0.3, 0.5)} />
        <Pic t={t} from={w("now-you", 26)} name="unlock" tone="info" x={1350} y={530} size={200} />
        <Show t={t} from={w("now-you", 23)} dist={0} style={FILL}>
          <Caption x={800} top={750} width={360} tone="info">
            LOCK
          </Caption>
          <Caption x={1270} top={750} width={360} tone="info">
            UNLOCK
          </Caption>
        </Show>
        <Show t={t} from={w("now-you", 19)} style={FILL}>
          <Tag x={880} top={850} width={848} align="center" tone="info" style={{ fontSize: 30 }}>
            YOU CAN RUN THEM YOURSELF
          </Tag>
        </Show>
      </Show>

      {/* The five steps */}
      <Show t={t} from={s1} out={done} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Five steps in one terminal" />
        <div style={{ ...AT, top: 196, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
          {RAIL.map((item, i) => (
            <div key={item.cue} style={{ position: "relative", height: 84, borderLeft: `4px solid ${i === step ? C.accent : i < step ? C.navy : C.lineSoft}` }}>
              <Art name={item.icon} x={16} y={10} size={64} tone={i === step ? "info" : i < step ? "plain" : "muted"} />
              <span style={{ position: "absolute", left: 94, top: 25, whiteSpace: "nowrap", ...text(T.label, i === step ? C.navy : i < step ? C.charcoal : C.muted, i === step ? 600 : 400) }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
        <div style={{ ...AT, top: 300 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`} style={{ height: 336 }}>
            {/* 1 · save a sentence */}
            <Show t={t} from={s1} out={s2} dist={0}>
              <CommandLine t={t} text={CMD.writeFile} at={w("step-one", 3)} />
              <CommandLine t={t} text={CMD.show} at={w("step-one", 10)} />
              <Terminal t={t} lines={[{ at: w("step-one", 12), kind: "out", text: OUT.sentence }]} />
              <CommandLine t={t} text={CMD.sizeTxt} at={w("step-one", 17)} />
              <Terminal t={t} lines={[{ at: w("step-one", 19), kind: "out", text: OUT.sizeTxt, markAt: w("step-one", 19) }]} />
            </Show>
            {/* 2 · lock it, press enter, ask for the size */}
            <Show t={t} from={s2} out={s3} dist={0}>
              <CommandLine
                t={t}
                text={CMD.lock}
                at={w("step-two", 3)}
                parts={[
                  { word: 9, span: 2, at: w("step-two", 16), tone: "info" },
                  { word: 2, span: 3, at: w("step-two", 25), tone: "muted" },
                ]}
              />
              <Terminal t={t} lines={[{ at: w("enter", 3), kind: "note", text: "nothing printed" }]} />
              <CommandLine t={t} text={CMD.sizes} at={w("enter", 6)} />
              <Terminal
                t={t}
                lines={[
                  { at: w("enter", 8), kind: "out", text: OUT.sizes[0], markAt: w("enter", 13) },
                  { at: w("enter", 9), kind: "out", text: OUT.sizes[1], markAt: w("enter", 16) },
                  { at: w("enter", 10), kind: "out", text: OUT.sizes[2] },
                ]}
              />
            </Show>
            {/* 3 · unlock it, open the result, compare */}
            <Show t={t} from={s3} out={s4} dist={0}>
              <CommandLine
                t={t}
                text={CMD.unlock}
                at={w("step-three", 3)}
                parts={[
                  { word: 2, at: w("step-three", 10), tone: "info" },
                  { word: 10, at: w("step-three", 24), tone: "info" },
                ]}
              />
              <CommandLine t={t} text={CMD.showDec} at={w("step-three", 27)} />
              <Terminal t={t} lines={[{ at: w("step-three", 31), kind: "out", text: OUT.sentence, tone: "success" }]} />
              <CommandLine t={t} text={CMD.compare} at={w("compare", 1)} />
              <Terminal t={t} lines={[{ at: w("compare", 14), kind: "out", text: OUT.identical, tone: "success" }]} />
            </Show>
            {/* 4 · a phrase that is wrong */}
            <Show t={t} from={s4} out={s5} dist={0}>
              <CommandLine
                t={t}
                text={CMD.unlockWrong}
                at={w("step-four", 3)}
                parts={[{ word: 10, at: w("step-four", 12), tone: "warning" }]}
              />
              <Terminal t={t} lines={[{ at: w("step-four", 17), kind: "out", text: OUT.badDecrypt, tone: "warning" }]} />
            </Show>
            {/* 5 · lock it again, and count what differs */}
            <Show t={t} from={s5} dist={0}>
              <CommandLine t={t} text={CMD.lockAgain} at={w("step-five", 8)} />
              <CommandLine t={t} text={CMD.diffCount} at={w("step-five", 20)} />
              <Terminal t={t} lines={[{ at: w("why-different", 4), kind: "out", text: OUT.diffCount, markAt: w("why-different", 4) }]} />
            </Show>
          </Window>
        </div>
        <div style={{ ...AT, top: 668 }}>
          <div style={LABEL}>WHAT TO NOTICE</div>
          {looking.map((line, i) => (
            <Show key={line.from} t={t} from={line.from} out={looking[i + 1]?.from} dist={0} style={{ ...text(34, C.navy, 500), lineHeight: 1.35, marginTop: 12 }}>
              {line.text}
            </Show>
          ))}
        </div>
        {/* Step one, taken apart: what the twenty-five bytes are */}
        <Show t={t} from={s1} out={s2} dist={0} style={{ ...AT, top: 790, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32 }}>
          {[
            { word: 22, label: "LETTERS AND SPACES", n: FILE_BYTES.length - FULL_STOPS - LINE_ENDS },
            { word: 26, label: "THE FULL STOP", n: FULL_STOPS },
            { word: 30, label: "THE MARK THAT ENDS THE LINE", n: LINE_ENDS },
          ].map((piece) => (
            <Show key={piece.label} t={t} from={w("step-one", piece.word)} dist={0}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 104, padding: "0 32px", background: C.surfaceAlt, borderRadius: L.radius }}>
                <div style={{ ...text(T.small, C.muted, 600), letterSpacing: "0.04em" }}>{piece.label}</div>
                <div style={{ ...mono(44, C.accentInk, 600), marginLeft: 24 }}>{piece.n}</div>
              </div>
            </Show>
          ))}
        </Show>
      </Show>

      {/* What the viewer just did */}
      <Show t={t} from={done} out={caution} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="What you just did" />
        <Pic t={t} from={done} name="file" x={row.lefts[0]} y={400} size={300} />
        <Pic t={t} from={done + 0.2} name="cipher" x={row.lefts[1]} y={400} size={300} />
        <Pic t={t} from={done + 0.4} name="file" x={row.lefts[2]} y={400} size={300} />
        <Arrow x1={504} x2={786} y={550} progress={prog(t, w("count", 5), 0.6)} label="ENCRYPTION" />
        <Arrow x1={1134} x2={1416} y={550} progress={prog(t, w("count", 9), 0.6)} label="DECRYPTION" />
        <Show t={t} from={done + 0.6} dist={0} style={FILL}>
          <Caption x={row.lefts[0] - 80} top={720} width={460} tone="muted">
            PLAINTEXT
          </Caption>
          <Caption x={row.lefts[1] - 80} top={720} width={460} tone="muted">
            CIPHERTEXT
          </Caption>
          <Caption x={row.lefts[2] - 80} top={720} width={460} tone="muted">
            PLAINTEXT
          </Caption>
        </Show>
        <Pic t={t} from={w("count", 13)} name="key" tone="info" x={850} y={140} size={220} />
        <Show t={t} from={w("count", 14)} style={FILL}>
          <Tag x={596} top={820} width={728} align="center" tone="info" style={{ fontSize: 30 }}>
            BOTH WAYS, WITH ONE KEY
          </Tag>
        </Show>
      </Show>

      {/* One caution */}
      <Show t={t} from={caution} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Good for learning" />
        <Pic t={t} from={caution} name="terminal" x={220} y={280} size={320} />
        <Pic t={t} from={caution + 0.3} name="lock" x={470} y={470} size={200} />
        <Show t={t} from={caution + 0.6} dist={0} style={FILL}>
          <Caption x={96} top={720} width={640}>
            GOOD FOR LEARNING ENCRYPTION
          </Caption>
        </Show>
        <Pic t={t} from={limit} name="warning" tone="warning" x={1150} y={250} size={300} />
        <Pic t={t} from={limit + 0.3} name="magnifier" tone="warning" x={1370} y={430} size={240} />
        <Show t={t} from={limit + 0.6} dist={0} style={FILL}>
          <Caption x={1050} top={710} width={600} tone="warning">
            ONE LIMIT: ITS CHECK IS WEAK
          </Caption>
          <Caption x={1050} top={750} width={600} tone="warning">
            A CHANGE CAN SLIP PAST IT
          </Caption>
        </Show>
      </Show>
    </>
  );
};
