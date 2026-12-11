import type { CSSProperties } from "react";
import { FILL, Screen, Show, heading, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";

// 08 / TAKEAWAY — the summary screen of the episode. A: three words, the two questions they lead to, the cloud
// file, and the line the episode ends on.

const AT: CSSProperties = { position: "absolute", left: 96, right: 96 };
const LABEL: CSSProperties = { ...text(T.label, C.accentInk, 600), letterSpacing: "0.06em" };
const QUESTION: React.CSSProperties = { display: "flex", gap: 36, alignItems: "baseline" };

export const TakeawayScene: React.FC<SceneProps> = ({ scene, t, at }) => {
  const words = at("three-words");
  const q1 = at("q1");
  const q2 = at("q2");
  const unasked = at("unasked");
  const before = at("before");
  const terms = [
    { x: 96, term: "DATA IN TRANSIT", at: 3.3, size: 96, meaning: "moving" },
    { x: 688, term: "DATA AT REST", at: 5.3, size: 96, meaning: "waiting" },
    { x: 1280, term: "A THREAT MODEL", at: 7.2, size: 46, meaning: "what you are protecting,\nand who can reach it" },
  ];

  return (
    <>
      {/* The three words, and what each one now means */}
      <Show t={t} from={0} out={q1} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Three words now have exact meanings" />
        {[640, 1232].map((x) => (
          <div key={x} style={{ position: "absolute", left: x, top: 310, width: 1.5, height: 400, background: C.line }} />
        ))}
        {terms.map((item) => (
          <div key={item.term} style={{ position: "absolute", left: item.x, top: 310, width: 544 }}>
            <div style={{ ...LABEL, opacity: t >= words + 0.8 ? 1 : 0 }}>{item.term}</div>
            <Show t={t} from={words + item.at} style={{ marginTop: 44 }}>
              <div style={{ ...heading(item.size), lineHeight: 1.14, whiteSpace: "pre-line" }}>{item.meaning}</div>
            </Show>
          </div>
        ))}
      </Show>

      {/* The two questions */}
      <Show t={t} from={q1} out={unasked} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="When someone says a system is secure, ask two questions" titleSize={52} />
        <Show t={t} from={q1 + 6.3} style={{ ...AT, top: 320, ...QUESTION }}>
          <span style={{ ...mono(40, C.accent, 500) }}>1</span>
          <span style={heading(60)}>Is the data travelling, or sitting still?</span>
        </Show>
        <Show t={t} from={q2 + 0.7} style={{ ...AT, top: 456, ...QUESTION }}>
          <span style={{ ...mono(40, C.accent, 500) }}>2</span>
          <span style={heading(60)}>Who is standing where, able to read it?</span>
        </Show>
        <Show t={t} from={q2 + 4.4} style={{ ...AT, top: 600, paddingLeft: 56, ...text(T.body, C.charcoal) }}>
          The answer is a different person for each state.
        </Show>
      </Show>

      {/* The cloud file: the answer nobody asks for */}
      <Show t={t} from={unasked} out={before} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Take the cloud file" />
        <Show t={t} from={unasked + 0.3} style={{ ...AT, top: 270 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "440px 1fr 600px",
              alignItems: "center",
              minHeight: 160,
              background: C.dangerSoft,
              borderRadius: L.radius,
              padding: "0 40px",
            }}
          >
            <div style={{ ...text(38, C.navy, 600) }}>the cloud file</div>
            <div style={{ ...text(T.body, C.charcoal) }}>at rest, in a public place</div>
            <div style={{ ...mono(28, C.dangerInk, 600) }}>READABLE BY ANYONE</div>
          </div>
        </Show>
        <Show t={t} from={unasked + 5.1} style={{ ...AT, top: 510, ...text(38, C.navy, 500), lineHeight: 1.35 }}>
          The math is not failing there.
          <Show t={t} from={unasked + 7.4} dist={0} style={{ marginTop: 18 }}>
            Its threat model simply says: everyone.
          </Show>
        </Show>
      </Show>

      {/* The line the episode ends on */}
      <Show t={t} from={before} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The same login gave the listener two different answers" titleSize={52} />
        <div style={{ position: "absolute", left: 96, top: 260, width: 844, height: 190, boxSizing: "border-box", background: C.dangerSoft, borderRadius: L.radius, padding: "30px 44px" }}>
          <div style={{ ...text(T.label, C.dangerInk, 600), letterSpacing: "0.04em" }}>OVER THE PLAIN ADDRESS</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginTop: 14 }}>
            <span style={{ ...text(80, C.danger, 700), lineHeight: 1 }}>1</span>
            <span style={{ ...text(T.body, C.charcoal) }}>hit for the password</span>
          </div>
        </div>
        <div style={{ position: "absolute", left: 980, top: 260, width: 844, height: 190, boxSizing: "border-box", background: C.successSoft, borderRadius: L.radius, padding: "30px 44px" }}>
          <div style={{ ...text(T.label, C.successInk, 600), letterSpacing: "0.04em" }}>OVER THE SECURE ADDRESS</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginTop: 14 }}>
            <span style={{ ...text(80, C.success, 700), lineHeight: 1 }}>0</span>
            <span style={{ ...text(T.body, C.charcoal) }}>hits for the password</span>
          </div>
        </div>
        <Show t={t} from={before + 4.2} style={{ ...AT, top: 560, ...heading(68), color: C.accent, lineHeight: 1.2 }}>
          The question always
          <br />
          comes before the lock.
        </Show>
      </Show>
    </>
  );
};
