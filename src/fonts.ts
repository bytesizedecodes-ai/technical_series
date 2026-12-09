import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import faces from "./fonts.json";

// Fonts are loaded explicitly and the render is held until they are ready,
// otherwise early frames can be captured with the fallback font.
export const useFonts = () => {
  const [handle] = useState(() => (typeof document === "undefined" ? null : delayRender("Loading fonts")));

  useEffect(() => {
    if (handle === null) return;
    Promise.all(
      faces.map(async ({ family, file, weight }) => {
        const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, { weight });
        await face.load();
        document.fonts.add(face);
      }),
    )
      .catch((err) => console.error("Font loading failed", err))
      .then(() => continueRender(handle));
  }, [handle]);
};
