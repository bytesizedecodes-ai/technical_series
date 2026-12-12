import { Point } from "../../../components/Blocks";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { AT, ACCENT_LABEL, ClosingLine } from "../parts";
import { said } from "../timing";

// 09 / TAKEAWAY — the two questions set large, the padlock's limit, and the tease of the next episode's
// artifact: a sentence in a text file and the one command that locks it. A · A.

export const TakeawayScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const teaseAt = at("next-artifact");

  return (
    <>
      {/* The two questions */}
      <Show t={t} from={0} out={teaseAt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Two questions for any piece of data" />
        <Show t={t} from={w("take-1", 12)} dist={0} style={{ ...AT, top: 300 }}>
          <ClosingLine size={64}>
            Is it moving or stored?
          </ClosingLine>
        </Show>
        <Show t={t} from={w("take-2", 8)} dist={0} style={{ ...AT, top: 420 }}>
          <ClosingLine size={64}>
            Who can reach it?
          </ClosingLine>
        </Show>
        <Show t={t} from={w("take-2b", 8)} dist={0} style={{ ...AT, top: 560 }}>
          <Point n="i">The padlock answers the moving question only.</Point>
        </Show>
        <Show t={t} from={w("take-3", 8)} dist={0} style={{ ...AT, top: 650 }}>
          <div style={text(32, C.charcoal)}>The answers give the marks: readable or unreadable, and for whom.</div>
        </Show>
      </Show>

      {/* The tease: the next episode's artifact */}
      <Show t={t} from={teaseAt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 380 }}>
          <div style={ACCENT_LABEL}>NEXT EPISODE</div>
        </div>
        <Show t={t} from={w("next-artifact", 8)} dist={0} style={{ ...AT, top: 430 }}>
          <ClosingLine size={56}>
            A sentence in a text file,
            <br />
            and the one command that locks it.
          </ClosingLine>
        </Show>
      </Show>
    </>
  );
};
