import type { FC } from "react";
import { Composition } from "remotion";
import { ArtSheet } from "./ArtSheet";
import { EP_META as EP03_META, Explainer as Ep03 } from "./episodes/ep03/Explainer";
import { EP_META as EP04_META, Explainer as Ep04 } from "./episodes/ep04/Explainer";
import { EP_META as EP05_META, Explainer as Ep05 } from "./episodes/ep05/Explainer";
import { Thumbnail, THUMBNAIL_SIZE } from "./Thumbnail";

// Every episode registers its composition here under its own id when its scenes are
// built. ep01, the old reference episode, was retired on
// 2026-12-11 at Suren's word; it lives in ~/Documents/technical-series-archive/ and
// in git history until then.
// "Thumbnail" is the one composition every episode shares: `npm run thumbnail` feeds it
// the course, the episode number and the title lines from an episode's meta.json.
// "ArtSheet" is the illustration library on one page: `npm run art` renders it.
export const RemotionRoot: FC = () => (
  <>
    <Composition id="ArtSheet" component={ArtSheet} durationInFrames={1} fps={30} width={1920} height={1520} />
    <Composition
      id="ep05"
      component={Ep05}
      durationInFrames={EP05_META.frames}
      fps={EP05_META.fps}
      width={1920}
      height={1080}
    />
    <Composition
      id="ep03"
      component={Ep03}
      durationInFrames={EP03_META.frames}
      fps={EP03_META.fps}
      width={1920}
      height={1080}
    />
    <Composition
      id="ep04"
      component={Ep04}
      durationInFrames={EP04_META.frames}
      fps={EP04_META.fps}
      width={1920}
      height={1080}
    />
    <Composition
      id="Thumbnail"
      component={Thumbnail}
      durationInFrames={1}
      fps={30}
      width={THUMBNAIL_SIZE.width}
      height={THUMBNAIL_SIZE.height}
      defaultProps={{ course: 1, courses: 4, episode: 1, lines: ["WHAT IS", "CRYPTOGRAPHY?"] }}
    />
  </>
);
