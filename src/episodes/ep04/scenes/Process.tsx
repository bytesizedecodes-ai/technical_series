import { Caption, Pic, pictureRow } from "../../../components/Art";
import { Figure, Point, Takeaway } from "../../../components/Blocks";
import { Arrow, Tag } from "../../../components/Diagram";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { prog } from "../../../anim";
import { PROCESS } from "../wire";
import { AT, ClosingLine, LABEL } from "../parts";
import { said } from "../timing";

// 06 / CHOSEN IN THE OPEN — the public call, fifteen, five finalists, the selection and draft, the
// final standard, and where safety rested. B · B · A · B · A · A. Dates and counts are NIST's own
// account, copied through wire.ts; nothing here claims openness is the strength.

const crowd = pictureRow(5, 200, 110);

export const ProcessScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const fifteen = at("fifteen");
  const five = at("five");
  const selected = at("selected");
  const finalAgain = at("final-again");
  const point = at("the-point");

  return (
    <>
      {/* The public call, 1997 */}
      <Show t={t} from={0} out={fifteen} dist={0} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Not picked in private: a public call in 1997" />
        <div style={{ ...AT, top: 260 }}>
          <Show t={t} from={w("call", 9)} dist={0}>
            <Tag x={90} top={0} width={520} align="center" tone="info" style={{ fontSize: 30 }}>{PROCESS.call}</Tag>
          </Show>
          <Show t={t} from={w("call", 12)} dist={0} style={{ marginTop: 90 }}>
            <div style={{ fontSize: 40, lineHeight: 1.35, color: C.navy, fontWeight: 500 }}>
              NIST called publicly for submitted algorithms — designs offered for a new standard.
            </div>
          </Show>
        </div>
        <Pic t={t} from={w("call", 1)} name="globe" x={330} y={620} size={340} />
        <Pic t={t} from={w("call", 9)} name="send" x={1350} y={640} size={340} tone="info" />
        <Show t={t} from={w("call", 12)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="info">DESIGNS OFFERED, IN PUBLIC</Caption>
        </Show>
      </Show>

      {/* Fifteen, announced 1998 */}
      <Show t={t} from={fifteen} out={five} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Fifteen candidates announced in 1998" />
        <Show t={t} from={fifteen} style={{ position: "absolute", left: 96, top: 270, width: 640 }}>
          <Figure value="15" caption={`announced on ${PROCESS.fifteen}`} size={180} />
        </Show>
        <Pic t={t} from={w("fifteen", 3)} name="envelope" x={1250} y={560} size={300} />
        <Pic t={t} from={w("fifteen", 12)} name="clipboard" x={1500} y={380} size={260} tone="info" />
        <Show t={t} from={w("fifteen", 12)} dist={0} style={FILL}>
          <Caption x={700} top={620} width={700} tone="info">FROM AROUND THE WORLD</Caption>
        </Show>
        {crowd.lefts.map((x, i) => (
          <Pic key={x} t={t} from={fifteen + 0.3 + i * 0.35} name="file" x={x} y={820} size={170} tone="muted" />
        ))}
      </Show>

      {/* Five finalists, under public attack */}
      <Show t={t} from={five} out={selected} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Five finalists, invited to be attacked" />
        <div style={{ ...AT, top: 280 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
            <Show t={t} from={w("five", 1)} dist={0}>
              <Point n="5">five finalists selected for deeper analysis, after public comment</Point>
            </Show>
            <Show t={t} from={w("five", 16)} dist={0}>
              <Point n="!">the field was invited to attack every one of them</Point>
            </Show>
          </div>
        </div>
        <Pic t={t} from={five} name="magnifier" x={330} y={640} size={330} />
        <Pic t={t} from={w("five", 16)} name="person" x={1350} y={660} size={330} tone="warning" />
        <Show t={t} from={w("five", 16)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="warning">EVERY ONE, UNDER ATTACK</Caption>
        </Show>
      </Show>

      {/* Selection 2000, draft 2001 */}
      <Show t={t} from={selected} out={finalAgain} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="One chosen in 2000; a draft for review in 2001" />
        <Show t={t} from={w("selected", 6)} style={{ position: "absolute", left: 150, top: 340, width: 700 }}>
          <Figure value="2 Oct 2000" caption="the selection announced — one design chosen" size={80} captionSize={28} />
        </Show>
        <Show t={t} from={w("selected", 17)} style={{ position: "absolute", left: 1070, top: 340, width: 700 }}>
          <Figure value="Feb 2001" caption="a draft standard published for public review" size={80} captionSize={28} />
        </Show>
        <Arrow x1={860} x2={1040} y={440} progress={prog(t, w("selected", 17), 0.5)} />
        <Pic t={t} from={w("selected", 6)} name="check" x={420} y={660} size={310} tone="info" />
        <Pic t={t} from={w("selected", 17)} name="file" x={1420} y={680} size={310} />
        <Show t={t} from={w("selected", 17)} dist={0} style={FILL}>
          <Caption x={1280} top={1000} width={540} tone="muted">THE DRAFT, FOR REVIEW</Caption>
        </Show>
      </Show>

      {/* The final standard */}
      <Show t={t} from={finalAgain} out={point} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The final standard, published 26 November 2001" />
        <div style={{ ...AT, top: 280 }}>
          <Show t={t} from={w("final-again", 12)} dist={0}>
            <Takeaway label="FIPS 197 — FINAL">{PROCESS.published}: the final standard, {PROCESS.standard}. The document you saw at the start.</Takeaway>
          </Show>
        </div>
        <Pic t={t} from={finalAgain} name="certificate" x={330} y={620} size={340} tone="info" />
        <Pic t={t} from={w("final-again", 12)} name="book" x={1350} y={640} size={340} />
        <Show t={t} from={w("final-again", 12)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="muted">THE DOCUMENT FROM THE START</Caption>
        </Show>
      </Show>

      {/* Where safety rested */}
      <Show t={t} from={point} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>WHERE SAFETY RESTED</div>
        <Show t={t} from={w("the-point", 1)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 250 }}>
          <ClosingLine size={72}>Fifteen became five became one, each step in public.</ClosingLine>
        </Show>
        <Show t={t} from={w("the-point", 11)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 430 }}>
          <ClosingLine size={72} accent>Nobody&apos;s safety rested on the design staying secret.</ClosingLine>
        </Show>
        <Pic t={t} from={w("the-point", 1)} name="eye" x={330} y={680} size={320} tone="warning" />
        <Pic t={t} from={w("the-point", 18)} name="key" x={1350} y={700} size={330} tone="info" />
        <Show t={t} from={w("the-point", 18)} dist={0} style={FILL}>
          <Caption x={1190} top={1020} width={520} tone="info">IT RESTED ON THE KEY</Caption>
        </Show>
      </Show>
    </>
  );
};
