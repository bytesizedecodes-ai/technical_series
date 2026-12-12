import type { CSSProperties, ReactNode } from "react";
import { easeOut, prog } from "../../anim";
import { heading, mono, text } from "../../components/Screen";
import { alpha, C, L, T } from "../../theme";

// The pieces this episode's screens share, built from the design system: the frame's places, a mark tag,
// and the one large sentence a screen can stand on. No colour or size is invented here.

/** The band between the frame's two side margins: a screen's content is placed inside it. */
export const AT: CSSProperties = { position: "absolute", left: L.margin, right: L.margin };
export const LABEL: CSSProperties = { ...text(T.label, C.muted, 600), letterSpacing: "0.06em" };
export const ACCENT_LABEL: CSSProperties = { ...text(T.label, C.accentInk, 600), letterSpacing: "0.06em" };

/** The one sentence a screen stands on, set large: all that a closing screen carries. */
export const ClosingLine: React.FC<{ size?: number; accent?: boolean; style?: CSSProperties; children: ReactNode }> = ({
  size = 80,
  accent = false,
  style,
  children,
}) => <div style={{ ...heading(size, 600), lineHeight: 1.2, color: accent ? C.accentInk : C.navy, ...style }}>{children}</div>;

export type LogTone = "plain" | "info" | "danger" | "success" | "muted";

/** One recorded log line, in mono, with an optional tint behind the whole line from its moment. */
export const LogLine: React.FC<{
  t: number;
  text: string;
  at: number;
  tone?: LogTone;
  markAt?: number;
  markTone?: "info" | "danger" | "success";
  size?: number;
}> = ({ t, text, at, tone = "plain", markAt, markTone = "danger", size = T.code }) => {
  const shown = t >= at;
  if (!shown) return <div style={{ ...mono(size, C.charcoal), opacity: 0, minHeight: size * 1.55 }} />;
  const ink =
    tone === "danger" ? C.dangerInk : tone === "success" ? C.successInk : tone === "info" ? C.accentInk : tone === "muted" ? C.muted : C.charcoal;
  const tint = markAt !== undefined && t >= markAt ? alpha(markTone === "danger" ? C.dangerTint : markTone === "success" ? C.successTint : C.accentTint, 0.9) : undefined;
  return (
    <div
      style={{
        ...mono(size, ink),
        whiteSpace: "pre",
        background: tint,
        borderRadius: 4,
        padding: "2px 6px",
        margin: "0 -6px",
        opacity: easeOut(prog(t, at, 0.3)),
      }}
    >
      {text}
    </div>
  );
};
