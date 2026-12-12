import { prog } from "../../../anim";
import { ArtName, Caption, Pic, pictureRow } from "../../../components/Art";
import { Quote } from "../../../components/Blocks";
import { Window } from "../../../components/Code";
import { Arrow, Tag } from "../../../components/Diagram";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { CMD, QUOTE, RECORDED } from "../wire";
import { ClosingLine, CommandLine, LABEL } from "../parts";
import { said } from "../timing";

// 08 / TAKEAWAY — what the viewer can do now, the one thing to remember, and the document the next episode
// opens. A · A · C.

/** The three parts of a locked file, as the narration names them. */
const PARTS: { icon: ArtName; word: number; label: string; note: string }[] = [
  { icon: "file", word: 18, label: "THE PLAINTEXT", note: "the file it came from" },
  { icon: "key", word: 23, label: "THE KEY", note: "made from the secret phrase" },
  { icon: "cipher", word: 27, label: "THE CIPHERTEXT", note: "the file in front of you" },
];
const trio = pictureRow(3, 320, 384);

export const TakeawayScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const remember = at("remember");
  const nextArt = at("next-artifact");
  const defines = w("next-artifact", 8);

  return (
    <>
      {/* Name the three parts of any locked file */}
      <Show t={t} from={0} out={remember} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Name the three parts of any locked file" />
        {PARTS.map((part, i) => {
          const named = w("takeaway", part.word);
          return (
            <div key={part.label} style={FILL}>
              {/* Grey until the narration names it. */}
              <Pic t={t} from={0.2 + i * 0.2} name={part.icon} x={trio.lefts[i]} y={310} size={320} tone={t >= named ? "info" : "muted"} />
              <Show t={t} from={named} dist={0} style={FILL}>
                <Caption x={trio.lefts[i] - 80} top={670} width={480} tone="info">
                  {part.label}
                </Caption>
                <Caption x={trio.lefts[i] - 80} top={712} width={480} tone="muted">
                  {part.note}
                </Caption>
              </Show>
            </div>
          );
        })}
      </Show>

      {/* What a lock does not do */}
      <Show t={t} from={remember} out={nextArt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ position: "absolute", left: 96, top: 190, ...LABEL }}>WHAT A LOCK DOES NOT DO</div>
        <Show t={t} from={w("remember", 2)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 250 }}>
          <ClosingLine size={72}>It does not hide the data.</ClosingLine>
        </Show>
        <Show t={t} from={w("remember", 15)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 394 }}>
          <ClosingLine size={72} accent>
            It hides what the data means.
          </ClosingLine>
        </Show>
        <Pic t={t} from={w("remember", 9)} name="eye" x={1180} y={660} size={220} />
        <Arrow x1={1430} x2={1530} y={770} progress={prog(t, w("remember", 15), 0.5)} />
        <Pic t={t} from={w("remember", 15)} name="cipher" tone="info" x={1560} y={640} size={260} />
        <Show t={t} from={w("remember", 9)} dist={0} style={FILL}>
          <Caption x={1150} top={915} width={280} tone="muted">
            VISIBLE
          </Caption>
        </Show>
        <Show t={t} from={w("remember", 15)} dist={0} style={FILL}>
          <Caption x={1540} top={915} width={320} tone="info">
            HIDDEN
          </Caption>
        </Show>
      </Show>

      {/* Next episode: the document that defines this lock */}
      <Show t={t} from={nextArt} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Next episode: the document that defines this lock" />
        <div style={{ position: "absolute", left: 96, right: 96, top: 222 }}>
          <Window title="THIS COMMAND" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine t={t} text={CMD.lock} at={nextArt} parts={[{ word: 2, at: w("next-artifact", 10), tone: "info" }]} />
          </Window>
        </div>
        <Pic t={t} from={w("next-artifact", 5)} name="book" x={150} y={380} size={340} />
        <Arrow x1={530} x2={740} y={550} progress={prog(t, defines, 0.5)} label="DEFINES" labelDy={-50} />
        <Pic t={t} from={defines + 0.3} name="lock" x={770} y={400} size={300} />
        <Arrow x1={1110} x2={1330} y={550} progress={prog(t, w("next-artifact", 12), 0.5)} label="INSIDE" labelDy={-50} />
        <Pic t={t} from={w("next-artifact", 12) + 0.3} name="terminal" x={1360} y={400} size={300} />
        <Show t={t} from={w("next-artifact", 15)} style={FILL}>
          <Tag x={90} top={748} width={460} align="center" tone="success" style={{ fontSize: 28 }}>
            FREE FOR ANYONE TO READ
          </Tag>
        </Show>
        <Show t={t} from={w("next-artifact", 10)} dist={0} style={FILL}>
          <Caption x={690} top={760} width={460}>
            THE LOCK
          </Caption>
        </Show>
        <Show t={t} from={w("next-artifact", 12) + 0.3} dist={0} style={FILL}>
          <Caption x={1280} top={760} width={460}>
            THIS COMMAND
          </Caption>
        </Show>
        <Show t={t} from={w("next-artifact", 5)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 850 }}>
          <Quote title={QUOTE.nextDocument.title} meta={QUOTE.nextDocument.meta} size={30} veiled={t < defines}>
            {QUOTE.nextDocument.text}
          </Quote>
        </Show>
      </Show>
    </>
  );
};
