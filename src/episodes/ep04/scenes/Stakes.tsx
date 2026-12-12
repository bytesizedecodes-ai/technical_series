import { Caption, Pic, pictureRow } from "../../../components/Art";
import { Point, Warning } from "../../../components/Blocks";
import { Arrow } from "../../../components/Diagram";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { prog } from "../../../anim";
import { AT } from "../parts";
import { said } from "../timing";

// 02 / THE MYTH — the older idea restated, what it rests on, the question it leaves, and the promise.
// A · B · A · A. The design is the shared secret; the key is the personal one.

// One design, every user: a row of people under one lock.
const users = pictureRow(4, 200, 120);

export const StakesScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const same = at("same-design");
  const question = at("the-question");
  const line = at("line");

  return (
    <>
      {/* The older idea, restated plainly */}
      <Show t={t} from={0} out={same} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Keep how the lock is built secret" />
        <Show t={t} from={w("older-idea", 8)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 280 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
            <Point n="1">Keep how the lock is built secret.</Point>
            <Point n="2">Then nobody can open it.</Point>
          </div>
        </Show>
        <Pic t={t} from={w("older-idea", 1)} name="lock" x={300} y={620} size={340} />
        <Show t={t} from={w("older-idea", 8)} dist={0} style={FILL}>
          <Caption x={180} top={995} width={520} tone="muted">HOW IT IS BUILT: SECRET</Caption>
        </Show>
        <Pic t={t} from={w("older-idea", 14)} name="eye" x={1350} y={640} size={320} tone="info" />
        <Show t={t} from={w("older-idea", 14)} dist={0} style={FILL}>
          <Caption x={1190} top={995} width={520} tone="info">NOBODY OPENS IT</Caption>
        </Show>
      </Show>

      {/* What the idea rests on: one shared secret */}
      <Show t={t} from={same} out={question} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="One secret design, trusted by everyone" />
        <Pic t={t} from={w("same-design", 1)} name="lock" x={830} y={300} size={300} tone="warning" />
        <Show t={t} from={w("same-design", 1) + 0.3} dist={0} style={FILL}>
          <Caption x={690} top={620} width={540} tone="warning">THE DESIGN — HOW THE LOCK IS BUILT</Caption>
        </Show>
        {users.lefts.map((x, i) => (
          <Pic key={x} t={t} from={w("same-design", 1) + 0.4 + i * 0.3} name="person" x={x} y={700} size={200} />
        ))}
        <Show t={t} from={w("same-design", 17)} style={{ position: "absolute", left: 96, right: 96, top: 880 }}>
          <Warning label="ONE LEAK">One leak, and the trust of all of them is gone at once.</Warning>
        </Show>
      </Show>

      {/* The question: design, or key? */}
      <Show t={t} from={question} out={line} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="What exactly is the secret here?" />
        <Pic t={t} from={w("the-question", 11)} name="gear" x={420} y={420} size={380} />
        <Show t={t} from={w("the-question", 11)} dist={0} style={FILL}>
          <Caption x={260} top={840} width={560} tone="muted">THE DESIGN</Caption>
        </Show>
        <Pic t={t} from={w("the-question", 12)} name="key" x={1150} y={440} size={360} tone="info" />
        <Show t={t} from={w("the-question", 12)} dist={0} style={FILL}>
          <Caption x={990} top={840} width={560} tone="info">THE KEY</Caption>
        </Show>
        <Pic t={t} from={w("the-question", 1)} name="question" x={830} y={280} size={220} tone="info" />
      </Show>

      {/* The promise: three facts by the end */}
      <Show t={t} from={line} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="By the end, you will hold three facts" />
        <div style={{ ...AT, top: 260 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
            <Point n="1">Which secret a lock keeps.</Point>
            <Show t={t} from={w("line", 14)} dist={0}>
              <Point n="2">Why only one of them can be changed when it leaks.</Point>
            </Show>
            <Show t={t} from={w("start", 1)} dist={0}>
              <Point n="3">The document that settles it, and the test to run.</Point>
            </Show>
          </div>
        </div>
        <Pic t={t} from={line} name="magnifier" x={300} y={640} size={320} />
        <Pic t={t} from={w("line", 14)} name="check" x={1380} y={660} size={300} tone="info" />
        <Arrow x1={500} x2={1180} y={780} progress={prog(t, w("start", 1), 0.5)} />
      </Show>
    </>
  );
};
