import { Fragment, type CSSProperties, type ReactNode } from "react";
import { easeOut, prog, typeText } from "../../anim";
import { ArtName, ArtTone, Caption, Pic } from "../../components/Art";
import { TONES } from "../../components/Blocks";
import { HexDump, Window, type HexLine } from "../../components/Code";
import { Arrow } from "../../components/Diagram";
import { FILL, OVERLAY, Show, heading, mono, text } from "../../components/Screen";
import { alpha, C, L, T, monoWidth } from "../../theme";

// The pieces this episode's screens share, built from the design system: the frame's places, a file
// window whose byte runs take a tint, a command line whose words light up as the narration reaches them,
// the one large sentence a screen can stand on, and — since every screen carries a picture — the step
// between two pictures and a definition in its source's words. No colour or size is invented here.

type Paint = "info" | "success" | "warning" | "muted";

/** The band between the frame's two side margins: a screen's content is placed inside it. */
export const AT: CSSProperties = { position: "absolute", left: L.margin, right: L.margin };
export const LABEL: CSSProperties = { ...text(T.label, C.muted, 600), letterSpacing: "0.06em" };
export const ACCENT_LABEL: CSSProperties = { ...text(T.label, C.accentInk, 600), letterSpacing: "0.06em" };

/** A white card with a rule: one of two or three things a screen sets side by side. */
export const card = (left: number, top: number, width = 844, height = 400): CSSProperties => ({
  position: "absolute",
  left,
  top,
  width,
  height,
  boxSizing: "border-box",
  background: C.surface,
  border: `1.5px solid ${C.line}`,
  borderRadius: L.radius,
});
export const CARD_LABEL: CSSProperties = { position: "absolute", left: 40, top: 34, ...text(T.label, C.navy, 600), letterSpacing: "0.06em" };
export const CARD_LINE: CSSProperties = { position: "absolute", left: 40, right: 40, top: 104, ...text(40, C.navy, 500), lineHeight: 1.3 };
export const CARD_CAPTION: CSSProperties = { position: "absolute", left: 40, right: 40, bottom: 34, ...text(T.body, C.charcoal) };

export type ByteMark = { line: number; from: number; to: number; at: number; tone?: Exclude<Paint, "muted"> };
/** A white gap drawn between two bytes of a line, from its moment: where one part of a file ends. */
export type ByteCut = { line: number; after: number; at: number };

/**
 * A file as the run listed it, in a window. `marks` tint runs of bytes in the byte column, each from its
 * moment; `compact` leaves out the character column, for a window too narrow for the whole line.
 */
export const Dump: React.FC<{
  t: number;
  title: string;
  meta: ReactNode;
  lines: HexLine[];
  marks?: ByteMark[];
  cuts?: ByteCut[];
  size?: number;
  compact?: boolean;
  /** Shown above the bytes, inside the window: the readable line a file holds, when it holds one. */
  head?: ReactNode;
  style?: CSSProperties;
}> = ({ t, title, meta, lines, marks = [], cuts = [], size = T.code, compact = false, head, style }) => {
  const ch = monoWidth("0", size);
  const lh = size * 1.55;
  // A byte column starts after the offset and two spaces; each byte takes three characters.
  const x = (byte: number) => (lines[0].offset.length + 2 + byte * 3) * ch;
  return (
    <Window title={title} meta={meta} style={style}>
      {head}
      <div style={{ position: "relative", width: x(compact ? 55 : 73) }}>
        {marks.map((mark, i) => (
          <div
            key={`mark${i}`}
            style={{
              position: "absolute",
              left: x(mark.from),
              width: ((mark.to - mark.from) * 3 - 1) * ch,
              top: mark.line * lh + 3,
              height: lh - 6,
              borderRadius: 4,
              background: alpha(TONES[mark.tone ?? "info"].tint, easeOut(prog(t, mark.at, 0.4))),
            }}
          />
        ))}
        {cuts.map((cut, i) => (
          <div
            key={`cut${i}`}
            style={{
              position: "absolute",
              left: x(cut.after) - ch,
              width: ch,
              top: cut.line * lh + 3,
              height: lh - 6,
              background: C.codeBg,
              opacity: easeOut(prog(t, cut.at, 0.4)),
            }}
          />
        ))}
        {/* Positioned, and after the tints: the bytes always paint over them. */}
        <div style={{ position: "relative" }}>
          {compact
            ? lines.map((line) => (
                <div key={line.offset} style={mono(size, C.charcoal)}>
                  <span style={{ color: C.muted }}>{line.offset}</span>
                  <span>{"  "}{line.hex}</span>
                </div>
              ))
            : <HexDump lines={lines} size={size} />}
        </div>
      </div>
    </Window>
  );
};

export type Part = { word: number; span?: number; at: number; out?: number; tone: Paint };

/** The part that covers a word at this moment: the last one given, so a later part can take a word over. */
const partOf = (parts: Part[], word: number, t: number): Part | undefined => {
  let found: Part | undefined;
  for (const part of parts) {
    if (word >= part.word && word < part.word + (part.span ?? 1) && t >= part.at && (part.out === undefined || t < part.out)) found = part;
  }
  return found;
};

/**
 * One command as a terminal shows it — the prompt, then the words, typed — in a row that keeps its place
 * before it appears. `parts` tint words from their moment (the last one covering a word wins); `muted`
 * greys them. A command longer than the window wraps between its words, as a terminal wraps it.
 */
export const CommandLine: React.FC<{ t: number; text: string; at: number; parts?: Part[]; size?: number }> = ({ t, text, at, parts = [], size = T.code }) => {
  const typed = typeText(text, t, at, 0.6);
  const words = text.split(" ");
  let from = 0;
  return (
    <div style={{ ...mono(size, C.charcoal), minHeight: size * 1.55, whiteSpace: "pre-wrap", visibility: t < at ? "hidden" : "visible" }}>
      <span style={{ color: C.muted }}>$ </span>
      {words.map((word, i) => {
        const start = from;
        from += word.length + 1;
        const part = partOf(parts, i, t);
        const on = part && part.tone !== "muted" ? easeOut(prog(t, part.at, 0.3)) : 1;
        const style: CSSProperties =
          part === undefined
            ? { color: C.navy, fontWeight: 500 }
            : part.tone === "muted"
              ? { color: C.muted }
              : {
                  color: TONES[part.tone].ink,
                  background: alpha(TONES[part.tone].tint, on),
                  borderRadius: 4,
                  boxShadow: `inset 0 -3px 0 ${alpha(TONES[part.tone].bar, on)}`,
                };
        return (
          <Fragment key={i}>
            {i > 0 && typed.length > start ? " " : null}
            {typed.length > start ? (
              <span style={{ whiteSpace: "nowrap", ...style }}>{typed.slice(start, start + word.length)}</span>
            ) : null}
          </Fragment>
        );
      })}
    </div>
  );
};

/** The one sentence a screen stands on, set large: all that a closing screen carries. */
export const ClosingLine: React.FC<{ size?: number; accent?: boolean; style?: CSSProperties; children: ReactNode }> = ({
  size = 80,
  accent = false,
  style,
  children,
}) => <div style={{ ...heading(size, 600), lineHeight: 1.2, color: accent ? C.accentInk : C.navy, ...style }}>{children}</div>;

/**
 * The arrow between two pictures of a row, the picture of the step drawn over it, and the step's name over
 * that: file — lock — locked file. `y` is the arrow's line; the pictures of the row sit centred on it.
 */
export const Step: React.FC<{ t: number; from: number; x1: number; x2: number; y: number; label: string; icon: ArtName; tone?: ArtTone; open?: number; below?: boolean; turn?: number }> = ({
  t,
  from,
  x1,
  x2,
  y,
  label,
  icon,
  tone = "plain",
  open = 0,
  below = false,
  turn = 0,
}) => {
  const middle = (x1 + x2) / 2;
  return (
    <>
      <Arrow x1={x1} x2={x2} y={y} progress={prog(t, from, 0.7)} />
      <Pic t={t} from={from + 0.2} name={icon} x={middle - 85} y={below ? y + 55 : y - 225} size={170} tone={tone} open={open} turn={turn} />
      <Show t={t} from={from + 0.4} dist={0} style={FILL}>
        <Caption x={middle - 220} top={below ? y + 239 : y - 268} width={440} tone={tone}>
          {label}
        </Caption>
      </Show>
    </>
  );
};

/** A line drawn from one point to another, for pictures that are not in a row. */
export const Link: React.FC<{ x1: number; y1: number; x2: number; y2: number; progress: number }> = ({ x1, y1, x2, y2, progress }) => {
  const p = easeOut(progress);
  if (p <= 0.01) return null;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const head = `${x2},${y2} ${x2 - ux * 14 - uy * 8},${y2 - uy * 14 + ux * 8} ${x2 - ux * 14 + uy * 8},${y2 - uy * 14 - ux * 8}`;
  return (
    <svg width={1920} height={1080} style={OVERLAY}>
      <line x1={x1} y1={y1} x2={x1 + dx * p} y2={y1 + dy * p} stroke={C.charcoal} strokeWidth={3} />
      {p > 0.97 && <polygon points={head} fill={C.charcoal} />}
    </svg>
  );
};

/** A definition in its source's words: the sentence, then where it comes from. */
export const Gloss: React.FC<{ quote: { text: string; title: string }; size?: number; veiled?: boolean; style?: CSSProperties }> = ({ quote, size = 32, veiled = false, style }) => (
  <div style={style}>
    <div style={{ ...text(size, C.navy, 500), lineHeight: 1.35, opacity: veiled ? 0 : 1 }}>
      <span style={{ color: C.muted }}>“</span>
      {quote.text}
      <span style={{ color: C.muted }}>”</span>
    </div>
    <div style={{ ...text(T.small, C.muted), marginTop: 12 }}>{quote.title}</div>
  </div>
);
