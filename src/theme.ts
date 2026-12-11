// Design tokens for the DevTools / protocol-inspector visual system.
// Strictly two chromatic accents: cobalt for the active session/protocol,
// crimson for attacker interception and failed verification.

export const C = {
  // Near-white graph-paper canvas with light lattice lines — Suren's approved background (2026-12-11).
  canvas: "#FBFCFE",
  gridLine: "#DFE5F3",
  gridSize: 96,
  surface: "#FFFFFF",
  chrome: "#F5F7FA",
  codeBg: "#F8FAFC",

  ink: "#0F172A",
  body: "#334155",
  muted: "#64748B",
  line: "#CBD5E1",
  lineSoft: "#E2E8F0",

  accent: "#1D4ED8",
  accentTint: "#DBEAFE",
  accentSoft: "#EFF6FF",
  accentInk: "#1E3A8A",

  danger: "#C81E1E",
  dangerTint: "#FEE2E2",
  dangerSoft: "#FEF2F2",
  dangerInk: "#991B1B",
} as const;

export const F = {
  sans: '"IBM Plex Sans", -apple-system, "Helvetica Neue", Arial, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
} as const;

export const SID = "sid=9f4a8c1b7e20d4a9";

export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
