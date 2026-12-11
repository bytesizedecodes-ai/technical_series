import type { CSSProperties, ReactNode } from "react";
import { easeOut, prog } from "../anim";
import { alpha, C, L, T } from "../theme";
import { mono, text } from "./Screen";

// The reusable blocks of the design standard: key takeaway, warning and success blocks, a quoted
// source, a definition, a key point and a figure. They share one shape — a tinted fill with a bar
// and no outline — so a viewer learns what each colour means within one episode.

/** The four colour roles a block or a diagram part can take. Colour follows meaning; it is never decoration. */
export type Tone = "plain" | "info" | "warning" | "success";

export const TONES = {
  plain: { ink: C.charcoal, tint: C.surfaceAlt, soft: C.surfaceAlt, bar: C.muted },
  info: { ink: C.accentInk, tint: C.accentTint, soft: C.accentSoft, bar: C.accent },
  warning: { ink: C.dangerInk, tint: C.dangerTint, soft: C.dangerSoft, bar: C.danger },
  success: { ink: C.successInk, tint: C.successTint, soft: C.successSoft, bar: C.success },
} as const;

type BlockProps = { label?: string; size?: number; style?: CSSProperties; children: ReactNode };

/** A tinted block with a bar and a small label: the shape of every takeaway, warning and success block. */
export const Banner: React.FC<BlockProps & { tone?: Tone }> = ({ tone = "info", label, size = T.body, style, children }) => {
  const th = TONES[tone];
  return (
    <div style={{ display: "flex", background: th.soft, borderRadius: L.radius, padding: "24px 32px", gap: 24, ...style }}>
      <div style={{ width: 5, borderRadius: 3, background: th.bar, flexShrink: 0 }} />
      <div>
        {label && <div style={{ ...text(T.small, th.ink, 600), letterSpacing: "0.08em" }}>{label}</div>}
        <div style={{ ...text(size, C.navy, 500), lineHeight: 1.34, marginTop: label ? 8 : 0 }}>{children}</div>
      </div>
    </div>
  );
};

/** The one thing to remember from a screen. Blue: information. */
export const Takeaway: React.FC<BlockProps> = ({ label = "KEY TAKEAWAY", ...rest }) => <Banner tone="info" label={label} {...rest} />;

/** An exposed or insecure state. Red. */
export const Warning: React.FC<BlockProps> = ({ label = "WARNING", ...rest }) => <Banner tone="warning" label={label} {...rest} />;

/** A protected or successful state. Green. */
export const Success: React.FC<BlockProps> = ({ label = "SECURE", ...rest }) => <Banner tone="success" label={label} {...rest} />;

/** A numbered key point: the number in mono, the sentence beside it. A concept screen holds at most three. */
export const Point: React.FC<{ n?: string; tone?: Tone; style?: CSSProperties; children: ReactNode }> = ({ n, tone = "info", style, children }) => (
  <div style={{ display: "flex", gap: 24, alignItems: "baseline", ...style }}>
    {n && <span style={{ ...mono(T.label, TONES[tone].ink, 500), flexShrink: 0 }}>{n}</span>}
    <div style={{ ...text(34, C.navy, 500), lineHeight: 1.36 }}>{children}</div>
  </div>
);

/** A word and its plain meaning on one row, divided by a rule. */
export const Definition: React.FC<{ term: ReactNode; style?: CSSProperties; children: ReactNode }> = ({ term, style, children }) => (
  <div
    style={{
      display: "flex",
      gap: 40,
      alignItems: "baseline",
      padding: "24px 0",
      borderTop: `1px solid ${C.line}`,
      ...style,
    }}
  >
    <span style={{ ...text(T.body, C.navy, 600), width: 380, flexShrink: 0 }}>{term}</span>
    <span style={text(T.body, C.charcoal)}>{children}</span>
  </div>
);

/** A quoted source: who said it, when, and the words themselves — copied from the source, never retyped from memory. */
/** `veiled` shows who said it and keeps the words back until the narration reads them. */
export const Quote: React.FC<{ title: string; meta?: string; size?: number; veiled?: boolean; style?: CSSProperties; children: ReactNode }> = ({
  title,
  meta,
  size = 42,
  veiled = false,
  style,
  children,
}) => (
  <div style={style}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        gap: 40,
        paddingBottom: 18,
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      <span style={{ ...text(T.label, C.navy, 600) }}>{title}</span>
      {meta && <span style={{ ...text(T.label, C.muted), whiteSpace: "nowrap", flexShrink: 0 }}>{meta}</span>}
    </div>
    <div style={{ ...text(size, C.navy, 500), lineHeight: 1.38, marginTop: 30, opacity: veiled ? 0 : 1 }}>
      <span style={{ color: C.muted }}>“</span>
      {children}
      <span style={{ color: C.muted }}>”</span>
    </div>
  </div>
);

/** A number and what it counts. The figure of a screen: large, alone, explained by its caption. */
export const Figure: React.FC<{
  value: ReactNode;
  caption: ReactNode;
  tone?: Tone;
  size?: number;
  captionSize?: number;
  style?: CSSProperties;
}> = ({ value, caption, tone = "info", size = 150, captionSize = T.body, style }) => (
  <div style={style}>
    <div style={{ ...text(size, TONES[tone].bar, 700), lineHeight: 1, letterSpacing: "-0.03em" }}>{value}</div>
    <div style={{ ...text(captionSize, C.navy, 500), lineHeight: 1.3, marginTop: 20 }}>{caption}</div>
  </div>
);

/** A phrase whose tint and underline arrive at `from` — the words the narration is on. */
export const Highlight: React.FC<{ t: number; from: number; tone?: "info" | "warning" | "success"; children: ReactNode }> = ({
  t,
  from,
  tone = "info",
  children,
}) => {
  const on = easeOut(prog(t, from, 0.3));
  const th = TONES[tone];
  return (
    <span style={{ borderRadius: 4, boxShadow: `0 0 0 6px ${alpha(th.tint, on)}, inset 0 -3px 0 ${alpha(th.bar, on)}` }}>
      {children}
    </span>
  );
};
