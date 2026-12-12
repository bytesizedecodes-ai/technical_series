import { Terminal, Window } from "../../../components/Code";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { said } from "../timing";
import { PLAIN_REQUEST, PLAIN_RESPONSE, RECORDED } from "../wire";

// 04 / THE PLAIN LINE — the wiretap's real record: the request readable top to bottom, the login body in
// plain letters, the answer readable too. C. The window grows as the record fills in; the body line is marked.

export const PlainScene: React.FC<SceneProps> = (p) => {
  const { scene, t } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const req = PLAIN_REQUEST.lines;
  const resp = PLAIN_RESPONSE.lines;

  return (
    <Show t={t} from={0} style={FILL}>
      <Screen category="C" chapter={scene.chapter} title="The wiretap's record of the plain login" />
      <div style={{ position: "absolute", left: 96, top: 236, width: 1230 }}>
        <Window title="WIRETAP · PLAIN LINE" meta={`RECORDED ${RECORDED.stamp}`}>
          <Terminal
            t={t}
            reserve={false}
            lines={[
              { at: w("plain-1", 8), kind: "out", text: req[0] },
              { at: w("plain-1", 10), kind: "out", text: req[1] },
              { at: w("plain-3", 9), kind: "out", text: req[2] },
              { at: w("plain-3", 12), kind: "out", text: req[3] },
              { at: w("plain-3", 14), kind: "out", text: req[4] },
              { at: w("plain-3", 16), kind: "out", text: req[5] },
              { at: w("plain-4", 6), kind: "out", text: req[6], tone: "warning", markAt: w("plain-4", 8), markTone: "warning" },
              { at: w("plain-6", 8), kind: "note", text: `-- the answer came back too` },
              { at: w("plain-6", 10), kind: "out", text: resp[0] },
              { at: w("plain-6", 13), kind: "out", text: "Welcome, asha." },
            ]}
          />
        </Window>
        <Show t={t} from={w("plain-5", 10)} style={{ marginTop: 26 }}>
          <div style={text(34, C.navy, 500)}>Every letter the visitor typed, readable by anyone on the path.</div>
        </Show>
        <Show t={t} from={w("plain-7", 6)} style={{ marginTop: 18 }}>
          <div style={text(40, C.danger, 600)}>MARK ONE: READABLE</div>
        </Show>
      </div>
            <div style={{ position: "absolute", left: 1370, top: 236, width: 454 }}>
        <Show t={t} from={w("plain-2", 8)} dist={0}>
          <div style={text(28, C.accentInk, 600)}>data in transit</div>
          <div style={{ ...text(30, C.charcoal), marginTop: 8, lineHeight: 1.35 }}>Data moving across a network.</div>
        </Show>
      </div>
    </Show>
  );
};
