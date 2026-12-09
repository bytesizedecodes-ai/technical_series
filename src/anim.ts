import type { CSSProperties } from "react";

// All motion is a pure function of time, so any frame can be rendered on its own.

export type Pt = { x: number; y: number };

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

/** 0 → 1 across [start, start + dur], flat outside. */
export const prog = (t: number, start: number, dur: number) => clamp((t - start) / dur);

export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

export const easeInOut = (x: number) => {
  const v = clamp(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};

/** Subtle, restrained reveal — no bouncy pop-ins. */
export const revealStyle = (t: number, at: number, dist = 8, dur = 0.32): CSSProperties => {
  const e = easeOut(prog(t, at, dur));
  return { opacity: e, transform: `translateY(${(1 - e) * dist}px)` };
};

/** Character-by-character typing slice for authentic console/wire output. */
export const typeText = (text: string, t: number, start: number, dur: number): string => {
  const p = prog(t, start, dur);
  return text.slice(0, Math.round(text.length * p));
};

export const lerpPt = (a: Pt, b: Pt, s: number): Pt => ({ x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s });
