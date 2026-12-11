// Design tokens of the professional technical video design system (the skill
// `professional-technical-video-design`). Five colour roles, one type scale, two typefaces.
// This file is the truth: scenes never write a hex colour or a font size of their own.

export const C = {
  // A plain white canvas — no grid, no texture, no gradient.
  canvas: "#FFFFFF",
  surface: "#FFFFFF",
  // Light grey for terminal and code bodies and table header stripes.
  surfaceAlt: "#F4F6F9",
  chrome: "#EEF1F5",
  codeBg: "#F4F6F9",

  // Primary: dark navy. Secondary: charcoal.
  navy: "#0F2B4C",
  ink: "#0F2B4C",
  charcoal: "#333D4B",
  body: "#333D4B",
  muted: "#5B6878",
  line: "#D5DBE3",
  lineSoft: "#E8ECF1",

  // Information highlight: blue.
  accent: "#1D4ED8",
  accentTint: "#DBEAFE",
  accentSoft: "#EFF6FF",
  accentInk: "#1E40AF",

  // Warning, or an insecure state: red.
  danger: "#C81E1E",
  dangerTint: "#FEE2E2",
  dangerSoft: "#FEF2F2",
  dangerInk: "#991B1B",

  // Secure, or a successful state: green.
  success: "#15803D",
  successTint: "#DCFCE7",
  successSoft: "#F0FDF4",
  successInk: "#166534",

  // The lattice background was retired on 2026-12-11; these two only keep the old `Lattice` drawable.
  gridLine: "#DFE5F3",
  gridSize: 96,
} as const;

// The type scale at 1920 × 1080. Nothing on a screen is smaller than `small`.
export const T = {
  display: 76, // one number, or one line that is the whole message
  h1: 56, // the heading of a screen
  h2: 40, // a secondary heading, a quoted source
  body: 32, // body text
  label: 24, // diagram labels, window titles
  code: 26, // terminal and code
  small: 22, // the smallest text on any screen: source lines, asides
} as const;

// The shared frame: side margins, corner radius, where the section label and the heading sit.
export const L = { margin: 96, radius: 8, labelTop: 56, titleTop: 98 } as const;

export const F = {
  sans: '"Inter", -apple-system, "Helvetica Neue", Arial, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
} as const;

export const SID = "sid=9f4a8c1b7e20d4a9";

export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** The width of a monospace line: the mono face is 0.6 em to a character. Check it before showing a long line. */
export const monoWidth = (text: string, size: number) => text.length * 0.6 * size;
