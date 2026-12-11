import type { CSSProperties } from "react";
import { prog } from "../../../anim";
import { Highlight, Point, Quote, Warning } from "../../../components/Blocks";
import { Terminal, Window } from "../../../components/Code";
import { Arrow, Node, Table } from "../../../components/Diagram";
import { FILL, Screen, Show, heading, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, L, T } from "../../../theme";

// 06 / AT REST — no single mark, a public bucket, the default, the inside, the protection, and the puzzle's answer.
// C: the bucket's recorded answer · A: the comparison, the quoted sources, the protection · B: the inside, the answer.

const AT: CSSProperties = { position: "absolute", left: 96, right: 96 };
const CARD: CSSProperties = { position: "absolute", top: 290, width: 844, minHeight: 380, boxSizing: "border-box", background: C.surfaceAlt, borderRadius: L.radius, padding: "40px 44px" };
const CARD_LABEL: CSSProperties = { ...text(26, C.navy, 600), letterSpacing: "0.04em" };
const STATEMENT: CSSProperties = { ...text(38, C.navy, 500), lineHeight: 1.35 };

export const RestScene: React.FC<SceneProps> = ({ scene, t, at }) => {
  const nomark = at("nomark");
  const request = at("request");
  const answer = at("answer");
  const isPublic = at("public");
  const defaults = at("default");
  const april = at("april");
  const inside = at("inside");
  const how = at("how");
  const laptop = at("laptop");
  const verdict = at("verdict");
  const file = at("verdict-file");

  return (
    <>
      {/* No single mark for stored data */}
      <Show t={t} from={0} out={request} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="For data at rest, there is no single mark" />
        <div style={{ ...CARD, left: 96 }}>
          <div style={{ ...CARD_LABEL, color: C.accentInk }}>IN TRANSIT</div>
          <div style={{ ...text(38, C.navy, 600), lineHeight: 1.3, marginTop: 26 }}>
            One mark: the address that starts with <span style={{ ...mono(38, C.accentInk, 500) }}>https</span>.
          </div>
        </div>
        <div style={{ ...CARD, left: 980 }}>
          <div style={CARD_LABEL}>AT REST</div>
          <Show t={t} from={nomark + 1.2}>
            <div style={{ ...text(38, C.navy, 600), lineHeight: 1.3, marginTop: 26 }}>No single mark.</div>
          </Show>
          <Show t={t} from={nomark + 6.3}>
            <div style={{ ...text(T.body, C.charcoal), lineHeight: 1.4, marginTop: 18 }}>
              Whether stored data is readable depends on where it sits — and on how that place is set up.
            </div>
          </Show>
        </div>
      </Show>

      {/* The public bucket */}
      <Show t={t} from={request} out={defaults} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="A request for a file, sent with nothing" />
        <div style={{ ...AT, top: 236 }}>
          <Window title="TERMINAL · A FILE IN A PUBLIC BUCKET" meta="NO ACCOUNT · NO PASSWORD">
            <Terminal
              t={t}
              lines={[
                { at: request + 1.9, kind: "cmd", text: "curl -sI https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz" },
                { at: answer + 0.5, kind: "out", text: "HTTP/1.1 200 OK", markAt: answer + 0.6 },
                { at: answer + 0.9, kind: "out", text: "Server: AmazonS3" },
                { at: answer + 1.4, kind: "out", text: "Content-Length: 1557161267", markAt: answer + 5.8 },
              ]}
            />
          </Window>
        </div>
        <Show t={t} from={request + 0.3} out={answer + 0.5} style={{ ...AT, top: 556, ...STATEMENT }}>
          A request for a file — sent with <span style={{ color: C.danger, fontWeight: 600 }}>no account, no password, nothing</span>.
        </Show>
        <Show t={t} from={answer + 0.7} out={isPublic + 0.2} style={{ ...AT, top: 556 }}>
          <Point n="1">
            <span style={{ ...mono(34, C.navy, 500) }}>200 OK</span> — the server's way of saying: here it is.
          </Point>
          <Show t={t} from={answer + 5.8} style={{ marginTop: 26 }}>
            <Point n="2">
              <span style={{ ...mono(34, C.navy, 500) }}>1,557,161,267 bytes</span> — about one and a half gigabytes, all yours.
            </Point>
          </Show>
        </Show>
        <Show t={t} from={isPublic + 0.3} style={{ ...AT, top: 540 }}>
          <Warning>Nothing is wrong with this bucket — it is a public file that anyone is allowed to fetch.</Warning>
          <div style={{ ...text(36, C.navy, 500), lineHeight: 1.35, marginTop: 34 }}>
            The point is what the server asked for before answering. <span style={{ color: C.danger, fontWeight: 600 }}>Nothing.</span>
          </div>
        </Show>
      </Show>

      {/* The default, in the operator's own words */}
      <Show t={t} from={defaults} out={inside} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The default, in the operator's own words" />
        <Show t={t} from={defaults + 0.3} style={{ ...AT, top: 250 }}>
          <Quote title="Amazon S3 User Guide · Blocking public access to your Amazon S3 storage" meta="docs.aws.amazon.com" size={40}>
            By default, new buckets, access points, and objects <Highlight t={t} from={defaults + 5.1} tone="success">don't allow public access</Highlight>.
            However,{" "}
            <Highlight t={t} from={defaults + 8.8} tone="warning">
              users can modify bucket policies, access point policies, or object permissions to allow public access
            </Highlight>
            .
          </Quote>
        </Show>
        <Show t={t} from={april + 1.6} style={{ ...AT, top: 610 }}>
          <Quote title="AWS News Blog · Amazon S3 security changes are coming in April of 2023" meta="updated 27 April 2023" size={40}>
            Amazon S3 now automatically enables S3 Block Public Access and disables S3 access control lists (ACLs) for{" "}
            <Highlight t={t} from={april + 5.3} tone="success">
              all new S3 buckets in all AWS Regions
            </Highlight>
            .
          </Quote>
        </Show>
      </Show>

      {/* The inside belongs in the threat model */}
      <Show t={t} from={inside} out={how} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="For data at rest, the threat model has to include the inside" titleSize={52} />
        <div
          style={{
            position: "absolute",
            left: 560,
            top: 280,
            width: 940,
            height: 360,
            boxSizing: "border-box",
            background: C.surface,
            border: `2px solid ${C.navy}`,
            borderRadius: L.radius,
          }}
        >
          <div style={{ position: "absolute", left: 36, top: 30, ...text(T.label, C.muted, 600), letterSpacing: "0.06em" }}>WHERE THE DATA SLEEPS</div>
          {["the people who work there", "the settings of that place", "the systems that hold it"].map((row, i) => (
            <Show key={row} t={t} from={inside + 5.1 + i * 0.9} dist={0} style={{ position: "absolute", left: 36, top: 96 + i * 82, ...text(34, C.navy, 500) }}>
              {row}
            </Show>
          ))}
        </div>
        <Show t={t} from={inside + 8.2} dist={0} style={FILL}>
          <Node x={96} y={405} w={340} h={110} title="THE ATTACKER" sub="on the network" tone="warning" />
          <Arrow x1={436} x2={560} y={460} progress={prog(t, inside + 8.2, 0.5)} colour={C.danger} dashed />
        </Show>
        <Show t={t} from={inside + 8.2} style={{ ...AT, top: 700 }}>
          <Warning label="NOT ONLY">
            Not only the attacker on the network — also the people and the settings where the data sleeps.
          </Warning>
        </Show>
      </Show>

      {/* What protects it */}
      <Show t={t} from={how} out={laptop} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="What protects data at rest?" />
        <Show t={t} from={how + 1.6} style={{ ...AT, top: 320, ...heading(52, 500), lineHeight: 1.28 }}>
          The same idea as in transit: stored in a form
          <br />
          that is unreadable without a secret.
        </Show>
        <Show t={t} from={how + 8} style={{ ...AT, top: 560, ...text(26, C.accentInk, 600), letterSpacing: "0.06em" }}>
          THE NEXT EPISODE SHOWS HOW
        </Show>
      </Show>

      {/* Your laptop counts too */}
      <Show t={t} from={laptop} out={verdict} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Your laptop counts too" />
        <Show t={t} from={laptop + 0.3} style={{ ...AT, top: 270, ...heading(52, 500), lineHeight: 1.28 }}>
          A file on your disk is data at rest.
        </Show>
        <Show t={t} from={laptop + 5.6} style={{ ...AT, top: 372, ...STATEMENT }}>
          Anyone who gets the disk can read it, unless it is protected.
        </Show>
        <Show t={t} from={laptop + 10} style={{ ...AT, top: 480, ...text(26, C.accentInk, 600), letterSpacing: "0.06em" }}>
          EPISODE 19 SHOWS WHERE THE PROTECTION LIVES
        </Show>
      </Show>

      {/* Back to the puzzle */}
      <Show t={t} from={verdict} style={FILL}>
        <Screen
          category="B"
          chapter={scene.chapter}
          title={
            <>
              Back to the puzzle:
              <br />
              which of the three can the attacker read?
            </>
          }
          titleSize={52}
        />
        <div style={{ ...AT, top: 300 }}>
          <Table
            t={t}
            columns={["THE DATA", "HOW IT TRAVELLED, OR WHERE IT SITS", "THE ATTACKER"]}
            widths="380px 1fr 400px"
            rows={[
              {
                at: verdict + 6.5,
                tone: "success",
                cells: [verdictData("LOGIN"), verdictHow("over the secure address"), verdictRead("UNREADABLE", "success")],
              },
              {
                at: verdict + 7.7,
                tone: "success",
                cells: [verdictData("TRANSFER"), verdictHow("sent the same way"), verdictRead("UNREADABLE", "success")],
              },
              {
                at: file + 0.2,
                tone: "warning",
                toneAt: file + 2.3,
                cells: [verdictData("FILE"), verdictHow("at rest, in a public place"), verdictRead("READABLE", "warning")],
              },
            ]}
            rowHeight={150}
          />
        </div>
      </Show>
    </>
  );
};

const verdictData = (name: string) => <div style={{ ...text(34, C.navy, 600), letterSpacing: "0.02em" }}>{name}</div>;
const verdictHow = (how: string) => <div style={{ ...text(T.body, C.charcoal) }}>{how}</div>;
const verdictRead = (word: string, tone: "success" | "warning") => (
  <div style={{ ...mono(30, tone === "success" ? C.success : C.danger, 600) }}>{word}</div>
);
