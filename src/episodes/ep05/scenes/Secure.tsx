import { Quote } from "../../../components/Blocks";
import { HexDump, Window } from "../../../components/Code";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { said } from "../timing";
import { RECORDED, SECURE_CLIENTHELLO, SECURE_LOGIN } from "../wire";

// 05 / THE SECURE LINE — the same login, recorded: the ClientHello first, then the login's own bytes, both
// blocks that say nothing; what the tap still saw; TLS named with its status; mark two. C.

export const SecureScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const loginBytesAt = at("secure-7");

  return (
    <Show t={t} from={0} style={FILL}>
      <Screen category="C" chapter={scene.chapter} title="The same login, on the secure line" />
      <div style={{ position: "absolute", left: 96, top: 236, width: 1230 }}>
        <Show t={t} from={w("secure-3", 2)} out={loginBytesAt} dist={0}>
          <Window title="WIRETAP · SECURE LINE" meta={`RECORDED ${RECORDED.stamp}`}>
            <HexDump lines={SECURE_CLIENTHELLO} size={26} />
          </Window>
        </Show>
        <Show t={t} from={loginBytesAt} dist={0}>
          <Window title="WIRETAP · SECURE LINE · THE LOGIN'S BYTES" meta={`RECORDED ${RECORDED.stamp}`}>
            <HexDump lines={SECURE_LOGIN} size={26} />
          </Window>
        </Show>
        <Show t={t} from={w("secure-4", 6)} dist={0} style={{ marginTop: 26 }}>
          <div style={text(34, C.navy, 500)}>None of them is a letter of the login.</div>
        </Show>
        <Show t={t} from={w("secure-7", 10)} dist={0} style={{ marginTop: 24 }}>
          <div style={text(40, C.success, 600)}>MARK TWO: UNREADABLE</div>
        </Show>
      </div>
      <div style={{ position: "absolute", left: 1370, top: 236, width: 454 }}>
        <Show t={t} from={w("secure-1", 6)} dist={0}>
          <div style={text(34, C.navy, 500)}>Now the same login, on the secure line.</div>
        </Show>
        <Show t={t} from={w("secure-2", 6)} dist={0} style={{ marginTop: 20 }}>
          <div style={text(34, C.navy, 500)}>The address changes: http → https. The S stands for secure.</div>
        </Show>
        <Show t={t} from={w("secure-5", 10)} dist={0} style={{ marginTop: 24 }}>
          <div style={text(24, C.muted)}>THE TAP STILL SAW: 301 BYTES, 1374 BYTES, SECONDS APART.</div>
        </Show>
        <Show t={t} from={w("secure-6", 8)} dist={0} style={{ marginTop: 24 }}>
          <Quote title="IETF RFC 8446 · Abstract" meta="August 2018" size={34} veiled={t < w("secure-6", 10)}>
            designed to prevent eavesdropping, tampering, and message forgery
          </Quote>
        </Show>
        <Show t={t} from={w("secure-6", 18)} dist={0} style={{ marginTop: 18 }}>
          <div style={text(26, C.accentInk, 600)}>TLS · FINAL · RFC 8446 · 2018</div>
        </Show>
      </div>
    </Show>
  );
};
