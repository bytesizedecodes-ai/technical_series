import { easeOut, prog } from "../../../anim";
import { Figure, Quote, Takeaway } from "../../../components/Blocks";
import { Window } from "../../../components/Code";
import { Arrow, Node, Table, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";
import { BYTES, CMD, DUMP, OUT, QUOTE, RECORDED } from "../wire";
import { ACCENT_LABEL, AT, CommandLine, ClosingLine, Dump } from "../parts";
import { said } from "../timing";

// 04 / THE KEY — what the secret phrase is, what it makes, what it keeps safe, and what it does and does not
// decide. C · C · B · A · C · A.

/** The secret phrase as the command was given it: everything from `pass:` to the end of the line. */
const PHRASE = CMD.lock.slice(CMD.lock.indexOf("pass:"));
// The three names in the command that are for later episodes, read from the command itself.
const [, , LOCK, KEY_MAKER, RANDOM] = CMD.lock.split(" ");

/** A standard's name and where it stands: final, a draft, or selected but not standardized. */
const status = (name: string, state: string, document: string, rest: string) => (
  <div style={{ ...text(24, C.navy, 500), lineHeight: 1.35 }}>
    <div>
      {name} — <span style={{ color: C.accentInk }}>{state}</span> ({document})
    </div>
    <div style={{ color: C.muted, fontWeight: 400 }}>{rest}</div>
  </div>
);

export const KeyScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const others = at("other-names");
  const keyAt = at("key");
  const keep = at("keep");
  const decides = at("decides");
  const twice = at("twice");
  const really = at("really-decides");
  // The line that joins the key to the step it drives, drawn from the key down to the step.
  const down = easeOut(prog(t, w("key", 17), 0.6));

  return (
    <>
      {/* The end of the command: a secret phrase */}
      <Show t={t} from={0} out={others} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="At the end of the command: a secret phrase" />
        <div style={{ ...AT, top: 300 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine
              t={t}
              text={CMD.lock}
              at={0}
              size={28}
              parts={[
                { word: 0, span: 9, at: 0, tone: "muted" },
                { word: 9, at: w("pass", 15), tone: "info" },
                { word: 10, at: w("pass", 21), tone: "info" },
              ]}
            />
          </Window>
        </div>
        <Show t={t} from={w("pass", 4)} dist={0} style={FILL}>
          <Tag x={96} top={478} width={1728} style={{ textAlign: "right" }}>
            THE END OF THE COMMAND
          </Tag>
        </Show>
        <Show t={t} from={w("pass", 25)} style={{ ...AT, top: 600, ...text(44, C.navy, 500), lineHeight: 1.3 }}>
          Typed on the command line.
        </Show>
        <Show t={t} from={w("pass", 32)} style={{ ...AT, top: 716 }}>
          <Takeaway size={44}>The locked file never stores it.</Takeaway>
        </Show>
      </Show>

      {/* The other names in the command, and where each stands */}
      <Show t={t} from={others} out={keyAt} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The other names belong to later episodes" />
        <div style={{ ...AT, top: 210 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine
              t={t}
              text={CMD.lock}
              at={others}
              parts={[
                { word: 2, span: 3, at: w("other-names", 7), out: w("other-names", 19), tone: "info" },
                { word: 10, at: w("other-names", 7), out: w("other-names", 20), tone: "muted" },
                { word: 10, at: w("other-names", 20), tone: "info" },
              ]}
            />
          </Window>
        </div>
        <div style={{ ...AT, top: 384 }}>
          <Table
            t={t}
            columns={["IN THE COMMAND", "WHAT IT DOES HERE", "STATUS · SEEN, NOT TAUGHT"]}
            widths="340px 520px 1fr"
            rows={[
              {
                at: w("other-names", 9),
                cells: [
                  <span key="lock" style={mono(T.code, C.charcoal)}>
                    {LOCK}
                  </span>,
                  <span key="a" style={text(26, C.charcoal)}>
                    The name of the lock this command uses.
                  </span>,
                  status("AES", "FINAL FIPS", "FIPS 197", "CBC — FINAL NIST RECOMMENDATION (SP 800-38A) · its revision is in first public draft"),
                ],
              },
              {
                at: w("other-names", 9) + 0.4,
                cells: [
                  <span key="maker" style={mono(T.code, C.charcoal)}>
                    {KEY_MAKER}
                  </span>,
                  <span key="b" style={text(26, C.charcoal)}>
                    How the secret phrase becomes the key.
                  </span>,
                  status("PBKDF2", "IETF SPECIFICATION", "RFC 8018", "an Informational RFC"),
                ],
              },
              {
                at: w("other-names", 9) + 0.8,
                cells: [
                  <span key="random" style={mono(T.code, C.charcoal)}>
                    {RANDOM}
                  </span>,
                  <span key="c" style={text(26, C.charcoal)}>
                    A fresh random value, in every file it locks.
                  </span>,
                  <span key="none" style={text(24, C.muted)}>
                    An option of this tool — not a standard&apos;s name
                  </span>,
                ],
              },
            ]}
          />
        </div>
      </Show>

      {/* The key, above the step it drives */}
      <Show t={t} from={keyAt} out={keep} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The key: what the lock needs to turn data — and turn it back" titleSize={52} />
        <Node x={96} y={280} w={380} h={130} title="THE SECRET PHRASE" sub={<span style={mono(T.label, "inherit", 500)}>{PHRASE}</span>} />
        <Arrow x1={476} x2={720} y={345} progress={prog(t, w("key", 5), 0.5)} label="THE TOOL MAKES" labelDy={-50} />
        <Node x={720} y={280} w={480} h={130} title="THE KEY" tone={t >= w("key", 8) ? "info" : "plain"} faded={t < w("key", 8)} />
        <svg width={1920} height={1080} style={OVERLAY}>
          <line x1={960} y1={410} x2={960} y2={410 + 273 * down} stroke={C.charcoal} strokeWidth={3} />
          {down > 0.97 && <polygon points="960,697 952,683 968,683" fill={C.charcoal} />}
        </svg>
        <Node x={96} y={640} w={480} h={130} title="PLAINTEXT" sub="note.txt" faded={down < 1} />
        <Arrow x1={576} x2={1344} y={705} progress={prog(t, w("key", 18), 0.7)} label="TURN · AND TURN BACK" labelDy={44} />
        <Node x={1344} y={640} w={480} h={130} title="CIPHERTEXT" sub="note.enc" faded={down < 1} />
        <Show t={t} from={w("key", 10)} style={{ position: "absolute", left: 96, top: 462, width: 780, ...text(40, C.navy, 500), lineHeight: 1.3 }}>
          The input the lock needs to turn data into ciphertext, and back.
        </Show>
        <Show t={t} from={w("key", 9)} dist={0} style={{ position: "absolute", left: 1020, top: 452, width: 804 }}>
          <Quote title={QUOTE.key.title} meta={QUOTE.key.meta.split(" · ").pop()} size={26}>
            {QUOTE.key.text}
          </Quote>
        </Show>
        <Show t={t} from={w("key", 24)} dist={0} style={FILL}>
          <Tag x={1274} top={796} width={620} align="center" tone="warning" style={{ fontSize: 26 }}>
            WITHOUT IT, THE FILE STAYS CIPHERTEXT
          </Tag>
        </Show>
      </Show>

      {/* The file can travel; the phrase stays with you */}
      <Show t={t} from={keep} out={decides} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The file can travel. The phrase stays with you" />
        <div style={{ position: "absolute", left: 96, top: 260, width: 844 }}>
          <Dump t={t} compact title="note.enc" meta={`${BYTES.noteEnc} BYTES`} lines={DUMP.noteEnc} size={22} />
        </div>
        <div style={{ position: "absolute", left: 96, top: 506, width: 844 }}>
          <Show t={t} from={w("keep", 13)} style={{ ...text(44, C.navy, 500), lineHeight: 1.3 }}>
            It can travel anywhere, and be seen by anyone.
          </Show>
        </div>
        <Show
          t={t}
          from={w("keep", 3)}
          style={{ position: "absolute", left: 980, top: 260, width: 844, height: 186, boxSizing: "border-box", padding: "28px 40px", background: C.accentSoft, border: `1.5px solid ${C.accent}`, borderRadius: L.radius }}
        >
          <div style={ACCENT_LABEL}>THE SECRET PHRASE</div>
          <div style={{ ...mono(44, C.accentInk, 500), marginTop: 16 }}>{PHRASE}</div>
        </Show>
        <div style={{ position: "absolute", left: 980, top: 506, width: 844 }}>
          <Show t={t} from={w("keep", 22)} style={{ ...text(44, C.accentInk, 600), lineHeight: 1.3 }}>
            Stays with you.
          </Show>
        </div>
      </Show>

      {/* What the phrase does not decide: the file's looks — and what a different look says */}
      <Show t={t} from={decides} out={really} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="The same sentence never locks to the same bytes twice" />
        <div style={{ position: "absolute", left: 96, top: 250, width: 844 }}>
          <Dump
            t={t}
            compact
            title="note.enc"
            meta={`LOCKED ONCE · ${BYTES.noteEnc} BYTES`}
            lines={DUMP.noteEnc}
            size={22}
            marks={[
              { line: 0, from: 8, to: 16, at: w("decides", 20), tone: "info" },
              { line: 1, from: 0, to: 16, at: w("twice", 14), tone: "info" },
              { line: 2, from: 0, to: 16, at: w("twice", 14), tone: "info" },
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 1020, top: 262, width: 804 }}>
          <Show t={t} from={w("decides", 5)} out={w("decides", 12) - 0.3} dist={0} style={{ ...text(44, C.navy, 500), lineHeight: 1.3 }}>
            One thing the secret phrase does not decide:
          </Show>
          <Show t={t} from={w("decides", 12)} out={twice} dist={0} style={{ ...text(44, C.navy, 500), lineHeight: 1.3 }}>
            What the locked file looks like.
          </Show>
          <Show t={t} from={w("decides", 20)} out={twice} dist={0} style={{ marginTop: 28 }}>
            <Takeaway size={36}>This tool stirs a fresh random value into every file it locks.</Takeaway>
          </Show>
        </div>
        <Show t={t} from={w("twice", 5)} dist={0} style={{ position: "absolute", left: 980, top: 250, width: 844 }}>
          <Dump
            t={t}
            compact
            title="note-again.enc"
            meta={`LOCKED AGAIN · ${BYTES.againEnc} BYTES`}
            lines={DUMP.noteAgainEnc}
            size={22}
            marks={[
              { line: 0, from: 8, to: 16, at: w("twice", 8), tone: "info" },
              { line: 1, from: 0, to: 16, at: w("twice", 14), tone: "info" },
              { line: 2, from: 0, to: 16, at: w("twice", 14), tone: "info" },
            ]}
          />
        </Show>
        <Show t={t} from={w("twice", 14)} style={{ position: "absolute", left: 96, top: 540, width: 440 }}>
          <Figure value={OUT.diffCount} caption={`of ${BYTES.againEnc} bytes differ`} />
        </Show>
        <Show t={t} from={w("twice", 16)} style={{ position: "absolute", left: 600, top: 596, width: 1224, ...text(44, C.navy, 500), lineHeight: 1.3 }}>
          A file that looks different tells you nothing about the key.
        </Show>
      </Show>

      {/* What the phrase does decide */}
      <Show t={t} from={really} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 366 }}>
          <div style={ACCENT_LABEL}>WHAT THE SECRET PHRASE DECIDES</div>
        </div>
        <Show t={t} from={w("really-decides", 6)} dist={0} style={{ ...AT, top: 420 }}>
          <ClosingLine accent>Whether the sentence comes back.</ClosingLine>
        </Show>
        <Show t={t} from={w("really-decides", 12)} style={{ ...AT, top: 650, ...text(40, C.muted), lineHeight: 1.3 }}>
          For that, the lock needs to run the other way.
        </Show>
      </Show>
    </>
  );
};
