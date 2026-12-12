import { easeInOut, prog } from "../../../anim";
import { Art, ArtName, Caption, Pic, pictureRow } from "../../../components/Art";
import { Arrow, Tag } from "../../../components/Diagram";
import { FILL, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { EP05_PLAIN_LOGIN, EP05_SECURE_BLOCK } from "../wire";
import { AT, LABEL } from "../parts";
import { said } from "../timing";

// 02 / WHY IT MATTERS — why the lock matters: what one listener saw twice, the one difference between the
// two, a laptop that can be taken, and the promise of the episode. B · A · A · A. Every screen is pictures;
// the two lines of the last episode's recording are the only text besides the captions.

/** The four pictures of a lane, left to right: you, what travelled, the listener, the login page. */
const LANE = ["person", "item", "eye", "laptop"] as const;
const LANES = [
  { top: 300, label: "THE PLAIN LOGIN", item: "envelope" as ArtName, seen: "READ AS PLAIN LETTERS", tone: "warning" as const },
  { top: 650, label: "THE SECURE LOGIN", item: "cipher" as ArtName, seen: "BLOCKS OF BYTES, SAYING NOTHING", tone: "success" as const },
];
const { lefts } = pictureRow(4, 200, 242);

/** The three parts of the lock, before they are named. */
const PARTS: { name: ArtName; label: string }[] = [
  { name: "file", label: "PART ONE" },
  { name: "key", label: "PART TWO" },
  { name: "cipher", label: "PART THREE" },
];
const trio = pictureRow(3, 360, 244);
const pair = pictureRow(2, 460, 520);

export const StakesScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const difference = at("difference");
  const rest = at("at-rest");
  const promise = at("promise");
  const again = w("last-time", 16);
  // The laptop slides toward the thief as "a laptop can be taken" is spoken.
  const takenAt = w("at-rest", 13);
  const slide = easeInOut(prog(t, takenAt, 0.6));

  return (
    <>
      {/* One listener, two lines: what each login looked like on the way */}
      <Show t={t} from={0} out={difference} dist={0} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="One listener saw two different things" />
        {LANES.map((lane, i) => {
          const start = i === 0 ? 0.3 : again;
          const names = ["person", lane.item, "eye", "laptop"] as ArtName[];
          const toneOf = (name: ArtName) => (name === "eye" ? "warning" : name === lane.item ? lane.tone : "plain");
          const seen = w("last-time", i === 0 ? 10 : 25);
          return (
            <div key={lane.label} style={FILL}>
              <Tag x={96} top={lane.top - 50} width={800} style={LABEL}>
                {lane.label}
              </Tag>
              {names.map((name, j) => (
                <Pic key={LANE[j]} t={t} from={start + j * 0.25} name={name} x={lefts[j]} y={lane.top} size={200} tone={toneOf(name)} />
              ))}
              {[0, 1, 2].map((j) => (
                <Arrow key={j} x1={lefts[j] + 222} x2={lefts[j + 1] - 22} y={lane.top + 100} progress={Math.max(0, Math.min(1, (t - start - j * 0.25) / 0.5))} />
              ))}
              {["YOU", lane.seen, "THE LISTENER", "LOGIN PAGE"].map((caption, j) => (
                <Show key={caption} t={t} from={j === 1 ? seen : start + j * 0.25 + 0.3} dist={0} style={FILL}>
                  <Caption x={lefts[j] - 60} top={lane.top + 216} width={320} tone={j === 1 ? lane.tone : j === 2 ? "warning" : "plain"}>
                    {caption}
                  </Caption>
                </Show>
              ))}
            </div>
          );
        })}
      </Show>

      {/* The one difference: as written, and encrypted */}
      <Show t={t} from={difference} out={rest} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The difference was the lock" />
        <Pic t={t} from={difference} name="envelope" tone="warning" x={pair.lefts[0]} y={270} size={460} />
        {/* The encrypted one takes the secure colour when "travelled encrypted" is reached. */}
        <Pic t={t} from={difference + 0.15} name="cipher" tone={t >= w("difference", 20) ? "success" : "plain"} x={pair.lefts[1]} y={270} size={460} />
        <Show t={t} from={w("difference", 13)} dist={0} style={FILL}>
          <Caption x={pair.centres[0] - 360} top={770} width={720} tone="warning">
            TRAVELLED AS IT WAS WRITTEN
          </Caption>
          <div style={{ position: "absolute", left: pair.centres[0] - 360, top: 816, width: 720, textAlign: "center", ...mono(22, C.muted) }}>{EP05_PLAIN_LOGIN.text}</div>
        </Show>
        <Show t={t} from={w("difference", 20)} dist={0} style={FILL}>
          <Caption x={pair.centres[1] - 360} top={770} width={720} tone="success">
            TRAVELLED ENCRYPTED
          </Caption>
          <div style={{ position: "absolute", left: pair.centres[1] - 360, top: 816, width: 720, textAlign: "center", ...mono(22, C.muted) }}>{EP05_SECURE_BLOCK[0].hex}</div>
        </Show>
      </Show>

      {/* A laptop can be taken, and the file goes with it */}
      <Show t={t} from={rest} out={promise} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="A laptop can be taken" />
        <Art name="laptop" x={140} y={300} size={560} style={{ transform: `translateX(${slide * 70}px)` }} />
        <Show t={t} from={w("at-rest", 9)} dist={0} style={FILL}>
          <Caption x={140} top={880} width={560} tone="info">
            DATA AT REST
          </Caption>
        </Show>
        <Pic t={t} from={w("at-rest", 13)} name="person" tone="warning" x={1320} y={330} size={480} />
        <Show t={t} from={w("at-rest", 13)} dist={0} style={FILL}>
          <Caption x={1300} top={830} width={520} tone="warning">
            THE THIEF
          </Caption>
        </Show>
        <Pic t={t} from={w("at-rest", 17)} name="cipher" tone="warning" x={840} y={280} size={280} />
        <Show t={t} from={w("at-rest", 17)} dist={0} style={FILL}>
          <Caption x={790} top={578} width={380} tone="warning">
            HOLDS THE FILE
          </Caption>
        </Show>
        <Pic t={t} from={w("at-rest", 22)} name="lock" x={860} y={640} size={240} />
        <Show t={t} from={w("at-rest", 22)} dist={0} style={FILL}>
          <Caption x={760} top={896} width={440} tone="info">
            WHAT IT MEANS? THE LOCK DECIDES
          </Caption>
        </Show>
      </Show>

      {/* The promise: three parts, each to be named */}
      <Show t={t} from={promise} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Three parts of this lock" />
        {PARTS.map((part, i) => {
          const on = t >= w("promise", 10) + i * 0.35;
          return (
            <div key={part.label} style={FILL}>
              <Pic t={t} from={promise + i * 0.2} name={part.name} x={trio.lefts[i]} y={300} size={360} tone={on ? "info" : "muted"} />
              <Show t={t} from={promise + i * 0.2 + 0.3} dist={0} style={FILL}>
                <Caption x={trio.lefts[i]} top={690} width={360} tone={on ? "info" : "muted"}>
                  {part.label}
                </Caption>
                <Caption x={trio.lefts[i]} top={730} width={360} tone="muted">
                  ITS NAME COMES NEXT
                </Caption>
              </Show>
            </div>
          );
        })}
        <Show t={t} from={w("start", 2)} style={{ ...AT, top: 840, textAlign: "center", ...text(44, C.navy, 500), lineHeight: 1.3 }}>
          Take the lock apart, and give every part its name.
        </Show>
      </Show>
    </>
  );
};
