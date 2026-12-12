import { Table } from "../../../components/Diagram";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { ACCENT_LABEL, AT, ClosingLine, LABEL } from "../parts";
import { said } from "../timing";

// 01 / THREE SITUATIONS — the hook: three real situations and the attacker on the network, the question
// mark on each of them, and the sentence the series stands on. B · A. The rows are the slate row's artifact.

export const HookScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const thesis = at("thesis");

  return (
    <>
      {/* The three situations and the attacker; the question mark on each row */}
      <Show t={t} from={0} out={thesis} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Three situations, one question" />
        <div style={{ ...AT, top: 236 }}>
          <Table
            t={t}
            columns={["SITUATION", "WHERE THE DATA IS", "CAN THE ATTACKER READ IT?"]}
            widths="420px 420px 1fr"
            rows={[
              { at: w("three-things", 7), cells: ["A login page", "moving — on the wire", <span key="q" style={text(40, C.danger, 600)}>?</span>] },
              { at: w("three-things", 12), cells: ["A bank transfer", "moving — on the wire", <span key="q" style={text(40, C.danger, 600)}>?</span>] },
              { at: w("three-things", 16), cells: ["A cloud bucket — a storage folder in the cloud", "stored — in the cloud", <span key="q" style={text(40, C.danger, 600)}>?</span>] },
            ]}
          />
        </div>
        <Show t={t} from={w("the-question", 9)} style={{ ...AT, top: 796 }}>
          <div style={{ ...LABEL }}>AND ON THE NETWORK BETWEEN THEM</div>
        </Show>
        <Show t={t} from={w("the-question", 10)} style={{ ...AT, top: 836 }}>
          <div style={text(36, C.dangerInk, 600)}>An attacker — anyone trying to get at data they are not meant to have.</div>
        </Show>
      </Show>

      {/* The sentence the series stands on */}
      <Show t={t} from={thesis} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 356 }}>
          <div style={ACCENT_LABEL}>THE SERIES' OPENING QUESTION</div>
        </div>
        <Show t={t} from={w("thesis", 1)} dist={0} style={{ ...AT, top: 410 }}>
          <ClosingLine>
            Who can read <span style={{ color: C.accent }}>your data</span>?
          </ClosingLine>
        </Show>
        <Show t={t} from={w("thesis", 12)} style={{ ...AT, top: 620 }}>
          <div style={text(38, C.charcoal)}>The problem before the math.</div>
        </Show>
      </Show>
    </>
  );
};
