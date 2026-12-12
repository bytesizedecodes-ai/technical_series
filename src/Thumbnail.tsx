import { useMemo } from "react";
import type { FC } from "react";
import { AbsoluteFill } from "remotion";
import { useFonts } from "./fonts";

// The series thumbnail: the typography-only template Suren chose on 2026-12-11
// (docs/artwork/thumbnail-template.png). Three things change from episode to episode — the course number,
// the title lines and the episode number — and everything else is the fixed frame. It is typeset, never
// made with an image generator: an image model spells words wrongly, and this text is real text.
// The measurements below are the template's own proportions at 1280×720; `npm run thumbnail` renders it
// three times larger, which is the size YouTube asks for. The rules are in the youtube-thumbnail-and-title
// skill, references/thumbnail-template.md.

export type ThumbnailProps = {
  /** The course the episode belongs to, from 1: the badge at the top right. */
  course: number;
  /** How many courses the series has: the line under the badge lists them all. */
  courses: number;
  /** The episode's number inside its course: the badge at the bottom left, two digits. */
  episode: number;
  /** The thumbnail title: one to three short lines in capitals. The last line is the blue one. */
  lines: string[];
};

export const THUMBNAIL_SIZE = { width: 1280, height: 720 } as const;

// Read from the template.
const PAPER = "#F4F5F7";
const INK = "#09203C";
const BLUE = "#043174";
const WHITE = "#FFFFFF";
const FACE = "Urbanist";

const W = THUMBNAIL_SIZE.width;
const H = THUMBNAIL_SIZE.height;
const MARGIN = 38;
const RIGHT = W - MARGIN;
const RULE = 2.5;
const SERIES = ["CRYPTOGRAPHY &", "POST-QUANTUM SECURITY"];
const FOOTER = "TECHNICAL SERIES";

/** Weight, size in px and letter-spacing in em of each kind of text, as in the template. */
type Style = { weight: number; size: number; tracking: number };
const STYLE = {
  series: { weight: 600, size: 59, tracking: -0.01 },
  badge: { weight: 800, size: 48, tracking: 0 },
  strip: { weight: 600, size: 38, tracking: -0.01 },
  footer: { weight: 600, size: 45, tracking: -0.01 },
  title: { weight: 900, size: 222, tracking: 0 },
} satisfies Record<string, Style>;

/** Where the fixed frame sits. */
const FRAME = {
  courseBadge: { top: 30, height: 58, padX: 26 },
  seriesBaselines: [78, 134],
  stripBaseline: 134,
  rules: [157, 600],
  /** The title lives between the two rules, inside the height the template's two lines fill. */
  title: { top: 207, bottom: 540, leading: 0.8 },
  episodeBadge: { top: 623, height: 59, padX: [26, 28] as [number, number] },
  footerBaseline: 662,
};

type Metrics = { cap: number; width: (text: string, weight: number) => number };

/** The face's cap height and its text widths, measured in the browser once the fonts are loaded (both in em). */
const measure = (): Metrics | null => {
  if (typeof document === "undefined") return null;
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return null;
  context.font = `900 100px "${FACE}"`;
  const ascent = context.measureText("H").actualBoundingBoxAscent;
  return {
    cap: ascent > 0 ? ascent / 100 : 0.7,
    width: (text, weight) => (context.font = `${weight} 100px "${FACE}"`, context.measureText(text).width / 100),
  };
};

export const Thumbnail: FC<ThumbnailProps> = ({ course, courses, episode, lines }) => {
  const ready = useFonts();
  const metrics = useMemo(() => (ready ? measure() : null), [ready]);
  if (!metrics) return <AbsoluteFill style={{ backgroundColor: PAPER }} />;

  /** A line's width in px: its glyphs plus the tracking between them. */
  const widthOf = (text: string, { weight, size, tracking }: Style) => (metrics.width(text, weight) + tracking * (text.length - 1)) * size;
  /** SVG takes letter-spacing in px. */
  const trackingOf = ({ size, tracking }: Style, at = size) => tracking * at;

  // The title takes the largest size at which its longest line fits the width and all its lines fit the height.
  const count = Math.max(1, lines.length);
  const widest = Math.max(...lines.map((line) => metrics.width(line, STYLE.title.weight) + STYLE.title.tracking * (line.length - 1)));
  const size = Math.min(STYLE.title.size, (RIGHT - MARGIN) / widest, (FRAME.title.bottom - FRAME.title.top) / (metrics.cap + FRAME.title.leading * (count - 1)));
  const pitch = FRAME.title.leading * size;
  const titleTop = (FRAME.title.top + FRAME.title.bottom - (metrics.cap * size + pitch * (count - 1))) / 2;

  // The course list is written smaller only where it would run into the series title.
  const strip = Array.from({ length: Math.max(1, courses) }, (_, index) => `COURSE ${index + 1}`).join(" | ");
  const seriesEnd = MARGIN + Math.max(...SERIES.map((line) => widthOf(line, STYLE.series)));
  const stripSize = Math.min(STYLE.strip.size, ((RIGHT - seriesEnd - 28) * STYLE.strip.size) / widthOf(strip, STYLE.strip));

  /** The baseline that centres capital text of the badge size in a box. */
  const badgeBaseline = (top: number, height: number) => top + (height + metrics.cap * STYLE.badge.size) / 2;
  const courseText = `COURSE ${course}`;
  const courseBox = widthOf(courseText, STYLE.badge) + FRAME.courseBadge.padX * 2;
  const episodeText = `EPISODE ${String(episode).padStart(2, "0")}`;

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={`"${FACE}", sans-serif`}>
        {FRAME.rules.map((y) => (
          <rect key={y} x={MARGIN} y={y} width={RIGHT - MARGIN} height={RULE} fill={BLUE} />
        ))}

        {/* The series, top left; the course, top right. */}
        {SERIES.map((line, index) => (
          <text key={line} x={MARGIN} y={FRAME.seriesBaselines[index]} fontSize={STYLE.series.size} fontWeight={STYLE.series.weight} letterSpacing={trackingOf(STYLE.series)} fill={INK}>
            {line}
          </text>
        ))}
        <rect x={RIGHT - courseBox} y={FRAME.courseBadge.top} width={courseBox} height={FRAME.courseBadge.height} fill={BLUE} />
        <text x={RIGHT - courseBox + FRAME.courseBadge.padX} y={badgeBaseline(FRAME.courseBadge.top, FRAME.courseBadge.height)} fontSize={STYLE.badge.size} fontWeight={STYLE.badge.weight} fill={WHITE}>
          {courseText}
        </text>
        <text x={RIGHT} y={FRAME.stripBaseline} textAnchor="end" fontSize={stripSize} fontWeight={STYLE.strip.weight} letterSpacing={trackingOf(STYLE.strip, stripSize)} fill={INK}>
          {strip}
        </text>

        {/* The title: navy lines, then the blue one. */}
        {lines.map((line, index) => (
          <text key={index} x={MARGIN} y={titleTop + metrics.cap * size + pitch * index} fontSize={size} fontWeight={STYLE.title.weight} letterSpacing={trackingOf(STYLE.title, size)} fill={index === lines.length - 1 ? BLUE : INK}>
            {line}
          </text>
        ))}

        {/* The episode, bottom left; the series name, bottom right. */}
        <rect x={MARGIN} y={FRAME.episodeBadge.top} width={widthOf(episodeText, STYLE.badge) + FRAME.episodeBadge.padX[0] + FRAME.episodeBadge.padX[1]} height={FRAME.episodeBadge.height} fill={INK} />
        <text x={MARGIN + FRAME.episodeBadge.padX[0]} y={badgeBaseline(FRAME.episodeBadge.top, FRAME.episodeBadge.height)} fontSize={STYLE.badge.size} fontWeight={STYLE.badge.weight} fill={WHITE}>
          {episodeText}
        </text>
        <text x={RIGHT} y={FRAME.footerBaseline} textAnchor="end" fontSize={STYLE.footer.size} fontWeight={STYLE.footer.weight} letterSpacing={trackingOf(STYLE.footer)} fill={INK}>
          {FOOTER}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
