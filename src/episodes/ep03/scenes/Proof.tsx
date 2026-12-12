import { Warning } from "../../../components/Blocks";
import { Terminal, Window } from "../../../components/Code";
import { FILL, Screen, Show, mono, stageAt, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";
import { BYTES, CMD, DUMP, OUT, RECORDED } from "../wire";
import { AT, CommandLine, LABEL } from "../parts";
import { said } from "../timing";

// 07 / RUN IT YOURSELF — the whole run as five steps in one terminal, every line the recorded one. A: what
// the episode ran on · C: the five steps · A: what the viewer just did · A: the one caution.

const RAIL = [
  { cue: "step-one", label: "Save a sentence" },
  { cue: "step-two", label: "Lock it" },
  { cue: "step-three", label: "Unlock it" },
  { cue: "step-four", label: "Try a wrong phrase" },
  { cue: "step-five", label: "Lock it again" },
];

/** What the sentence file holds, counted from its own bytes: the full stop, the mark that ends the line. */
const FILE_BYTES = DUMP.noteTxt.flatMap((line) => line.hex.split(" "));
const counted = (byte: string) => FILE_BYTES.filter((held) => held === byte).length;
const FULL_STOPS = counted("2e");
const LINE_ENDS = counted("0a");

/** What the viewer did, in the order the steps did it. */
const DONE = [
  { word: 5, from: "Plaintext", to: "ciphertext", how: "that is encryption" },
  { word: 9, from: "Ciphertext", to: "plaintext", how: "that is decryption" },
];

export const ProofScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const s1 = at("step-one");
  const s2 = at("step-two");
  const s3 = at("step-three");
  const compare = at("compare");
  const s4 = at("step-four");
  const s5 = at("step-five");
  const why = at("why-different");
  const done = at("count");
  const caution = at("caution");
  const step = stageAt(t, [s1, s2, s3, s4, s5]);
  // One sentence under the terminal, for each place the run reaches.
  const looking = [
    { from: s1, text: `One sentence in a text file — ${BYTES.noteTxt} bytes, as the tool counts them.` },
    { from: s2, text: "One command. Today only pass, a colon and your own secret phrase matter." },
    { from: w("enter", 3), text: `Nothing is printed. ${BYTES.noteTxt} bytes go in; ${BYTES.noteEnc} come out.` },
    { from: s3, text: "The same line with a d: the locked file in, a new file out." },
    { from: w("step-three", 27), text: "Open the result: there is your sentence." },
    { from: compare, text: "No difference — the tool prints identical." },
    { from: s4, text: "The wrong phrase: the tool stops with bad decrypt." },
    { from: s5, text: "The same sentence, the same phrase — a different file." },
    { from: why, text: "A fresh random value goes in every time. The lock is not a photocopier." },
  ];

  return (
    <>
      {/* What the episode ran on */}
      <Show t={t} from={0} out={s1} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Now you" />
        <div style={{ ...AT, top: 250 }}>
          <div style={LABEL}>WHAT THIS EPISODE RAN ON</div>
        </div>
        <div style={{ ...AT, top: 306, ...text(44, C.navy, 500), lineHeight: 1.3 }}>Everything here ran in a terminal.</div>
        <Show t={t} from={w("now-you", 9)} style={{ ...AT, top: 400, ...text(44, C.navy, 500), lineHeight: 1.3 }}>
          Locking and unlocking took one tool:
        </Show>
        <Show t={t} from={w("now-you", 15)} dist={0} style={{ ...AT, top: 496 }}>
          <div style={mono(110, C.accentInk, 600)}>{RECORDED.openssl.split(" ")[0]}</div>
        </Show>
        <Show t={t} from={w("now-you", 15) + 0.4} dist={0} style={{ ...AT, top: 688 }}>
          <div style={mono(30, C.muted)}>{RECORDED.openssl}</div>
        </Show>
        <Show t={t} from={w("now-you", 18)} style={{ ...AT, top: 790, ...text(44, C.accentInk, 600), lineHeight: 1.3 }}>
          You can run the lock and the unlock yourself.
        </Show>
      </Show>

      {/* The five steps */}
      <Show t={t} from={s1} out={done} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Five steps in one terminal" />
        <div style={{ ...AT, top: 200, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
          {RAIL.map((item, i) => (
            <div
              key={item.cue}
              style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 0 12px 20px", borderLeft: `4px solid ${i === step ? C.accent : i < step ? C.navy : C.lineSoft}` }}
            >
              <span style={mono(T.label, i === step ? C.accent : i < step ? C.navy : C.muted, 500)}>{i + 1}</span>
              <span style={text(26, i === step ? C.navy : i < step ? C.charcoal : C.muted, i === step ? 600 : 400)}>{item.label}</span>
            </div>
          ))}
        </div>
        <div style={{ ...AT, top: 280 }}>
          <Window title="TERMINAL" meta={`RECORDED ${RECORDED.stamp}`} style={{ height: 336 }}>
            {/* 1 · save a sentence */}
            <Show t={t} from={s1} out={s2} dist={0}>
              <CommandLine t={t} text={CMD.writeFile} at={w("step-one", 3)} />
              <CommandLine t={t} text={CMD.show} at={w("step-one", 10)} />
              <Terminal t={t} lines={[{ at: w("step-one", 12), kind: "out", text: OUT.sentence }]} />
              <CommandLine t={t} text={CMD.sizeTxt} at={w("step-one", 17)} />
              <Terminal t={t} lines={[{ at: w("step-one", 19), kind: "out", text: OUT.sizeTxt, markAt: w("step-one", 19) }]} />
            </Show>
            {/* 2 · lock it, press enter, ask for the size */}
            <Show t={t} from={s2} out={s3} dist={0}>
              <CommandLine
                t={t}
                text={CMD.lock}
                at={w("step-two", 3)}
                parts={[
                  { word: 9, span: 2, at: w("step-two", 16), tone: "info" },
                  { word: 2, span: 3, at: w("step-two", 25), tone: "muted" },
                ]}
              />
              <Terminal t={t} lines={[{ at: w("enter", 3), kind: "note", text: "nothing printed" }]} />
              <CommandLine t={t} text={CMD.sizes} at={w("enter", 6)} />
              <Terminal
                t={t}
                lines={[
                  { at: w("enter", 8), kind: "out", text: OUT.sizes[0], markAt: w("enter", 13) },
                  { at: w("enter", 9), kind: "out", text: OUT.sizes[1], markAt: w("enter", 16) },
                  { at: w("enter", 10), kind: "out", text: OUT.sizes[2] },
                ]}
              />
            </Show>
            {/* 3 · unlock it, open the result, compare */}
            <Show t={t} from={s3} out={s4} dist={0}>
              <CommandLine
                t={t}
                text={CMD.unlock}
                at={w("step-three", 3)}
                parts={[
                  { word: 2, at: w("step-three", 10), tone: "info" },
                  { word: 10, at: w("step-three", 24), tone: "info" },
                ]}
              />
              <CommandLine t={t} text={CMD.showDec} at={w("step-three", 27)} />
              <Terminal t={t} lines={[{ at: w("step-three", 31), kind: "out", text: OUT.sentence, tone: "success" }]} />
              <CommandLine t={t} text={CMD.compare} at={w("compare", 1)} />
              <Terminal t={t} lines={[{ at: w("compare", 14), kind: "out", text: OUT.identical, tone: "success" }]} />
            </Show>
            {/* 4 · a phrase that is wrong */}
            <Show t={t} from={s4} out={s5} dist={0}>
              <CommandLine
                t={t}
                text={CMD.unlockWrong}
                at={w("step-four", 3)}
                parts={[{ word: 10, at: w("step-four", 12), tone: "warning" }]}
              />
              <Terminal t={t} lines={[{ at: w("step-four", 17), kind: "out", text: OUT.badDecrypt, tone: "warning" }]} />
            </Show>
            {/* 5 · lock it again, and count what differs */}
            <Show t={t} from={s5} dist={0}>
              <CommandLine t={t} text={CMD.lockAgain} at={w("step-five", 8)} />
              <CommandLine t={t} text={CMD.diffCount} at={w("step-five", 20)} />
              <Terminal t={t} lines={[{ at: w("why-different", 4), kind: "out", text: OUT.diffCount, markAt: w("why-different", 4) }]} />
            </Show>
          </Window>
        </div>
        <div style={{ ...AT, top: 656 }}>
          <div style={LABEL}>WHAT YOU ARE LOOKING AT</div>
          {looking.map((line, i) => (
            <Show key={line.from} t={t} from={line.from} out={looking[i + 1]?.from} dist={0} style={{ ...text(34, C.navy, 500), lineHeight: 1.35, marginTop: 12 }}>
              {line.text}
            </Show>
          ))}
        </div>
        {/* Step one, taken apart: what the twenty-five bytes are */}
        <Show t={t} from={s1} out={s2} dist={0} style={{ ...AT, top: 790, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32 }}>
          {[
            { word: 22, label: "LETTERS AND SPACES", n: FILE_BYTES.length - FULL_STOPS - LINE_ENDS },
            { word: 26, label: "THE FULL STOP", n: FULL_STOPS },
            { word: 30, label: "THE MARK THAT ENDS THE LINE", n: LINE_ENDS },
          ].map((piece) => (
            <Show key={piece.label} t={t} from={w("step-one", piece.word)} dist={0}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 104, padding: "0 32px", background: C.surfaceAlt, borderRadius: L.radius }}>
                <div style={{ ...text(T.small, C.muted, 600), letterSpacing: "0.04em" }}>{piece.label}</div>
                <div style={{ ...mono(44, C.accentInk, 600), marginLeft: 24 }}>{piece.n}</div>
              </div>
            </Show>
          ))}
        </Show>
      </Show>

      {/* What the viewer just did */}
      <Show t={t} from={done} out={caution} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="What you just did" />
        <div style={{ ...AT, top: 236 }}>
          <div style={LABEL}>FIVE STEPS · ONE TERMINAL</div>
        </div>
        {DONE.map((row, i) => (
          <Show key={row.how} t={t} from={w("count", row.word)} style={{ ...AT, top: 330 + i * 140, display: "flex", gap: 40, alignItems: "baseline" }}>
            <span style={mono(T.label, C.accent, 500)}>{i + 1}</span>
            <div style={{ ...text(48, C.navy, 500), lineHeight: 1.3 }}>
              {row.from} → {row.to} <span style={{ ...text(34, C.muted) }}>· {row.how}</span>
            </div>
          </Show>
        ))}
        <Show t={t} from={w("count", 13)} style={{ ...AT, top: 640, display: "flex", gap: 40, alignItems: "baseline" }}>
          <span style={mono(T.label, C.accent, 500)}>3</span>
          <div style={{ ...text(48, C.accentInk, 600), lineHeight: 1.3 }}>Both ways, with one key.</div>
        </Show>
      </Show>

      {/* One caution */}
      <Show t={t} from={caution} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Good for learning. One limit to keep in mind" />
        <div style={{ ...AT, top: 280, ...text(48, C.navy, 500), lineHeight: 1.3 }}>This command is good for learning what encryption is.</div>
        <Show t={t} from={w("caution", 12)} style={{ ...AT, top: 520 }}>
          <Warning size={44}>Its check that the file is unchanged is weak — a change can slip past it.</Warning>
        </Show>
      </Show>
    </>
  );
};
