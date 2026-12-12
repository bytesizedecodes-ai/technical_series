import { Caption, Pic } from "../../../components/Art";
import { Quote } from "../../../components/Blocks";
import { Window } from "../../../components/Code";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { CMD, DOC } from "../wire";
import { AT, ClosingLine, CommandLine, LABEL } from "../parts";
import { said } from "../timing";

// 01 / THE PUBLIC DOCUMENT — the hook: the document Episode 1 promised, its free title page, the old
// myth reversed, the locked sentence, and the thesis. C · A · A · A · A. The command is the recorded run's.

export const HookScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const free = at("free-to-read");
  const myth = at("the-myth");
  const holds = at("still-holds");
  const thesis = at("thesis");

  return (
    <>
      {/* The public document: the lock described in public */}
      <Show t={t} from={0} out={free} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The public document the last episode promised" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="THIS COMMAND" meta="FROM LAST EPISODE">
            <CommandLine t={t} text={CMD.lock} at={w("the-document", 6)} parts={[{ word: 2, at: w("the-document", 10), tone: "info" }]} />
          </Window>
        </div>
        <Pic t={t} from={w("the-document", 3)} name="book" x={320} y={420} size={380} tone="info" />
        <Show t={t} from={w("the-document", 3) + 0.3} dist={0} style={FILL}>
          <Caption x={190} top={830} width={500} tone="info">THE DOCUMENT</Caption>
        </Show>
        <Pic t={t} from={w("the-document", 8)} name="lock" x={1280} y={440} size={340} />
        <Show t={t} from={w("the-document", 8) + 0.3} dist={0} style={FILL}>
          <Caption x={1140} top={830} width={480} tone="muted">THE LOCK INSIDE IT</Caption>
        </Show>
      </Show>

      {/* Free to read: the title page's own words */}
      <Show t={t} from={free} out={myth} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Its title page says it is free to read" />
        <Show t={t} from={w("free-to-read", 9)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 250 }}>
          <Quote title={DOC.title} meta={`${DOC.publisher} · ${DOC.published}`} size={46} veiled={t < w("free-to-read", 16)}>
            {DOC.free}
          </Quote>
        </Show>
        <Pic t={t} from={free} name="certificate" x={300} y={600} size={300} />
        <Pic t={t} from={w("free-to-read", 5)} name="eye" x={1300} y={600} size={300} tone="info" />
        <Show t={t} from={free} dist={0} style={FILL}>
          <Caption x={200} top={935} width={540} tone="muted">THE TITLE PAGE</Caption>
        </Show>
        <Show t={t} from={w("free-to-read", 5)} dist={0} style={FILL}>
          <Caption x={1180} top={935} width={540} tone="info">ANYONE CAN READ IT</Caption>
        </Show>
      </Show>

      {/* The old advice, reversed */}
      <Show t={t} from={myth} out={holds} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Old advice said the opposite" />
        <div style={{ ...AT, top: 112, ...LABEL }}>THE MYTH</div>
        <Show t={t} from={w("the-myth", 1)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 250 }}>
          <ClosingLine size={68}>Keep how a lock is built secret, and nobody can open it.</ClosingLine>
        </Show>
        <Show t={t} from={w("the-myth", 13)} style={{ position: "absolute", left: 96, right: 96, top: 500 }}>
          <ClosingLine size={68} accent>This document does the reverse.</ClosingLine>
        </Show>
        <Pic t={t} from={w("the-myth", 1)} name="lock" x={330} y={650} size={300} />
        <Pic t={t} from={w("the-myth", 13)} name="ban" x={1420} y={680} size={280} tone="warning" />
        <Show t={t} from={w("the-myth", 13)} dist={0} style={FILL}>
          <Caption x={1280} top={1010} width={540} tone="warning">NOT THE SAFETY</Caption>
        </Show>
      </Show>

      {/* Locked with it: the sentence still says nothing */}
      <Show t={t} from={holds} out={thesis} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Locked with it, the sentence still says nothing" />
        <Pic t={t} from={holds} name="cipher" x={560} y={400} size={420} />
        <Show t={t} from={holds} dist={0} style={FILL}>
          <Caption x={400} top={860} width={640} tone="muted">THE LOCKED FILE</Caption>
        </Show>
        <Pic t={t} from={w("still-holds", 14)} name="key" x={1360} y={420} size={380} tone="info" />
        <Show t={t} from={w("still-holds", 14)} dist={0} style={FILL}>
          <Caption x={1200} top={860} width={640} tone="info">WITHOUT THE SECRET PHRASE</Caption>
        </Show>
      </Show>

      {/* The thesis: where the strength lives */}
      <Show t={t} from={thesis} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>THE SENTENCE THIS EPISODE STANDS ON</div>
        <Show t={t} from={w("thesis", 1)} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 250 }}>
          <ClosingLine size={72}>
            The instructions are public, and the lock still holds, provided the key stays secret.
          </ClosingLine>
        </Show>
        <Pic t={t} from={w("thesis", 3)} name="book" x={330} y={580} size={340} />
        <Pic t={t} from={w("thesis", 16)} name="key" x={1250} y={600} size={340} tone="info" />
        <Show t={t} from={w("thesis", 3)} dist={0} style={FILL}>
          <Caption x={190} top={955} width={540} tone="muted">THE INSTRUCTIONS: PUBLIC</Caption>
        </Show>
        <Show t={t} from={w("thesis", 16)} dist={0} style={FILL}>
          <Caption x={1110} top={955} width={540} tone="info">THE STRENGTH: THE KEY</Caption>
        </Show>
      </Show>
    </>
  );
};
