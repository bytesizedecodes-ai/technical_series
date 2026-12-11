import type { CSSProperties, ReactNode } from "react";
import { easeInOut, easeOut, prog, typeText } from "../../anim";
import { alpha, C, F } from "../../theme";
import type { WireLine } from "./wire";

// The pieces Episode 0's scenes are built from. Everything is a pure function of time, so any frame
// renders on its own and a review still shows exactly what the film shows at that moment.

/** A full-frame layer that diagrams draw into. It never covers anything for the viewer's pointer. */
export const OVERLAY: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none" };

/** The sans headline used at the top of a scene. */
export const head = (size = 46, weight = 600): CSSProperties => ({
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1.14,
  letterSpacing: "-0.02em",
  color: C.ink,
});

/** Text in the mono face, its spaces and line breaks kept exactly. */
export const mono = (size: number, colour: string, weight = 400): CSSProperties => ({
  fontFamily: F.mono,
  fontSize: size,
  fontWeight: weight,
  whiteSpace: "pre",
  color: colour,
});

/** Which of the listed start times has been reached: the index of the last one at or before `t`. */
export const stageAt = (t: number, starts: number[]) => starts.reduce((n, start, i) => (t >= start ? i : n), -1);

/** A block that arrives at `from` and, when `out` is given, leaves there. Nothing outside that window. */
export const Show: React.FC<{
  t: number;
  from: number;
  out?: number;
  dist?: number;
  style?: CSSProperties;
  children?: ReactNode;
}> = ({ t, from, out, dist = 10, style, children }) => {
  if (t < from || (out !== undefined && t >= out + 0.3)) return null;
  const inn = easeOut(prog(t, from, 0.34));
  const gone = out === undefined ? 0 : easeInOut(prog(t, out, 0.3));
  return (
    <div style={{ opacity: inn * (1 - gone), transform: `translateY(${(1 - inn) * dist}px)`, ...style }}>
      {children}
    </div>
  );
};

/** Small mono label above a headline. */
export const Kicker: React.FC<{ children: ReactNode; tone?: "accent" | "danger"; style?: CSSProperties }> = ({
  children,
  tone = "accent",
  style,
}) => (
  <div
    style={{
      ...mono(19, tone === "danger" ? C.dangerInk : C.accentInk, 500),
      letterSpacing: "0.1em",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Borderless statement: the colour is carried by the bar and the tint, with no outline. */
export const Band: React.FC<{
  label: string;
  tone?: "accent" | "danger";
  size?: number;
  style?: CSSProperties;
  children: ReactNode;
}> = ({ label, tone = "accent", size = 34, style, children }) => {
  const th =
    tone === "accent"
      ? { bar: C.accent, tint: C.accentSoft, ink: C.accentInk }
      : { bar: C.danger, tint: C.dangerSoft, ink: C.dangerInk };
  return (
    <div style={{ display: "flex", background: th.tint, borderRadius: 6, padding: "20px 28px", gap: 22, ...style }}>
      <div style={{ width: 5, borderRadius: 3, background: th.bar, flexShrink: 0 }} />
      <div>
        <div style={{ ...mono(17, th.ink, 500), letterSpacing: "0.1em" }}>{label}</div>
        <div style={{ fontSize: size, fontWeight: 500, lineHeight: 1.3, color: C.ink, marginTop: 8 }}>{children}</div>
      </div>
    </div>
  );
};

/** A numbered annotation: the number in mono, the sentence beside it, an optional line under that. */
export const Note: React.FC<{
  n: string;
  tone?: "accent" | "danger";
  sub?: string;
  style?: CSSProperties;
  children: ReactNode;
}> = ({ n, tone = "accent", sub, style, children }) => (
  <div style={{ display: "flex", gap: 16, alignItems: "baseline", ...style }}>
    <span style={{ ...mono(20, tone === "danger" ? C.danger : C.accent, 500), flexShrink: 0 }}>{n}</span>
    <div>
      <div style={{ fontSize: 26, lineHeight: 1.4, color: C.ink }}>{children}</div>
      {sub && (
        <div style={{ ...mono(19, C.muted), whiteSpace: "pre-wrap", marginTop: 8 }}>{sub}</div>
      )}
    </div>
  </div>
);

/** A word and its plain meaning, on one row. */
export const Gloss: React.FC<{ term: string; style?: CSSProperties; children: ReactNode }> = ({ term, style, children }) => (
  <div
    style={{
      display: "flex",
      gap: 28,
      alignItems: "baseline",
      padding: "22px 0",
      borderTop: `1px solid ${C.lineSoft}`,
      ...style,
    }}
  >
    <span style={{ ...mono(24, C.accentInk, 500), width: 250, flexShrink: 0 }}>{term}</span>
    <span style={{ fontSize: 28, lineHeight: 1.4, color: C.body }}>{children}</span>
  </div>
);

/** Quoted words whose tint arrives at `from`; the words themselves are on screen from the start. */
export const Hl: React.FC<{ t: number; from: number; tone?: "accent" | "danger"; children: ReactNode }> = ({
  t,
  from,
  tone = "accent",
  children,
}) => {
  const on = easeOut(prog(t, from, 0.3));
  return (
    <span
      style={{
        borderRadius: 3,
        boxShadow: `0 0 0 5px ${alpha(tone === "danger" ? C.dangerTint : C.accentTint, on)}, inset 0 -3px 0 ${alpha(tone === "danger" ? C.danger : C.accent, on)}`,
      }}
    >
      {children}
    </span>
  );
};

/** One line of a wire dump as the relay wrote it. `mark` colours a run of the printable characters. */
export const HexLine: React.FC<{
  line: WireLine;
  size?: number;
  tone?: "accent" | "danger";
  mark?: [number, number];
}> = ({ line, size = 22, tone = "danger", mark }) => {
  const tint = tone === "danger" ? { background: C.dangerTint, color: C.dangerInk } : { background: C.accentTint, color: C.accentInk };
  const [from, to] = mark ?? [0, 0];
  return (
    <div style={{ ...mono(size, C.body), lineHeight: 1.55 }}>
      <span style={{ color: C.muted }}>{line.offset}</span>
      <span>{"  "}{line.hex}{" ".repeat(47 - line.hex.length)}</span>
      <span>{"  "}</span>
      <span style={{ color: C.muted }}>{line.text.slice(0, from)}</span>
      {to > from && <span style={{ ...tint, fontWeight: 500 }}>{line.text.slice(from, to)}</span>}
      <span style={{ color: C.muted }}>{line.text.slice(to)}</span>
    </div>
  );
};

type TermLine = { at: number; kind: "cmd" | "out" | "note"; text: string; tone?: "accent" | "danger" };

/** A terminal that fills in line by line. A line keeps its place before it appears, so nothing jumps. */
export const Terminal: React.FC<{ t: number; lines: TermLine[]; size?: number }> = ({ t, lines, size = 22 }) => (
  <div>
    {lines.map((line, i) => {
      const ink = line.tone === "danger" ? C.dangerInk : line.tone === "accent" ? C.accentInk : C.body;
      return (
        <div key={i} style={{ ...mono(size, C.ink), lineHeight: 1.5, minHeight: `${size * 1.5}px`, visibility: t >= line.at ? "visible" : "hidden" }}>
          {line.kind === "cmd" && (
            <>
              <span style={{ color: C.muted }}>$ </span>
              {typeText(line.text, t, line.at, 0.6)}
            </>
          )}
          {line.kind === "note" && <span style={{ color: C.muted }}>{line.text}</span>}
          {line.kind === "out" && (
            <span style={{ color: ink, fontWeight: line.tone ? 500 : 400 }}>{line.text}</span>
          )}
        </div>
      );
    })}
  </div>
);

/** A party in a diagram: a plain box with a 1px rule, a title and, optionally, a second line. */
export const Node: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  title: string;
  sub?: string;
  tone?: "plain" | "accent" | "danger";
  faded?: boolean;
  style?: CSSProperties;
}> = ({ x, y, w, h = 76, title, sub, tone = "plain", faded = false, style }) => {
  const th =
    tone === "accent"
      ? { border: C.accent, bg: C.accentSoft }
      : tone === "danger"
        ? { border: C.danger, bg: C.dangerTint }
        : { border: C.line, bg: C.surface };
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        border: `1.5px solid ${th.border}`,
        background: th.bg,
        borderRadius: 6,
        opacity: faded ? 0.4 : 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 20px",
        ...style,
      }}
    >
      <div style={{ ...mono(19, C.ink, 500) }}>{title}</div>
      {sub && <div style={{ fontSize: 18, color: C.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
};

/** A line from (x1, y) to (x2, y) that draws itself, with its arrowhead appearing when it lands. */
export const Arrow: React.FC<{
  x1: number;
  x2: number;
  y: number;
  progress: number;
  colour?: string;
  width?: number;
  dashed?: boolean;
}> = ({ x1, x2, y, progress, colour = C.ink, width = 2.5, dashed = false }) => {
  const p = easeOut(progress);
  if (p <= 0.01) return null;
  const dir = Math.sign(x2 - x1);
  return (
    <svg width={1920} height={1080} style={OVERLAY}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={colour} strokeWidth={width} strokeDasharray={dashed ? "8 7" : undefined} />
      {p > 0.97 && <polygon points={`${x2},${y} ${x2 - dir * 13},${y - 7} ${x2 - dir * 13},${y + 7}`} fill={colour} />}
    </svg>
  );
};

/** A numbered list of sections: done ones in ink, the current one in cobalt, coming ones in the rule colour. */
export const Rail: React.FC<{ items: string[]; current: number; style?: CSSProperties }> = ({ items, current, style }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 18, ...style }}>
    {items.map((item, i) => (
      <div
        key={item}
        style={{
          ...mono(19, i === current ? C.accentInk : i < current ? C.ink : C.line, i === current ? 500 : 400),
          whiteSpace: "nowrap",
          letterSpacing: "0.04em",
        }}
      >
        {String(i + 1).padStart(2, "0")}  {item}
      </div>
    ))}
  </div>
);
