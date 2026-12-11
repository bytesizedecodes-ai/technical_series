import { Fragment, type CSSProperties, type ReactNode } from "react";
import { typeText } from "../anim";
import { C, L, T } from "../theme";
import { mono } from "./Screen";
import { TONES, type Tone } from "./Blocks";

// The practical-demonstration pieces of the design standard: a terminal that fills in line by line,
// a code or dump window, and a hex-dump line. Every command, output and byte shown is copied from a
// recorded artifact; nothing on these windows is invented or retyped from memory.

/** The chrome of every terminal, code and dump window: a title, a note on the right, a light grey body. */
export const Window: React.FC<{
  title: ReactNode;
  meta?: ReactNode;
  tone?: Tone;
  style?: CSSProperties;
  bodyStyle?: CSSProperties;
  children: ReactNode;
}> = ({ title, meta, tone = "plain", style, bodyStyle, children }) => {
  const th = TONES[tone];
  return (
    <div
      style={{
        background: C.codeBg,
        border: `1.5px solid ${tone === "plain" ? C.line : th.bar}`,
        borderRadius: L.radius,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div
        style={{
          height: 50,
          padding: "0 28px",
          background: C.chrome,
          borderBottom: `1px solid ${C.lineSoft}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 32,
          flexShrink: 0,
        }}
      >
        <span style={{ ...mono(T.label, tone === "plain" ? C.navy : th.ink, 500), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {title}
        </span>
        {meta && (
          <span style={{ ...mono(T.label, C.muted), whiteSpace: "nowrap", flexShrink: 0 }}>{meta}</span>
        )}
      </div>
      <div style={{ padding: "22px 28px", ...bodyStyle }}>{children}</div>
    </div>
  );
};

/** The words of a line, each unbreakable, so a long line wraps between words as a terminal wraps it. */
const words = (value: string) =>
  value.split(" ").map((word, i, all) => (
    <Fragment key={i}>
      <span style={{ whiteSpace: "nowrap" }}>{word}</span>
      {i < all.length - 1 ? " " : null}
    </Fragment>
  ));

export type TermLine = {
  at: number;
  kind: "cmd" | "out" | "note";
  text: string;
  /** Colours the line's text by what it means for the data: never by whether the command succeeded. */
  tone?: "info" | "warning" | "success";
  /** From this moment the row is tinted: the line the narration is on — until `markOut`, if given. */
  markAt?: number;
  markOut?: number;
  markTone?: "info" | "warning" | "success";
};

/**
 * A terminal that fills in line by line. A line keeps its place before it appears, so nothing jumps
 * (`reserve: false` lets the window grow instead); a command types itself, output arrives whole. A line
 * longer than the window wraps at a space, as a terminal wraps it — the type is never made smaller.
 */
export const Terminal: React.FC<{ t: number; lines: TermLine[]; size?: number; reserve?: boolean }> = ({ t, lines, size = T.code, reserve = true }) => (
  <div style={mono(size, C.charcoal)}>
    {lines.map((line, i) => {
      const th = TONES[line.tone ?? "plain"];
      const mark = TONES[line.markTone ?? "info"];
      const marked = line.markAt !== undefined && t >= line.markAt && (line.markOut === undefined || t < line.markOut);
      const waiting = t < line.at;
      return (
        <div
          key={i}
          style={{
            position: "relative",
            margin: "0 -14px",
            padding: "0 14px",
            borderRadius: 6,
            minHeight: size * 1.55,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            display: waiting && !reserve ? "none" : undefined,
            visibility: waiting ? "hidden" : "visible",
            background: marked ? mark.soft : "transparent",
            boxShadow: marked ? `inset 4px 0 0 ${mark.bar}` : undefined,
          }}
        >
          {line.kind === "cmd" && (
            <>
              <span style={{ color: C.muted }}>$ </span>
              <span style={{ color: C.navy, fontWeight: 500 }}>{words(typeText(line.text, t, line.at, 0.6))}</span>
            </>
          )}
          {line.kind === "note" && <span style={{ color: C.muted }}>{line.text}</span>}
          {line.kind === "out" && (
            <span style={{ color: line.tone || marked ? th.ink : C.charcoal, fontWeight: line.tone || marked ? 600 : 400 }}>{words(line.text)}</span>
          )}
        </div>
      );
    })}
  </div>
);

export type HexLine = { offset: string; hex: string; text: string };

/** One line of a dump as the relay wrote it: offset, bytes, and the same bytes with everything unprintable shown as a dot. */
export const HexDump: React.FC<{ lines: HexLine[]; size?: number; marks?: Record<string, [number, number]> }> = ({ lines, size = T.code, marks }) => {
  return (
    <div>
      {lines.map((line) => {
        const mark = marks?.[line.offset] ?? [0, 0];
        return (
          <div key={line.offset} style={{ ...mono(size, C.charcoal) }}>
            <span style={{ color: C.muted }}>{line.offset}</span>
            <span>{"  "}{line.hex}{" ".repeat(Math.max(0, 47 - line.hex.length))}{"  "}</span>
            <span style={{ color: C.muted }}>{line.text.slice(0, mark[0])}</span>
            {mark[1] > mark[0] && (
              <span style={{ background: C.dangerTint, color: C.dangerInk, fontWeight: 600, borderRadius: 3 }}>{line.text.slice(mark[0], mark[1])}</span>
            )}
            <span style={{ color: C.muted }}>{line.text.slice(Math.max(mark[0], mark[1]))}</span>
          </div>
        );
      })}
    </div>
  );
};
