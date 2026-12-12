import { FILL, Screen, Show, heading, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { RECORDED, SOURCES } from "../wire";
import { AT } from "../parts";
import { said } from "../timing";

// 09 / NEXT: THE DOCUMENT — the bridge, the next episode's title, and the primary sources held to the end of
// the film. A · A · A. The bridge points at the video's description and nowhere else: no episode speaks or
// shows a site address.

export const BridgeScene: React.FC<SceneProps> = ({ scene, t, at, end }) => {
  const w = (cue: string, word = 1) => said({ scene, at }, cue, word);
  const next = at("next");

  return (
    <>
      {/* The bridge: what the description holds */}
      <Show t={t} from={0} out={next} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="This episode, in writing" />
        <div style={{ ...AT, top: 250 }}>
          <div style={{ ...text(38, C.navy, 500), lineHeight: 1.3 }}>Every source I cited</div>
          <Show t={t} from={w("bridge", 6)} dist={0} style={{ ...text(38, C.navy, 500), lineHeight: 1.3, marginTop: 26 }}>
            A plain definition of every term you just heard
          </Show>
        </div>
        <Show t={t} from={w("bridge", 15)} style={{ ...AT, top: 520 }}>
          <div style={{ borderTop: `1.5px solid ${C.line}`, paddingTop: 40 }}>
            <div style={{ ...text(24, C.accentInk, 600), letterSpacing: "0.08em" }}>WHERE TO FIND THEM</div>
            <div style={{ ...heading(64), color: C.accentInk, marginTop: 18 }}>The description of this video</div>
          </div>
        </Show>
      </Show>

      {/* The next episode */}
      <Show t={t} from={next + 0.3} out={end} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 380, ...text(26, C.accentInk, 600), letterSpacing: "0.08em" }}>NEXT · COURSE 1 · EPISODE 2</div>
        <div style={{ ...AT, top: 432, ...heading(72), lineHeight: 1.18 }}>
          The Secret That Isn&apos;t Secret
          <br />
          — Kerckhoffs&apos;s Principle.
        </div>
      </Show>

      {/* The sources, held to the end */}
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
            Commands recorded on this machine, {RECORDED.long} · {RECORDED.openssl}
          </div>
        </div>
      </Show>
    </>
  );
};
