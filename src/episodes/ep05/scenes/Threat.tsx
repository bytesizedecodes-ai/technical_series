import type { ReactNode } from "react";
import { easeOut, prog } from "../../../anim";
import { Definition, Highlight, Point, Quote, Takeaway } from "../../../components/Blocks";
import { Table } from "../../../components/Diagram";
import { FILL, Screen, Show, TITLE, heading, stageAt, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";

// 04 / WHO CAN READ IT — the rule, the right question, and the table that answers it.
// A: the law's own words, the two names, the right question, the institute's definition · B: the three-column table.

const QUESTION = "Who could read this — and where are they standing?";

const cellData = (name: string) => <div style={{ ...text(34, C.navy, 600) }}>{name}</div>;
const cellState = (transit: boolean) => (
  <div style={{ ...text(26, transit ? C.accentInk : C.navy, 600), letterSpacing: "0.04em" }}>{transit ? "IN TRANSIT" : "AT REST"}</div>
);
const cellWho = (main: string, sub: string) => (
  <div>
    <div style={{ ...text(T.body, C.navy, 500), lineHeight: 1.3 }}>{main}</div>
    <div style={{ ...text(T.label, C.muted), marginTop: 8 }}>{sub}</div>
  </div>
);

const AT: React.CSSProperties = { position: "absolute", left: 96, right: 96 };

export const ThreatScene: React.FC<SceneProps> = ({ scene, t, at }) => {
  const law = at("law");
  const rule = at("rule");
  const named = at("named");
  const question = at("question");
  const path = at("path");
  const openBucket = at("open-bucket");
  const bank = at("bank");
  const name = at("name");
  const nist = at("nist");
  const first = at("first");
  const table = at("table");
  // On the second visit to the table its three columns light up as the narration counts them.
  const lit = stageAt(t, [table + 7.4, table + 8.3, table + 9.2]);

  /** The threat model in three columns. Built row by row the first time; whole, and numbered, the second. */
  const threatTable = (numbered: boolean): ReactNode => (
    <Table
      t={t}
      columns={["THE DATA", "STATE", "WHO CAN READ IT"].map((column, i) => (
        <span key={column}>
          {numbered && <span style={{ color: i <= lit ? C.accent : C.muted }}>{i + 1}  </span>}
          {column}
        </span>
      ))}
      widths="360px 300px 1fr"
      rows={[
        {
          at: numbered ? table + 0.2 : path + 1.9,
          cells: [cellData("the login"), cellState(true), cellWho("Everyone on the path", "the café's router · your internet provider · whoever owns the wires")],
        },
        {
          at: numbered ? table + 0.4 : openBucket + 0.5,
          cells: [cellData("the file"), cellState(false), cellWho("Whoever can walk up to the bucket and ask", "sometimes, that is anyone at all")],
        },
        {
          at: numbered ? table + 0.6 : bank + 0.5,
          cells: [cellData("the bank's records"), cellState(false), cellWho("The bank's own staff and systems", "plus anyone who has broken in")],
        },
      ]}
    />
  );

  return (
    <>
      {/* The rule, as the law writes it, and the two names it uses */}
      <Show t={t} from={0} out={question} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The law writes it down" />
        <Show t={t} from={law + 0.6} dist={0} style={{ ...AT, top: 250 }}>
          <Quote
            title="16 CFR § 314.4 · Standards for Safeguarding Customer Information"
            meta="eCFR · Title 16"
            size={48}
            veiled={t < rule + 0.1}
          >
            Protect by encryption all customer information held or transmitted by you both{" "}
            <Highlight t={t} from={rule + 1.5}>in transit over external networks</Highlight> and <Highlight t={t} from={rule + 3.2}>at rest</Highlight>.
          </Quote>
        </Show>
        <Show t={t} from={law + 3.4} out={rule + 0.1} style={{ ...AT, top: 352, ...text(T.body, C.charcoal) }}>
          What American financial institutions must do for their customers' information.
        </Show>
        <div style={{ ...AT, top: 580 }}>
          <Show t={t} from={named + 0.4}>
            <Definition term="encryption">the tool that does the protecting — the next episode</Definition>
          </Show>
          <Show t={t} from={named + 5.3}>
            <Definition term="cryptography">the whole field of protections like it — the name of this course</Definition>
          </Show>
        </div>
      </Show>

      {/* The right question */}
      <Show t={t} from={question} out={path} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 330, ...text(T.label, C.muted, 600), letterSpacing: "0.08em" }}>NEVER ASK</div>
        <div style={{ ...AT, top: 378, ...heading(60, 500), color: C.muted }}>
          <div style={{ position: "relative", display: "inline-block" }}>
            Is this data secure?
            <div
              style={{
                position: "absolute",
                left: 0,
                top: "50%",
                height: 5,
                width: `${easeOut(prog(t, question + 3.8, 0.4)) * 100}%`,
                background: C.muted,
              }}
            />
          </div>
        </div>
        <Show t={t} from={question + 4.2} dist={16} style={{ ...AT, top: 520 }}>
          <div style={{ ...text(T.label, C.accentInk, 600), letterSpacing: "0.08em" }}>ASK INSTEAD</div>
          <div style={{ ...heading(64), marginTop: 16 }}>
            Who could read this —
            <br />
            and where are they standing?
          </div>
        </Show>
      </Show>

      {/* Answered for each thing: the table, then its name */}
      <Show t={t} from={path} out={nist} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title={QUESTION} titleSize={52} />
        <div style={{ ...AT, top: 244 }}>{threatTable(false)}</div>
        <Show t={t} from={name + 0.2} style={{ ...AT, top: 812 }}>
          <Takeaway label="THREAT MODEL" size={T.body}>
            A description like this: what you are protecting, and who can reach it.
          </Takeaway>
        </Show>
      </Show>

      {/* The institute's definition, and what comes first in it */}
      <Show t={t} from={nist} out={table} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="Threat model — how the standards institute defines it" titleSize={52} />
        <Show t={t} from={nist + 0.2} style={{ ...AT, top: 250 }}>
          <Quote title="NIST CSRC Glossary · threat modeling" meta="NIST SP 800-53 Rev. 5 · September 2020" size={40}>
            A form of risk assessment that models aspects of the attack and defense sides of a logical entity, such as{" "}
            <Highlight t={t} from={first + 3}>a piece of data</Highlight>, an application, a host, a system, or an environment.
          </Quote>
        </Show>
        <Show t={t} from={first + 5} style={{ ...AT, top: 590 }}>
          <Point n="1">Start from what needs protecting.</Point>
        </Show>
        <Show t={t} from={first + 7.4} style={{ ...AT, top: 690 }}>
          <Point n="2">Then work out who can reach it, in each state.</Point>
        </Show>
      </Show>

      {/* Back to the table: three columns, counted */}
      <Show t={t} from={table} style={FILL}>
        <Screen category="B" chapter={scene.chapter} />
        <Show t={t} from={table} out={table + 4} dist={0} style={{ ...TITLE, fontSize: 52 }}>
          {QUESTION}
        </Show>
        <Show t={t} from={table + 0.3} out={table + 4} dist={0} style={{ ...AT, top: 196, ...text(30, C.muted) }}>
          No math yet — that is in the lock, later.
        </Show>
        <Show t={t} from={table + 4} dist={0} style={TITLE}>
          A threat model is a description
        </Show>
        <div style={{ ...AT, top: 244 }}>{threatTable(true)}</div>
      </Show>
    </>
  );
};
