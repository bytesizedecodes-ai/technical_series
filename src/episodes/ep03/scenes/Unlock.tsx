import { easeOut, prog } from "../../../anim";
import { Quote, Takeaway, Warning } from "../../../components/Blocks";
import { Terminal, Window } from "../../../components/Code";
import { Arrow, Node, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, TITLE, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";
import { BYTES, CMD, DUMP, EXIT, OUT, QUOTE, RECORDED } from "../wire";
import { AT, CommandLine, Dump, LABEL } from "../parts";
import { said } from "../timing";

// 05 / UNLOCKING — the lock run the other way: the right phrase gives the original back, a phrase wrong by
// one character stops the tool, and the whole lock is two directions with one key. C · B · C · A · B.

/** The secret phrase at the end of a command, split from the two digits that end it. */
const phraseIn = (command: string) => {
  const phrase = command.slice(command.indexOf("pass:"));
  return { head: phrase.slice(0, -2), tail: phrase.slice(-2) };
};
const RIGHT = phraseIn(CMD.unlock);
const WRONG = phraseIn(CMD.unlockWrong);
const fileName = (name: string) => <span style={mono(40, "inherit", 500)}>{name}</span>;

export const UnlockScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const result = at("result");
  const decrypt = at("decryption");
  const wrong = at("wrong-phrase");
  const memory = at("no-memory");
  const both = at("both");
  // The key joins the two directions when "one key" is said.
  const keyAt = w("both", 6);
  const joined = easeOut(prog(t, keyAt, 0.5));

  return (
    <>
      {/* The same command, with a d — and the original file comes back */}
      <Show t={t} from={0} out={decrypt} style={FILL}>
        <Screen category="C" chapter={scene.chapter} />
        <Show t={t} from={0} out={result} dist={0} style={TITLE}>
          Unlock: the same command, with a d
        </Show>
        {/* The second heading arrives once the first has gone: two headings never share the line. */}
        <Show t={t} from={result + 0.3} dist={0} style={TITLE}>
          The original file comes back
        </Show>
        <div style={{ ...AT, top: 222 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine
              t={t}
              text={CMD.unlock}
              at={w("the-d", 3)}
              parts={[
                { word: 2, at: w("the-d", 13), tone: "info" },
                { word: 10, at: w("the-d", 29), tone: "info" },
              ]}
            />
            <CommandLine t={t} text={CMD.showDec} at={w("result", 3)} />
            <Terminal t={t} lines={[{ at: w("result", 7), kind: "out", text: OUT.sentence, tone: "success" }]} />
            <CommandLine t={t} text={CMD.compare} at={w("result", 12)} />
            <Terminal t={t} lines={[{ at: w("result", 14), kind: "out", text: OUT.identical, tone: "success" }]} />
          </Window>
        </div>
        <Show t={t} from={w("the-d", 17)} dist={0} style={FILL}>
          <Node x={96} y={600} w={560} h={130} title={fileName("note.enc")} sub={`CIPHERTEXT · ${BYTES.noteEnc} BYTES · GOES IN`} />
        </Show>
        <Arrow x1={656} x2={1264} y={665} progress={prog(t, w("the-d", 21), 0.6)} label="THE SAME COMMAND, WITH A d" labelDy={-50} />
        <Node
          x={1272}
          y={600}
          w={552}
          h={130}
          title={fileName("note.dec")}
          sub={`PLAINTEXT · ${BYTES.noteTxt} BYTES · COMES OUT`}
          tone={t >= result ? "success" : "plain"}
          faded={t < w("the-d", 21) + 0.5}
        />
        <Show t={t} from={w("result", 17)} style={{ ...AT, top: 800 }}>
          <Takeaway size={44}>It is the original file, all {BYTES.noteTxt} bytes.</Takeaway>
        </Show>
      </Show>

      {/* Decryption: the step in reverse */}
      <Show t={t} from={decrypt} out={wrong} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Decryption turns ciphertext back into plaintext" />
        <Node x={96} y={400} w={520} h={150} title={fileName("note.enc")} sub={`CIPHERTEXT · ${BYTES.noteEnc} BYTES`} />
        <Arrow x1={616} x2={1296} y={475} progress={prog(t, w("decryption", 4), 0.7)} label="DECRYPTION" labelColour={C.accentInk} labelDy={-50} />
        <Node x={1304} y={400} w={520} h={150} title={fileName("note.txt")} sub={`PLAINTEXT · ${BYTES.noteTxt} BYTES`} faded={t < w("decryption", 4) + 0.6} />
        <Show t={t} from={w("decryption", 5)} style={{ position: "absolute", left: 480, top: 580, width: 960 }}>
          <div style={{ ...text(32, C.charcoal), textAlign: "center", lineHeight: 1.35 }}>Turning ciphertext back into the plaintext it came from.</div>
        </Show>
        <Show t={t} from={w("decryption", 5) + 0.4} style={{ ...AT, top: 690 }}>
          <Quote title={QUOTE.decryption.title} meta={QUOTE.decryption.meta} size={34}>
            {QUOTE.decryption.text}
          </Quote>
        </Show>
      </Show>

      {/* A secret phrase wrong by one character: the tool stops */}
      <Show t={t} from={wrong} out={memory} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="A secret phrase that is wrong by one character" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine
              t={t}
              text={CMD.unlockWrong}
              at={w("wrong-phrase", 3)}
              parts={[{ word: 10, at: w("wrong-phrase", 13), tone: "warning" }]}
            />
            <Terminal t={t} lines={[{ at: w("bad-decrypt", 9), kind: "out", text: OUT.badDecrypt, tone: "warning" }]} />
            <Terminal t={t} lines={[{ at: w("bad-decrypt", 9) + 0.5, kind: "note", text: `exit status ${EXIT.unlockWrong} — the tool stopped` }]} />
          </Window>
        </div>
        <Show t={t} from={w("wrong-phrase", 13)} dist={0} style={{ ...AT, top: 500 }}>
          <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", rowGap: 22, alignItems: "baseline" }}>
            <div style={LABEL}>THE RIGHT PHRASE</div>
            <div style={mono(40, C.navy, 500)}>
              {RIGHT.head}
              <span style={{ color: C.muted }}>{RIGHT.tail}</span>
            </div>
            <div style={{ ...LABEL, ...text(T.label, C.dangerInk, 600) }}>THIS TIME</div>
            <div style={mono(40, C.navy, 500)}>
              {WRONG.head}
              <span style={{ color: C.dangerInk, fontWeight: 600 }}>{WRONG.tail}</span>
            </div>
          </div>
        </Show>
        <Show t={t} from={w("bad-decrypt", 11)} style={{ ...AT, top: 760 }}>
          <Warning size={44}>The sentence does not come back.</Warning>
        </Show>
      </Show>

      {/* A locked file does not remember its secret */}
      <Show t={t} from={memory} out={both} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="A locked file does not remember its secret" />
        <div style={{ position: "absolute", left: 96, top: 262, width: 1160 }}>
          <Dump t={t} title="note.enc" meta={`${BYTES.noteEnc} BYTES · RECORDED ${RECORDED.stamp}`} lines={DUMP.noteEnc} size={24} />
        </div>
        <div style={{ position: "absolute", left: 1320, top: 300, width: 504 }}>
          <Show t={t} from={w("no-memory", 10)} style={{ ...text(34, C.navy, 500), lineHeight: 1.3 }}>
            Anyone can hold the {BYTES.noteEnc} bytes.
          </Show>
          <Show t={t} from={w("no-memory", 16)} style={{ marginTop: 40 }}>
            <Takeaway size={36}>Without the phrase, it says nothing to them.</Takeaway>
          </Show>
        </div>
      </Show>

      {/* Two directions, one key */}
      <Show t={t} from={both} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Two directions, one key" />
        <Node x={96} y={550} w={480} h={150} title="PLAINTEXT" sub="note.txt" tone={t >= w("full-circle", 6) ? "info" : "plain"} />
        <Node x={1352} y={550} w={472} h={150} title="CIPHERTEXT" sub="note.enc" tone={t >= w("full-circle", 9) ? "info" : "plain"} />
        {/* The names of the two directions sit left of centre, clear of the line that joins the key to them. */}
        <Arrow x1={576} x2={1352} y={585} progress={prog(t, w("both", 1), 0.6)} />
        <Arrow x1={1352} x2={576} y={665} progress={prog(t, w("both", 3), 0.6)} />
        <Arrow x1={1352} x2={576} y={665} progress={prog(t, w("full-circle", 12), 0.6)} colour={C.accent} />
        <Node x={760} y={320} w={400} h={120} title="THE KEY" tone={t >= w("full-circle", 8) ? "info" : "plain"} faded={t < keyAt} />
        <svg width={1920} height={1080} style={OVERLAY}>
          <line x1={960} y1={440} x2={960} y2={440 + 205 * joined} stroke={C.charcoal} strokeWidth={3} />
          {joined > 0.97 && <polygon points="960,665 952,651 968,651" fill={C.charcoal} />}
        </svg>
        <Show t={t} from={w("both", 1) + 0.3} dist={0} style={FILL}>
          <Tag x={576} top={539} width={380} align="center">
            ENCRYPTION
          </Tag>
        </Show>
        <Show t={t} from={w("both", 3) + 0.3} dist={0} style={FILL}>
          <Tag x={576} top={709} width={380} align="center">
            DECRYPTION
          </Tag>
        </Show>
        <Show t={t} from={w("full-circle", 12) + 0.3} dist={0} style={FILL}>
          <Tag x={576} top={753} width={380} align="center" tone="info" style={{ fontSize: 28 }}>
            THE SAME KEY
          </Tag>
        </Show>
      </Show>
    </>
  );
};
