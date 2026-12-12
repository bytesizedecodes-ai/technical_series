import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { AT, ACCENT_LABEL, ClosingLine } from "../parts";
import { RECORDED, SOURCES } from "../wire";
import { said } from "../timing";

// 10 / NEXT: THE LOCK — the bridge in its fixed wording, then the next episode's title card. A · A.

export const BridgeScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at, end } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const nextAt = at("next");

  return (
    <>
      {/* The bridge, in its fixed wording */}
      <Show t={t} from={0} out={nextAt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 420 }}>
          <div style={text(44, C.navy, 500)}>
            Every source I cited, and a plain definition of every term you just heard,
            <br />
            are in the description of this video.
          </div>
        </div>
      </Show>
      {/* The next episode's title card */}
      <Show t={t} from={nextAt} out={end + 0.3} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 380 }}>
          <div style={ACCENT_LABEL}>NEXT EPISODE</div>
        </div>
        <Show t={t} from={w("next", 3)} dist={0} style={{ ...AT, top: 430 }}>
          <ClosingLine size={56}>
            What Is Cryptography?
            <br />
            Locking a Message in Plain Sight
          </ClosingLine>
        </Show>
      </Show>

      {/* The sources, held to the fade */}
      <Show t={t} from={end + 0.3} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ position: "absolute", left: 140, right: 140, top: 170 }}>
          <div style={{ height: 1.5, background: C.line }} />
          <div style={{ ...text(24, C.muted, 600), letterSpacing: "0.1em", marginTop: 30 }}>PRIMARY SOURCES &amp; SPECIFICATIONS</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px 72px", marginTop: 40 }}>
            {SOURCES.map((source) => (
              <div key={source.title}>
                <div style={{ ...text(24, C.navy, 600), lineHeight: 1.3 }}>{source.title}</div>
                <div style={{ ...text(22, C.muted), marginTop: 6 }}>{source.detail}</div>
              </div>
            ))}
          </div>
          <div style={{ ...text(22, C.charcoal), borderTop: `1px solid ${C.lineSoft}`, marginTop: 44, paddingTop: 24 }}>
            The wiretap logs and the bucket fetch recorded on this machine, {RECORDED.long}.
          </div>
        </div>
      </Show>
    </>
  );
};
