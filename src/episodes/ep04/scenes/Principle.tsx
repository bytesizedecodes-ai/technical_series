import { Caption, Pic } from "../../../components/Art";
import { Definition, Point, Quote, Takeaway, Warning } from "../../../components/Blocks";
import { Arrow } from "../../../components/Diagram";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { prog } from "../../../anim";
import { KERCKHOFFS } from "../wire";
import { AT } from "../parts";
import { said } from "../timing";

// 04 / THE PRINCIPLE — 1883: the two conditions in the author's French, the plain restatement, why the
// split matters, and the two names. A · A · A · A · B · A · A · A. Quotations are the preserved page's,
// copied through wire.ts; the English beside them is this episode's rendering, labelled as such.

export const PrincipleScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const second = at("second-condition");
  const plain = at("plain-words");
  const third = at("third-condition");
  const why = at("why");
  const two = at("two-secrets");
  const name = at("the-name");
  const obscurity = at("obscurity");

  return (
    <>
      {/* 1883: the conditions introduced */}
      <Show t={t} from={0} out={second} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Written down in 1883" />
        <div style={{ ...AT, top: 260 }}>
          <Show t={t} from={w("eighteen-eighty-three", 16)} dist={0}>
            <Quote title={KERCKHOFFS.paper} meta={KERCKHOFFS.journal} size={40} veiled={t < w("eighteen-eighty-three", 18)}>
              a paper on military cryptography, listing what a good system must satisfy
            </Quote>
          </Show>
        </div>
        <Pic t={t} from={w("eighteen-eighty-three", 1)} name="book" x={330} y={620} size={340} />
        <Pic t={t} from={w("eighteen-eighty-three", 10)} name="clock" x={1350} y={640} size={330} tone="info" />
        <Show t={t} from={w("eighteen-eighty-three", 10)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="info">1883</Caption>
        </Show>
      </Show>

      {/* Condition two, in the French, then the plain English */}
      <Show t={t} from={second} out={plain} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The system must not require secrecy" />
        <div style={{ ...AT, top: 250 }}>
          <Quote title={KERCKHOFFS.paper} meta="p. 12 — condition 2°" size={36} veiled={t < w("second-condition", 8)}>
            {KERCKHOFFS.second}
          </Quote>
        </div>
        <Show t={t} from={w("second-condition", 16)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 620 }}>
          <div style={{ display: "flex", gap: 24, alignItems: "baseline" }}>
            <span style={{ flexShrink: 0 }}>{"“"}</span>
            <div>
              <div style={{ fontSize: 32, lineHeight: 1.35, color: "#1D4ED8" }}>{KERCKHOFFS.secondPlain}</div>
              <div style={{ fontSize: 22, color: "#6B7280", marginTop: 10 }}>in plain English — this episode&apos;s rendering</div>
            </div>
          </div>
        </Show>
        <Pic t={t} from={second} name="book" x={300} y={800} size={220} />
        <Pic t={t} from={w("second-condition", 16)} name="eye" x={1560} y={800} size={220} tone="info" />
      </Show>

      {/* The plain restatement */}
      <Show t={t} from={plain} out={third} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Even knowing every step, opening it needs the key" />
        <div style={{ ...AT, top: 280 }}>
          <Show t={t} from={w("plain-words", 9)} dist={0}>
            <Takeaway label="IN PLAIN WORDS">Assume the attacker studies your lock. Even knowing every step, opening it still needs the key.</Takeaway>
          </Show>
        </div>
        <Pic t={t} from={plain} name="person" x={330} y={620} size={340} tone="warning" />
        <Show t={t} from={plain} dist={0} style={FILL}>
          <Caption x={190} top={985} width={520} tone="warning">THE ATTACKER STUDIES IT</Caption>
        </Show>
        <Pic t={t} from={w("plain-words", 14)} name="key" x={1350} y={640} size={340} tone="info" />
        <Show t={t} from={w("plain-words", 14)} dist={0} style={FILL}>
          <Caption x={1190} top={985} width={520} tone="info">OPENING STILL NEEDS THE KEY</Caption>
        </Show>
      </Show>

      {/* Condition three: the key */}
      <Show t={t} from={third} out={why} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The key: communicated, remembered, changed" />
        <div style={{ ...AT, top: 260 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            <Show t={t} from={w("third-condition", 10)} dist={0}>
              <Point n="1">communicated to the people who need it</Point>
            </Show>
            <Show t={t} from={w("third-condition", 16)} dist={0}>
              <Point n="2">remembered without written notes</Point>
            </Show>
            <Show t={t} from={w("third-condition", 22)} dist={0}>
              <Point n="3">changed at will by the people using it</Point>
            </Show>
          </div>
        </div>
        <Pic t={t} from={third} name="key" x={330} y={640} size={330} tone="info" />
        <Pic t={t} from={w("third-condition", 10)} name="send" x={1350} y={660} size={330} />
        <Show t={t} from={w("third-condition", 10)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="muted">SENT TO THE RIGHT HANDS</Caption>
        </Show>
      </Show>

      {/* Why the split matters */}
      <Show t={t} from={why} out={two} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="A leak ruins everyone — or one person" />
        <Pic t={t} from={why} name="lock" x={330} y={420} size={360} tone="warning" />
        <Show t={t} from={why} dist={0} style={FILL}>
          <Caption x={190} top={820} width={560} tone="warning">THE DESIGN — SHARED BY ALL</Caption>
        </Show>
        <Show t={t} from={w("why", 12)} style={{ position: "absolute", left: 650, right: 650, top: 760 }}>
          <Warning label="ONE LEAK">a leak ruins everyone at once</Warning>
        </Show>
        <Pic t={t} from={w("why", 20)} name="key" x={1420} y={440} size={360} tone="info" />
        <Show t={t} from={w("why", 20)} dist={0} style={FILL}>
          <Caption x={1260} top={990} width={600} tone="info">THE KEY — YOURS ALONE</Caption>
        </Show>
        <Pic t={t} from={w("why", 20)} name="person" x={1420} y={760} size={180} />
      </Show>

      {/* Two secrets: choose the key */}
      <Show t={t} from={two} out={name} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Two things could be kept secret; choose the key" />
        <Pic t={t} from={two} name="gear" x={420} y={440} size={380} />
        <Show t={t} from={two} dist={0} style={FILL}>
          <Caption x={260} top={860} width={560} tone="muted">THE DESIGN</Caption>
        </Show>
        <Arrow x1={660} x2={1140} y={560} progress={prog(t, w("two-secrets", 14), 0.5)} label="CHOOSE" labelDy={-50} />
        <Pic t={t} from={w("two-secrets", 14)} name="key" x={1200} y={440} size={380} tone="info" />
        <Show t={t} from={w("two-secrets", 14)} dist={0} style={FILL}>
          <Caption x={1040} top={860} width={560} tone="info">THE KEY — IT CAN BE CHANGED</Caption>
        </Show>
      </Show>

      {/* The name: Kerckhoffs's principle */}
      <Show t={t} from={name} out={obscurity} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Kerckhoffs's principle" />
        <div style={{ ...AT, top: 260 }}>
          <Show t={t} from={w("the-name", 8)} dist={0}>
            <Definition term="Kerckhoffs's principle">the system must be built to stay safe even when everything about it except the key is public — provided the key stays secret</Definition>
          </Show>
        </div>
        <Pic t={t} from={name} name="book" x={330} y={620} size={340} />
        <Pic t={t} from={w("the-name", 8)} name="key" x={1350} y={640} size={340} tone="info" />
        <Show t={t} from={w("the-name", 20)} dist={0} style={FILL}>
          <Caption x={1110} top={1010} width={560} tone="info">PROVIDED THE KEY STAYS SECRET</Caption>
        </Show>
      </Show>

      {/* The other secret, named */}
      <Show t={t} from={obscurity} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Security through obscurity" />
        <div style={{ ...AT, top: 260 }}>
          <Show t={t} from={w("obscurity", 10)} dist={0}>
            <Definition term="security through obscurity">relying on the secrecy of the design: safe only while nobody looks</Definition>
          </Show>
        </div>
        <Pic t={t} from={obscurity} name="eye" x={420} y={620} size={340} tone="warning" />
        <Show t={t} from={w("obscurity", 10)} dist={0} style={FILL}>
          <Caption x={280} top={985} width={560} tone="warning">SAFE ONLY WHILE UNSEEN</Caption>
        </Show>
        <Pic t={t} from={w("obscurity", 14)} name="ban" x={1350} y={640} size={320} tone="warning" />
      </Show>
    </>
  );
};
