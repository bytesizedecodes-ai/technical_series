import type { FC } from "react";
import { Composition } from "remotion";
import { EP_META, Explainer } from "./episodes/ep01/Explainer";

export const RemotionRoot: FC = () => (
  <Composition
    id="Explainer"
    component={Explainer}
    durationInFrames={EP_META.frames}
    fps={EP_META.fps}
    width={1920}
    height={1080}
  />
);
