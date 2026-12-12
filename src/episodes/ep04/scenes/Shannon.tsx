import { Caption, Pic } from "../../../components/Art";
import { Point, Quote, Takeaway } from "../../../components/Blocks";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { SHANNON } from "../wire";
import { AT, ClosingLine, LABEL } from "../parts";
import { said } from "../timing";

// 05 / THE WORKING RULE — Shannon 1949: the assumption, the objection, two answers, the blunt rule.
// A · A · A · A · A · A. Quotations are the paper's own words on pages 662-663, copied through wire.ts.

export const ShannonScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const knows = at("knows-the-system");
  const objection = at("objection");
  const answerOne = at("answer-one");
  const answerTwo = at("answer-two");
  const games = at("games");

  return (
    <>
      {/* 1949: the same demand as a working rule */}
      <Show t={t} from={0} out={knows} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Sixty-six years later, the same demand" />
        <div style={{ ...AT, top: 260 }}>
          <Show t={t} from={w("nineteen-forty-nine", 8)} dist={0}>
            <Quote title={SHANNON.paper} meta={SHANNON.journal} size={40} veiled={t < w("nineteen-forty-nine", 10)}>
              a paper on the theory of secrecy systems, making the same demand its working rule
            </Quote>
          </Show>
        </div>
        <Pic t={t} from={w("nineteen-forty-nine", 1)} name="book" x={330} y={620} size={340} />
        <Pic t={t} from={w("nineteen-forty-nine", 7)} name="clock" x={1350} y={640} size={330} tone="info" />
        <Show t={t} from={w("nineteen-forty-nine", 7)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="info">SIXTY-SIX YEARS ON</Caption>
        </Show>
      </Show>

      {/* The short sentence */}
      <Show t={t} from={knows} out={objection} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Assume the enemy knows the system" />
        <div style={{ ...AT, top: 250 }}>
          <Quote title={SHANNON.paper} meta={SHANNON.journal} size={44} veiled={t < w("knows-the-system", 5)}>
            {SHANNON.knows}
          </Quote>
        </div>
        <Pic t={t} from={knows} name="eye" x={330} y={620} size={340} tone="info" />
        <Pic t={t} from={w("knows-the-system", 8)} name="person" x={1350} y={640} size={330} tone="warning" />
        <Show t={t} from={w("knows-the-system", 8)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="warning">HE KNOWS THE SYSTEM</Caption>
        </Show>
      </Show>

      {/* The objection, raised by the paper itself */}
      <Show t={t} from={objection} out={answerOne} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="That sounds unrealistic" />
        <div style={{ ...AT, top: 280 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
            <Show t={t} from={w("objection", 1)} dist={0}>
              <Point n="?">Often the attacker does not know what system was used.</Point>
            </Show>
            <Show t={t} from={w("objection", 13)} dist={0}>
              <Point n="→">The paper raises that objection itself — and answers it twice.</Point>
            </Show>
          </div>
        </div>
        <Pic t={t} from={objection} name="question" x={330} y={640} size={330} tone="info" />
        <Pic t={t} from={w("objection", 6)} name="person" x={1350} y={660} size={330} tone="warning" />
      </Show>

      {/* First answer */}
      <Show t={t} from={answerOne} out={answerTwo} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The demand is weaker than it looks" />
        <div style={{ ...AT, top: 280 }}>
          <Show t={t} from={w("answer-one", 6)} dist={0}>
            <Takeaway label="FIRST ANSWER">If you do not know which of several systems was used, treat that choice as part of the key.</Takeaway>
          </Show>
        </div>
        <Pic t={t} from={answerOne} name="key" x={330} y={620} size={340} tone="info" />
        <Pic t={t} from={w("answer-one", 6)} name="gear" x={1350} y={640} size={330} />
        <Show t={t} from={w("answer-one", 6)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="muted">THE CHOICE JOINS THE KEY</Caption>
        </Show>
      </Show>

      {/* Second answer, in the paper's words */}
      <Show t={t} from={answerTwo} out={games} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Ordinary in cryptographic studies" />
        <div style={{ ...AT, top: 250 }}>
          <Quote title={SHANNON.paper} meta={SHANNON.journal} size={38} veiled={t < w("answer-two", 10)}>
            {SHANNON.ordinary}
          </Quote>
        </div>
        <Pic t={t} from={answerTwo} name="book" x={330} y={620} size={330} />
        <Pic t={t} from={w("answer-two", 10)} name="check" x={1350} y={640} size={330} tone="info" />
        <Show t={t} from={w("answer-two", 16)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="info">PESSIMISTIC — AND HENCE SAFE</Caption>
        </Show>
      </Show>

      {/* The blunt rule */}
      <Show t={t} from={games} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>THE RULE FOR BUILDERS</div>
        <Show t={t} from={w("games", 1)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 250 }}>
          <ClosingLine size={72}>Never let your safety rest on the hope that nobody has looked at how your lock is built.</ClosingLine>
        </Show>
        <Pic t={t} from={w("games", 5)} name="eye" x={330} y={620} size={330} tone="warning" />
        <Pic t={t} from={w("games", 12)} name="shield" x={1350} y={640} size={330} tone="info" />
        <Show t={t} from={w("games", 12)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="info">SAFETY IN THE KEY</Caption>
        </Show>
      </Show>
    </>
  );
};
