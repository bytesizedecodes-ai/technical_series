import { easeOut, prog } from "../anim";
import { C, F } from "../theme";

/** Quiet chrome: section label top-right (plain mono, no pill/box) + hairline progress bar at bottom. */
export const Chrome: React.FC<{ chapter: string; since: number; progress: number }> = ({ chapter, since, progress }) => (
  <>
    <div
      style={{
        position: "absolute",
        right: 96,
        top: 46,
        fontFamily: F.mono,
        fontSize: 19,
        fontWeight: 500,
        letterSpacing: "0.08em",
        color: C.muted,
        opacity: easeOut(prog(since, 0, 0.3)),
      }}
    >
      {chapter}
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 4,
        background: C.lineSoft,
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${Math.max(0, Math.min(100, progress * 100))}%`,
          background: C.accent,
        }}
      />
    </div>
  </>
);
