import { Fragment, type CSSProperties } from "react";
import { easeInOut, prog } from "../../../anim";
import { Takeaway, Warning } from "../../../components/Blocks";
import { Arrow, Node, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";
import { EP05_PLAIN_LOGIN, EP05_SECURE_BLOCK } from "../wire";
import { AT, CARD_CAPTION, CARD_LABEL, CARD_LINE, LABEL, card } from "../parts";
import { said } from "../timing";

// 02 / WHY IT MATTERS — why the lock matters: what one listener saw twice, the one difference between the
// two, a laptop that can be taken, and the promise of the episode. B · A · A · A.

const LANES = [
  { y: 400, label: "THE PLAIN LOGIN", seen: "Read as plain letters.", tone: "warning" },
  { y: 724, label: "THE SECURE LOGIN", seen: "Blocks of bytes that said nothing.", tone: "success" },
] as const;

const PARTS = [
  { n: "01", name: "PART ONE" },
  { n: "02", name: "PART TWO" },
  { n: "03", name: "PART THREE" },
];

const PART_CARD: CSSProperties = { position: "absolute", top: 300, width: 544, height: 300, boxSizing: "border-box", borderRadius: L.radius, padding: "36px 40px" };

/** A laptop drawn as a diagram draws it: a screen with a file on it, and a base. */
const Laptop: React.FC<{ left: number; top: number; taken: number }> = ({ left, top, taken }) => (
  <svg width={464} height={330} style={{ ...OVERLAY, left, top, transform: `translateX(${taken * 60}px)` }}>
    <rect x={92} y={30} width={280} height={180} rx={8} fill={C.surface} stroke={C.charcoal} strokeWidth={3} />
    <rect x={132} y={70} width={120} height={100} rx={4} fill={taken > 0.5 ? C.dangerSoft : C.accentSoft} stroke={taken > 0.5 ? C.danger : C.accent} strokeWidth={2.5} />
    <line x1={152} y1={96} x2={212} y2={96} stroke={C.accent} strokeWidth={2.5} />
    <line x1={152} y1={118} x2={232} y2={118} stroke={C.accent} strokeWidth={2.5} />
    <path d="M62 210 L402 210 L442 262 L22 262 Z" fill={C.surface} stroke={C.charcoal} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);

export const StakesScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const difference = at("difference");
  const rest = at("at-rest");
  const promise = at("promise");
  const again = w("last-time", 16);

  return (
    <>
      {/* One listener, two lines: what each login looked like on the way */}
      <Show t={t} from={0} out={difference} dist={0} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="One listener saw two different things" />
        {LANES.map((lane, i) => (
          <Fragment key={lane.label}>
            <Tag x={96} top={lane.y - 134} width={700} style={LABEL}>
              {lane.label}
            </Tag>
            <Node x={96} y={lane.y - 55} w={220} h={110} title="YOU" faded={i > 0 && t < again} />
            <Arrow x1={316} x2={804} y={lane.y} progress={i === 0 ? 1 : prog(t, again, 0.7)} />
            {i === 0 ? (
              <Show t={t} from={w("last-time", 6)} style={FILL}>
                <Node x={804} y={lane.y - 55} w={312} h={110} title="THE LISTENER" tone="warning" />
              </Show>
            ) : (
              <Node x={804} y={lane.y - 55} w={312} h={110} title="THE LISTENER" tone="warning" faded={t < again} />
            )}
            <Arrow x1={1116} x2={1604} y={lane.y} progress={i === 0 ? 1 : prog(t, again + 0.4, 0.7)} />
            <Node x={1604} y={lane.y - 55} w={220} h={110} title="LOGIN PAGE" faded={i > 0 && t < again + 0.4} />
            <Show t={t} from={w("last-time", i === 0 ? 10 : 25)} dist={0} style={FILL}>
              <Tag x={680} top={lane.y + 84} width={560} align="center" tone={lane.tone} style={{ fontSize: 28 }}>
                {lane.seen}
              </Tag>
            </Show>
          </Fragment>
        ))}
      </Show>

      {/* The one difference: as written, and encrypted */}
      <Show t={t} from={difference} out={rest} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The difference was the lock" />
        <Show t={t} from={difference} style={card(96, 290, 844, 270)}>
          <div style={{ ...CARD_LABEL, color: C.dangerInk }}>ONE LOGIN · AS IT WAS WRITTEN</div>
          <div style={{ ...CARD_LINE, minHeight: 52, visibility: t < w("difference", 11) ? "hidden" : "visible" }}>
            <span style={mono(26, C.navy, 500)}>{EP05_PLAIN_LOGIN.text}</span>
          </div>
          <Show t={t} from={w("difference", 13)} dist={0} style={CARD_CAPTION}>
            Travelled as it was written.
          </Show>
        </Show>
        <Show t={t} from={difference + 0.15} style={card(980, 290, 844, 270)}>
          <div style={{ ...CARD_LABEL, color: C.successInk }}>THE SAME LOGIN · ENCRYPTED</div>
          <div style={{ ...CARD_LINE, minHeight: 52, visibility: t < w("difference", 18) ? "hidden" : "visible" }}>
            <span style={mono(26, C.navy, 500)}>{EP05_SECURE_BLOCK[0].hex}</span>
          </div>
          <Show t={t} from={w("difference", 20)} dist={0} style={CARD_CAPTION}>
            Travelled encrypted.
          </Show>
        </Show>
      </Show>

      {/* A laptop can be taken, and the file goes with it */}
      <Show t={t} from={rest} out={promise} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="A laptop can be taken, and the file goes with it" />
        <Laptop left={1310} top={250} taken={easeInOut(prog(t, w("at-rest", 13), 0.6))} />
        <div style={{ position: "absolute", left: 96, top: 250, width: 1200, ...text(48, C.navy, 500), lineHeight: 1.3 }}>
          A file saved on a laptop is <span style={{ color: C.accent }}>data at rest</span>.
        </div>
        <Show t={t} from={w("at-rest", 17)} style={{ ...AT, top: 430, width: 1200 }}>
          <Warning label="IF THE LAPTOP IS TAKEN" size={44}>
            The thief holds the file.
          </Warning>
        </Show>
        <Show t={t} from={w("at-rest", 22)} style={{ ...AT, top: 640, width: 1200 }}>
          <Takeaway size={44}>Whether they hold what it means depends on the lock.</Takeaway>
        </Show>
      </Show>

      {/* The promise: three parts, each to be named */}
      <Show t={t} from={promise} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="You will name the three parts of this lock" />
        {PARTS.map((part, i) => {
          const on = t >= w("promise", 10) + i * 0.35;
          return (
            <div
              key={part.n}
              style={{
                ...PART_CARD,
                left: 96 + i * 592,
                background: on ? C.accentSoft : C.surface,
                border: `1.5px solid ${on ? C.accent : C.line}`,
              }}
            >
              <div style={{ ...mono(56, on ? C.accent : C.muted, 500) }}>{part.n}</div>
              <div style={{ ...text(36, C.navy, 600), marginTop: 20 }}>{part.name}</div>
              <div style={{ ...text(T.label, C.muted), marginTop: 12 }}>its name comes next</div>
            </div>
          );
        })}
        <Show t={t} from={w("start", 2)} style={{ ...AT, top: 690, ...text(44, C.navy, 500), lineHeight: 1.3 }}>
          Take the lock apart, and give every part its name.
        </Show>
      </Show>
    </>
  );
};
