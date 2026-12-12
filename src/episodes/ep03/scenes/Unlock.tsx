import { easeOut, prog } from "../../../anim";
import { Caption, Pic, pictureRow } from "../../../components/Art";
import { Terminal, Window } from "../../../components/Code";
import { Arrow, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, TITLE } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { BYTES, CMD, EXIT, OUT, QUOTE, RECORDED } from "../wire";
import { AT, CommandLine, Gloss, Step } from "../parts";
import { said } from "../timing";

// 05 / UNLOCKING — the lock run the other way: the right phrase gives the original back, a phrase wrong by
// one character stops the tool, and the whole lock is two directions with one key. C · B · C · A · B.

const flow = pictureRow(3, 240, 300);
const pair = pictureRow(2, 380, 560);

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
  // The lock opens as the original file comes back.
  const opened = easeOut(prog(t, result, 0.6));
  const back = w("full-circle", 6);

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
        <Pic t={t} from={w("the-d", 17)} name="cipher" x={flow.lefts[0]} y={570} size={240} />
        <Pic t={t} from={w("the-d", 21)} name="lock" x={flow.lefts[1]} y={570} size={240} open={opened} />
        <Arrow x1={564} x2={816} y={690} progress={prog(t, w("the-d", 21), 0.6)} />
        <Arrow x1={1104} x2={1356} y={690} progress={prog(t, result, 0.6)} />
        <Pic t={t} from={result + 0.3} name="file" tone="success" x={flow.lefts[2]} y={570} size={240} />
        <Show t={t} from={w("the-d", 17)} dist={0} style={FILL}>
          <Caption x={flow.lefts[0] - 80} top={830} width={400} tone="muted">
            note.enc · GOES IN
          </Caption>
        </Show>
        <Show t={t} from={w("the-d", 13)} dist={0} style={FILL}>
          <Caption x={flow.lefts[1] - 80} top={830} width={400} tone="info">
            d FOR DECRYPT
          </Caption>
        </Show>
        <Show t={t} from={result + 0.6} dist={0} style={FILL}>
          <Caption x={flow.lefts[2] - 80} top={830} width={400} tone="success">
            THE ORIGINAL · {BYTES.noteTxt} BYTES
          </Caption>
        </Show>
      </Show>

      {/* Decryption: the step in reverse */}
      <Show t={t} from={decrypt} out={wrong} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Decryption turns ciphertext back into plaintext" />
        <Pic t={t} from={decrypt} name="cipher" x={pair.lefts[0]} y={400} size={380} />
        <Step t={t} from={w("decryption", 4)} x1={720} x2={1280} y={590} label="DECRYPTION" icon="unlock" tone="success" />
        <Pic t={t} from={w("decryption", 4) + 0.6} name="file" tone="success" x={pair.lefts[1]} y={400} size={380} />
        <Show t={t} from={decrypt + 0.3} dist={0} style={FILL}>
          <Caption x={pair.lefts[0] - 80} top={800} width={540} tone="muted">
            CIPHERTEXT · note.enc
          </Caption>
        </Show>
        <Show t={t} from={w("decryption", 4) + 0.6} dist={0} style={FILL}>
          <Caption x={pair.lefts[1] - 80} top={800} width={540} tone="muted">
            PLAINTEXT · note.txt
          </Caption>
        </Show>
        <Show t={t} from={w("decryption", 5)} style={{ position: "absolute", left: 360, top: 860, width: 1200 }}>
          <Gloss quote={QUOTE.decryption} />
        </Show>
      </Show>

      {/* A secret phrase wrong by one character: the tool stops */}
      <Show t={t} from={wrong} out={memory} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="A phrase wrong by one character" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine t={t} text={CMD.unlockWrong} at={w("wrong-phrase", 3)} parts={[{ word: 10, at: w("wrong-phrase", 13), tone: "warning" }]} />
            <Terminal t={t} lines={[{ at: w("bad-decrypt", 9), kind: "out", text: OUT.badDecrypt, tone: "warning" }]} />
            <Terminal t={t} lines={[{ at: w("bad-decrypt", 9) + 0.5, kind: "note", text: `exit status ${EXIT.unlockWrong} — the tool stopped` }]} />
          </Window>
        </div>
        <Pic t={t} from={wrong} name="key" tone="warning" x={480} y={490} size={260} />
        <Pic t={t} from={w("wrong-phrase", 13)} name="cross" tone="warning" x={610} y={640} size={150} />
        <Arrow x1={780} x2={1200} y={620} progress={prog(t, w("wrong-phrase", 13), 0.6)} />
        <Pic t={t} from={wrong} name="lock" x={1240} y={490} size={260} />
        <Show t={t} from={w("wrong-phrase", 13)} dist={0} style={FILL}>
          <Caption x={390} top={780} width={380} tone="warning">
            ONE CHARACTER WRONG
          </Caption>
        </Show>
        <Show t={t} from={w("bad-decrypt", 11)} dist={0} style={FILL}>
          <Caption x={1130} top={780} width={480} tone="warning">
            NO SENTENCE COMES BACK
          </Caption>
        </Show>
      </Show>

      {/* A locked file does not remember its secret */}
      <Show t={t} from={memory} out={both} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="A locked file does not remember its secret" />
        <Pic t={t} from={memory} name="person" tone="muted" x={180} y={290} size={300} />
        <Pic t={t} from={memory + 0.2} name="cipher" x={560} y={290} size={300} />
        <Show t={t} from={w("no-memory", 10)} dist={0} style={FILL}>
          <Caption x={130} top={620} width={400} tone="muted">
            ANYONE
          </Caption>
          <Caption x={510} top={620} width={400} tone="muted">
            CAN HOLD THE {BYTES.noteEnc} BYTES
          </Caption>
        </Show>
        <Pic t={t} from={w("no-memory", 13)} name="key" x={1380} y={310} size={260} />
        <Pic t={t} from={w("no-memory", 16)} name="ban" tone="warning" x={1380} y={310} size={260} />
        <Show t={t} from={w("no-memory", 16)} dist={0} style={FILL}>
          <Caption x={1260} top={600} width={500} tone="warning">
            WITHOUT THE PHRASE, IT SAYS NOTHING
          </Caption>
        </Show>
      </Show>

      {/* Two directions, one key */}
      <Show t={t} from={both} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Two directions, one key" />
        <Pic t={t} from={both} name="file" x={250} y={420} size={320} tone={t >= back ? "info" : "plain"} />
        <Pic t={t} from={both} name="cipher" x={1350} y={420} size={320} tone={t >= w("full-circle", 9) ? "info" : "plain"} />
        <Arrow x1={596} x2={1324} y={505} progress={prog(t, w("both", 1), 0.6)} />
        <Arrow x1={1324} x2={596} y={625} progress={prog(t, w("both", 3), 0.6)} />
        {/* The way back, drawn again in the key's colour when "the same key to get back" is said. */}
        <Arrow x1={1324} x2={596} y={625} progress={prog(t, w("full-circle", 12), 0.6)} colour={C.accent} />
        <Pic t={t} from={keyAt} name="key" x={830} y={190} size={260} tone={t >= w("full-circle", 8) ? "info" : "plain"} />
        <svg width={1920} height={1080} style={OVERLAY}>
          <line x1={960} y1={450} x2={960} y2={450 + 175 * joined} stroke={C.charcoal} strokeWidth={3} />
        </svg>
        {/* The names of the two directions sit left of centre, clear of the line that joins the key to them. */}
        <Show t={t} from={w("both", 1) + 0.3} dist={0} style={FILL}>
          <Tag x={596} top={459} width={380} align="center">
            ENCRYPTION
          </Tag>
        </Show>
        <Show t={t} from={w("both", 3) + 0.3} dist={0} style={FILL}>
          <Tag x={596} top={669} width={380} align="center">
            DECRYPTION
          </Tag>
        </Show>
        <Show t={t} from={back} dist={0} style={FILL}>
          <Caption x={150} top={770} width={520} tone={t >= back ? "info" : "plain"}>
            PLAINTEXT · note.txt
          </Caption>
        </Show>
        <Show t={t} from={w("full-circle", 9)} dist={0} style={FILL}>
          <Caption x={1250} top={770} width={520} tone="info">
            CIPHERTEXT · note.enc
          </Caption>
        </Show>
        <Show t={t} from={w("full-circle", 12) + 0.3} dist={0} style={FILL}>
          <Tag x={640} top={742} width={640} align="center" tone="info" style={{ fontSize: 28 }}>
            THE SAME KEY
          </Tag>
        </Show>
      </Show>
    </>
  );
};
