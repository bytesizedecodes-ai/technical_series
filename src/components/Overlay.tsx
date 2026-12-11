import { easeOut, prog } from "../anim";
import { C, F } from "../theme";

/** Quiet chrome: a hairline progress bar at the bottom of the frame. Nothing else is on every screen. */
export const Chrome: React.FC<{ progress: number }> = ({ progress }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, background: C.lineSoft }}>
    <div style={{ height: "100%", width: `${Math.max(0, Math.min(100, progress * 100))}%`, background: C.accent }} />
  </div>
);

/** The section name, top-right of the frame, in the small mono face — for the old ep01 pattern only. */
export const ChapterMark: React.FC<{ chapter: string; since: number }> = ({ chapter, since }) => (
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
);
