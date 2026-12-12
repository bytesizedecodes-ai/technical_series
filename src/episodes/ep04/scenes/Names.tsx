import { Caption, Pic, pictureRow } from "../../../components/Art";
import { Definition, Figure, Point, Takeaway } from "../../../components/Blocks";
import { Arrow } from "../../../components/Diagram";
import { Window } from "../../../components/Code";
import { FILL, Screen, Show, mono } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { prog } from "../../../anim";
import { DOC } from "../wire";
import { AT } from "../parts";
import { said } from "../timing";

// 03 / THE DOCUMENT — its title page, its two dates, standard and FIPS, final, algorithm, the three
// key lengths, where the key sits, and the question. C · A · A · A · A · A · B · A. Lines are the document's,
// copied through wire.ts.

const threeRow = pictureRow(3, 300, 360);
const KEYS = [DOC.versionKeys[0], DOC.versionKeys[1], DOC.versionKeys[2]];

export const NamesScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const dates = at("dates");
  const standard = at("standard");
  const final = at("final");
  const algorithm = at("algorithm");
  const three = at("three");
  const sits = at("where-the-key-sits");
  const question = at("question");

  return (
    <>
      {/* The title page, line by line */}
      <Show t={t} from={0} out={dates} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The title page names the document and its publisher" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="TITLE PAGE" meta="FIPS 197">
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <Show t={t} from={w("title-page", 7)} dist={0}>
                <div style={{ ...mono(34, C.navy, 500) }}>{DOC.title}</div>
              </Show>
              <Show t={t} from={w("title-page", 17)} dist={0}>
                <div style={{ ...mono(28, C.charcoal) }}>{DOC.publisher}</div>
              </Show>
              <Show t={t} from={w("title-page", 26)} dist={0}>
                <div style={{ ...mono(28, C.accentInk, 500) }}>shortened to {DOC.short}</div>
              </Show>
            </div>
          </Window>
        </div>
        <Pic t={t} from={w("title-page", 1)} name="certificate" x={320} y={760} size={280} />
        <Pic t={t} from={w("title-page", 17)} name="building" x={1280} y={650} size={340} tone="info" />
        <Show t={t} from={w("title-page", 17)} dist={0} style={FILL}>
          <Caption x={1110} top={1000} width={560} tone="info">THE PUBLISHER</Caption>
        </Show>
      </Show>

      {/* Two dates, one update */}
      <Show t={t} from={dates} out={standard} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Published 2001, updated 2023" />
        <Show t={t} from={w("dates", 6)} style={{ position: "absolute", left: 150, top: 340, width: 700 }}>
          <Figure value="26 Nov 2001" caption="Published" size={88} />
        </Show>
        <Show t={t} from={w("dates", 13)} style={{ position: "absolute", left: 1070, top: 340, width: 700 }}>
          <Figure value="9 May 2023" caption="Updated — no technical detail changed" size={88} />
        </Show>
        <Arrow x1={860} x2={1040} y={440} progress={prog(t, w("dates", 13), 0.5)} />
        <Pic t={t} from={dates} name="clock" x={830} y={640} size={260} />
        <Pic t={t} from={w("dates", 20)} name="certificate" x={1350} y={660} size={300} tone="info" />
      </Show>

      {/* Standard, then FIPS */}
      <Show t={t} from={standard} out={final} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="A standard, and this one is a FIPS" />
        <div style={{ ...AT, top: 260 }}>
          <Show t={t} from={w("standard", 1)} dist={0}>
            <Definition term="standard">a document describing something exactly, so anyone who builds it builds the same thing</Definition>
          </Show>
          <Show t={t} from={w("standard", 21)} dist={0}>
            <Definition term="FIPS">a Federal Information Processing Standard — this document, numbered 197</Definition>
          </Show>
        </div>
        <Pic t={t} from={w("standard", 1)} name="certificate" x={320} y={620} size={330} />
        <Pic t={t} from={w("standard", 21)} name="file" x={1350} y={640} size={330} tone="info" />
        <Show t={t} from={w("standard", 21)} dist={0} style={FILL}>
          <Caption x={1190} top={985} width={520} tone="info">FIPS 197</Caption>
        </Show>
      </Show>

      {/* Final, and draft */}
      <Show t={t} from={final} out={algorithm} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Final: the finished, settled version" />
        <div style={{ ...AT, top: 280 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
            <Show t={t} from={w("final", 1)} dist={0}>
              <Point n="final">the finished, settled version — this document</Point>
            </Show>
            <Show t={t} from={w("final", 15)} dist={0}>
              <Point n="draft" tone="info">a version still open for comment, before it settles</Point>
            </Show>
          </div>
        </div>
        <Pic t={t} from={w("final", 1)} name="check" x={330} y={640} size={320} tone="info" />
        <Pic t={t} from={w("final", 15)} name="clock" x={1350} y={660} size={320} />
        <Show t={t} from={w("final", 13)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="muted">STILL OPEN FOR COMMENT</Caption>
        </Show>
      </Show>

      {/* Algorithm, defined */}
      <Show t={t} from={algorithm} out={three} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The instructions have a name: algorithm" />
        <div style={{ ...AT, top: 260 }}>
          <Show t={t} from={w("algorithm", 9)} dist={0}>
            <Definition term="algorithm">a finite set of step-by-step instructions: feed something in, follow the steps, get a result out</Definition>
          </Show>
        </div>
        <Pic t={t} from={w("algorithm", 1)} name="gear" x={320} y={620} size={340} />
        <Pic t={t} from={w("algorithm", 9)} name="chip" x={1350} y={640} size={340} tone="info" />
        <Show t={t} from={w("algorithm", 9)} dist={0} style={FILL}>
          <Caption x={1110} top={1010} width={560} tone="info">WHERE IT RUNS</Caption>
        </Show>
      </Show>

      {/* Three versions, by key length */}
      <Show t={t} from={three} out={sits} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Three versions, named by their keys" />
        {KEYS.map((k, i) => (
          <div key={k} style={FILL}>
            <Pic t={t} from={three + 0.2 + i * 0.3} name={i === 1 ? "key" : "lock"} x={threeRow.lefts[i]} y={300} size={300} tone={i === 1 ? "info" : "plain"} />
            <Show t={t} from={w("three", 12 + i * 3)} dist={0} style={{ position: "absolute", left: threeRow.lefts[i] - 80, top: 640, width: 460 }}>
              <Figure value={k} caption={i === 0 ? "the shortest key" : i === 2 ? "the longest key" : "the middle key"} size={72} captionSize={26} />
            </Show>
          </div>
        ))}
      </Show>

      {/* Pages on instructions; the key is a short input */}
      <Show t={t} from={sits} out={question} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Pages on the instructions; the key is a short input" />
        <Pic t={t} from={sits} name="book" x={360} y={420} size={400} />
        <Show t={t} from={sits} dist={0} style={FILL}>
          <Caption x={200} top={860} width={560} tone="muted">THE INSTRUCTIONS — PAGE AFTER PAGE</Caption>
        </Show>
        <Arrow x1={600} x2={1140} y={560} progress={prog(t, w("where-the-key-sits", 18), 0.5)} label="HANDED TO" labelDy={-50} />
        <Pic t={t} from={w("where-the-key-sits", 18)} name="key" x={1200} y={420} size={380} tone="info" />
        <Show t={t} from={w("where-the-key-sits", 18)} dist={0} style={FILL}>
          <Caption x={1040} top={860} width={560} tone="info">THE KEY — A SHORT INPUT</Caption>
        </Show>
      </Show>

      {/* The question */}
      <Show t={t} from={question} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="If the instructions leaked, what would protect the sentence?" />
        <div style={{ ...AT, top: 280 }}>
          <Show t={t} from={w("question", 9)} dist={0}>
            <Takeaway label="THE QUESTION THAT REMAINS">If the instructions were secret — and one day they leaked — what would be left to protect the sentence?</Takeaway>
          </Show>
        </div>
        <Pic t={t} from={question} name="question" x={330} y={600} size={340} tone="info" />
        <Pic t={t} from={w("question", 15)} name="shield" x={1350} y={620} size={340} />
        <Show t={t} from={w("question", 15)} dist={0} style={FILL}>
          <Caption x={1190} top={985} width={520} tone="muted">WHAT WOULD BE LEFT?</Caption>
        </Show>
      </Show>
    </>
  );
};
