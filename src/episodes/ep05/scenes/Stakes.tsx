import { Point, Warning } from "../../../components/Blocks";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";
import { AT } from "../parts";
import { said } from "../timing";

// 02 / WHAT A READ LOGIN COSTS — the cost of a read login, the thought that nobody bothers, and the reach-
// ability statement the marks rest on. A · A. The points arrive as the narration reaches each one.

export const StakesScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const switchAt = at("cost-5");

  return (
    <>
      {/* What the attacker can do with a read login */}
      <Show t={t} from={0} out={switchAt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="What a read login costs" />
        <div style={{ ...AT, top: 240 }}>
          <div style={text(40, C.navy, 500)}>Suppose the attacker reads the login.</div>
        </div>
        <Show t={t} from={w("cost-2", 10)} dist={0} style={{ ...AT, top: 330 }}>
          <Point n="1">Whoever holds the username and the password can sign in as you.</Point>
        </Show>
        <Show t={t} from={w("cost-3", 8)} dist={0} style={{ ...AT, top: 430 }}>
          <Point n="2">Read your messages. Take your files. Move your money.</Point>
        </Show>
        <Show t={t} from={w("cost-4", 6)} dist={0} style={{ ...AT, top: 530 }}>
          <Warning label="THE READ IS SILENT">Your login still works, and nothing looks wrong.</Warning>
        </Show>
      </Show>

      {/* Reachability decides, not importance */}
      <Show t={t} from={switchAt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Reachability decides, not importance" />
        <div style={{ ...AT, top: 240 }}>
          <div style={text(40, C.navy, 500)}>Nobody would bother listening to me — a thought, not a fact.</div>
        </div>
        <Show t={t} from={w("cost-6", 9)} dist={0} style={{ ...AT, top: 330 }}>
          <div style={text(36, C.charcoal)}>Whoever taps the line copies everything that passes it.</div>
        </Show>
        <Show t={t} from={w("cost-7", 9)} dist={0} style={{ ...AT, top: 400 }}>
          <div style={text(44, C.navy, 600)}>The question is who can reach the data.</div>
        </Show>
        <Show t={t} from={w("cost-8", 16)} dist={0} style={{ ...AT, top: 520 }}>
          <div style={{ display: "flex", gap: 40 }}>
            <div style={{ width: 844, padding: "30px 40px", boxSizing: "border-box", background: C.surface, border: `1.5px solid ${C.line}`, borderRadius: 8 }}>
              <div style={text(T.label, C.danger, 600)}>READABLE</div>
              <div style={{ ...text(30, C.charcoal), marginTop: 12 }}>the same login, on a plain line</div>
            </div>
            <div style={{ width: 844, padding: "30px 40px", boxSizing: "border-box", background: C.surface, border: `1.5px solid ${C.line}`, borderRadius: 8 }}>
              <div style={text(T.label, C.success, 600)}>UNREADABLE</div>
              <div style={{ ...text(30, C.charcoal), marginTop: 12 }}>the same login, on a secure line</div>
            </div>
          </div>
          <div style={{ ...text(24, C.muted), marginTop: 16 }}>Same person, same laptop, same network — the place and the movement decide.</div>
        </Show>
      </Show>
    </>
  );
};
