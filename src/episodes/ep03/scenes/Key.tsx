import { easeOut, prog } from "../../../anim";
import { ArtName, Caption, Pic, pictureRow } from "../../../components/Art";
import { Figure } from "../../../components/Blocks";
import { Window } from "../../../components/Code";
import { Arrow, Tag } from "../../../components/Diagram";
import { FILL, OVERLAY, Screen, Show, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";
import { BYTES, CMD, DUMP, OUT, QUOTE, RECORDED } from "../wire";
import { AT, CommandLine, ClosingLine, Dump, Gloss, LABEL, Link, Step } from "../parts";
import { said } from "../timing";

// 04 / THE KEY — what the secret phrase is, what it makes, what it keeps safe, and what it does and does not
// decide. C · C · B · A · C · A.

// The three names in the command that are for later episodes, read from the command itself.
const [, , LOCK, KEY_MAKER, RANDOM] = CMD.lock.split(" ");

/** The four parts of the command, each with what it does here and where its standard stands. */
const NAMES: { icon: ArtName; name: string; what: string; status: string[] }[] = [
  { icon: "lock", name: LOCK, what: "THE LOCK IT USES", status: ["AES · FINAL FIPS (FIPS 197)", "CBC · FINAL NIST RECOMMENDATION (SP 800-38A)", "its revision is in first public draft"] },
  { icon: "gear", name: KEY_MAKER, what: "TURNS THE PHRASE INTO THE KEY", status: ["PBKDF2 · IETF SPECIFICATION (RFC 8018)", "an Informational RFC"] },
  { icon: "dice", name: RANDOM, what: "A FRESH RANDOM VALUE", status: ["AN OPTION OF THIS TOOL", "not a standard's name"] },
  { icon: "phrase", name: "pass:", what: "YOUR SECRET PHRASE", status: ["ALL YOU NEED TODAY"] },
];
const named = pictureRow(4, 230, 200);

/** Where the locked file can go, and who keeps the phrase. */
const TRIP: { icon: ArtName; label: string }[] = [
  { icon: "cipher", label: "note.enc" },
  { icon: "send", label: "SENT" },
  { icon: "server", label: "STORED ON A SERVER" },
  { icon: "person", label: "YOU" },
];
const trip = pictureRow(4, 260, 208);

export const KeyScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const others = at("other-names");
  const keyAt = at("key");
  const keep = at("keep");
  const decides = at("decides");
  const twice = at("twice");
  const really = at("really-decides");
  // The key's line down to the lock it drives, drawn when "turn data into ciphertext" is reached.
  const down = easeOut(prog(t, w("key", 17), 0.6));

  return (
    <>
      {/* The end of the command: a secret phrase */}
      <Show t={t} from={0} out={others} dist={0} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="At the end of the command: a secret phrase" />
        <div style={{ ...AT, top: 222 }}>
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
          <Tag x={96} top={372} width={1728} style={{ textAlign: "right" }}>
            THE END OF THE COMMAND
          </Tag>
        </Show>
        <Pic t={t} from={w("pass", 4)} name="phrase" tone="info" x={1340} y={470} size={360} />
        <Show t={t} from={w("pass", 25)} dist={0} style={FILL}>
          <Caption x={1250} top={850} width={540} tone="info">
            TYPED ON THE COMMAND LINE
          </Caption>
        </Show>
        <Pic t={t} from={w("pass", 25)} name="cipher" x={200} y={460} size={380} />
        <Pic t={t} from={w("pass", 32)} name="key" x={480} y={620} size={220} />
        <Pic t={t} from={w("pass", 32) + 0.3} name="ban" tone="warning" x={480} y={620} size={220} />
        <Show t={t} from={w("pass", 32) + 0.3} dist={0} style={FILL}>
          <Caption x={150} top={860} width={600} tone="warning">
            NEVER STORED IN THE FILE
          </Caption>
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
        {NAMES.map((item, i) => {
          const last = i === NAMES.length - 1;
          const from = last ? w("other-names", 20) : w("other-names", 9) + i * 0.4;
          return (
            <div key={item.name} style={FILL}>
              <Pic t={t} from={from} name={item.icon} x={named.lefts[i]} y={400} size={230} tone={last ? "info" : t >= w("other-names", 20) ? "muted" : "plain"} />
              <Show t={t} from={from + 0.3} dist={0} style={{ position: "absolute", left: named.lefts[i] - 35, top: 650, width: 300, textAlign: "center" }}>
                <div style={mono(T.code, C.navy, 500)}>{item.name}</div>
                <div style={{ ...text(24, C.navy, 600), lineHeight: 1.25, marginTop: 10 }}>{item.what}</div>
                <div style={{ ...text(T.small, C.muted), lineHeight: 1.3, marginTop: 8 }}>
                  {item.status.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
              </Show>
            </div>
          );
        })}
      </Show>

      {/* The key: made from the phrase, and driving the lock */}
      <Show t={t} from={keyAt} out={keep} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The key: what the lock needs" />
        <Pic t={t} from={keyAt} name="phrase" x={230} y={250} size={240} />
        <Arrow x1={510} x2={800} y={370} progress={prog(t, w("key", 5), 0.5)} label="MAKES" labelDy={-46} />
        <Pic t={t} from={w("key", 5)} name="key" tone="info" x={830} y={230} size={260} />
        <svg width={1920} height={1080} style={OVERLAY}>
          <line x1={960} y1={490} x2={960} y2={490 + 40 * down} stroke={C.charcoal} strokeWidth={3} />
        </svg>
        <Pic t={t} from={w("key", 17) + 0.2} name="lock" x={875} y={530} size={170} />
        <Pic t={t} from={keyAt} name="file" x={330} y={610} size={240} />
        <Arrow x1={600} x2={1330} y={730} progress={prog(t, w("key", 18), 0.7)} />
        <Pic t={t} from={w("key", 18) + 0.4} name="cipher" x={1350} y={610} size={240} />
        <Show t={t} from={w("key", 9)} dist={0} style={{ position: "absolute", left: 1150, top: 250, width: 674 }}>
          <Gloss quote={QUOTE.key} size={28} />
        </Show>
        <Show t={t} from={w("key", 24)} style={FILL}>
          <Tag x={596} top={772} width={728} align="center" tone="warning" style={{ fontSize: 28 }}>
            WITHOUT IT, THE FILE STAYS CIPHERTEXT
          </Tag>
        </Show>
      </Show>

      {/* The file can travel; the phrase stays with you */}
      <Show t={t} from={keep} out={decides} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The file can travel. The phrase stays with you" />
        {TRIP.map((item, i) => (
          <Pic key={item.label} t={t} from={keep + i * 0.2} name={item.icon} x={trip.lefts[i]} y={330} size={260} />
        ))}
        {[0, 1].map((i) => (
          <Arrow key={i} x1={trip.lefts[i] + 284} x2={trip.lefts[i + 1] - 24} y={460} progress={prog(t, w("keep", 12 + i * 2), 0.6)} />
        ))}
        {TRIP.map((item, i) => (
          <Show key={item.label} t={t} from={i < 3 ? w("keep", 11) + i * 0.25 : keep + 0.8} dist={0} style={FILL}>
            <Caption x={trip.lefts[i] - 60} top={612} width={380} tone="muted">
              {item.label}
            </Caption>
          </Show>
        ))}
        <Show t={t} from={w("keep", 18)} dist={0} style={FILL}>
          <Caption x={trip.lefts[0]} top={676} width={trip.lefts[2] + 260 - trip.lefts[0]} tone="muted">
            ANYONE CAN SEE IT
          </Caption>
        </Show>
        <Pic t={t} from={w("keep", 3)} name="key" tone="info" x={trip.lefts[3] + 40} y={664} size={180} />
        <Show t={t} from={w("keep", 22)} dist={0} style={FILL}>
          <Caption x={1290} top={866} width={534} tone="info">
            THE PHRASE STAYS WITH YOU
          </Caption>
        </Show>
      </Show>

      {/* What the phrase does not decide: the file's looks — and what a different look says */}
      <Show t={t} from={decides} out={really} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Never the same bytes twice" />
        <Pic t={t} from={decides} name="cipher" x={520} y={230} size={260} />
        <div style={{ position: "absolute", left: 820, top: 270, width: 962 }}>
          <Dump t={t} compact title="note.enc" meta={`LOCKED ONCE · ${BYTES.noteEnc} BYTES`} lines={[DUMP.noteEnc[0]]} marks={[{ line: 0, from: 8, to: 16, at: w("decides", 20), tone: "info" }]} />
        </div>
        <Pic t={t} from={w("decides", 20)} name="dice" x={1470} y={140} size={120} />
        <Show t={t} from={w("decides", 20)} dist={0} style={FILL}>
          <Caption x={1180} top={414} width={600} tone="info">
            A FRESH RANDOM VALUE, IN EVERY FILE IT LOCKS
          </Caption>
        </Show>
        <Show t={t} from={w("decides", 5)} out={w("decides", 12) - 0.3} dist={0} style={{ position: "absolute", left: 96, top: 236, width: 400, ...text(40, C.navy, 500), lineHeight: 1.3 }}>
          One thing the phrase does not decide:
        </Show>
        <Show t={t} from={w("decides", 12)} out={twice} dist={0} style={{ position: "absolute", left: 96, top: 236, width: 400, ...text(40, C.navy, 500), lineHeight: 1.3 }}>
          What the locked file looks like.
        </Show>
        {/* The same sentence, the same phrase, locked again: a second, different file */}
        <Pic t={t} from={w("twice", 5)} name="file" x={96} y={430} size={260} />
        <Pic t={t} from={w("twice", 5) + 0.2} name="key" x={250} y={600} size={170} />
        <Link x1={356} y1={520} x2={500} y2={360} progress={prog(t, w("twice", 6), 0.6)} />
        <Link x1={356} y1={600} x2={500} y2={740} progress={prog(t, w("twice", 7), 0.6)} />
        <Pic t={t} from={w("twice", 5) + 0.3} name="cipher" x={520} y={610} size={260} />
        <Show t={t} from={w("twice", 5) + 0.3} dist={0} style={{ position: "absolute", left: 820, top: 650, width: 962 }}>
          <Dump t={t} compact title="note-again.enc" meta={`LOCKED AGAIN · ${BYTES.againEnc} BYTES`} lines={[DUMP.noteAgainEnc[0]]} marks={[{ line: 0, from: 8, to: 16, at: w("twice", 14), tone: "info" }]} />
        </Show>
        <Show t={t} from={w("twice", 16)} style={{ position: "absolute", left: 96, top: 790, width: 500 }}>
          <Figure value={OUT.diffCount} caption={`of ${BYTES.againEnc} bytes differ`} size={110} />
        </Show>
        <Show t={t} from={w("twice", 16)} style={{ position: "absolute", left: 820, top: 812, width: 962, textAlign: "center", ...text(34, C.navy, 500), lineHeight: 1.3 }}>
          A different file says nothing about the key.
        </Show>
      </Show>

      {/* What the phrase does decide */}
      <Show t={t} from={really} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 112, ...LABEL }}>WHAT THE SECRET PHRASE DECIDES</div>
        <Show t={t} from={w("really-decides", 6)} dist={0} style={{ ...AT, top: 300 }}>
          <ClosingLine accent>Whether the sentence comes back.</ClosingLine>
        </Show>
        <Pic t={t} from={really} name="cipher" x={460} y={560} size={260} />
        <Step t={t} from={w("really-decides", 12)} x1={750} x2={1180} y={690} label="RUN THE OTHER WAY" icon="unlock" tone="info" />
        <Pic t={t} from={w("really-decides", 6)} name="file" tone="success" x={1200} y={560} size={260} />
      </Show>
    </>
  );
};
