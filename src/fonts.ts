import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { continueRender, delayRender, staticFile } from "remotion";
import faces from "./fonts.json";

// Fonts are loaded explicitly and the render is held until they are ready,
// otherwise early frames can be captured with the fallback font. Returns whether
// they are ready, for a component that measures its text (the thumbnail does).
export const useFonts = () => {
  const [handle] = useState(() => (typeof document === "undefined" ? null : delayRender("Loading fonts")));
  const [ready, setReady] = useState(false);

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
      .then(() => {
        // Whatever waited for the fonts draws with them before the frame is released.
        flushSync(() => setReady(true));
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};
