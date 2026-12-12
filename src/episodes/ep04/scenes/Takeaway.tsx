import { prog } from "../../../anim";
import { Caption, Pic } from "../../../components/Art";
import { Arrow } from "../../../components/Diagram";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { AT, ClosingLine, LABEL } from "../parts";
import { said } from "../timing";

// 08 / TAKEAWAY — the one question, which secret a good lock uses, and the next episode's artifact.
// A · A · B.

export const TakeawayScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const remember = at("remember");
  const nextArt = at("next-artifact");

  return (
    <>
      {/* The one question */}
      <Show t={t} from={0} out={remember} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Ask: is the secret the design, or the key?" />
        <Pic t={t} from={w("takeaway", 11)} name="gear" x={420} y={420} size={380} />
        <Show t={t} from={w("takeaway", 11)} dist={0} style={FILL}>
          <Caption x={260} top={840} width={560} tone="muted">THE DESIGN</Caption>
        </Show>
        <Arrow x1={660} x2={1140} y={560} progress={prog(t, w("takeaway", 15), 0.5)} label="OR" labelDy={-50} />
        <Pic t={t} from={w("takeaway", 15)} name="key" x={1200} y={440} size={380} tone="info" />
        <Show t={t} from={w("takeaway", 15)} dist={0} style={FILL}>
          <Caption x={1040} top={840} width={560} tone="info">THE KEY</Caption>
        </Show>
      </Show>

      {/* Which secret a good lock uses */}
      <Show t={t} from={remember} out={nextArt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>WHICH SECRET A GOOD LOCK USES</div>
        <Show t={t} from={w("remember", 2)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 250 }}>
          <ClosingLine size={72}>The design can be public, tested, and known to the attacker.</ClosingLine>
        </Show>
        <Show t={t} from={w("remember", 15)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 450 }}>
          <ClosingLine size={72} accent>The key is yours alone, and it can be changed.</ClosingLine>
        </Show>
        <Pic t={t} from={w("remember", 9)} name="eye" x={330} y={760} size={280} tone="warning" />
        <Pic t={t} from={w("remember", 15)} name="key" x={1350} y={720} size={320} tone="info" />
        <Show t={t} from={w("remember", 15)} dist={0} style={FILL}>
          <Caption x={1190} top={1020} width={520} tone="info">YOURS ALONE — AND CHANGEABLE</Caption>
        </Show>
      </Show>

      {/* Next episode: the same file, two ways */}
      <Show t={t} from={nextArt} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Next episode: the same file, locked two ways" />
        <Pic t={t} from={w("next-artifact", 5)} name="file" x={300} y={420} size={340} />
        <Show t={t} from={w("next-artifact", 5)} dist={0} style={FILL}>
          <Caption x={160} top={800} width={540} tone="muted">THE SAME FILE</Caption>
        </Show>
        <Arrow x1={520} x2={800} y={560} progress={prog(t, w("next-artifact", 8), 0.5)} label="LOCKED" labelDy={-50} />
        <Pic t={t} from={w("next-artifact", 8)} name="lock" x={860} y={440} size={320} tone="info" />
        <Arrow x1={1060} x2={1320} y={560} progress={prog(t, w("next-artifact", 12), 0.5)} label="AND" labelDy={-50} />
        <Pic t={t} from={w("next-artifact", 12)} name="cipher" x={1400} y={420} size={340} />
        <Show t={t} from={w("next-artifact", 12)} dist={0} style={FILL}>
          <Caption x={1260} top={800} width={540} tone="muted">TWO WAYS TO LOCK</Caption>
        </Show>
      </Show>
    </>
  );
};
