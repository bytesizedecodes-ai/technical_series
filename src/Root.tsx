import type { FC } from "react";
import { Composition } from "remotion";
import { ArtSheet } from "./ArtSheet";
import { Thumbnail, THUMBNAIL_SIZE } from "./Thumbnail";

// Every episode registers its composition here under its own id when its scenes are
// built. The series started fresh on 2026-12-13 under the six-level curriculum; the
// episodes made before it are kept outside the repository and in git history.
// "Thumbnail" is the one composition every episode shares: `npm run thumbnail` feeds it
// the course (level), the episode number and the title lines from an episode's meta.json.
// "ArtSheet" is the illustration library on one page: `npm run art` renders it.
export const RemotionRoot: FC = () => (
  <>
    <Composition id="ArtSheet" component={ArtSheet} durationInFrames={1} fps={30} width={1920} height={1520} />
    <Composition
      id="Thumbnail"
      component={Thumbnail}
      durationInFrames={1}
      fps={30}
      width={THUMBNAIL_SIZE.width}
      height={THUMBNAIL_SIZE.height}
      defaultProps={{ course: 1, courses: 6, episode: 1, lines: ["WHO READS", "YOUR DATA?"] }}
    />
  </>
);
