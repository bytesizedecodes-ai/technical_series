import { Fragment, type CSSProperties } from "react";
import { easeOut, prog } from "../../../anim";
import { Takeaway } from "../../../components/Blocks";
import { Arrow, Marker, Node, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, TITLE, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";

// 01 / THREE THINGS — the hook, a puzzle: three journeys, one listener, and the question the episode answers.
// B: the journey diagram · A: the idea the course stands on · A: the promise of a real test.

const LANES = [
  { y: 372, word: "the login", who: "WEBSITE", did: "you logged in", at: 3 },
  { y: 592, word: "the transfer", who: "THE BANK", did: "you sent money", at: 4.8 },
  { y: 812, word: "the file", who: "A CLOUD BUCKET", did: "you opened a shared file", at: 6.9 },
];

const TESTS = [
  { at: 3, text: "A real login page" },
  { at: 4.4, text: "A real file store" },
  { at: 5.8, text: "A listener on the line" },
];

/** An envelope: a rectangle with its flap, drawn the same way wherever a letter stands for a secret. */
export const envelope = (x: number, y: number, colour: string) => (
  <>
    <rect x={x} y={y} width={52} height={38} rx={3} fill={C.surface} stroke={colour} strokeWidth={2.5} />
    <line x1={x} y1={y} x2={x + 26} y2={y + 22} stroke={colour} strokeWidth={2} />
    <line x1={x + 52} y1={y} x2={x + 26} y2={y + 22} stroke={colour} strokeWidth={2} />
  </>
);

const CARD: CSSProperties = {
  position: "absolute",
  top: 300,
  width: 844,
  height: 300,
  boxSizing: "border-box",
  background: C.surface,
  border: `1.5px solid ${C.line}`,
  borderRadius: L.radius,
};
const CARD_LABEL: CSSProperties = { position: "absolute", left: 36, top: 30, ...text(26, C.navy, 600), letterSpacing: "0.04em" };
const CARD_CAPTION: CSSProperties = { position: "absolute", left: 36, right: 36, bottom: 30, ...text(28, C.charcoal) };

export const HookScene: React.FC<SceneProps> = ({ scene, t, at }) => {
  const three = at("three");
  const attacker = at("attacker");
  const puzzle = at("puzzle");
  const thesis = at("thesis");
  const test = at("test");

  return (
    <>
      <Show t={t} from={0} out={thesis} dist={0} style={FILL}>
        <Screen category="B" chapter={scene.chapter} />
        <Show t={t} from={0} out={puzzle} dist={0} style={TITLE}>
          Three things you probably did this week
        </Show>
        <Show t={t} from={puzzle + 0.1} dist={0} style={TITLE}>
          Which of the three can the attacker read?
        </Show>

        {/* The ground the three journeys cross, and the one person on it */}
        <div
          style={{
            position: "absolute",
            left: 800,
            top: 290,
            width: 264,
            height: 604,
            background: C.dangerSoft,
            borderRadius: L.radius,
            opacity: easeOut(prog(t, attacker, 0.5)),
          }}
        />
        <Show t={t} from={attacker + 0.3} dist={0} style={FILL}>
          <Tag x={800} top={312} width={264} align="center" style={{ ...mono(T.small, C.muted, 500), letterSpacing: "0.08em" }}>
            THE NETWORK
          </Tag>
        </Show>
        <Node x={96} y={537} w={260} h={110} title="YOU" sub="your browser · your bank's app" />
        {LANES.map((lane, i) => (
          <Fragment key={lane.word}>
            <Node x={1384} y={lane.y - 62} w={440} h={124} title={lane.who} sub={lane.did} faded={t < three + lane.at} />
            <Arrow x1={356} x2={1384} y={lane.y} progress={prog(t, three + lane.at, 0.7)} />
            <Show t={t} from={three + lane.at + 0.4} dist={0} style={FILL}>
              <Tag x={356} top={lane.y + 24} width={444} align="center">
                {lane.word}
              </Tag>
            </Show>
            <Show t={t} from={attacker + 5.2 + i * 0.35} dist={0} style={FILL}>
              <Marker x={932} y={lane.y} diameter={22} ring={C.dangerSoft} />
            </Show>
            <Show t={t} from={puzzle + 2.6 + i * 0.7} style={FILL}>
              <Tag x={1384} top={lane.y - 112} width={440} tone="warning">
                READABLE?
              </Tag>
            </Show>
          </Fragment>
        ))}
        <Show t={t} from={attacker + 2.4} dist={0} style={FILL}>
          <Node x={824} y={654} w={216} h={96} title="THE ATTACKER" sub="listening" tone="warning" style={{ background: C.dangerTint }} />
        </Show>
      </Show>

      <Show t={t} from={thesis} out={test} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={TITLE}>
          Every piece of your data is either <span style={{ color: C.accent }}>travelling</span>
          <br />
          or sitting still.
        </div>
        <Show t={t} from={thesis + 2.2} style={{ ...CARD, left: 96 }}>
          <div style={{ ...CARD_LABEL, color: C.accentInk }}>TRAVELLING</div>
          <svg width={844} height={300} style={OVERLAY}>
            <rect x={70} y={120} width={110} height={74} rx={6} fill="none" stroke={C.charcoal} strokeWidth={2.5} />
            <line x1={50} y1={194} x2={200} y2={194} stroke={C.charcoal} strokeWidth={2.5} />
            <line x1={220} y1={157} x2={704} y2={157} stroke={C.line} strokeWidth={3} />
            <polygon points="716,157 700,149 700,165" fill={C.charcoal} />
            <rect x={716} y={104} width={110} height={106} rx={6} fill="none" stroke={C.charcoal} strokeWidth={2.5} />
            <line x1={716} y1={139} x2={826} y2={139} stroke={C.charcoal} strokeWidth={2} />
            <line x1={716} y1={174} x2={826} y2={174} stroke={C.charcoal} strokeWidth={2} />
            {envelope(250 + ((t * 95) % 400), 138, C.accent)}
          </svg>
          <div style={CARD_CAPTION}>On its way from one machine to another.</div>
        </Show>
        <Show t={t} from={thesis + 4.6} style={{ ...CARD, left: 980 }}>
          <div style={CARD_LABEL}>SITTING STILL</div>
          <svg width={844} height={300} style={OVERLAY}>
            <rect x={300} y={44} width={244} height={62} rx={4} fill="none" stroke={C.charcoal} strokeWidth={2.5} />
            {envelope(396, 56, C.navy)}
            <rect x={300} y={112} width={244} height={112} rx={4} fill="none" stroke={C.charcoal} strokeWidth={2.5} />
            <line x1={300} y1={168} x2={544} y2={168} stroke={C.charcoal} strokeWidth={2} />
            <line x1={396} y1={140} x2={448} y2={140} stroke={C.charcoal} strokeWidth={4} />
            <line x1={396} y1={196} x2={448} y2={196} stroke={C.charcoal} strokeWidth={4} />
          </svg>
          <div style={CARD_CAPTION}>Stored on a machine, waiting.</div>
        </Show>
        <Show t={t} from={thesis + 6.4} style={{ position: "absolute", left: 96, right: 96, top: 656 }}>
          <Takeaway size={40}>And which of the two it is decides who can read it.</Takeaway>
        </Show>
      </Show>

      <Show t={t} from={test} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Tested, not guessed" />
        {TESTS.map((item, i) => (
          <Show key={item.text} t={t} from={test + item.at} style={{ position: "absolute", left: 96 + i * 592, top: 470, width: 544 }}>
            <div style={{ background: C.surfaceAlt, borderRadius: L.radius, padding: "44px 40px" }}>
              <div style={{ ...mono(T.label, C.accent, 500) }}>0{i + 1}</div>
              <div style={{ ...text(38, C.navy, 600), lineHeight: 1.25, marginTop: 18 }}>{item.text}</div>
            </div>
          </Show>
        ))}
      </Show>
    </>
  );
};
