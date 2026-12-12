import { Warning } from "../../../components/Blocks";
import { Terminal, Window } from "../../../components/Code";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { said } from "../timing";
import { BUCKET_FETCH, RECORDED } from "../wire";

// 06 / THE BUCKET — the attacker's program asks for the file by address, with no credentials, and the file
// comes back whole. C. The fetch succeeding is not a success state: the 200 stays neutral, the mark is red.

export const BucketScene: React.FC<SceneProps> = (p) => {
  const { scene, t } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);

  return (
    <Show t={t} from={0} style={FILL}>
      <Screen category="C" chapter={scene.chapter} title="The attacker reads the bucket with no credentials" />
      <div style={{ position: "absolute", left: 96, top: 236, width: 1100 }}>
        <Show t={t} from={w("bucket-1", 6)} style={{ marginBottom: 14 }}>
          <div style={text(24, C.muted, 600)}>A SMALL STAND-IN FOR A CLOUD BUCKET</div>
        </Show>
        <Show t={t} from={w("bucket-4", 8)} dist={0}>
          <Window title="THE ATTACKER'S PROGRAM" meta={`RECORDED ${RECORDED.stamp}`}>
            <Terminal
              t={t}
              reserve={false}
              lines={[
                { at: w("bucket-4", 10), kind: "cmd", text: "node attacker.mjs" },
                { at: w("bucket-5", 6), kind: "out", text: BUCKET_FETCH.status, markAt: w("bucket-7", 8), markTone: "warning" },
                ...BUCKET_FETCH.file.map((line, i) => ({ at: w("bucket-5", 8 + i * 2), kind: "out" as const, text: line, markAt: w("bucket-7", 8), markTone: "warning" as const })),
              ]}
            />
          </Window>
        </Show>
        <Show t={t} from={w("bucket-6", 4)} style={{ marginTop: 26 }}>
          <div style={text(34, C.navy, 500)}>There was nothing to break — no password guessed, no break-in.</div>
        </Show>
        <Show t={t} from={w("bucket-7", 8)} style={{ marginTop: 18 }}>
          <div style={text(40, C.danger, 600)}>MARK THREE: READABLE BY ANYONE</div>
        </Show>
      </div>
      <div style={{ position: "absolute", left: 1240, top: 236, width: 584 }}>
        <Show t={t} from={w("bucket-2", 6)} dist={0}>
          <div style={text(28, C.accentInk, 600)}>data at rest</div>
          <div style={{ ...text(30, C.charcoal), marginTop: 8, lineHeight: 1.35 }}>Data sitting in storage: on a laptop, a server, in the cloud.</div>
        </Show>
        <Show t={t} from={w("bucket-7", 10)} dist={0} style={{ marginTop: 30 }}>
          <Warning label="READABLE BY ANYONE WITH THE ADDRESS">No password, no login, no skill needed.</Warning>
        </Show>
      </div>
    </Show>
  );
};
