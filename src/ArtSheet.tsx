import { AbsoluteFill } from "remotion";
import { ART_NAMES, Art, Caption } from "./components/Art";
import { heading, text } from "./components/Screen";
import { C } from "./theme";

// The whole illustration library on one sheet — every picture of `src/components/Art.tsx` with its name —
// so the library can be looked at, and a picture found, before an episode uses it.
// `npm run art` renders it to docs/artwork/image-library.png.

const COLS = 8;
const CELL = 236;
const SIZE = 184;

export const ArtSheet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.canvas }}>
    <div style={{ position: "absolute", left: 56, top: 40, ...text(24, C.accent, 600), letterSpacing: "0.08em" }}>ILLUSTRATION LIBRARY</div>
    <div style={{ position: "absolute", left: 56, top: 78, ...heading(44) }}>Every picture the series draws, in code, for all four courses</div>
    <div style={{ position: "absolute", left: 56, top: 140, ...text(24, C.muted) }}>
      {ART_NAMES.length} pictures · each is placed with x, y, size and a colour role (blue · red · green · grey) · drawn in src/components/Art.tsx
    </div>
    {ART_NAMES.map((name, i) => {
      const left = 40 + (i % COLS) * CELL;
      const top = 220 + Math.floor(i / COLS) * (CELL + 20);
      return (
        <div key={name} style={{ position: "absolute", left, top, width: CELL, height: CELL + 20 }}>
          <Art name={name} x={(CELL - SIZE) / 2} y={0} size={SIZE} />
          <Caption x={0} top={SIZE + 6} width={CELL} tone="muted">
            {name}
          </Caption>
        </div>
      );
    })}
  </AbsoluteFill>
);
