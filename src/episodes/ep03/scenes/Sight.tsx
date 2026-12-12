import { prog } from "../../../anim";
import { Point, Quote, Takeaway, Warning } from "../../../components/Blocks";
import { HexDump, Terminal, Window } from "../../../components/Code";
import { Arrow, Node, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L } from "../../../theme";
import { BYTES, CMD, DUMP, EP05_SECURE_BLOCK, EXIT, QUOTE, RECORDED } from "../wire";
import { ACCENT_LABEL, AT, ClosingLine, CommandLine, Dump, LABEL, card } from "../parts";
import { said } from "../timing";

// 06 / IN PLAIN SIGHT — what kind of lock this is: the data stays visible and keeps its meaning, in transit
// and at rest; and the one limit this command has. A · B · A · B · A · C · A.

const WIDE = 1920 - L.margin * 2;

/** A padlock as a diagram draws it: a shackle, a body, a keyhole. */
const Padlock: React.FC = () => (
  <svg width={560} height={230} style={OVERLAY}>
    <path d="M220 110 V62 a60 60 0 0 1 120 0 V110" fill="none" stroke={C.charcoal} strokeWidth={10} strokeLinecap="round" />
    <rect x={160} y={110} width={240} height={118} rx={14} fill={C.surface} stroke={C.charcoal} strokeWidth={6} />
    <circle cx={280} cy={160} r={17} fill="none" stroke={C.charcoal} strokeWidth={6} />
    <line x1={280} y1={177} x2={280} y2={205} stroke={C.charcoal} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export const SightScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const copy = at("copy");
  const title = at("title");
  const listener = at("listener");
  const limit = at("limit");
  const changed = at("changed");
  const job = at("another-job");

  return (
    <>
      {/* A padlock keeps people away from what it protects. This lock does not. */}
      <Show t={t} from={0} out={copy} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="A padlock keeps people away. This lock does not" />
        <div style={card(96, 260, 560, 470)}>
          <div style={{ position: "absolute", left: 40, top: 34, ...LABEL }}>THE EASY PICTURE</div>
          <div style={{ position: "absolute", left: 0, top: 92 }}>
            <Padlock />
          </div>
          <Show t={t} from={w("padlock", 10)} dist={0} style={{ position: "absolute", left: 40, right: 40, bottom: 34, ...text(36, C.navy, 500), lineHeight: 1.3 }}>
            It keeps people away from what it protects.
          </Show>
        </div>
        <Show t={t} from={w("padlock", 17)} style={card(760, 260, 1064, 470)}>
          <div style={{ position: "absolute", left: 40, top: 34, ...ACCENT_LABEL }}>THIS LOCK DOES NOT</div>
          <div style={{ position: "absolute", left: 40, top: 92, width: 984 }}>
            <Dump t={t} compact title="note.enc" meta={`${BYTES.noteEnc} BYTES`} lines={DUMP.noteEnc} size={26} />
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, ...text(36, C.accentInk, 600), lineHeight: 1.3 }}>
            The locked file is there for anyone to hold.
          </div>
        </Show>
      </Show>

      {/* The locked file can go anywhere */}
      <Show t={t} from={copy} out={title} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The locked file can go anywhere, in plain sight" />
        <Node x={96} y={380} w={440} h={150} title="THE LOCKED FILE" sub={`note.enc · ${BYTES.noteEnc} bytes`} />
        <Arrow x1={536} x2={740} y={455} progress={prog(t, w("copy", 7), 0.6)} />
        <Node x={740} y={380} w={440} h={150} title="SENT" sub="in transit" faded={t < w("copy", 7) + 0.4} />
        <Arrow x1={1180} x2={1384} y={455} progress={prog(t, w("copy", 10), 0.6)} />
        <Node x={1384} y={380} w={440} h={150} title="STORED ON A SERVER" sub="at rest" faded={t < w("copy", 10) + 0.4} />
        <Show t={t} from={w("copy", 14)} style={FILL}>
          <Tag x={96} top={620} width={WIDE} align="center" tone="info" style={{ fontSize: 30 }}>
            IN TRANSIT OR AT REST — IN PLAIN SIGHT THE WHOLE WAY
          </Tag>
        </Show>
        <Show t={t} from={w("copy", 27)} dist={0} style={FILL}>
          <Tag x={96} top={706} width={WIDE} align="center" tone="success" style={{ fontSize: 36 }}>
            Without the key, they cannot read it.
          </Tag>
        </Show>
      </Show>

      {/* What the title means */}
      <Show t={t} from={title} out={listener} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 300 }}>
          <div style={LABEL}>THE TITLE OF THIS EPISODE</div>
        </div>
        <Show t={t} from={w("title", 3)} dist={0} style={{ ...AT, top: 350 }}>
          <ClosingLine size={64}>Locking a message in plain sight.</ClosingLine>
        </Show>
        <Show t={t} from={w("title", 13)} style={{ ...AT, top: 530, ...text(56, C.navy, 600), lineHeight: 1.2 }}>
          The data is visible.
        </Show>
        <Show t={t} from={w("title", 18)} style={{ ...AT, top: 630, ...text(56, C.accentInk, 600), lineHeight: 1.2 }}>
          Its meaning is not.
        </Show>
      </Show>

      {/* What the listener in the last episode recorded */}
      <Show t={t} from={listener} out={limit} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The listener held the bytes, not the meaning" />
        <Node x={96} y={250} w={400} h={120} title="THE LISTENER" tone="warning" />
        <Arrow x1={496} x2={900} y={310} progress={prog(t, w("listener", 13), 0.6)} />
        <Show t={t} from={w("listener", 13) + 0.3} dist={0} style={FILL}>
          <Tag x={940} top={286} width={884} style={{ ...ACCENT_LABEL, fontSize: 28 }}>
            RECORDED EVERY BYTE OF THE SECURE LOGIN
          </Tag>
        </Show>
        <div style={{ ...AT, top: 440 }}>
          <Window title="WHAT THE LISTENER RECORDED ON THE SECURE LINE" meta="THE FIRST 16 BYTES">
            <div style={{ visibility: t < w("listener", 18) ? "hidden" : "visible" }}>
              <HexDump lines={EP05_SECURE_BLOCK} size={30} />
              <div style={mono(30, C.muted)}>···</div>
            </div>
          </Window>
        </div>
        <Show t={t} from={w("listener", 26)} style={{ ...AT, top: 700 }}>
          <Takeaway size={40}>Ciphertext — locked in front of them.</Takeaway>
        </Show>
      </Show>

      {/* The limit: its check that a file is unchanged is weak */}
      <Show t={t} from={limit} out={changed} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Now the limit — and it matters" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="THIS COMMAND" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine t={t} text={CMD.lock} at={limit} />
          </Window>
        </div>
        <Show t={t} from={w("limit", 8)} style={{ position: "absolute", left: 96, top: 430, width: 1000, ...text(48, C.navy, 500), lineHeight: 1.3 }}>
          This command&apos;s check that the file is unchanged
        </Show>
        <Show t={t} from={w("limit", 16)} dist={0} style={{ position: "absolute", left: 1240, top: 396, ...text(150, C.danger, 700), lineHeight: 1, letterSpacing: "-0.03em" }}>
          WEAK
        </Show>
        <Show t={t} from={w("limit", 18)} style={{ ...AT, top: 700 }}>
          <Warning size={44}>A change can slip past it.</Warning>
        </Show>
      </Show>

      {/* One changed byte, unlocked with the right phrase: no error, a wrong file */}
      <Show t={t} from={changed} out={job} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="One changed byte. No error. A wrong file" />
        <div style={{ ...AT, top: 210 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine t={t} text={CMD.copy} at={w("changed", 2)} />
            <CommandLine t={t} text={CMD.changeByte} at={w("changed", 4)} />
            <CommandLine
              t={t}
              text={CMD.unlockChanged}
              at={w("changed", 10)}
              parts={[{ word: 10, at: w("changed", 14), tone: "info" }]}
            />
            <Terminal t={t} lines={[{ at: w("changed", 16), kind: "note", text: `nothing printed · exit status ${EXIT.unlockChanged}` }]} />
          </Window>
        </div>
        <Show t={t} from={w("changed", 18)} dist={0} style={{ position: "absolute", left: 96, top: 506, width: 1160 }}>
          <Dump
            t={t}
            title="changed.dec"
            meta={`RECORDED ${RECORDED.stamp}`}
            lines={DUMP.changedDec}
            size={24}
            marks={[
              { line: 0, from: 0, to: 16, at: w("changed", 23), tone: "warning" },
              { line: 1, from: 4, to: 5, at: w("changed", 23), tone: "warning" },
            ]}
          />
        </Show>
        <div style={{ position: "absolute", left: 1320, top: 530, width: 504 }}>
          <Show t={t} from={w("changed", 18)} style={{ ...text(44, C.navy, 500), lineHeight: 1.3 }}>Out came a file,</Show>
          <Show t={t} from={w("changed", 22)} dist={0} style={{ ...text(44, C.dangerInk, 600), lineHeight: 1.3 }}>
            and the file was wrong.
          </Show>
        </div>
      </Show>

      {/* Locking is one job. Noticing a change is another — and the manual says so. */}
      <Show t={t} from={job} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Locking is one job. Noticing a change is another" />
        <div style={{ ...AT, top: 240 }}>
          <Show t={t} from={job} dist={0}>
            <Point n="1">Locking — hides what a file means.</Point>
          </Show>
          <Show t={t} from={w("another-job", 6)} style={{ marginTop: 36 }}>
            <Point n="2">Noticing a change — this command was not built for it.</Point>
          </Show>
        </div>
        <Show t={t} from={w("another-job", 19) - 0.6} dist={0} style={{ ...AT, top: 470 }}>
          <Quote title={QUOTE.noAuthentication.title} meta={QUOTE.noAuthentication.meta} size={36} veiled={t < w("another-job", 19)}>
            {QUOTE.noAuthentication.text}
          </Quote>
        </Show>
      </Show>
    </>
  );
};
