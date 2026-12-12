import { Caption, Pic } from "../../../components/Art";
import { Success, Takeaway, Warning } from "../../../components/Blocks";
import { Step } from "../parts";
import { Window } from "../../../components/Code";
import { FILL, Screen, Show } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { CMD, DOC, RECORDED } from "../wire";
import { AT, CommandLine } from "../parts";
import { said } from "../timing";

// 07 / SEE IT YOURSELF — the proof beat, hands-on: open the public document, read a little of the
// design, re-run Episode 1's lock, compare, and run the episode's test. C · C · C · C · A · A.
// Every command and output is the recorded run's (build/ep04/artifacts/lab).

export const ProofScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const read = at("read-the-design");
  const rerun = at("rerun");
  const identical = at("identical");
  const test = at("the-test");
  const caution = at("caution");

  return (
    <>
      {/* Open the document yourself */}
      <Show t={t} from={0} out={read} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Open the document yourself" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="TITLE PAGE" meta={`${DOC.pages} · ${DOC.bytes}`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Show t={t} from={w("now-you", 8)} dist={0}>
                <CommandLine t={t} text={DOC.title} at={w("now-you", 8)} />
              </Show>
              <Show t={t} from={w("now-you", 14)} dist={0}>
                <CommandLine t={t} text={`${DOC.publisher} — ${DOC.short}`} at={w("now-you", 14)} />
              </Show>
              <Show t={t} from={w("now-you", 20)} dist={0}>
                <CommandLine t={t} text={`${DOC.published}; ${DOC.updated}`} at={w("now-you", 20)} parts={[{ word: 0, at: w("now-you", 20), tone: "info" }]} />
              </Show>
              <Show t={t} from={w("now-you", 28)} dist={0}>
                <CommandLine t={t} text={DOC.free.toUpperCase()} at={w("now-you", 28)} parts={[{ word: 0, span: 7, at: w("now-you", 28), tone: "success" }]} />
              </Show>
            </div>
          </Window>
        </div>
        <Pic t={t} from={w("now-you", 3)} name="book" x={330} y={640} size={330} tone="info" />
        <Pic t={t} from={w("now-you", 14)} name="magnifier" x={1350} y={660} size={330} />
        <Show t={t} from={w("now-you", 28)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="success">FREE OF CHARGE</Caption>
        </Show>
      </Show>

      {/* Read a little of the design */}
      <Show t={t} from={read} out={rerun} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The design, written out for anyone" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="THE DOCUMENT" meta="THE STEPS, IN ORDER">
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Show t={t} from={read} dist={0}>
                <CommandLine t={t} text="step by step: feed in the data" at={read} />
              </Show>
              <Show t={t} from={w("read-the-design", 8)} dist={0}>
                <CommandLine t={t} text="follow each step, in order" at={w("read-the-design", 8)} />
              </Show>
              <Show t={t} from={w("read-the-design", 15)} dist={0}>
                <CommandLine t={t} text="get a result out — nothing hidden" at={w("read-the-design", 15)} parts={[{ word: 5, at: w("read-the-design", 15), tone: "success" }]} />
              </Show>
            </div>
          </Window>
        </div>
        <Pic t={t} from={read} name="chip" x={330} y={640} size={330} />
        <Pic t={t} from={w("read-the-design", 8)} name="gear" x={1350} y={660} size={330} tone="info" />
        <Show t={t} from={w("read-the-design", 15)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="success">NOTHING THERE IS HIDDEN</Caption>
        </Show>
      </Show>

      {/* Re-run the lock, exactly as before */}
      <Show t={t} from={rerun} out={identical} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Run the lock exactly as before" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp} · ${RECORDED.openssl}`}>
            <CommandLine t={t} text={CMD.lock} at={w("rerun", 5)} parts={[{ word: 11, at: w("rerun", 12), tone: "info" }]} />
          </Window>
        </div>
        <Pic t={t} from={rerun} name="terminal" x={300} y={700} size={290} />
        <Step t={t} from={w("rerun", 5)} x1={540} x2={1360} y={770} label="LOCKS" icon="lock" />
        <Show t={t} from={rerun} dist={0} style={FILL}>
          <Caption x={190} top={1010} width={520} tone="muted">THE SAME COMMAND</Caption>
        </Show>
      </Show>

      {/* Unlock and compare: identical */}
      <Show t={t} from={identical} out={test} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Identical, as before" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp} · ${RECORDED.openssl}`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <CommandLine t={t} text={CMD.unlock} at={w("identical", 1)} />
              <Show t={t} from={w("identical", 8)} dist={0}>
                <CommandLine t={t} text={CMD.compare} at={w("identical", 8)} parts={[{ word: 4, at: w("identical", 8), tone: "success" }]} />
              </Show>
            </div>
          </Window>
        </div>
        <Show t={t} from={w("identical", 8)} style={{ position: "absolute", left: 96, right: 96, top: 560 }}>
          <Success label="COMPARE">identical — the design being public changed nothing</Success>
        </Show>
        <Pic t={t} from={identical} name="file" x={330} y={760} size={300} tone="success" />
        <Pic t={t} from={w("identical", 8)} name="check" x={1450} y={780} size={290} tone="success" />
      </Show>

      {/* The test: hand over the design, keep only the key */}
      <Show t={t} from={test} out={caution} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Hand over the design; keep only the key" />
        <div style={{ ...AT, top: 280 }}>
          <Show t={t} from={w("the-test", 1)} dist={0}>
            <Takeaway label="THE TEST">Hand the design to the attacker. Keep only the key. The sentence still cannot be read without it. That is where the secret lives.</Takeaway>
          </Show>
        </div>
        <Pic t={t} from={w("the-test", 5)} name="key" x={330} y={630} size={340} tone="info" />
        <Pic t={t} from={w("the-test", 10)} name="person" x={1350} y={650} size={330} tone="warning" />
        <Show t={t} from={w("the-test", 22)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="info">THAT IS WHERE THE SECRET LIVES</Caption>
        </Show>
      </Show>

      {/* The caution carried over */}
      <Show t={t} from={caution} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Its check stays weak, design or no design" />
        <div style={{ ...AT, top: 280 }}>
          <Show t={t} from={w("caution", 1)} dist={0}>
            <Warning label="ONE CAUTION">This command is for learning. Its check that a file is unchanged stays weak, design or no design.</Warning>
          </Show>
        </div>
        <Pic t={t} from={caution} name="warning" x={330} y={630} size={330} tone="warning" />
        <Pic t={t} from={w("caution", 12)} name="lock" x={1350} y={650} size={330} />
        <Show t={t} from={w("caution", 12)} dist={0} style={FILL}>
          <Caption x={1190} top={1010} width={520} tone="muted">KEEP THE LIMIT IN MIND</Caption>
        </Show>
      </Show>
    </>
  );
};
