import { Art, Caption, Pic, pictureRow } from "../../../components/Art";
import { FILL, Screen, Show, heading, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { RECORDED, SOURCES } from "../wire";
import { said } from "../timing";

// 09 / NEXT: THE DOCUMENT — the bridge, the next episode's title, and the primary sources held to the end of
// the film. A · A · A. The bridge points at the video's description and nowhere else: no episode speaks or
// shows a site address.

/** What the description holds, as the narration names it. `word` 0 is there from the start of the cue. */
const HELD: { icon: "video" | "book" | "clipboard"; word: number; label: string }[] = [
  { icon: "video", word: 0, label: "THIS VIDEO" },
  { icon: "book", word: 2, label: "EVERY SOURCE I CITED" },
  { icon: "clipboard", word: 6, label: "EVERY TERM, DEFINED" },
];
const written = pictureRow(3, 320, 380);

export const BridgeScene: React.FC<SceneProps> = ({ scene, t, at, end }) => {
  const w = (cue: string, word = 1) => said({ scene, at }, cue, word);
  const next = at("next");
  const here = w("bridge", 15);

  return (
    <>
      {/* The bridge: what the description holds */}
      <Show t={t} from={0} out={next} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="This episode, in writing" />
        {HELD.map((item, i) => {
          const from = item.word === 0 ? 0.2 : w("bridge", item.word);
          return (
            <div key={item.label} style={FILL}>
              <Pic t={t} from={from} name={item.icon} x={written.lefts[i]} y={240} size={320} tone={i === 0 ? "muted" : "info"} />
              <Show t={t} from={from + 0.3} dist={0} style={FILL}>
                <Caption x={written.lefts[i] - 80} top={600} width={480} tone={i === 0 ? "muted" : "info"}>
                  {item.label}
                </Caption>
              </Show>
            </div>
          );
        })}
        <Show t={t} from={here} style={{ position: "absolute", left: 96, right: 96, top: 730 }}>
          <div style={{ borderTop: `1.5px solid ${C.line}`, paddingTop: 40 }}>
            <div style={{ ...text(24, C.accentInk, 600), letterSpacing: "0.08em", textAlign: "center" }}>WHERE TO FIND THEM</div>
            <div style={{ ...heading(64), color: C.accentInk, marginTop: 18, textAlign: "center" }}>In the description of this video</div>
          </div>
        </Show>
      </Show>

      {/* The next episode: a lock everyone can see */}
      <Show t={t} from={next + 0.3} out={end} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <Pic t={t} from={next + 0.5} name="lock" x={175} y={380} size={320} />
        <Pic t={t} from={w("next", 3)} name="eye" tone="info" x={235} y={150} size={200} />
        <div style={{ position: "absolute", left: 640, top: 430, ...text(26, C.accentInk, 600), letterSpacing: "0.08em" }}>NEXT · COURSE 1 · EPISODE 2</div>
        <div style={{ position: "absolute", left: 640, width: 1184, top: 482, ...heading(64), lineHeight: 1.18 }}>
          The Secret That Isn&apos;t Secret
          <br />
          — Kerckhoffs&apos;s Principle.
        </div>
      </Show>

      {/* The sources, held to the end */}
      <Show t={t} from={end + 0.3} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} prose />
        <Art name="book" x={140} y={112} size={150} />
        <div style={{ position: "absolute", left: 350, right: 140, top: 112 }}>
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
