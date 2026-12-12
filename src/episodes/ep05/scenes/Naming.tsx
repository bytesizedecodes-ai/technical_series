import { Definition, Quote } from "../../../components/Blocks";
import { Table } from "../../../components/Diagram";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { AT, ACCENT_LABEL, ClosingLine } from "../parts";
import { said } from "../timing";
import { QUOTE } from "../wire";

// 07 / THE THREAT MODEL — the three marks side by side in a table, the two questions that decide them, and
// the name: threat model. B · A. The OWASP definition is quoted; the closing line is the title's promise.

export const NamingScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const threatAt = at("name-4");

  const mark = (label: string, tone: "danger" | "success") => (
    <span style={text(34, tone === "danger" ? C.danger : C.success, 600)}>{label}</span>
  );

  return (
    <>
      {/* The three marks, side by side */}
      <Show t={t} from={0} out={threatAt} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The three marks, side by side" />
        <div style={{ ...AT, top: 236 }}>
          <Table
            t={t}
            columns={["SITUATION", "WHERE THE DATA IS", "THE MARK"]}
            widths="420px 420px 1fr"
            rows={[
              { at: w("name-1", 12), cells: ["Login, plain line", "moving — on the wire", mark("READABLE", "danger")] },
              { at: w("name-2", 4), cells: ["Login, secure line", "moving — on the wire", mark("UNREADABLE", "success")] },
              { at: w("name-2", 11), cells: ["Bucket, public", "stored — in the cloud", mark("READABLE BY ANYONE", "danger")] },
            ]}
          />
        </div>
        <Show t={t} from={w("name-3", 8)} dist={0} style={{ ...AT, top: 760 }}>
          <div style={text(34, C.accentInk, 600)}>Two questions decide every mark: is it moving or stored? Who can reach it?</div>
        </Show>
      </Show>

      {/* The threat model, named */}
      <Show t={t} from={threatAt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The threat model: who you protect against" />
        <div style={{ ...AT, top: 240 }}>
          <Definition term="threat model">The written list of who you protect against, and what each can reach.</Definition>
        </div>
        <Show t={t} from={w("name-4", 14)} dist={0} style={{ ...AT, top: 380 }}>
          <Quote title={QUOTE.threatModel.title} meta={QUOTE.threatModel.meta} veiled={t < w("name-4", 16)}>
            A threat model is a structured representation of all the information that affects the security of an application.
          </Quote>
        </Show>
        <Show t={t} from={w("name-5", 16)} style={{ ...AT, top: 640 }}>
          <div style={ACCENT_LABEL}>THE PROBLEM BEFORE THE MATH</div>
        </Show>
        <Show t={t} from={w("name-5", 18)} style={{ ...AT, top: 690 }}>
          <ClosingLine size={64}>
            Name the attacker first.
          </ClosingLine>
        </Show>
      </Show>
    </>
  );
};
