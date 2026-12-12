import { prog } from "../../../anim";
import { Caption, Pic, pictureRow } from "../../../components/Art";
import { Quote } from "../../../components/Blocks";
import { HexDump, Terminal, Window } from "../../../components/Code";
import { Arrow, Tag } from "../../../components/Diagram";
import { FILL, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { CMD, DUMP, EP05_SECURE_BLOCK, EXIT, QUOTE, RECORDED } from "../wire";
import { AT, ClosingLine, CommandLine, Dump, LABEL } from "../parts";
import { said } from "../timing";

// 06 / IN PLAIN SIGHT — what kind of lock this is: the data stays visible and keeps its meaning, in transit
// and at rest; and the one limit this command has. A · B · A · B · A · C · A.

const path = pictureRow(3, 300, 330);
const line = pictureRow(3, 240, 320);
const flow = pictureRow(3, 220, 300);

export const SightScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const copy = at("copy");
  const title = at("title");
  const listener = at("listener");
  const limit = at("limit");
  const changed = at("changed");
  const job = at("another-job");
  const second = w("another-job", 6);

  return (
    <>
      {/* A padlock keeps people away from what it protects. This lock does not. */}
      <Show t={t} from={0} out={copy} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="A padlock keeps people away" />
        <Pic t={t} from={0.2} name="door" x={250} y={240} size={300} />
        <Pic t={t} from={0.4} name="lock" x={440} y={390} size={180} />
        <Pic t={t} from={w("padlock", 5)} name="person" tone="muted" x={150} y={580} size={240} />
        <Pic t={t} from={w("padlock", 6)} name="ban" tone="warning" x={150} y={580} size={240} />
        <Show t={t} from={w("padlock", 10)} dist={0} style={FILL}>
          <Caption x={96} top={850} width={600} tone="warning">
            KEEPS PEOPLE AWAY
          </Caption>
        </Show>
        <Pic t={t} from={w("padlock", 17)} name="person" x={1180} y={340} size={280} />
        <Pic t={t} from={w("padlock", 17) + 0.2} name="cipher" x={1460} y={340} size={280} />
        <Pic t={t} from={w("padlock", 17) + 0.5} name="eye" tone="muted" x={1370} y={190} size={170} />
        <Show t={t} from={w("padlock", 17) + 0.5} dist={0} style={FILL}>
          <Caption x={1130} top={650} width={650} tone="info">
            ANYONE CAN HOLD THE LOCKED FILE
          </Caption>
        </Show>
      </Show>

      {/* The locked file can go anywhere */}
      <Show t={t} from={copy} out={title} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The locked file can go anywhere" />
        <Pic t={t} from={copy} name="cipher" x={path.lefts[0]} y={330} size={300} />
        <Pic t={t} from={w("copy", 7)} name="send" x={path.lefts[1]} y={330} size={300} />
        <Pic t={t} from={w("copy", 10)} name="server" x={path.lefts[2]} y={330} size={300} />
        <Arrow x1={504} x2={786} y={480} progress={prog(t, w("copy", 7), 0.6)} />
        <Arrow x1={1134} x2={1416} y={480} progress={prog(t, w("copy", 10), 0.6)} />
        <Show t={t} from={copy + 0.3} dist={0} style={FILL}>
          <Caption x={path.lefts[0] - 80} top={650} width={460} tone="muted">
            note.enc · COPIED
          </Caption>
        </Show>
        <Show t={t} from={w("copy", 7) + 0.3} dist={0} style={FILL}>
          <Caption x={path.lefts[1] - 80} top={650} width={460} tone="muted">
            SENT · IN TRANSIT
          </Caption>
        </Show>
        <Show t={t} from={w("copy", 10) + 0.3} dist={0} style={FILL}>
          <Caption x={path.lefts[2] - 80} top={650} width={460} tone="muted">
            STORED · AT REST
          </Caption>
        </Show>
        <Pic t={t} from={w("copy", 14)} name="eye" tone="muted" x={850} y={100} size={220} />
        <Show t={t} from={w("copy", 14)} style={FILL}>
          <Tag x={96} top={712} width={1728} align="center" tone="info" style={{ fontSize: 28 }}>
            IN PLAIN SIGHT THE WHOLE WAY
          </Tag>
        </Show>
        <Pic t={t} from={w("copy", 27)} name="key" x={880} y={780} size={160} />
        <Pic t={t} from={w("copy", 27) + 0.3} name="ban" tone="warning" x={880} y={780} size={160} />
        <Show t={t} from={w("copy", 27) + 0.3} dist={0} style={FILL}>
          <Caption x={760} top={952} width={400} tone="success">
            WITHOUT THE KEY, THEY CANNOT READ IT
          </Caption>
        </Show>
      </Show>

      {/* What the title means */}
      <Show t={t} from={title} out={listener} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>THE TITLE OF THIS EPISODE</div>
        <Show t={t} from={w("title", 7)} dist={0} style={{ ...AT, top: 290 }}>
          <ClosingLine size={64}>Locking a message in plain sight.</ClosingLine>
        </Show>
        <Pic t={t} from={w("title", 13)} name="eye" x={560} y={540} size={260} />
        <Arrow x1={850} x2={1090} y={670} progress={prog(t, w("title", 13), 0.6)} />
        <Pic t={t} from={title} name="cipher" x={1120} y={520} size={300} />
        <Show t={t} from={w("title", 13)} dist={0} style={FILL}>
          <Caption x={480} top={830} width={320} tone="muted">
            THE DATA IS VISIBLE
          </Caption>
        </Show>
        <Show t={t} from={w("title", 18)} dist={0} style={FILL}>
          <Caption x={1040} top={850} width={460} tone="info">
            ITS MEANING IS NOT
          </Caption>
        </Show>
      </Show>

      {/* What the listener in the last episode recorded */}
      <Show t={t} from={listener} out={limit} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The listener held the bytes, not the meaning" />
        <Pic t={t} from={listener + 0.2} name="person" x={line.lefts[0]} y={240} size={240} />
        <Pic t={t} from={listener + 0.5} name="eye" tone="warning" x={line.lefts[1]} y={240} size={240} />
        <Pic t={t} from={listener + 0.8} name="laptop" x={line.lefts[2]} y={240} size={240} />
        <Arrow x1={544} x2={816} y={360} progress={prog(t, listener + 0.4, 0.5)} />
        <Arrow x1={1104} x2={1376} y={360} progress={prog(t, listener + 0.7, 0.5)} />
        <Show t={t} from={listener + 0.6} dist={0} style={FILL}>
          <Caption x={line.lefts[0] - 60} top={500} width={360} tone="muted">
            YOU
          </Caption>
          <Caption x={line.lefts[1] - 60} top={500} width={360} tone="warning">
            THE LISTENER
          </Caption>
          <Caption x={line.lefts[2] - 60} top={500} width={360} tone="muted">
            LOGIN PAGE
          </Caption>
        </Show>
        <Show t={t} from={w("listener", 13)} style={FILL}>
          <Tag x={596} top={556} width={728} align="center" tone="info" style={{ fontSize: 28 }}>
            RECORDED EVERY BYTE OF THE SECURE LOGIN
          </Tag>
        </Show>
        {/* The window arrives with its bytes in it: never an empty box waiting. */}
        <Show t={t} from={w("listener", 15)} dist={0} style={{ position: "absolute", left: 410, top: 630, width: 1100 }}>
          <Window title="WHAT THE LISTENER RECORDED ON THE SECURE LINE" meta="THE FIRST 16 BYTES">
            <HexDump lines={EP05_SECURE_BLOCK} size={28} />
            <div style={mono(28, C.muted)}>···</div>
          </Window>
        </Show>
        <Pic t={t} from={w("listener", 19)} name="cipher" tone="info" x={1560} y={640} size={200} />
        <Show t={t} from={w("listener", 26)} style={FILL}>
          <Tag x={596} top={872} width={728} align="center" tone="success" style={{ fontSize: 28 }}>
            LOCKED IN FRONT OF THEM
          </Tag>
        </Show>
      </Show>

      {/* The limit: its check that a file is unchanged is weak */}
      <Show t={t} from={limit} out={changed} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Now the limit" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="THIS COMMAND" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine t={t} text={CMD.lock} at={limit} />
          </Window>
        </div>
        <Pic t={t} from={limit} name="cipher" x={300} y={440} size={320} mark={prog(t, w("limit", 18), 0.4)} />
        <Pic t={t} from={w("limit", 8)} name="magnifier" tone="warning" x={600} y={560} size={320} />
        <Show t={t} from={w("limit", 16)} dist={0} style={{ position: "absolute", left: 1050, top: 430, ...text(150, C.danger, 700), lineHeight: 1, letterSpacing: "-0.03em" }}>
          WEAK
        </Show>
        <Pic t={t} from={w("limit", 18)} name="warning" tone="warning" x={1060} y={640} size={220} />
        <Show t={t} from={w("limit", 18)} dist={0} style={FILL}>
          <Caption x={980} top={890} width={620} tone="warning">
            A CHANGE CAN SLIP PAST IT
          </Caption>
        </Show>
      </Show>

      {/* One changed byte, unlocked with the right phrase: no error, a wrong file */}
      <Show t={t} from={changed} out={job} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="One changed byte. No error. A wrong file" />
        <div style={{ ...AT, top: 210 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine t={t} text={CMD.copy} at={w("changed", 2)} />
            <CommandLine t={t} text={CMD.changeByte} at={w("changed", 4)} />
            <CommandLine t={t} text={CMD.unlockChanged} at={w("changed", 10)} parts={[{ word: 10, at: w("changed", 14), tone: "info" }]} />
            <Terminal t={t} lines={[{ at: w("changed", 16), kind: "note", text: `nothing printed · exit status ${EXIT.unlockChanged}` }]} />
          </Window>
        </div>
        <Pic t={t} from={changed} name="cipher" x={flow.lefts[0]} y={520} size={220} mark={1} />
        <Arrow x1={574} x2={826} y={630} progress={prog(t, w("changed", 10), 0.5)} />
        {/* Unlocked with the right phrase: the step in the middle. */}
        <Pic t={t} from={w("changed", 10)} name="unlock" x={flow.lefts[1]} y={520} size={220} />
        <Arrow x1={1094} x2={1346} y={630} progress={prog(t, w("changed", 16), 0.5)} />
        <Pic t={t} from={w("changed", 16) + 0.3} name="file" tone="warning" x={flow.lefts[2]} y={520} size={220} />
        <Pic t={t} from={w("changed", 22)} name="cross" tone="warning" x={1470} y={626} size={140} />
        <Show t={t} from={changed + 0.3} dist={0} style={FILL}>
          <Caption x={250} top={764} width={380} tone="warning">
            ONE BYTE CHANGED
          </Caption>
        </Show>
        <Show t={t} from={w("changed", 14)} dist={0} style={FILL}>
          <Caption x={770} top={764} width={380}>
            UNLOCKED · RIGHT PHRASE
          </Caption>
        </Show>
        <Show t={t} from={w("changed", 16)} dist={0} style={FILL}>
          <Caption x={1260} top={764} width={440} tone="warning">
            NO ERROR · A WRONG FILE
          </Caption>
        </Show>
        <Show t={t} from={w("changed", 18)} dist={0} style={{ position: "absolute", left: 330, top: 822, width: 962 }}>
          <Dump t={t} compact title="changed.dec" meta="THE FIRST 16 BYTES · AFTER THE UNLOCK" lines={[DUMP.changedDec[0]]} marks={[{ line: 0, from: 0, to: 16, at: w("changed", 23), tone: "warning" }]} />
        </Show>
      </Show>

      {/* Locking is one job. Noticing a change is another — and the manual says so. */}
      <Show t={t} from={job} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Locking is one job" />
        <Pic t={t} from={job} name="lock" tone="info" x={400} y={240} size={260} />
        <Pic t={t} from={second} name="file" x={1080} y={240} size={260} />
        <Pic t={t} from={second + 0.3} name="magnifier" tone="warning" x={1240} y={390} size={240} />
        <Show t={t} from={job + 0.3} dist={0} style={FILL}>
          <Caption x={300} top={670} width={460} tone="info">
            LOCKING
          </Caption>
          <Caption x={300} top={712} width={460} tone="muted">
            HIDES WHAT A FILE MEANS
          </Caption>
        </Show>
        <Show t={t} from={second + 0.6} dist={0} style={FILL}>
          <Caption x={1000} top={670} width={600} tone="warning">
            NOTICING A CHANGE
          </Caption>
          <Caption x={1000} top={712} width={600} tone="muted">
            ANOTHER JOB — THIS COMMAND WAS NOT BUILT FOR IT
          </Caption>
        </Show>
        <Show t={t} from={w("another-job", 19) - 0.6} dist={0} style={{ position: "absolute", left: 210, top: 790, width: 1500 }}>
          <Quote title={QUOTE.noAuthentication.title} meta={QUOTE.noAuthentication.meta} size={30} veiled={t < w("another-job", 19)}>
            {QUOTE.noAuthentication.text}
          </Quote>
        </Show>
      </Show>
    </>
  );
};
