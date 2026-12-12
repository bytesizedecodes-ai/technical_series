import { Caption, Pic } from "../../../components/Art";
import { Figure, Highlight } from "../../../components/Blocks";
import { Terminal, Window } from "../../../components/Code";
import { FILL, Screen, Show, mono } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { BYTES, CMD, OUT, RECORDED } from "../wire";
import { AT, LABEL, ClosingLine, CommandLine, Step } from "../parts";
import { said } from "../timing";

// 01 / ONE COMMAND — the hook: one sentence in a text file, the command that locks it, the file it becomes,
// and the sentence the episode stands on. C · C · C · A. Every command and byte is the recorded run's.

export const HookScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const one = at("one-command");
  const search = at("search");
  const thesis = at("thesis");
  const found = w("search", 12);
  const plain = w("search", 15);

  return (
    <>
      {/* One sentence, saved in a text file: the lock the last episode promised */}
      <Show t={t} from={0} out={one} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>THE LOCK THE LAST EPISODE PROMISED</div>
        <Pic t={t} from={w("sentence", 2)} name="lock" x={150} y={270} size={440} />
        <Pic t={t} from={w("sentence", 9)} name="file" x={700} y={250} size={400} />
        <Show t={t} from={w("sentence", 9) + 0.3} dist={0} style={FILL}>
          <Caption x={680} top={664} width={440} tone="muted">
            note.txt · {BYTES.noteTxt} BYTES
          </Caption>
        </Show>
        <Show t={t} from={w("sentence", 10)} style={{ position: "absolute", left: 700, top: 750, width: 1120 }}>
          <div style={{ ...mono(52, C.navy, 500), lineHeight: 1.3 }}>
            <Highlight t={t} from={w("sentence", 16)}>
              {OUT.sentence}
            </Highlight>
          </div>
        </Show>
      </Show>

      {/* Before, the command, after */}
      <Show t={t} from={one} out={search} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="One command locks it" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine
              t={t}
              text={CMD.lock}
              at={w("one-command", 2)}
              parts={[
                { word: 0, span: 11, at: w("one-command", 8), tone: "muted" },
              ]}
            />
          </Window>
        </div>
        <Pic t={t} from={one + 0.2} name="file" x={300} y={460} size={340} />
        <Step t={t} from={w("one-command", 2)} x1={680} x2={1240} y={660} label="LOCKS" icon="lock" />
        <Pic t={t} from={w("one-command", 18)} name="cipher" x={1280} y={460} size={340} />
        <Show t={t} from={one + 0.2} dist={0} style={FILL}>
          <Caption x={200} top={820} width={540} tone="muted">
            note.txt · {BYTES.noteTxt} BYTES
          </Caption>
        </Show>
        <Show t={t} from={w("one-command", 18)} dist={0} style={FILL}>
          <Caption x={1180} top={820} width={540} tone="muted">
            note.enc · {BYTES.noteEnc} BYTES
          </Caption>
        </Show>
      </Show>

      {/* Search the locked file for the sentence */}
      <Show t={t} from={search} out={thesis} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Searching the locked file for “fountain”" />
        <div style={{ position: "absolute", left: 96, top: 250, width: 1000 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <Terminal
              t={t}
              lines={[
                { at: w("search", 1), kind: "cmd", text: CMD.grep },
                { at: found, kind: "out", text: OUT.grepCount, tone: "success" },
              ]}
            />
          </Window>
        </div>
        <Show t={t} from={found} style={{ position: "absolute", left: 96, top: 450, width: 1000 }}>
          <Figure value={OUT.grepCount} caption="times the word appears in the locked file" tone="success" size={200} />
        </Show>
        <Pic t={t} from={search} name="cipher" x={1330} y={400} size={460} />
        <Pic t={t} from={w("search", 1)} name="magnifier" x={1130} y={240} size={330} />
        <Pic t={t} from={plain} name="eye" x={1540} y={250} size={230} />
        <Show t={t} from={plain} dist={0} style={FILL}>
          <Caption x={1250} top={890} width={620} tone="muted">
            THE FILE IS RIGHT THERE
          </Caption>
        </Show>
        <Show t={t} from={w("search", 22)} dist={0} style={FILL}>
          <Caption x={1250} top={930} width={620} tone="info">
            WHAT IT MEANS IS NOT
          </Caption>
        </Show>
      </Show>

      {/* The sentence the episode stands on */}
      <Show t={t} from={thesis} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>THIS IS CRYPTOGRAPHY AT WORK</div>
        <Show t={t} from={w("thesis", 1)} dist={0} style={{ ...AT, top: 300, width: 1040 }}>
          <ClosingLine size={76}>
            It hides <span style={{ color: t >= w("thesis", 8) ? C.accent : C.navy }}>what data means</span>,
            <br />
            not the data itself.
          </ClosingLine>
        </Show>
        <Pic t={t} from={w("thesis", 3)} name="cipher" x={1370} y={500} size={440} />
        <Pic t={t} from={w("thesis", 12)} name="eye" x={1140} y={250} size={260} />
        <Show t={t} from={w("thesis", 12)} dist={0} style={FILL}>
          <Caption x={1130} top={524} width={300} tone="muted">
            ANYONE CAN SEE THE DATA
          </Caption>
        </Show>
        <Show t={t} from={w("thesis", 8)} dist={0} style={FILL}>
          <Caption x={1330} top={952} width={520} tone="info">
            THE MEANING IS HIDDEN
          </Caption>
        </Show>
      </Show>
    </>
  );
};
