import type { CSSProperties } from "react";
import { typeText } from "../../../anim";
import { Figure, Point, Success, Warning } from "../../../components/Blocks";
import { HexDump, Window } from "../../../components/Code";
import { FILL, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";
import { PLAIN_MARKS, PLAIN_REQUEST, SECURE_BLOCK, SECURE_HELLO } from "../wire";

// 02 / THE LISTENER — the same login twice, as the wiretap recorded it.
// C: the recorded bytes and the search · A: what the count means. Every byte on screen is copied from
// build/ep05/artifacts/lab/wiretap-*.log through wire.ts.

const SEARCH_PLAIN = "grep -c 'password=river-lantern-77' wiretap-plain.log";
const SEARCH_SECURE = "grep -c 'password=river-lantern-77' wiretap-secure.log";

const ASIDE: CSSProperties = { position: "absolute", left: 1370, top: 250, width: 454 };
const CAPTION: CSSProperties = { ...text(T.label, C.muted, 600), letterSpacing: "0.04em" };

export const WiretapScene: React.FC<SceneProps> = ({ scene, t, at }) => {
  const password = at("password");
  const clear = at("clear");
  const takeover = at("takeover");
  const secure = at("secure");
  const blocks = at("blocks");
  const count = at("count");
  const norm = at("norm");
  const file = at("file");
  const marks = t >= clear + 1 ? PLAIN_MARKS : undefined;

  return (
    <>
      {/* The plain line */}
      <Show t={t} from={0} out={secure} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="What the listener recorded on the plain line" />
        <div style={{ position: "absolute", left: 96, top: 250, width: 1230 }}>
          <Window title="WIRETAP · PLAIN LINE" meta="187 BYTES · YOU → SERVER" tone="warning">
            {PLAIN_REQUEST.map((line, i) => (
              <Show key={line.offset} t={t} from={password + 0.3 + i * 0.1} dist={0}>
                <HexDump lines={[line]} marks={marks} />
              </Show>
            ))}
            <Show t={t} from={takeover + 0.6} dist={0} style={{ ...mono(T.code), marginTop: 24 }}>
              <span style={{ color: C.muted }}>the server answered:</span>{"\n"}
              <span style={{ color: C.dangerInk, fontWeight: 600 }}>signed in as asha</span>
            </Show>
          </Window>
        </div>
        <Show t={t} from={password + 0.2} out={clear + 0.8} style={ASIDE}>
          <Point n="01">A password on its way to a login page — exactly as the network carries it.</Point>
        </Show>
        <Show t={t} from={clear + 1} out={takeover + 0.2} style={ASIDE}>
          <Warning>
            A username and a password, in plain letters.
            <div style={{ ...text(26, C.charcoal), marginTop: 12 }}>Not a mock-up: a real login that I sent through a listener I ran myself.</div>
          </Warning>
        </Show>
        <Show t={t} from={takeover + 0.2} style={ASIDE}>
          <Warning>Anyone who can read that can sign in as you, and read whatever your account can read.</Warning>
        </Show>
      </Show>

      {/* The secure line */}
      <Show t={t} from={secure} out={count} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The same login, over the secure address" />
        <div style={{ position: "absolute", left: 96, top: 250, width: 1230 }}>
          <Window title="WIRETAP · SECURE LINE" meta="YOU → SERVER" tone="success">
            <Show t={t} from={secure + 4} dist={0} style={CAPTION}>
              A BRIEF HELLO · 301 BYTES · SENT BEFORE ANYTHING IS SCRAMBLED
            </Show>
            {SECURE_HELLO.map((line, i) => (
              <Show key={line.offset} t={t} from={secure + 4.2 + i * 0.1} dist={0}>
                <HexDump lines={[line]} />
              </Show>
            ))}
            <Show t={t} from={blocks + 5.1} dist={0}>
              <div style={{ ...CAPTION, color: C.successInk, marginTop: 30 }}>THE SAME LOGIN · ONE BLOCK OF 209 BYTES</div>
              {SECURE_BLOCK.map((line) => (
                <HexDump key={line.offset} lines={[line]} />
              ))}
            </Show>
          </Window>
        </div>
        <Show t={t} from={secure + 0.2} out={blocks + 0.2} style={ASIDE}>
          <Point n="04">Same password, same listener — this time over the secure version of the address.</Point>
        </Show>
        <Show t={t} from={blocks + 0.3} out={blocks + 5.1} style={ASIDE}>
          <Success>A brief hello — then blocks of bytes.</Success>
        </Show>
        <Show t={t} from={blocks + 5.3} out={blocks + 7.6} style={{ ...ASIDE, top: 250 }}>
          <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 22 }}>
            <div style={{ ...text(T.body, C.navy, 600) }}>byte</div>
            <div style={{ ...text(28, C.charcoal), marginTop: 8 }}>one of the small units a network carries</div>
          </div>
        </Show>
        <Show t={t} from={blocks + 7.7} style={ASIDE}>
          <Success>They say nothing at all.</Success>
        </Show>
      </Show>

      {/* The count */}
      <Show t={t} from={count} out={norm} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Search the whole recording for the password" />
        <div style={{ position: "absolute", left: 96, top: 300, width: 1728 }}>
          <Window title="TERMINAL · THE TWO WIRETAP LOGS" meta="grep -c" bodyStyle={{ padding: "56px 28px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 620px", alignItems: "center", rowGap: 56 }}>
              <div style={mono(28)}>
                <span style={{ color: C.muted }}>$ </span>
                <span style={{ color: C.navy, fontWeight: 500 }}>{typeText(SEARCH_PLAIN, t, count + 0.6, 0.9)}</span>
              </div>
              <Show t={t} from={count + 3.3} dist={0} style={{ display: "grid", gridTemplateColumns: "150px 1fr", alignItems: "center", columnGap: 20 }}>
                <div style={{ ...text(150, C.danger, 700), lineHeight: 1 }}>1</div>
                <div style={{ ...text(38, C.dangerInk, 600) }}>hit on the plain line</div>
              </Show>
              <div style={mono(28)}>
                <span style={{ color: C.muted }}>$ </span>
                <span style={{ color: C.navy, fontWeight: 500 }}>{typeText(SEARCH_SECURE, t, count + 3.9, 0.9)}</span>
              </div>
              <Show t={t} from={count + 5.3} dist={0} style={{ display: "grid", gridTemplateColumns: "150px 1fr", alignItems: "center", columnGap: 20 }}>
                <div style={{ ...text(150, C.success, 700), lineHeight: 1 }}>0</div>
                <div style={{ ...text(38, C.successInk, 600) }}>hits on the secure line</div>
              </Show>
            </div>
          </Window>
        </div>
      </Show>

      {/* The norm */}
      <Show t={t} from={norm} out={file} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The secure version is now the norm" />
        <Show t={t} from={norm + 3.6} style={{ position: "absolute", left: 96, top: 330 }}>
          <div style={{ ...text(T.label, C.muted, 600), letterSpacing: "0.1em" }}>OVER</div>
          <Figure
            value="95%"
            size={230}
            captionSize={40}
            caption={
              <>
                of page loads on Windows
                <br />
                were on secure connections
              </>
            }
            style={{ marginTop: 10 }}
          />
          <div style={{ ...text(T.label, C.muted), marginTop: 22 }}>Chrome, 2023</div>
        </Show>
      </Show>

      {/* The file in the cloud */}
      <Show t={t} from={file} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="And the file in the cloud?" />
        <Show t={t} from={file + 3.2} style={{ position: "absolute", left: 96, right: 96, top: 300 }}>
          <Success label="ITS JOURNEY">The secure address protects its journey too.</Success>
        </Show>
        <Show t={t} from={file + 6} style={{ position: "absolute", left: 96, right: 96, top: 490 }}>
          <Warning label="THE REST OF ITS LIFE">A file spends most of its life sitting still — a different kind of exposure.</Warning>
        </Show>
      </Show>
    </>
  );
};
