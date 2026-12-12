import { Figure, Highlight } from "../../../components/Blocks";
import { Terminal, Window } from "../../../components/Code";
import { FILL, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { BYTES, CMD, DUMP, OUT, RECORDED } from "../wire";
import { ACCENT_LABEL, AT, CommandLine, ClosingLine, Dump, LABEL } from "../parts";
import { said } from "../timing";

// 01 / ONE COMMAND — the hook: one sentence in a text file, the command that locks it, the file it becomes,
// and the sentence the episode stands on. C · C · C · A. Every command and byte is the recorded run's.

export const HookScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const one = at("one-command");
  const search = at("search");
  const thesis = at("thesis");

  return (
    <>
      {/* One sentence, saved in a text file: the lock the last episode promised */}
      <Show t={t} from={0} out={one} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} />
        <div style={{ ...AT, top: 400 }}>
          <div style={ACCENT_LABEL}>THE LOCK THE LAST EPISODE PROMISED</div>
        </div>
        <div style={{ position: "absolute", left: 96, top: 454, width: 1160 }}>
          <Window title="TEXT FILE" meta={`note.txt · ${BYTES.noteTxt} BYTES`}>
            <Highlight t={t} from={w("sentence", 16)}>
              <span style={{ ...mono(68, C.navy, 500), whiteSpace: "pre-wrap" }}>{OUT.sentence}</span>
            </Highlight>
          </Window>
        </div>
        <div style={{ position: "absolute", left: 1336, top: 484, width: 488 }}>
          <Show t={t} from={w("sentence", 10)} style={{ ...text(40, C.navy, 500), lineHeight: 1.3 }}>
            One sentence, saved in a text file.
          </Show>
        </div>
      </Show>

      {/* Before, the command, after */}
      <Show t={t} from={one} out={search} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="One command locks it" />
        <div style={{ ...AT, top: 222 }}>
          <div style={LABEL}>BEFORE · note.txt · {BYTES.noteTxt} BYTES</div>
          <div style={{ ...mono(40, C.charcoal), marginTop: 4 }}>{OUT.sentence}</div>
        </div>
        <div style={{ ...AT, top: 350 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine
              t={t}
              text={CMD.lock}
              at={w("one-command", 2)}
              parts={[{ word: 0, span: 11, at: w("one-command", 8), tone: "muted" }]}
            />
            <Terminal t={t} lines={[{ at: w("one-command", 8), kind: "note", text: "The other names in this line are for later episodes." }]} />
          </Window>
        </div>
        <Show t={t} from={w("one-command", 18)} dist={0} style={{ ...AT, top: 596 }}>
          <Dump t={t} title="note.enc" meta={`${BYTES.noteEnc} BYTES · AFTERWARDS`} lines={DUMP.noteEnc} />
        </Show>
      </Show>

      {/* Search the locked file for the sentence */}
      <Show t={t} from={search} out={thesis} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Search the locked file for the word fountain" />
        <div style={{ position: "absolute", left: 96, top: 236, width: 1060 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <Terminal
              t={t}
              lines={[
                { at: w("search", 1), kind: "cmd", text: CMD.grep },
                { at: w("search", 12), kind: "out", text: OUT.grepCount, tone: "success" },
              ]}
            />
          </Window>
        </div>
        <Show t={t} from={w("search", 12)} dist={0} style={{ position: "absolute", left: 1250, top: 262, width: 574 }}>
          <Figure value={OUT.grepCount} caption="times the word fountain appears in the locked file" tone="success" captionSize={32} />
        </Show>
        <Show t={t} from={w("search", 15)} style={{ ...AT, top: 556, ...text(44, C.navy, 500), lineHeight: 1.3 }}>
          The file is right there, in plain sight.
        </Show>
        <Show t={t} from={w("search", 22)} style={{ ...AT, top: 646, ...text(44, C.accentInk, 600), lineHeight: 1.3 }}>
          What it means is not.
        </Show>
      </Show>

      {/* The sentence the episode stands on */}
      <Show t={t} from={thesis} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 366 }}>
          <div style={ACCENT_LABEL}>THIS IS CRYPTOGRAPHY AT WORK</div>
        </div>
        <Show t={t} from={w("thesis", 1)} dist={0} style={{ ...AT, top: 420 }}>
          <ClosingLine>
            It hides{" "}
            <span style={{ color: t >= w("thesis", 8) ? C.accent : C.navy }}>what data means</span>,
            <br />
            not the data itself.
          </ClosingLine>
        </Show>
      </Show>
    </>
  );
};
