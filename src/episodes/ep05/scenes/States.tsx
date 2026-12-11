import { Fragment, type CSSProperties } from "react";
import { easeOut, prog } from "../../../anim";
import { Definition, Highlight } from "../../../components/Blocks";
import { Arrow, Marker, Node, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";
import { envelope } from "./Hook";

// 03 / TWO STATES — a letter in the mailbag or in the drawer, then the same three things in two states.
// A: the analogy and its two words · B: three journeys, each with a moving half and a waiting half.

const FRAME: CSSProperties = {
  position: "absolute",
  top: 270,
  width: 844,
  height: 320,
  boxSizing: "border-box",
  background: C.surface,
  border: `1.5px solid ${C.line}`,
  borderRadius: L.radius,
};
/** The blue rule that marks the panel being named. */
const LIT: CSSProperties = { position: "absolute", inset: -1.5, border: `1.5px solid ${C.accent}`, borderRadius: L.radius + 1.5 };
const PANEL_LABEL: CSSProperties = { position: "absolute", left: 32, top: 28, ...text(T.label, C.navy, 600), letterSpacing: "0.04em" };

const ROWS = [
  {
    y: 360,
    from: "YOUR DEVICE",
    to: "WEBSITE",
    moving: "the login, on its way",
    waiting: "a record of you",
    where: "on the website's server",
  },
  { y: 570, from: "YOUR APP", to: "THE BANK", moving: "the transfer", waiting: "the bank's records", where: "" },
  {
    y: 780,
    from: "A CLOUD BUCKET",
    to: "YOUR DEVICE",
    moving: "the file, each time you open it",
    waiting: "in the bucket",
    where: "until you open it",
  },
];

export const StatesScene: React.FC<SceneProps> = ({ scene, t, at }) => {
  const letter = at("letter");
  const transit = at("transit");
  const rest = at("rest");
  const server = at("server");
  const bucket = at("bucket");
  const journey = at("journey");
  const stored = at("stored");
  const transfer = at("transfer");
  const cloud = at("cloud");
  const places = at("places");
  const inStore = easeOut(prog(t, places + 7.3, 0.3));
  const rows = [
    { ...ROWS[0], transitAt: journey + 1.5, restAt: stored + 3 },
    { ...ROWS[1], transitAt: transfer + 2.3, restAt: transfer + 4.9 },
    { ...ROWS[2], transitAt: cloud + 6, restAt: cloud + 0.9 },
  ];

  return (
    <>
      <Show t={t} from={0} out={journey} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Think of a secret as a letter" />
        <Show t={t} from={letter + 2.4} style={{ position: "absolute", left: 96, right: 96, top: 190, ...text(T.body, C.charcoal) }}>
          At any moment it is either in the mailbag, or in the drawer.
        </Show>

        <div style={{ ...FRAME, left: 96 }}>
          <div style={{ ...PANEL_LABEL, color: t >= transit + 1.8 ? C.accentInk : C.navy }}>IN THE MAILBAG</div>
          <svg width={844} height={320} style={OVERLAY}>
            <line x1={60} y1={200} x2={784} y2={200} stroke={C.line} strokeWidth={3} />
            {envelope(70 + ((t * 105) % 660), 178, C.accent)}
          </svg>
          <div style={{ ...LIT, opacity: easeOut(prog(t, transit + 1.8, 0.4)) }} />
        </div>
        <div style={{ ...FRAME, left: 980 }}>
          <div style={PANEL_LABEL}>IN THE DRAWER</div>
          <svg width={844} height={320} style={OVERLAY}>
            <rect x={300} y={56} width={244} height={62} rx={4} fill="none" stroke={C.charcoal} strokeWidth={2.5} />
            {envelope(396, 68, C.navy)}
            <rect x={300} y={124} width={244} height={112} rx={4} fill="none" stroke={C.charcoal} strokeWidth={2.5} />
            <line x1={300} y1={180} x2={544} y2={180} stroke={C.charcoal} strokeWidth={2} />
            <line x1={396} y1={152} x2={448} y2={152} stroke={C.charcoal} strokeWidth={4} />
            <line x1={396} y1={208} x2={448} y2={208} stroke={C.charcoal} strokeWidth={4} />
          </svg>
        </div>

        <Show t={t} from={transit + 1.8} style={{ position: "absolute", left: 96, width: 844, top: 624 }}>
          <div style={{ ...text(26, C.accentInk, 600), letterSpacing: "0.04em" }}>DATA IN TRANSIT</div>
          <div style={{ ...text(T.body, C.charcoal), marginTop: 10 }}>Moving — from your laptop to the bank, or from your phone to a website.</div>
        </Show>
        <Show t={t} from={rest + 1.6} style={{ position: "absolute", left: 980, width: 844, top: 624 }}>
          <div style={{ ...text(26, C.navy, 600), letterSpacing: "0.04em" }}>DATA AT REST</div>
          <div style={{ ...text(T.body, C.charcoal), marginTop: 10 }}>
            Waiting — on the bank's <Highlight t={t} from={server + 1.9}>server</Highlight>, in a{" "}
            <Highlight t={t} from={bucket + 0.6}>cloud bucket</Highlight>, or on your own disk.
          </div>
        </Show>
        <div style={{ position: "absolute", left: 96, right: 96, top: 776 }}>
          <Show t={t} from={server + 1.9}>
            <Definition term="server">a computer somewhere else that holds a page, or your data.</Definition>
          </Show>
          <Show t={t} from={bucket + 0.6}>
            <Definition term="cloud bucket">a folder that is stored on a company's machines instead of on yours.</Definition>
          </Show>
        </div>
      </Show>

      <Show t={t} from={journey} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The same three things, in two states" />
        <div style={{ position: "absolute", left: 416, top: 244, width: 594, textAlign: "center", ...text(T.label, C.accentInk, 600), letterSpacing: "0.04em" }}>
          IN TRANSIT · MOVING
        </div>
        <div style={{ position: "absolute", left: 1300, top: 244, width: 524, textAlign: "center", ...text(T.label, C.navy, 600), letterSpacing: "0.04em" }}>
          AT REST · WAITING
        </div>
        <div style={{ position: "absolute", left: 96, right: 96, top: 292, height: 1.5, background: C.line }} />
        {rows.map((row, i) => {
          const started = t >= Math.min(row.transitAt, row.restAt);
          return (
            <Fragment key={row.y}>
              <Node x={96} y={row.y - 52} w={300} h={104} title={row.from} faded={!started} />
              <Arrow
                x1={416}
                x2={1010}
                y={row.y}
                progress={prog(t, row.transitAt, 0.7)}
                colour={C.accent}
                label={row.moving}
                labelColour={C.accentInk}
                labelDy={-54}
              />
              <Node x={1030} y={row.y - 52} w={220} h={104} title={row.to} faded={!started} />
              {t >= row.restAt && (
                <Node
                  x={1300}
                  y={row.y - 52}
                  w={524}
                  h={104}
                  title={row.waiting}
                  sub={row.where || undefined}
                  style={i === 2 ? { paddingLeft: 24 + 64 * inStore } : undefined}
                />
              )}
            </Fragment>
          );
        })}
        <Show t={t} from={places + 6.6} dist={0} style={FILL}>
          <Marker x={713} y={360} ring={C.accent} />
        </Show>
        <Show t={t} from={places + 6.6} style={FILL}>
          <Tag x={416} top={386} width={594} tone="warning" align="center">
            THE ATTACKER · ON THE PATH
          </Tag>
        </Show>
        <Show t={t} from={places + 7.3} dist={0} style={{ ...FILL, opacity: inStore }}>
          <Marker x={1342} y={780} />
        </Show>
        <Show t={t} from={places + 7.3} style={FILL}>
          <Tag x={1300} top={848} width={524} tone="warning">
            THE ATTACKER · INSIDE THE STORE
          </Tag>
        </Show>
        <Show t={t} from={places + 0.2} style={{ position: "absolute", left: 96, right: 96, top: 912, ...text(34, C.navy, 600) }}>
          Two states need different protections: the attacker stands in a different place for each.
        </Show>
      </Show>
    </>
  );
};
