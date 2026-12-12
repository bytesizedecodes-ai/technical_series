import { Warning } from "../../../components/Blocks";
import { Steps } from "../../../components/Diagram";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { AT, ACCENT_LABEL } from "../parts";
import { said } from "../timing";

// 08 / RUN IT YOURSELF — the lab's five steps with what each one showed, then the honesty note and the
// summary. C · A. The steps advance as the narration walks them; an observe line lands beside each.

export const ProofScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const honestAt = at("proof-honest");
  const starts = [at("proof-2"), at("proof-3"), at("proof-4"), at("proof-4b"), at("proof-5")];
  const current = starts.filter((s) => t >= s).length - 1;

  const steps = [
    "Start the login server",
    "Start the wiretap",
    "Log in on the plain line",
    "Send the same login on the secure line",
    "Point a program at the bucket",
  ];

  return (
    <>
      {/* The five steps and what each showed */}
      <Show t={t} from={0} out={honestAt} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The lab, step by step" />
        <div style={{ ...AT, top: 240 }}>
          <div style={text(36, C.navy, 500)}>Every mark came from one lab. This is its record.</div>
        </div>
        <div style={{ position: "absolute", left: 96, top: 340, width: 760 }}>
          <Steps items={steps} current={current} />
        </div>
        <div style={{ position: "absolute", left: 940, top: 340, width: 884 }}>
          <Show t={t} from={w("proof-2", 12)} style={{ marginTop: 20 }}>
            <div style={text(30, C.charcoal)}>a page with a username and a password box</div>
          </Show>
          <Show t={t} from={w("proof-3", 8)} style={{ marginTop: 20 }}>
            <div style={text(30, C.charcoal)}>the tap between the ends, changing nothing</div>
          </Show>
          <Show t={t} from={w("proof-4", 16)} style={{ marginTop: 20 }}>
            <div style={text(30, C.charcoal)}>the username and the password, as plain letters</div>
          </Show>
          <Show t={t} from={w("proof-4b", 10)} style={{ marginTop: 20 }}>
            <div style={text(30, C.charcoal)}>bytes that say nothing</div>
          </Show>
          <Show t={t} from={w("proof-5", 12)} style={{ marginTop: 20 }}>
            <div style={text(30, C.charcoal)}>the file comes back whole</div>
          </Show>
        </div>
      </Show>

      {/* Described, not demonstrated */}
      <Show t={t} from={honestAt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Described, not demonstrated" />
        <div style={{ ...AT, top: 240 }}>
          <Warning label="DESCRIBED, NOT DEMONSTRATED">
            The bank transfer was not run. Real banks protect their transfers on a secure line, the way the secure login was protected.
          </Warning>
        </div>
        <Show t={t} from={w("proof-sum", 6)} style={{ ...AT, top: 520 }}>
          <div style={text(36, C.navy, 500)}>Every mark came from a real run.</div>
        </Show>
        <Show t={t} from={w("proof-sum", 12)} style={{ ...AT, top: 590 }}>
          <div style={ACCENT_LABEL}>FIVE STEPS · THREE MARKS · ONE WIRETAP</div>
        </Show>
      </Show>
    </>
  );
};
