import { Quote } from "../../../components/Blocks";
import { Window } from "../../../components/Code";
import { Tag } from "../../../components/Diagram";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { BYTES, CMD, DUMP, QUOTE, RECORDED } from "../wire";
import { ACCENT_LABEL, AT, CommandLine, ClosingLine, Dump, LABEL, card } from "../parts";
import { said } from "../timing";

// 08 / TAKEAWAY — what the viewer can do now, the one thing to remember, and the document the next episode
// opens. A · A · C.

/** The three parts of a locked file, as the narration names them. */
const PARTS = [
  { word: 18, label: "THE PLAINTEXT", name: "note.txt", caption: "The file it came from." },
  { word: 23, label: "THE KEY", name: "Made from the secret phrase", caption: "What it needs to be read." },
  { word: 27, label: "THE CIPHERTEXT", name: "note.enc", caption: "What is in front of you." },
];

export const TakeawayScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const remember = at("remember");
  const nextArt = at("next-artifact");

  return (
    <>
      {/* Name the three parts of any locked file */}
      <Show t={t} from={0} out={remember} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Name the three parts of any locked file" />
        <div style={{ ...AT, top: 222 }}>
          <div style={LABEL}>A LOCKED FILE, IN FRONT OF YOU</div>
        </div>
        <div style={{ position: "absolute", left: 96, top: 264, width: 1160 }}>
          <Dump t={t} title="note.enc" meta={`${BYTES.noteEnc} BYTES · RECORDED ${RECORDED.stamp}`} lines={DUMP.noteEnc} size={24} />
        </div>
        {PARTS.map((part, i) => (
          <Show key={part.label} t={t} from={w("takeaway", part.word)} style={{ ...card(96 + i * 592, 506, 544, 330) }}>
            <div style={{ position: "absolute", left: 40, top: 36, ...ACCENT_LABEL }}>{part.label}</div>
            <div style={{ position: "absolute", left: 40, right: 40, top: 96, ...text(38, C.navy, 600), lineHeight: 1.25 }}>{part.name}</div>
            <div style={{ position: "absolute", left: 40, right: 40, bottom: 36, ...text(30, C.muted), lineHeight: 1.3 }}>{part.caption}</div>
          </Show>
        ))}
      </Show>

      {/* What a lock does not do */}
      <Show t={t} from={remember} out={nextArt} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 356 }}>
          <div style={LABEL}>WHAT A LOCK DOES NOT DO</div>
        </div>
        <Show t={t} from={w("remember", 2)} dist={0} style={{ ...AT, top: 410 }}>
          <ClosingLine size={72}>It does not hide the data.</ClosingLine>
        </Show>
        <Show t={t} from={w("remember", 15)} dist={0} style={{ ...AT, top: 550 }}>
          <ClosingLine size={72} accent>
            It hides what the data means.
          </ClosingLine>
        </Show>
      </Show>

      {/* Next episode: the document that defines this lock */}
      <Show t={t} from={nextArt} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Next episode: the document that defines this lock" />
        <div style={{ ...AT, top: 222 }}>
          <Window title="THIS COMMAND" meta={`RECORDED ${RECORDED.stamp}`}>
            <CommandLine t={t} text={CMD.lock} at={nextArt} parts={[{ word: 2, at: w("next-artifact", 10), tone: "info" }]} />
          </Window>
        </div>
        <Show t={t} from={w("next-artifact", 5)} dist={0} style={{ ...AT, top: 420 }}>
          <Quote title={QUOTE.nextDocument.title} meta={QUOTE.nextDocument.meta} size={40} veiled={t < w("next-artifact", 8)}>
            {QUOTE.nextDocument.text}
          </Quote>
        </Show>
        <Show t={t} from={w("next-artifact", 15)} style={FILL}>
          <Tag x={96} top={724} width={1728} align="center" tone="success" style={{ fontSize: 36 }}>
            FREE FOR ANYONE TO READ
          </Tag>
        </Show>
      </Show>
    </>
  );
};
