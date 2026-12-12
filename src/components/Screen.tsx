import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { easeInOut, easeOut, prog } from "../anim";
import { C, F, L, T } from "../theme";

/** The three screen categories of the design standard: A — concept explanation, B — technical diagram, C — practical demonstration. */
export type Category = "A" | "B" | "C";

/** Sans text at one of the type scale's sizes. */
export const text = (size: number = T.body, colour: string = C.charcoal, weight = 400): CSSProperties => ({
  fontFamily: F.sans,
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1.4,
  color: colour,
});

/** The heading of a screen: navy, prominent, tight leading. */
export const heading = (size: number = T.h1, weight = 600): CSSProperties => ({
  fontFamily: F.sans,
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1.15,
  letterSpacing: "-0.02em",
  color: C.navy,
});

/** Monospace text — commands, bytes, addresses. Its spaces and line breaks are kept exactly. */
export const mono = (size: number = T.code, colour: string = C.charcoal, weight = 400): CSSProperties => ({
  fontFamily: F.mono,
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1.55,
  whiteSpace: "pre",
  color: colour,
});

/** A full-frame layer that diagrams draw into. It never covers anything for the viewer's pointer. */
export const OVERLAY: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none" };

/** A block that fills the screen — what every screen or diagram layer is positioned with. */
export const FILL: CSSProperties = { position: "absolute", inset: 0 };

/** The heading's place on the frame — for a screen whose heading changes while the screen stays. */
export const TITLE: CSSProperties = { position: "absolute", left: L.margin, right: L.margin, top: L.titleTop, ...heading() };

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

/**
 * The frame every screen sits in: the white canvas, the fixed margins, the section label (`chapter`,
 * straight from the timeline) and the screen's heading. The heading is the one sentence the screen
 * stands on — it does not follow the narration word by word. `category` is declared, never drawn:
 * it names the kind of screen for the storyboard and the design check. `prose` marks a screen whose subject
 * is a document — a source list, a quoted passage — which the design check excuses from its word budget.
 */
type ScreenProps = { category: Category; chapter: string; title?: ReactNode; titleSize?: number; prose?: boolean; children?: ReactNode };

export const Screen: React.FC<ScreenProps> = ({ chapter, title, titleSize = T.h1, children }) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: L.margin,
        top: L.labelTop,
        ...text(T.label, C.accent, 600),
        letterSpacing: "0.08em",
      }}
    >
      {chapter}
    </div>
    {title !== undefined && (
      <div style={{ position: "absolute", left: L.margin, right: L.margin, top: L.titleTop, ...heading(titleSize) }}>{title}</div>
    )}
    {children}
  </AbsoluteFill>
);
