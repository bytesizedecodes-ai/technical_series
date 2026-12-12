import type { CSSProperties, ReactNode } from "react";
import { easeOut, prog } from "../anim";
import { C, L, T } from "../theme";
import { OVERLAY, Show, mono, text } from "./Screen";
import { TONES, type Tone } from "./Blocks";

// The diagram pieces of the design standard: labelled parts, one kind of arrow, one marker, a numbered
// process and a comparison table. Diagrams read left to right or top to bottom, with few crossing lines.

/** A part of a diagram: a white box with a rule, a title and, optionally, a second line. */
export const Node: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  title: ReactNode;
  sub?: ReactNode;
  size?: number;
  tone?: Tone;
  faded?: boolean;
  style?: CSSProperties;
}> = ({ x, y, w, h = 100, title, sub, size = T.label, tone = "plain", faded = false, style }) => {
  const th = TONES[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        background: th.soft,
        border: `1.5px solid ${tone === "plain" ? C.line : th.bar}`,
        borderRadius: L.radius,
        opacity: faded ? 0.4 : 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 24px",
        ...style,
      }}
    >
      <div style={{ ...text(size, tone === "plain" ? C.navy : th.ink, 600), lineHeight: 1.3 }}>{title}</div>
      {sub && <div style={{ ...text(T.label, C.muted), lineHeight: 1.35, marginTop: 6 }}>{sub}</div>}
    </div>
  );
};

/** The one connector of the system: a line that draws itself from (x1, y) to (x2, y), with its arrowhead and label. */
export const Arrow: React.FC<{
  x1: number;
  x2: number;
  y: number;
  progress: number;
  colour?: string;
  width?: number;
  dashed?: boolean;
  label?: string;
  labelColour?: string;
  labelDy?: number;
}> = ({ x1, x2, y, progress, colour = C.charcoal, width = 3, dashed = false, label, labelColour = C.navy, labelDy = -56 }) => {
  const p = easeOut(progress);
  if (p <= 0.01) return null;
  const dir = Math.sign(x2 - x1);
  const left = Math.min(x1, x2);
  const span = Math.abs(x2 - x1);
  return (
    <>
      <svg width={1920} height={1080} style={OVERLAY}>
        <line
          x1={x1}
          y1={y}
          x2={x1 + (x2 - x1) * p}
          y2={y}
          stroke={colour}
          strokeWidth={width}
          strokeDasharray={dashed ? "10 8" : undefined}
        />
        {p > 0.97 && <polygon points={`${x2},${y} ${x2 - dir * 14},${y - 8} ${x2 - dir * 14},${y + 8}`} fill={colour} />}
      </svg>
      {label && p > 0.5 && (
        <div
          style={{
            position: "absolute",
            left,
            width: span,
            top: y + labelDy,
            textAlign: "center",
            ...text(T.label, labelColour, 600),
            opacity: Math.min(1, (p - 0.5) / 0.5),
          }}
        >
          {label}
        </div>
      )}
    </>
  );
};

/** Where someone stands in a diagram — the attacker on a path, or inside a store: a dot, centred on (x, y). */
export const Marker: React.FC<{ x: number; y: number; tone?: "info" | "warning" | "success"; diameter?: number; ring?: string }> = ({
  x,
  y,
  tone = "warning",
  diameter = 28,
  ring = C.surface,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - diameter / 2 - 5,
      top: y - diameter / 2 - 5,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
      background: TONES[tone].bar,
      border: `5px solid ${ring}`,
      boxSizing: "content-box",
    }}
  />
);

/** A label placed on the canvas at (x, top). */
export const Tag: React.FC<{ x: number; top: number; width?: number; tone?: Tone; align?: "left" | "center"; style?: CSSProperties; children: ReactNode }> = ({
  x,
  top,
  width,
  tone = "plain",
  align = "left",
  style,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top,
      width,
      textAlign: align,
      ...text(T.label, TONES[tone].ink, 600),
      lineHeight: 1.35,
      ...style,
    }}
  >
    {children}
  </div>
);

/** A numbered process: the steps done in navy, the current one in blue with a bar, the ones to come in grey. */
export const Steps: React.FC<{ items: string[]; current: number; style?: CSSProperties }> = ({ items, current, style }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8, ...style }}>
    {items.map((item, i) => {
      const state = i === current ? "current" : i < current ? "done" : "next";
      return (
        <div
          key={item}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "14px 0 14px 22px",
            borderLeft: `4px solid ${state === "current" ? C.accent : C.lineSoft}`,
          }}
        >
          <span style={{ ...mono(T.label, state === "current" ? C.accent : state === "done" ? C.navy : C.muted, 500) }}>{i + 1}</span>
          <span style={{ ...text(26, state === "next" ? C.muted : state === "current" ? C.navy : C.charcoal, state === "current" ? 600 : 400) }}>
            {item}
          </span>
        </div>
      );
    })}
  </div>
);

/** `toneAt` lets a row's tint arrive after the row — when the narration reaches its verdict. */
export type TableRow = { at: number; cells: ReactNode[]; tone?: Tone; toneAt?: number };

/** A technical comparison: a striped header row and rows that arrive one by one, each keeping its place. */
export const Table: React.FC<{ t: number; columns: ReactNode[]; widths: string; rows: TableRow[]; rowHeight?: number }> = ({
  t,
  columns,
  widths,
  rows,
  rowHeight = 150,
}) => (
  <div>
    <div
      style={{
        display: "grid",
        gridTemplateColumns: widths,
        alignItems: "center",
        height: 56,
        padding: "0 28px",
        background: C.surfaceAlt,
        borderRadius: L.radius,
        ...text(T.label, C.muted, 600),
        letterSpacing: "0.06em",
      }}
    >
      {columns.map((column, i) => (
        <div key={i}>{column}</div>
      ))}
    </div>
    {rows.map((row, i) => (
      <Show key={i} t={t} from={row.at} dist={6} style={{ position: "relative" }}>
        {row.tone && (
          <div
            style={{
              position: "absolute",
              inset: "8px -28px",
              background: TONES[row.tone].soft,
              borderRadius: L.radius,
              opacity: 0.9 * (row.toneAt === undefined ? 1 : easeOut(prog(t, row.toneAt, 0.4))),
            }}
          />
        )}
        <div
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: widths,
            alignItems: "center",
            height: rowHeight,
            padding: "0 28px",
            borderTop: `1px solid ${C.line}`,
            columnGap: 24,
          }}
        >
          {row.cells.map((cell, j) => (
            // A plain string is body text at 26 px; an element keeps the style it brings.
            <div key={j}>{typeof cell === "string" ? <div style={text(26, C.charcoal)}>{cell}</div> : cell}</div>
          ))}
        </div>
      </Show>
    ))}
  </div>
);
