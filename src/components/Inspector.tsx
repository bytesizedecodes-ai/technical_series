// The retired ep01's primitives (its session-cookie protocol scenes), kept so that reference still compiles.
// New screens are built on the professional technical video design system instead: Screen.tsx, Blocks.tsx,
// Diagram.tsx and Code.tsx. Pane and Callout here are superseded by Window and the blocks, and the canvas is
// plain white — Lattice is no longer mounted by any episode.
import type { CSSProperties, ReactNode } from "react";
import { easeOut, prog } from "../anim";
import { C, F } from "../theme";

export type Tone = "plain" | "accent" | "danger";

const TONE = {
  plain: { border: C.line, headerBg: C.chrome, statusBg: "transparent", statusInk: C.muted, stripe: "transparent" },
  accent: { border: C.accent, headerBg: C.accentSoft, statusBg: C.accentTint, statusInk: C.accentInk, stripe: C.accent },
  danger: { border: C.danger, headerBg: C.dangerSoft, statusBg: C.dangerTint, statusInk: C.dangerInk, stripe: C.danger },
} as const;

/** The episode canvas: near-white graph paper in the channel's lattice lines. Set once, full-frame. */
export const Lattice: React.FC<{ style?: CSSProperties }> = ({ style }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundColor: C.canvas,
      backgroundImage: `linear-gradient(${C.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${C.gridLine} 1px, transparent 1px)`,
      backgroundSize: `${C.gridSize}px ${C.gridSize}px`,
      ...style,
    }}
  />
);

/** Borderless alert: colour carried by the tinted fill and the text itself — no border strokes. */
export const Callout: React.FC<{
  tone?: "accent" | "danger";
  label?: string;
  children: ReactNode;
  style?: CSSProperties;
}> = ({ tone = "accent", label, children, style }) => {
  const th = TONE[tone];
  return (
    <div
      style={{
        background: th.headerBg,
        borderRadius: 6,
        padding: "14px 20px",
        fontFamily: F.sans,
        fontSize: 22,
        color: th.statusInk,
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        ...style,
      }}
    >
      {label && (
        <span style={{ fontFamily: F.mono, fontWeight: 600, whiteSpace: "nowrap" }}>{label}</span>
      )}
      <span style={{ fontWeight: 500 }}>{children}</span>
    </div>
  );
};

/** Authentic DevTools / protocol inspector window — crisp 1px rules, 6px radius, no decorative fluff. */
export const Pane: React.FC<{
  title: string;
  meta?: string;
  tone?: Tone;
  style?: CSSProperties;
  bodyStyle?: CSSProperties;
  children: ReactNode;
}> = ({ title, meta, tone = "plain", style, bodyStyle, children }) => {
  const th = TONE[tone];
  return (
    <div
      style={{
        background: C.surface,
        border: `1.5px solid ${th.border}`,
        borderRadius: 6,
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div
        style={{
          height: 44,
          padding: "0 20px",
          background: th.headerBg,
          borderBottom: `1px solid ${tone === "plain" ? C.lineSoft : th.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          fontFamily: F.mono,
          fontSize: 18,
          fontWeight: 500,
          letterSpacing: "0.04em",
          color: tone === "plain" ? C.body : th.statusInk,
          flexShrink: 0,
        }}
      >
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</span>
        {meta && (
          <span
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: th.statusInk,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {meta}
          </span>
        )}
      </div>
      <div style={{ padding: "20px 24px", flex: 1, ...bodyStyle }}>{children}</div>
    </div>
  );
};

/** One HTTP header or wire trace line with optional animated highlight sweep. */
export const WireLine: React.FC<{
  label?: string;
  value: ReactNode;
  tone?: Tone;
  dim?: boolean;
  strike?: boolean;
  t?: number;
  highlightAt?: number;
  style?: CSSProperties;
}> = ({ label, value, tone = "plain", dim = false, strike = false, t, highlightAt, style }) => {
  const sweep = t !== undefined && highlightAt !== undefined ? easeOut(prog(t, highlightAt, 0.38)) : tone === "plain" ? 0 : 1;
  const bg = tone === "accent" ? C.accentSoft : tone === "danger" ? C.dangerSoft : "transparent";
  const bar = tone === "accent" ? C.accent : tone === "danger" ? C.danger : "transparent";

  return (
    <div
      style={{
        position: "relative",
        fontFamily: F.mono,
        fontSize: 22,
        lineHeight: 1.55,
        padding: "5px 14px",
        margin: "2px -14px",
        borderRadius: 4,
        opacity: dim ? 0.45 : 1,
        textDecoration: strike ? "line-through" : "none",
        overflow: "hidden",
        ...style,
      }}
    >
      {tone !== "plain" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            width: `${sweep * 100}%`,
            background: bg,
            borderLeft: `3px solid ${bar}`,
            pointerEvents: "none",
          }}
        />
      )}
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 8 }}>
        {label && (
          <span style={{ color: tone === "plain" ? C.muted : tone === "accent" ? C.accentInk : C.dangerInk, fontWeight: 500 }}>
            {label}
          </span>
        )}
        <span style={{ color: tone === "danger" ? C.dangerInk : tone === "accent" ? C.accentInk : C.ink, fontWeight: tone === "plain" ? 400 : 600 }}>
          {value}
        </span>
      </div>
    </div>
  );
};

/** Syntax-highlighted session token inline span. */
export const TokenMark: React.FC<{ text: string; tone?: "accent" | "danger" }> = ({ text, tone = "accent" }) => (
  <span
    style={{
      fontFamily: F.mono,
      fontWeight: 600,
      color: tone === "accent" ? C.accentInk : C.dangerInk,
      background: tone === "accent" ? C.accentTint : C.dangerTint,
      padding: "1px 7px",
      borderRadius: 4,
    }}
  >
    {text}
  </span>
);

/** Clean horizontal protocol arrow between two X coordinates on a sequence diagram. */
export const SeqArrow: React.FC<{
  x1: number;
  x2: number;
  y: number;
  label: string;
  sub?: string;
  tone?: Tone;
  progress: number;
  dashed?: boolean;
}> = ({ x1, x2, y, label, sub, tone = "plain", progress, dashed = false }) => {
  const p = easeOut(progress);
  if (p <= 0.01) return null;
  const color = tone === "accent" ? C.accent : tone === "danger" ? C.danger : C.ink;
  const curX = x1 + (x2 - x1) * p;
  const dir = Math.sign(x2 - x1);
  const midX = (x1 + x2) / 2;
  const width = Math.abs(x2 - x1);

  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <line
          x1={x1}
          y1={y}
          x2={curX}
          y2={y}
          stroke={color}
          strokeWidth={2.5}
          strokeDasharray={dashed ? "8 6" : undefined}
        />
        {p > 0.85 && (
          <polygon
            points={`${x2},${y} ${x2 - dir * 13},${y - 7} ${x2 - dir * 13},${y + 7}`}
            fill={color}
            opacity={(p - 0.85) / 0.15}
          />
        )}
      </svg>
      <div
        style={{
          position: "absolute",
          left: midX - width / 2 + 18,
          width: width - 36,
          top: y - 34,
          textAlign: "center",
          fontFamily: F.mono,
          fontSize: 20,
          fontWeight: 600,
          color,
          opacity: Math.min(1, p * 1.4),
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </div>
      {sub && (
        <div
          style={{
            position: "absolute",
            left: midX - width / 2 + 18,
            width: width - 36,
            top: y + 10,
            textAlign: "center",
            fontFamily: F.mono,
            fontSize: 17,
            color: tone === "danger" ? C.dangerInk : C.muted,
            opacity: Math.min(1, p * 1.4),
            whiteSpace: "nowrap",
          }}
        >
          {sub}
        </div>
      )}
    </>
  );
};
