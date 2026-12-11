import { Fragment, type ComponentType, type CSSProperties } from "react";
import { AbsoluteFill } from "remotion";
import { easeInOut, easeOut, prog } from "../../anim";
import { Pane } from "../../components/Inspector";
import type { SceneProps } from "../../episode";
import { alpha, C } from "../../theme";
import { Arrow, Band, Gloss, head, HexLine, Hl, Kicker, mono, Node, Note, OVERLAY, Rail, Show, stageAt, Terminal } from "./kit";
import { PLAIN_REQUEST, RUN_SCRIPT, SECURE_BLOCK, SECURE_HELLO } from "./wire";

// The scene behind each cue id is timed with at("cue"), so a change to the narration moves the picture
// with it. Every byte, header and command on screen is copied from build/ep05/artifacts/lab/.

/** Where the username and password sit in the printable column of the plain request. */
const PLAIN_MARKS: Record<string, [number, number]> = { "000090": [8, 16], "0000a0": [0, 16], "0000b0": [0, 11] };

/** The listener's place on a line: a crimson dot ringed in the colour of whatever it sits on. */
const dot = (x: number, y: number, ring: string): CSSProperties => ({
  position: "absolute",
  left: x - 24,
  top: y - 24,
  width: 48,
  height: 48,
  borderRadius: 24,
  background: C.danger,
  border: `5px solid ${ring}`,
});

// ── 01 / THREE THINGS: three journeys, one listener, a puzzle ─────────────────
const HookScene: React.FC<SceneProps> = ({ t, at }) => {
  const three = at("three");
  const attacker = at("attacker");
  const puzzle = at("puzzle");
  const lanes = [
    { y: 290, mark: "01", word: "login", who: "WEBSITE", did: "you signed in", line: "You logged in to a website.", at: three + 3 },
    { y: 420, mark: "02", word: "transfer", who: "THE BANK", did: "you sent money", line: "You sent money from your bank's app.", at: three + 4.8 },
    { y: 550, mark: "03", word: "file", who: "A CLOUD BUCKET", did: "you opened a shared file", line: "You opened a file someone shared from the cloud.", at: three + 6.9 },
  ];

  return (
    <AbsoluteFill>
      <Kicker style={{ position: "absolute", left: 96, top: 104 }}>THE PROBLEM BEFORE THE MATH</Kicker>

      {/* The network, and the one person listening on it */}
      <div
        style={{
          position: "absolute",
          left: 760,
          top: 176,
          width: 400,
          height: 424,
          background: C.dangerSoft,
          borderRadius: 6,
          opacity: easeOut(prog(t, attacker, 0.5)),
        }}
      />
      <Show t={t} from={attacker + 0.3} style={{ position: "absolute", left: 760, width: 400, top: 192, textAlign: "center" }}>
        <div style={{ ...mono(17, C.muted, 500), letterSpacing: "0.1em" }}>THE NETWORK</div>
        <div style={{ ...mono(20, C.dangerInk, 500), marginTop: 4, letterSpacing: "0.04em" }}>ATTACKER · LISTENING</div>
      </Show>

      {/* Three journeys: you on the left, three places on the right */}
      {lanes.map((lane, i) => {
        const p = easeOut(prog(t, lane.at, 0.7));
        return (
          <Fragment key={lane.word}>
            <Arrow x1={316} x2={1504} y={lane.y} progress={prog(t, lane.at, 0.7)} />
            <div style={{ position: "absolute", left: 316, width: 444, top: lane.y - 40, textAlign: "center", ...mono(20, C.ink, 500), opacity: Math.min(1, p * 1.5) }}>
              {lane.word}
            </div>
            <Show t={t} from={lane.at + 0.6} dist={0} style={{ position: "absolute", inset: 0 }}>
              <Node x={1504} y={lane.y - 42} w={320} title={lane.who} sub={lane.did} />
            </Show>
            <Show t={t} from={attacker + 1 + i * 0.25} dist={0} style={dot(960, lane.y, C.dangerSoft)} />
            <Show t={t} from={puzzle + 0.3 + i * 0.3} dist={6} style={{ position: "absolute", left: 1160, width: 344, top: lane.y - 40, textAlign: "center", ...mono(20, C.dangerInk, 500) }}>
              READABLE?
            </Show>
          </Fragment>
        );
      })}
      <Show t={t} from={three + 0.2} dist={0} style={{ position: "absolute", inset: 0 }}>
        <Node x={96} y={378} w={220} h={84} title="YOU" sub="browser · bank's app" />
      </Show>

      {/* The opening sentence, written out as each thing arrives; the puzzle takes its place */}
      <Show t={t} from={three} out={puzzle} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 664 }}>
        <div style={head(56)}>Three things you probably did this week</div>
        {lanes.map((lane) => (
          <Show key={lane.word} t={t} from={lane.at + 0.5} dist={0} style={{ marginTop: 22 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
              <span style={mono(20, C.muted, 500)}>{lane.mark}</span>
              <span style={{ fontSize: 32, color: C.body }}>{lane.line}</span>
            </div>
          </Show>
        ))}
      </Show>

      <Show t={t} from={puzzle + 0.1} style={{ position: "absolute", left: 96, right: 96, top: 646 }}>
        <div style={head(42)}>Which of the three can the attacker read?</div>
      </Show>
      <Show t={t} from={at("thesis") + 0.7} style={{ position: "absolute", left: 96, right: 96, top: 738 }}>
        <Band label="THE IDEA THIS COURSE STANDS ON" size={32}>
          Every piece of your data is either travelling or sitting still — and which of the two it is decides who can read it.
        </Band>
      </Show>
      <Show t={t} from={at("test") + 0.2} style={{ position: "absolute", left: 96, right: 96, top: 912 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 28, borderTop: `1px solid ${C.line}`, paddingTop: 18 }}>
          <span style={{ ...mono(19, C.accentInk, 500), letterSpacing: "0.08em" }}>TESTED, NOT GUESSED</span>
          <span style={{ fontSize: 26, color: C.body }}>a real login page · a real file store · a listener on the line</span>
        </div>
      </Show>
    </AbsoluteFill>
  );
};
// ── 02 / THE LISTENER: the same login twice, as the wiretap recorded it ───────
const WiretapScene: React.FC<SceneProps> = ({ t, at }) => {
  const secure = at("secure");
  const count = at("count");
  const norm = at("norm");
  const password = at("password");
  const blocks = at("blocks");
  // 0: the plain line · 1: the secure line · 2: the count
  const stage = stageAt(t, [0, secure, count]);
  const pane: CSSProperties = { position: "absolute", left: 96, top: 130, width: 1264, height: 660 };
  const seen = t >= password + 2.1;
  const tally = [
    { file: "wiretap-plain.log", hits: "1", colour: C.danger, at: count + 3.3 },
    { file: "wiretap-secure.log", hits: "0", colour: C.accent, at: count + 5.3 },
  ];

  return (
    <AbsoluteFill>
      {stage === 0 && (
        <Show t={t} from={0} out={secure} style={pane}>
          <Pane title="WIRETAP · PLAIN LINE" meta="YOU → SERVER · 187 BYTES" tone="danger" style={{ height: "100%" }}>
            {PLAIN_REQUEST.map((line, i) => (
              <Show key={line.offset} t={t} from={password + 0.3 + i * 0.1} dist={0}>
                <HexLine line={line} size={26} mark={seen ? PLAIN_MARKS[line.offset] : undefined} />
              </Show>
            ))}
          </Pane>
        </Show>
      )}
      {stage === 1 && (
        <Show t={t} from={secure} out={count} style={pane}>
          <Pane title="WIRETAP · SECURE LINE" meta="YOU → SERVER" tone="accent" style={{ height: "100%" }}>
            <div style={{ ...mono(17, C.muted, 500), letterSpacing: "0.06em", marginBottom: 10 }}>THE HELLO · 301 BYTES · SENT BEFORE ANYTHING IS SCRAMBLED</div>
            {SECURE_HELLO.map((line, i) => (
              <Show key={line.offset} t={t} from={secure + 4.2 + i * 0.1} dist={0}>
                <HexLine line={line} size={26} tone="accent" />
              </Show>
            ))}
            <Show t={t} from={blocks + 5.1} dist={0}>
              <div style={{ ...mono(17, C.accentInk, 500), letterSpacing: "0.06em", marginTop: 26, marginBottom: 10 }}>THE SAME LOGIN · ONE BLOCK OF 209 BYTES</div>
              {SECURE_BLOCK.map((line) => (
                <HexLine key={line.offset} line={line} size={26} tone="accent" />
              ))}
            </Show>
          </Pane>
        </Show>
      )}
      {stage === 2 && (
        <Show t={t} from={count} style={pane}>
          <Pane title="SEARCH THE WHOLE RECORDING FOR THE PASSWORD" meta="grep -c" style={{ height: "100%" }} bodyStyle={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center" }}>
            {tally.map((cell) => (
              <div key={cell.file} style={{ textAlign: "center", opacity: easeOut(prog(t, cell.at, 0.4)) }}>
                <div style={mono(22, C.ink, 500)}>{cell.file}</div>
                <div style={{ fontSize: 190, fontWeight: 600, lineHeight: 1, color: cell.colour, margin: "10px 0 6px" }}>{cell.hits}</div>
                <div style={{ ...mono(18, C.muted), letterSpacing: "0.1em" }}>HITS</div>
              </div>
            ))}
          </Pane>
        </Show>
      )}

      {/* What the listener learned, step by step */}
      <div style={{ position: "absolute", left: 1404, top: 134, width: 420, display: "flex", flexDirection: "column", gap: 30 }}>
        <Show t={t} from={password} out={secure}>
          <Note n="01">A password on its way to a login page — exactly as the network carries it.</Note>
        </Show>
        <Show t={t} from={at("clear")} out={secure}>
          <Note n="02" tone="danger" sub="not a mock-up · a real login, sent through a listener on this machine">
            A username and a password, in plain letters.
          </Note>
        </Show>
        <Show t={t} from={at("takeover")} out={secure}>
          <Note n="03" tone="danger" sub="the server's answer:  signed in as asha">
            Anyone who can read that can sign in as you, and read whatever your account can read.
          </Note>
        </Show>
        <Show t={t} from={secure} out={count}>
          <Note n="04">Same password, same listener — this time over the secure version of the address.</Note>
        </Show>
        <Show t={t} from={blocks} out={count}>
          <Note n="05">A brief hello — then blocks of bytes. A byte is one of the small units a network carries.</Note>
        </Show>
        <Show t={t} from={blocks + 7.7} out={count}>
          <Note n="06">They say nothing at all.</Note>
        </Show>
        <Show t={t} from={count} out={norm}>
          <Note n="07">Searched: the whole recording, both lines.</Note>
        </Show>
        <Show t={t} from={norm}>
          <Note n="08" sub={"Chrome, May 2023 · over 95% of page loads on Windows\nwere on secure connections"}>
            The secure version is now the norm.
          </Note>
        </Show>
      </div>

      <Show t={t} from={at("file") + 0.2} style={{ position: "absolute", left: 96, right: 96, top: 826 }}>
        <Band label="AND THE FILE IN THE CLOUD?" size={30}>
          The secure address protects its journey too. But a file spends most of its life sitting still — a different kind of exposure.
        </Band>
      </Show>
    </AbsoluteFill>
  );
};

// ── 03 / TWO STATES: in the mailbag or in the drawer, then the real thing ─────
const StatesScene: React.FC<SceneProps> = ({ t, at }) => {
  const journey = at("journey");
  const transfer = at("transfer");
  const cloud = at("cloud");
  const places = at("places");
  const server = at("server");
  const travelling = 405 + Math.sin(t * 1.5) * 300; // the letter, on its way
  const frame: CSSProperties = { position: "absolute", top: 290, width: 810, height: 520, border: `1.5px solid ${C.line}`, borderRadius: 6, background: C.surface };
  const caption: CSSProperties = { position: "absolute", left: 28, top: 22, ...mono(18, C.muted, 500), letterSpacing: "0.08em" };
  // The envelope: a rectangle with its flap, drawn the way the lock on the series plate is.
  const envelope = (x: number, y: number) => (
    <>
      <rect x={x} y={y} width={48} height={36} rx={3} fill={C.surface} stroke={C.accent} strokeWidth={2.5} />
      <line x1={x} y1={y} x2={x + 24} y2={y + 20} stroke={C.accent} strokeWidth={2} />
      <line x1={x + 48} y1={y} x2={x + 24} y2={y + 20} stroke={C.accent} strokeWidth={2} />
    </>
  );
  const rows = [
    { y: 350, from: "YOUR DEVICE", to: "WEBSITE", transit: "the login, on its way", rest: "a record of you, on the website's server", transitAt: journey + 1.5, restAt: at("stored") + 3 },
    { y: 560, from: "YOUR APP", to: "THE BANK", transit: "the transfer", rest: "in the bank's records", transitAt: transfer + 2.3, restAt: transfer + 4.9 },
    { y: 770, from: "A CLOUD BUCKET", to: "YOUR DEVICE", transit: "the file, each time you open it", rest: "in the bucket, until you open it", transitAt: cloud + 6, restAt: cloud + 0.9 },
  ];
  // The attacker's place, marked once the narration names it: on the path, then inside the store.
  const inStore = easeOut(prog(t, places + 7.3, 0.3));

  return (
    <AbsoluteFill>
      {/* The analogy */}
      <Show t={t} from={0} out={journey} style={{ position: "absolute", inset: 0 }}>
        <Kicker style={{ position: "absolute", left: 96, top: 104 }}>TWO SITUATIONS</Kicker>
        <div style={{ position: "absolute", left: 96, top: 146, width: 1560, ...head() }}>
          Think of a secret as a letter: at any moment
          <br />
          it is either in the mailbag, or in the drawer.
        </div>
        <div style={{ ...frame, left: 96 }}>
          <div style={caption}>IN THE MAILBAG</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 316, height: 1.5, background: C.lineSoft }} />
          <svg width={810} height={520} style={OVERLAY}>
            <line x1={60} y1={150} x2={750} y2={150} stroke={C.line} strokeWidth={2} />
            {envelope(travelling - 24, 132)}
          </svg>
          <Show t={t} from={at("transit") + 4.9} dist={0} style={{ position: "absolute", left: 28, top: 332, width: 754 }}>
            <div style={mono(26, C.accentInk, 500)}>DATA IN TRANSIT</div>
            <div style={{ fontSize: 27, lineHeight: 1.35, color: C.body, marginTop: 8 }}>moving — from your laptop to the bank,<br />from your phone to a website</div>
          </Show>
        </div>
        <div style={{ ...frame, left: 1014 }}>
          <div style={caption}>IN THE DRAWER</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 316, height: 1.5, background: C.lineSoft }} />
          <svg width={810} height={520} style={OVERLAY}>
            <rect x={270} y={84} width={270} height={150} rx={4} fill="none" stroke={C.ink} strokeWidth={2} />
            <line x1={370} y1={106} x2={440} y2={106} stroke={C.ink} strokeWidth={2} />
            {envelope(381, 140)}
          </svg>
          <Show t={t} from={at("rest") + 5.1} dist={0} style={{ position: "absolute", left: 28, top: 332, width: 754 }}>
            <div style={mono(26, C.ink, 500)}>DATA AT REST</div>
            <div style={{ fontSize: 27, lineHeight: 1.35, color: C.body, marginTop: 8 }}>
              waiting — on the bank's <Hl t={t} from={server + 0.2}>server</Hl>, in a <Hl t={t} from={at("bucket") + 0.2}>cloud bucket</Hl>,<br />or on your own disk
            </div>
          </Show>
        </div>
        <div style={{ position: "absolute", left: 96, right: 96, top: 850 }}>
          <Show t={t} from={server + 3.8}>
            <Gloss term="server">a computer somewhere else that holds a page, or your data</Gloss>
          </Show>
          <Show t={t} from={at("bucket") + 0.3}>
            <Gloss term="cloud bucket">a folder that is stored on a company's machines instead of on yours</Gloss>
          </Show>
        </div>
      </Show>
      {/* The real thing */}
      <Show t={t} from={journey} style={{ position: "absolute", inset: 0 }}>
        <Kicker style={{ position: "absolute", left: 96, top: 104 }}>THE SAME THREE THINGS, IN TWO STATES</Kicker>
        <div style={{ position: "absolute", left: 416, width: 674, top: 150, textAlign: "center", ...mono(22, C.accentInk, 500), letterSpacing: "0.06em" }}>
          IN TRANSIT · MOVING
        </div>
        <div style={{ position: "absolute", left: 1330, width: 494, top: 150, textAlign: "center", ...mono(22, C.ink, 500), letterSpacing: "0.06em" }}>
          AT REST · WAITING
        </div>
        <div style={{ position: "absolute", left: 96, right: 96, top: 198, height: 1.5, background: C.line }} />
        {rows.map((row) => {
          const started = t >= Math.min(row.transitAt, row.restAt);
          return (
            <Fragment key={row.y}>
              <Node x={96} y={row.y - 38} w={280} title={row.from} faded={!started} />
              <Arrow x1={416} x2={1070} y={row.y} progress={prog(t, row.transitAt, 0.7)} colour={C.accent} />
              <Show t={t} from={row.transitAt + 0.6} dist={4} style={{ position: "absolute", left: 416, width: 654, top: row.y - 46, textAlign: "center", ...mono(20, C.accentInk, 500) }}>
                {row.transit}
              </Show>
              <Node x={1110} y={row.y - 38} w={160} title={row.to} faded={!started} />
              {t >= row.restAt && (
                <Node x={1310} y={row.y - 38} w={514} title={row.rest} style={row === rows[2] ? { paddingLeft: 20 + 58 * inStore } : undefined} />
              )}
            </Fragment>
          );
        })}
        <Show t={t} from={places + 6.6} dist={0} style={dot(760, 350, C.accent)} />
        <Show t={t} from={places + 6.6} style={{ position: "absolute", left: 416, width: 674, top: 384, textAlign: "center", ...mono(19, C.dangerInk, 500) }}>
          THE ATTACKER · ON THE PATH
        </Show>
        <Show t={t} from={places + 7.3} dist={0} style={{ ...dot(1342, 770, C.surface), opacity: inStore }} />
        <Show t={t} from={places + 7.3} style={{ position: "absolute", left: 1310, width: 514, top: 820, textAlign: "center", ...mono(19, C.dangerInk, 500) }}>
          THE ATTACKER · INSIDE THE STORE
        </Show>
        <Show t={t} from={places + 0.2} style={{ position: "absolute", left: 96, right: 96, top: 872 }}>
          <Band label="TWO STATES, TWO PROTECTIONS" tone="danger" size={32}>
            The attacker is standing in a different place: on the path for one, inside the store for the other.
          </Band>
        </Show>
      </Show>
    </AbsoluteFill>
  );
};

// ── 04 / WHO CAN READ IT: the rule, the right question, the threat model ──────
const ThreatScene: React.FC<SceneProps> = ({ t, at }) => {
  const rule = at("rule");
  const question = at("question");
  const path = at("path");
  const name = at("name");
  const nist = at("nist");
  const table = at("table");
  const rows = [
    { at: path + 1.9, y: 368, data: "the login", transit: true, who: "Everyone on the path: the café's router, your internet provider, whoever owns the wires." },
    { at: at("open-bucket") + 0.5, y: 508, data: "the file", transit: false, who: "Whoever can walk up to the bucket and ask. Sometimes, that is anyone at all." },
    { at: at("bank") + 0.5, y: 648, data: "the bank's records", transit: false, who: "The bank's own staff and systems — plus anyone who has broken in." },
  ];
  const columns = ["THE DATA", "STATE", "WHO CAN READ IT"];

  return (
    <AbsoluteFill>
      {/* The rule, as the law writes it */}
      <Show t={t} from={0} out={question} style={{ position: "absolute", inset: 0 }}>
        <Kicker style={{ position: "absolute", left: 96, top: 104 }}>THE RULE</Kicker>
        <div style={{ position: "absolute", left: 96, top: 146, ...head() }}>The law writes it down.</div>
        <div style={{ position: "absolute", left: 96, top: 214, fontSize: 27, color: C.body }}>
          What American financial institutions must do for their customers' information.
        </div>
        <div style={{ position: "absolute", left: 96, right: 96, top: 290 }}>
          <Pane title="16 CFR § 314.4 · STANDARDS FOR SAFEGUARDING CUSTOMER INFORMATION" meta="eCFR · TITLE 16" tone="accent">
            <div style={{ fontSize: 64, fontWeight: 500, lineHeight: 1.25, color: C.ink, maxWidth: 1580 }}>
              “Protect by encryption all customer information held or transmitted by you both{" "}
              <Hl t={t} from={rule + 0.2}>in transit over external networks</Hl> and <Hl t={t} from={rule + 3.1}>at rest</Hl>.”
            </div>
            <div style={{ ...mono(19, C.muted), marginTop: 18 }}>— 16 CFR § 314.4(c)(3)</div>
          </Pane>
        </div>
        <div style={{ position: "absolute", left: 96, right: 96, top: 720 }}>
          <Show t={t} from={at("named") + 0.3}>
            <Gloss term="encryption">the tool that does the protecting — the next episode</Gloss>
          </Show>
          <Show t={t} from={at("named") + 5.3}>
            <Gloss term="cryptography">the whole field of protections like it — the name of this course</Gloss>
          </Show>
        </div>
      </Show>

      {/* The right question */}
      <Show t={t} from={question} out={path} style={{ position: "absolute", left: 96, right: 96, top: 380 }}>
        <div style={{ position: "relative", display: "inline-block", fontSize: 60, fontWeight: 500, lineHeight: 1.2, color: C.muted }}>
          Is this data secure?
          <div style={{ position: "absolute", left: 0, top: "50%", height: 4, width: `${easeOut(prog(t, question + 3.8, 0.4)) * 100}%`, background: C.muted }} />
        </div>
        <Show t={t} from={question + 4.2} dist={16}>
          <div style={{ fontSize: 80, fontWeight: 600, lineHeight: 1.12, letterSpacing: "-0.025em", color: C.ink, marginTop: 28 }}>
            Who could read this —<br />
            and where are they standing?
          </div>
        </Show>
      </Show>

      {/* Answered for each thing: the threat model */}
      <Show t={t} from={path} style={{ position: "absolute", inset: 0 }}>
        <Show t={t} from={path} out={nist} dist={0} style={{ position: "absolute", left: 96, top: 104 }}>
          <div style={{ ...mono(22, C.muted), textDecoration: "line-through" }}>is this data secure?</div>
          <div style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.02em", color: C.ink, marginTop: 10 }}>
            Who could read this — and where are they standing?
          </div>
        </Show>
        <Show t={t} from={nist} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 96 }}>
          <div style={{ ...mono(17, C.muted, 500), letterSpacing: "0.06em" }}>NIST CSRC GLOSSARY · THREAT MODELING · FROM NIST SP 800-53 REV. 5</div>
          <div style={{ fontSize: 31, fontWeight: 500, lineHeight: 1.32, color: C.ink, marginTop: 10, maxWidth: 1660 }}>
            “A form of risk assessment that models aspects of the attack and defense sides of a logical entity, such as{" "}
            <Hl t={t} from={at("first") + 3}>a piece of data</Hl>, an application, a host, a system, or an environment.”
          </div>
        </Show>
        <Show t={t} from={name + 0.2} style={{ position: "absolute", left: 96, top: 244, display: "flex", alignItems: "baseline", gap: 24 }}>
          <span style={mono(26, C.accentInk, 500)}>THREAT MODEL</span>
          <span style={{ fontSize: 27, color: C.body }}>a description like this: what you are protecting, and who can reach it</span>
        </Show>
        <div style={{ position: "absolute", left: 96, right: 96, top: 330, display: "grid", gridTemplateColumns: "380px 300px 1fr" }}>
          {columns.map((column, i) => (
            <div key={column} style={{ ...mono(18, i === 2 && t >= table + 7 ? C.accentInk : C.muted, 500), letterSpacing: "0.06em" }}>
              {t >= table + 7 && <span style={{ color: C.accent }}>{i + 1}  </span>}
              {column}
            </div>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.data} style={{ position: "absolute", left: 96, right: 96, top: row.y, height: 140, borderTop: `1.5px solid ${C.line}` }}>
            <Show t={t} from={row.at} style={{ display: "flex", height: "100%", alignItems: "center" }}>
              <div style={{ width: 380, fontSize: 34, fontWeight: 600, color: C.ink }}>{row.data}</div>
              <div style={{ width: 300, ...mono(22, row.transit ? C.accentInk : C.ink, 500) }}>{row.transit ? "IN TRANSIT" : "AT REST"}</div>
              <div style={{ flex: 1, fontSize: 28, lineHeight: 1.35, color: C.body }}>{row.who}</div>
            </Show>
          </div>
        ))}
        <Show t={t} from={table + 0.2} style={{ position: "absolute", left: 96, right: 96, top: 840 }}>
          <Band label="NO MATH YET — THE MATH IS IN THE LOCK, LATER" size={32}>
            A threat model is a description: the data, its state, and who can read it.
          </Band>
        </Show>
      </Show>
    </AbsoluteFill>
  );
};

// ── 05 / IN TRANSIT: the address, the tool, the standard, the two clues ───────
const TransitScene: React.FC<SceneProps> = ({ t, at }) => {
  const address = at("address");
  const tls = at("tls");
  const rfc = at("rfc");
  const designed = at("designed");
  const mark = at("mark");
  const icon = at("icon");
  const meaning = at("meaning");
  const header = at("header");
  const hsts = at("hsts");
  const moved = at("moved");
  // Which clue is being established: −1 before the first word.
  const current = stageAt(t, [address, tls, rfc, mark, header]);
  // The browser's mark: the lock until the announcement, then the settings icon drawn in its place.
  const tuned = easeOut(prog(t, icon + 5.1, 0.4));

  return (
    <AbsoluteFill>
      <Rail
        items={["THE ADDRESS", "THE TOOL: TLS", "THE STANDARD", "THE BROWSER'S MARK", "THE SITE'S OWN LINE"]}
        current={current}
        style={{ position: "absolute", left: 96, top: 112, flexDirection: "row", gap: 80 }}
      />
      <div style={{ position: "absolute", left: 96, right: 96, top: 158, height: 1.5, background: C.line }} />

      {/* The address, and the tool behind the extra letter */}
      <Show t={t} from={0} out={rfc} style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 96, top: 385, width: 904 }}>
          <div style={{ ...mono(18, C.muted, 500), letterSpacing: "0.08em" }}>THE ADDRESS · A REAL LOGIN PAGE</div>
          <div style={{ ...mono(48, C.accentInk, 500), marginTop: 26, opacity: 0.4 + 0.6 * easeOut(prog(t, address + 6, 0.4)) }}>
            http<span style={{ background: C.accentTint, borderRadius: 3 }}>s</span>://github.com/login
          </div>
          <Show t={t} from={address + 8.8} dist={0}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 40, marginTop: 22 }}>
              <span style={mono(48, C.muted)}>http://github.com/login</span>
              <span style={{ fontSize: 26, color: C.muted }}>the plain address</span>
            </div>
          </Show>
          <Show t={t} from={0.3} style={{ marginTop: 44 }}>
            <div style={{ fontSize: 30, lineHeight: 1.4, color: C.body, width: 860 }}>
              A name you have typed a thousand times — the same address, with one letter more.
            </div>
          </Show>
        </div>
        {/* The two parties, waiting; the tool between them is drawn when it is named */}
        <div style={{ position: "absolute", left: 1064, top: 385, width: 760, height: 600, opacity: 0.4 + 0.6 * easeOut(prog(t, tls, 0.4)) }}>
          <Node x={20} y={0} w={220} h={64} title="BROWSER" />
          <Node x={520} y={0} w={220} h={64} title="WEBSITE" />
          <div style={{ position: "absolute", left: 129, top: 64, width: 2, height: 322, background: C.lineSoft }} />
          <div style={{ position: "absolute", left: 629, top: 64, width: 2, height: 322, background: C.lineSoft }} />
          <Show t={t} from={tls} dist={0} style={{ position: "absolute", inset: 0 }}>
            <Arrow x1={142} x2={618} y={170} progress={prog(t, tls + 0.5, 0.6)} />
            <div style={{ position: "absolute", left: 142, width: 476, top: 126, textAlign: "center", ...mono(20, C.ink, 500) }}>a brief hello</div>
            <div style={{ position: "absolute", left: 142, width: 476, top: 180, textAlign: "center", fontSize: 20, color: C.muted }}>
              sent before anything is scrambled
            </div>
            <Arrow x1={142} x2={618} y={290} progress={prog(t, tls + 2.8, 0.6)} colour={C.accent} width={8} />
            <Arrow x1={618} x2={142} y={360} progress={prog(t, tls + 4, 0.6)} colour={C.accent} width={8} />
          </Show>
          <Show t={t} from={tls + 4.9} style={{ position: "absolute", left: 142, width: 476, top: 238, textAlign: "center", ...mono(20, C.accentInk, 500) }}>
            everything after it travels scrambled
          </Show>
          <Show t={t} from={tls + 7.7} style={{ position: "absolute", left: 20, width: 720, top: 440 }}>
            <div style={mono(26, C.accentInk, 500)}>TLS</div>
            <div style={{ fontSize: 26, lineHeight: 1.4, color: C.body, marginTop: 6 }}>the tool that does it — Episode 16 shows how it works</div>
          </Show>
        </div>
      </Show>
      {/* The standard's own statement of purpose */}
      <Show t={t} from={rfc} out={mark} style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 96, right: 96, top: 300 }}>
          <Pane title="RFC 8446 · THE TRANSPORT LAYER SECURITY (TLS) PROTOCOL VERSION 1.3" meta="IETF · AUGUST 2018" tone="accent">
            <div style={{ fontSize: 44, fontWeight: 500, lineHeight: 1.32, color: C.ink, maxWidth: 1600 }}>
              “TLS allows client/server applications to communicate over the Internet in a way that is designed to prevent{" "}
              <Hl t={t} from={rfc + 9.8}>eavesdropping</Hl>, <Hl t={t} from={rfc + 10.7}>tampering</Hl>, and{" "}
              <Hl t={t} from={rfc + 11.6}>message forgery</Hl>.”
            </div>
            <div style={{ ...mono(19, C.muted), marginTop: 18 }}>Abstract — the standard's own statement of purpose</div>
          </Pane>
        </div>
        <Show t={t} from={designed + 0.2} style={{ position: "absolute", left: 96, right: 96, top: 670 }}>
          <Band label="DESIGNED TO" size={36}>
            No protection is a promise. It is an engineering answer to a specific threat — here, the threat is someone listening on the path.
          </Band>
        </Show>
      </Show>

      {/* The browser's mark, in the browser maker's own words */}
      <Show t={t} from={mark} out={header} style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 96, top: 290, width: 760 }}>
          <Pane title="THE ADDRESS, AND THE BROWSER'S MARK" meta="CHROME">
            <div style={{ minHeight: 470, paddingTop: 72 }}>
              <Show t={t} from={mark + 3.7} dist={0}>
                <div style={{ display: "flex", alignItems: "center", gap: 24, minHeight: 74 }}>
                  <svg width={64} height={74} viewBox="0 0 52 60" style={{ flexShrink: 0 }}>
                    <g style={{ opacity: 1 - tuned }}>
                      <path d="M14 28 V20 a12 12 0 0 1 24 0 V28" fill="none" stroke={C.accent} strokeWidth={3} />
                      <rect x={8} y={28} width={36} height={26} rx={3} fill="none" stroke={C.accent} strokeWidth={3} />
                      <circle cx={26} cy={39} r={4} fill="none" stroke={C.accent} strokeWidth={2.5} />
                      <line x1={26} y1={43} x2={26} y2={48} stroke={C.accent} strokeWidth={2.5} />
                    </g>
                    <g style={{ opacity: tuned }}>
                      <line x1={6} y1={20} x2={46} y2={20} stroke={C.accent} strokeWidth={3} />
                      <circle cx={32} cy={20} r={6} fill={C.canvas} stroke={C.accent} strokeWidth={3} />
                      <line x1={6} y1={42} x2={46} y2={42} stroke={C.accent} strokeWidth={3} />
                      <circle cx={18} cy={42} r={6} fill={C.canvas} stroke={C.accent} strokeWidth={3} />
                    </g>
                  </svg>
                  <div style={mono(38, C.accentInk, 500)}>
                    http<span style={{ background: C.accentTint, borderRadius: 3 }}>s</span>://github.com/login
                  </div>
                </div>
              </Show>
              <Show t={t} from={mark + 6.5} style={{ marginTop: 30 }}>
                <div style={{ fontSize: 28, lineHeight: 1.4, color: C.body }}>The browser marks the connection as secure.</div>
              </Show>
              <Show t={t} from={icon + 0.2} style={{ marginTop: 26 }}>
                <div style={{ fontSize: 28, lineHeight: 1.4, color: C.body }}>Chrome used to draw a small lock there.</div>
              </Show>
              <Show t={t} from={icon + 5.1} style={{ marginTop: 26 }}>
                <div style={{ fontSize: 28, lineHeight: 1.4, color: C.body }}>
                  Announced May 2023: a settings icon instead — a secure connection should be the normal state.
                </div>
              </Show>
            </div>
          </Pane>
        </div>
        <div style={{ position: "absolute", left: 920, top: 290, width: 904 }}>
          <Pane title="AN UPDATE ON THE LOCK ICON" meta="CHROMIUM BLOG · 2 MAY 2023">
            <div style={{ minHeight: 470, paddingTop: 64 }}>
              <div style={{ fontSize: 38, lineHeight: 1.42, color: C.ink }}>
                <Show t={t} from={mark + 5.3} out={icon + 3} dist={0}>
                  “The lock icon is meant to indicate that the network connection is a secure channel between the browser and site and that the
                  network connection cannot be tampered with or eavesdropped on by third parties.”
                </Show>
                <Show t={t} from={icon + 3} out={meaning + 3.3} dist={0}>
                  “we will be replacing the lock icon in Chrome with a variant of the tune icon” … “to emphasize that security should be the
                  default state”
                </Show>
                <Show t={t} from={meaning + 3.3} dist={0}>
                  “The lock icon is meant to indicate that the network connection is a{" "}
                  <Hl t={t} from={meaning + 4.2}>secure channel between the browser and site</Hl> and that the network connection{" "}
                  <Hl t={t} from={meaning + 7.4}>cannot be tampered with or eavesdropped on by third parties</Hl>.”
                </Show>
              </div>
            </div>
          </Pane>
        </div>
      </Show>
      {/* The site's own line, and what happens over the plain address */}
      <Show t={t} from={header} style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 96, right: 96, top: 206 }}>
          <Pane title="TERMINAL · A REAL LOGIN PAGE, ASKED FOR ITS RULES" meta="RECORDED 11 DEC 2026">
            <div style={{ minHeight: 350 }}>
              <Terminal
                t={t}
                size={26}
                lines={[
                  { at: header + 4, kind: "cmd", text: 'curl -sI https://github.com/login | grep -i -E "^(HTTP|strict-transport-security|server:)"' },
                  { at: header + 4.9, kind: "out", text: "HTTP/2 200" },
                  { at: header + 5.3, kind: "out", text: "strict-transport-security: max-age=31536000; includeSubDomains; preload", tone: "accent" },
                  { at: header + 5.8, kind: "out", text: "server: github.com" },
                  { at: moved + 5.6, kind: "note", text: "and over the plain address:" },
                  { at: moved + 6, kind: "cmd", text: 'curl -sI http://github.com/login | grep -i -E "^(HTTP|location)"' },
                  { at: moved + 7.2, kind: "out", text: "HTTP/1.1 301 Moved Permanently", tone: "accent" },
                  { at: moved + 7.7, kind: "out", text: "Location: https://github.com/login" },
                ]}
              />
            </div>
          </Pane>
        </div>
        <div style={{ position: "absolute", left: 96, top: 692, width: 1728, display: "flex", flexDirection: "column", gap: 28 }}>
          <Show t={t} from={hsts + 0.2}>
            <Note n="01" sub="the site telling browsers how to reach it">
              <span style={mono(26, C.ink)}>strict-transport-security</span>
            </Note>
          </Show>
          <Show t={t} from={hsts + 4.2}>
            <Note n="02" tone="accent">max-age=31536000 — the secure version only, for the next year</Note>
          </Show>
          <Show t={t} from={hsts + 8.1}>
            <Note n="03" tone="accent">includeSubDomains; preload — and no way to be talked out of it</Note>
          </Show>
          <Show t={t} from={moved + 7.4}>
            <Note n="04" tone="accent">301 Moved Permanently — the new address is the secure one</Note>
          </Show>
        </div>
      </Show>
    </AbsoluteFill>
  );
};

// ── 06 / AT REST: the public bucket, the default, the inside, the answer ──────
const RestScene: React.FC<SceneProps> = ({ t, at }) => {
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
  const current = stageAt(t, [0, request, defaults, inside, how, verdict]);
  const stage: CSSProperties = { position: "absolute", left: 620, top: 130, width: 1204 };
  const answerRows = [
    { at: verdict + 6.5, thing: "LOGIN", how: "over the secure address", read: "UNREADABLE", colour: C.accent },
    { at: verdict + 7.7, thing: "TRANSFER", how: "sent the same way", read: "UNREADABLE", colour: C.accent },
    { at: file + 0.2, thing: "FILE", how: "at rest, in a public place", read: "READABLE", colour: C.danger },
  ];
  const quote: CSSProperties = { fontSize: 40, fontWeight: 500, lineHeight: 1.36, color: C.ink };

  return (
    <AbsoluteFill>
      <Rail
        items={["NO SINGLE MARK", "THE PUBLIC BUCKET", "THE DEFAULT", "THE INSIDE", "WHAT PROTECTS IT", "THE ANSWER"]}
        current={current}
        style={{ position: "absolute", left: 96, top: 150 }}
      />
      <div style={{ position: "absolute", left: 560, top: 130, width: 1.5, height: 830, background: C.line }} />

      {/* No single mark for stored data */}
      <Show t={t} from={0} out={request} dist={0} style={{ ...stage, top: 190 }}>
        <div style={head(52)}>Here there is no single mark.</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, marginTop: 50 }}>
          <div style={{ opacity: easeOut(prog(t, at("nomark") + 4, 0.4)) }}>
            <Pane title="IN TRANSIT" tone="accent" bodyStyle={{ minHeight: 400, display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.25, color: C.ink }}>
                One mark: the address that starts with <span style={mono(40, C.accentInk, 500)}>https</span>.
              </div>
            </Pane>
          </div>
          <div style={{ opacity: easeOut(prog(t, at("nomark") + 6.3, 0.4)) }}>
            <Pane title="AT REST" bodyStyle={{ minHeight: 400, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
              <div style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.25, color: C.ink }}>No single mark.</div>
              <div style={{ fontSize: 34, lineHeight: 1.35, color: C.body }}>It depends on where it sits — and on how that place is set up.</div>
            </Pane>
          </div>
        </div>
      </Show>
      {/* The public bucket */}
      <Show t={t} from={request} out={defaults} style={{ ...stage, top: 150 }}>
        <Pane title="TERMINAL · A FILE IN A PUBLIC BUCKET" meta="NO ACCOUNT · NO PASSWORD">
          <Terminal
            t={t}
            size={26}
            lines={[
              { at: request + 1.9, kind: "cmd", text: "curl -sI https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz" },
              { at: answer + 0.5, kind: "out", text: "HTTP/1.1 200 OK", tone: "accent" },
              { at: answer + 0.9, kind: "out", text: "Server: AmazonS3" },
              { at: answer + 1.4, kind: "out", text: "Content-Length: 1557161267" },
            ]}
          />
        </Pane>
        <div style={{ display: "flex", flexDirection: "column", gap: 36, marginTop: 48 }}>
          <Show t={t} from={request + 0.3}>
            <Note n="01">A request for a file, sent with no account, no password — nothing.</Note>
          </Show>
          <Show t={t} from={answer + 0.7}>
            <Note n="02" tone="accent">200 — the server's way of saying: here it is.</Note>
          </Show>
          <Show t={t} from={answer + 5.8}>
            <Note n="03" tone="accent">1,557,161,267 bytes: about one and a half gigabytes.</Note>
          </Show>
        </div>
        <Show t={t} from={isPublic + 0.3} style={{ marginTop: 40 }}>
          <Band label="NOTHING IS WRONG WITH THIS BUCKET" size={30}>
            It is a public file that anyone is allowed to fetch. The point is what the server asked for before answering: nothing.
          </Band>
        </Show>
      </Show>

      {/* The default, in the operator's own words */}
      <Show t={t} from={defaults} out={inside} style={{ ...stage, top: 390 - 130 * easeInOut(prog(t, april + 1.6, 0.5)) }}>
        <Pane title="BLOCKING PUBLIC ACCESS TO YOUR AMAZON S3 STORAGE" meta="AMAZON S3 USER GUIDE">
          <div style={quote}>
            “By default, new buckets, access points, and objects <Hl t={t} from={defaults + 5.1}>don't allow public access</Hl>. However,{" "}
            <Hl t={t} from={defaults + 8.8}>users can modify bucket policies, access point policies, or object permissions to allow public access</Hl>.”
          </div>
        </Pane>
        <Show t={t} from={april + 1.6} style={{ marginTop: 32 }}>
          <Pane title="AMAZON S3 SECURITY CHANGES ARE COMING IN APRIL OF 2023" meta="AWS NEWS BLOG · UPDATED 27 APR 2023" tone="accent">
            <div style={quote}>
              “Amazon S3 now automatically enables S3 Block Public Access and disables S3 access control lists (ACLs) for{" "}
              <Hl t={t} from={april + 5.3}>all new S3 buckets in all AWS Regions</Hl>.”
            </div>
          </Pane>
        </Show>
      </Show>

      {/* The inside belongs in the threat model */}
      <Show t={t} from={inside} out={how} style={{ position: "absolute", left: 620, top: 150, width: 1204, height: 760 }}>
        <Node x={0} y={230} w={330} h={110} title="THE ATTACKER" sub="on the network" tone="danger" />
        <Show t={t} from={inside + 5.1} dist={0}>
          <Arrow x1={350} x2={470} y={285} progress={1} colour={C.danger} dashed />
          <div style={{ position: "absolute", left: 490, top: 60, width: 714, height: 450, border: `2px solid ${C.ink}`, borderRadius: 6, background: C.surface }}>
            <div style={{ position: "absolute", left: 28, top: 22, ...mono(18, C.muted, 500), letterSpacing: "0.08em" }}>WHERE THE DATA SLEEPS</div>
            {["the people who work there", "the settings of that place", "the systems that hold it"].map((row, i) => (
              <div key={row} style={{ position: "absolute", left: 28, top: 92 + i * 110, fontSize: 34, fontWeight: 500, color: C.ink }}>{row}</div>
            ))}
          </div>
        </Show>
        <Show t={t} from={inside + 0.2} style={{ position: "absolute", left: 0, top: 600, width: 1204 }}>
          <Band label="FOR DATA AT REST" tone="danger" size={32}>
            The threat model has to include the inside — the people and the settings where the data sleeps, not only the attacker on the network.
          </Band>
        </Show>
      </Show>

      {/* What protects it */}
      <Show t={t} from={how} out={verdict} style={{ ...stage, top: 260 }}>
        <Show t={t} from={how + 3.7}>
          <Kicker>WHAT PROTECTS IT</Kicker>
          <div style={{ ...head(60), marginTop: 18 }}>The same idea as in transit: stored in a form that is unreadable without a secret.</div>
          <div style={{ ...mono(22, C.accentInk, 500), letterSpacing: "0.04em", marginTop: 28 }}>THE NEXT EPISODE SHOWS HOW</div>
        </Show>
        <Show t={t} from={laptop + 0.2} style={{ marginTop: 64 }}>
          <div style={head(52)}>
            Your laptop counts too:
            <br />a file on your disk is data at rest.
          </div>
          <Show t={t} from={laptop + 5.6} style={{ marginTop: 18 }}>
            <div style={{ fontSize: 30, lineHeight: 1.4, color: C.body }}>Anyone who gets the disk can read it, unless it is protected.</div>
          </Show>
          <Show t={t} from={laptop + 10} style={{ marginTop: 24 }}>
            <div style={{ ...mono(22, C.accentInk, 500), letterSpacing: "0.04em" }}>EPISODE 19 SHOWS WHERE THE PROTECTION LIVES</div>
          </Show>
        </Show>
      </Show>

      {/* Back to the puzzle */}
      <Show t={t} from={verdict} style={stage}>
        <Kicker>BACK TO THE PUZZLE</Kicker>
        <div style={{ ...head(), marginTop: 12 }}>Which of the three can the attacker read?</div>
        <div style={{ marginTop: 40 }}>
          {answerRows.map((row) => {
            const lit = row.read === "READABLE" ? easeOut(prog(t, file + 2.3, 0.4)) : 0;
            return (
              <Show key={row.thing} t={t} from={row.at} dist={0} style={{ background: alpha(C.dangerTint, lit), borderRadius: 6 }}>
                <div style={{ display: "grid", gridTemplateColumns: "300px 1fr 340px", alignItems: "center", minHeight: 136, borderTop: `1.5px solid ${C.line}` }}>
                  <div style={{ fontSize: 36, fontWeight: 600, color: C.ink }}>{row.thing}</div>
                  <div style={{ fontSize: 30, color: C.body }}>{row.how}</div>
                  <div style={{ ...mono(30, row.colour, 500) }}>{row.read}</div>
                </div>
              </Show>
            );
          })}
        </div>
      </Show>
    </AbsoluteFill>
  );
};

// ── 07 / RUN IT YOURSELF: the whole experiment, in one script ─────────────────
const ProofScene: React.FC<SceneProps> = ({ t, at }) => {
  const s1 = at("step-one");
  const s2 = at("step-two");
  const s3 = at("step-three");
  const s4 = at("step-four");
  const s5 = at("step-five");
  const s6 = at("step-six");
  const read = at("read");
  const nothing = at("nothing");
  const year = at("year");
  // −1 while the repository is being named.
  const step = stageAt(t, [s1, s2, s3, s4, s5, s6]);
  // The last three lines of the plain request, as the relay printed them (its final 35 bytes are the login).
  const tail = PLAIN_REQUEST.slice(9);
  const printable = (lines: typeof tail, marked: boolean) => (
    <div>
      {lines.map((line) => {
        const [from, to] = (marked ? PLAIN_MARKS[line.offset] : undefined) ?? [0, 0];
        return (
          <div key={line.offset} style={{ ...mono(26, C.body), lineHeight: 1.65 }}>
            <span style={{ color: C.muted }}>{line.offset}  {line.text.slice(0, from)}</span>
            {to > from && <span style={{ background: C.dangerTint, color: C.dangerInk, fontWeight: 500 }}>{line.text.slice(from, to)}</span>}
            <span style={{ color: C.muted }}>{line.text.slice(to)}</span>
          </div>
        );
      })}
    </div>
  );
  const aside = (lines: string[], colour: string = C.body) => (
    <div style={{ ...mono(21, colour), lineHeight: 1.7 }}>{lines.join("\n")}</div>
  );

  return (
    <AbsoluteFill>
      {/* The experiment's own script, open at its first lines */}
      <Show t={t} from={0} out={s1} dist={0} style={{ position: "absolute", left: 96, top: 130, width: 1204 }}>
        <Pane title="build/ep05/artifacts/lab/run.sh" meta="THE WHOLE EXPERIMENT">
          <div style={{ ...mono(18.6, C.body), whiteSpace: "pre-wrap", lineHeight: 1.85 }}>
            {RUN_SCRIPT.map((line, i) => (
              <div key={i} style={{ color: line.startsWith("#") ? (i === 0 ? C.ink : C.muted) : C.body }}>{line || " "}</div>
            ))}
          </div>
        </Pane>
      </Show>
      <Show t={t} from={s1} dist={0} style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 96, top: 130, width: 1204 }}>
        <Pane title="TERMINAL · run.sh" meta="RECORDED 11 DEC 2026">
          <Terminal
            t={t}
            size={21}
            lines={[
              { at: s1 + 3.5, kind: "cmd", text: "node login-server.mjs cert.pem key.pem" },
              { at: s1 + 4.7, kind: "out", text: "login page, plain:  http://127.0.0.1:8081" },
              { at: s1 + 5.1, kind: "out", text: "login page, secure: https://127.0.0.1:8443" },
              { at: s2 + 3, kind: "cmd", text: "node relay.mjs 8080 8081 wiretap-plain.log" },
              { at: s2 + 4, kind: "cmd", text: "node relay.mjs 8442 8443 wiretap-secure.log" },
              { at: s3 + 1.6, kind: "cmd", text: "curl -s -d 'user=asha&password=river-lantern-77' http://127.0.0.1:8080/login" },
              { at: s3 + 2.8, kind: "out", text: "signed in as asha" },
              { at: read + 0.5, kind: "cmd", text: "grep -c 'password=river-lantern-77' wiretap-plain.log" },
              { at: read + 2.6, kind: "out", text: "1", tone: "danger" },
              { at: s4 + 1.4, kind: "cmd", text: "curl -sk -d 'user=asha&password=river-lantern-77' https://127.0.0.1:8442/login" },
              { at: s4 + 2.3, kind: "out", text: "signed in as asha" },
              { at: nothing + 0.7, kind: "cmd", text: "grep -c 'password=river-lantern-77' wiretap-secure.log" },
              { at: nothing + 2.8, kind: "out", text: "0", tone: "accent" },
              { at: s5 + 1.4, kind: "cmd", text: "curl -sI https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz" },
              { at: s5 + 2.3, kind: "out", text: "HTTP/1.1 200 OK", tone: "accent" },
              { at: s6 + 2.8, kind: "cmd", text: 'curl -sI https://github.com/login | grep -i -E "^(HTTP|strict-transport-security|server:)"' },
              { at: s6 + 4, kind: "out", text: "HTTP/2 200" },
              { at: s6 + 4.4, kind: "out", text: "strict-transport-security: max-age=31536000; includeSubDomains; preload", tone: "accent" },
              { at: s6 + 4.9, kind: "out", text: "server: github.com" },
            ]}
          />
        </Pane>
      </div>
      </Show>

      <div style={{ position: "absolute", left: 1344, top: 130, width: 480 }}>
        <Show t={t} from={0} out={s1} dist={0} style={{ position: "relative", top: 200 }}>
          <Kicker>THIS COURSE'S PUBLIC REPOSITORY</Kicker>
          <div style={{ ...mono(21, C.ink), lineHeight: 1.9, marginTop: 22 }}>
            {"github.com\n  bytesizedecodes-ai/technical_series\n    build/ep05/artifacts/lab/\n      run.sh\n      login-server.mjs\n      relay.mjs"}
          </div>
        </Show>
        <Show t={t} from={s1} dist={0}>
          <Rail items={["the login page", "the wiretap", "the plain login", "the secure login", "the public bucket", "the login page's rules"]} current={step} />
        </Show>
      </div>

      <Show t={t} from={s1} dist={0} style={{ position: "absolute", left: 1344, top: 446, width: 480 }}>
        <Pane title="WHAT YOU ARE LOOKING AT" meta={step < 0 ? "" : `STEP ${step + 1} OF 6`}>
          <div style={{ minHeight: 392 }}>
            {step === 0 && aside(["PLAIN    http://127.0.0.1:8081", "SECURE   https://127.0.0.1:8443"], C.accentInk)}
            {step === 0 && <div style={{ fontSize: 24, lineHeight: 1.4, color: C.body, marginTop: 20 }}>One command, two addresses, on your own machine.</div>}
            {step === 1 && aside(["you  →  [ WIRETAP ]  →  login page"], C.dangerInk)}
            {step === 1 && <div style={{ fontSize: 24, lineHeight: 1.4, color: C.body, marginTop: 20 }}>It forwards every byte — and writes down what it saw.</div>}
            {step === 2 && printable(tail, true)}
            {step === 2 && <div style={{ ...mono(17, C.muted), marginTop: 16 }}>wiretap-plain.log · its last three lines</div>}
            {step === 3 && printable(SECURE_BLOCK.slice(0, 2), false)}
            {step === 3 && (
              <div style={{ fontSize: 24, lineHeight: 1.4, color: C.body, marginTop: 18 }}>
                The block that carries the same login: 209 bytes, starting <span style={mono(24, C.accentInk, 500)}>17 03 03</span>. Not one readable letter.
              </div>
            )}
            {step === 4 && aside(["HTTP/1.1 200 OK"], C.accentInk)}
            {step === 4 && <div style={{ fontSize: 24, lineHeight: 1.4, color: C.body, marginTop: 20 }}>Readable. The server asked for nothing.</div>}
            {step === 5 && aside(["strict-transport-security:", "  max-age=31536000"], C.accentInk)}
            {step === 5 && (
              <Show t={t} from={year + 1.9} style={{ marginTop: 20 }}>
                <div style={{ fontSize: 26, lineHeight: 1.35, color: C.body }}>31,536,000 seconds</div>
                <div style={{ ...head(40), marginTop: 8 }}>That is one year.</div>
              </Show>
            )}
          </div>
        </Pane>
      </Show>
      <Show t={t} from={at("done") + 0.2} dist={0} style={{ position: "absolute", left: 1344, top: 446, width: 480 }}>
        <Pane title="ONE SCRIPT, SIX STEPS" meta="run.sh">
          <div style={{ minHeight: 392 }}>
            <div style={{ fontSize: 24, lineHeight: 1.4, color: C.body }}>It leaves three logs behind, and every answer from this episode is in them:</div>
            <div style={{ ...mono(21, C.ink), lineHeight: 1.8, marginTop: 20 }}>{"transcript.txt\nwiretap-plain.log\nwiretap-secure.log"}</div>
          </div>
        </Pane>
      </Show>
    </AbsoluteFill>
  );
};

// ── 08 / TAKEAWAY: three words, two questions ────────────────────────────────
const TakeawayScene: React.FC<SceneProps> = ({ t, at }) => {
  const words = at("three-words");
  const q1 = at("q1");
  const q2 = at("q2");
  const before = at("before");
  const terms = [
    { x: 96, term: "DATA IN TRANSIT", short: "moving", at: words + 3.3 },
    { x: 688, term: "DATA AT REST", short: "waiting", at: words + 5.3 },
    { x: 1280, term: "A THREAT MODEL", short: "what you are protecting, and who can reach it", at: words + 7.2 },
  ];

  return (
    <AbsoluteFill>
      {/* The three words, large */}
      <Show t={t} from={0} out={q1} dist={0} style={{ position: "absolute", inset: 0 }}>
        <Kicker style={{ position: "absolute", left: 96, top: 104 }}>THREE WORDS NOW HAVE EXACT MEANINGS</Kicker>
        {[640, 1232].map((x) => (
          <div key={x} style={{ position: "absolute", left: x, top: 280, width: 1.5, height: 500, background: C.line }} />
        ))}
        {terms.map((item) => (
          <div key={item.term} style={{ position: "absolute", left: item.x, top: 280, width: 544 }}>
            <div style={{ ...mono(26, C.accentInk, 500), opacity: t >= item.at ? 1 : 0.35 }}>{item.term}</div>
            <div style={{ fontSize: 84, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.03em", color: C.ink, marginTop: 30, opacity: easeOut(prog(t, item.at, 0.4)) }}>
              {item.short}
            </div>
          </div>
        ))}
      </Show>

      {/* The same three words, small — and the two questions they lead to */}
      <Show t={t} from={q1} style={{ position: "absolute", inset: 0 }}>
        {terms.map((item) => (
          <div key={item.term} style={{ position: "absolute", left: item.x, top: 112, width: 544 }}>
            <div style={mono(20, C.accentInk, 500)}>{item.term}</div>
            <div style={{ fontSize: 24, color: C.body, marginTop: 4 }}>{item.short}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 96, right: 96, top: 192, height: 1.5, background: C.line }} />
        <Show t={t} from={q1 + 6.3} style={{ position: "absolute", left: 96, top: 256, display: "flex", gap: 28, alignItems: "baseline" }}>
          <span style={mono(26, C.accent, 500)}>01</span>
          <span style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.025em", color: C.ink }}>Is the data travelling, or sitting still?</span>
        </Show>
        <Show t={t} from={q2 + 0.7} style={{ position: "absolute", left: 96, top: 360, display: "flex", gap: 28, alignItems: "baseline" }}>
          <span style={mono(26, C.accent, 500)}>02</span>
          <span style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.025em", color: C.ink }}>Who is standing where, able to read it?</span>
        </Show>
        <Show t={t} from={q2 + 4.4} style={{ position: "absolute", left: 178, top: 446 }}>
          <div style={{ fontSize: 28, color: C.body }}>The answer is a different person for each state.</div>
        </Show>
        <Show t={t} from={at("unasked") + 0.2} dist={0} style={{ position: "absolute", left: 96, right: 96, top: 540 }}>
          <div style={{ display: "grid", gridTemplateColumns: "300px 1fr 520px", alignItems: "center", minHeight: 110, borderTop: `1.5px solid ${C.line}` }}>
            <div style={{ fontSize: 34, fontWeight: 600, color: C.ink }}>the cloud file</div>
            <div style={{ fontSize: 28, color: C.body }}>at rest, in a public place</div>
            <div style={mono(26, C.dangerInk, 500)}>WHO CAN READ IT: EVERYONE</div>
          </div>
        </Show>
        <Show t={t} from={at("unasked") + 5.1} style={{ position: "absolute", left: 96, top: 666 }}>
          <div style={{ fontSize: 30, color: C.body }}>The math is not failing there.</div>
        </Show>
        <Show t={t} from={before + 0.2} style={{ position: "absolute", left: 96, right: 96, top: 772 }}>
          <div style={{ fontSize: 34, lineHeight: 1.3, color: C.body }}>The same login gave the listener two different answers.</div>
        </Show>
        <Show t={t} from={before + 4.2} style={{ position: "absolute", left: 96, right: 96, top: 838 }}>
          <div style={{ ...head(64), color: C.accent }}>The question always comes before the lock.</div>
        </Show>
      </Show>
    </AbsoluteFill>
  );
};
// ── 09 / NEXT: ONE COMMAND — the tease, the bridge, the sources ───────────────
/** Episode 1's ciphertext, as `xxd message.enc` printed it (48 bytes). */
const CIPHERTEXT = [
  { offset: "00000000:", hex: "5361 6c74 6564 5f5f c5c3 80e1 d9bc ef1a", text: "Salted__........" },
  { offset: "00000010:", hex: "c7ae 466d be7c bca3 4a98 5e82 75e7 dc25", text: "..Fm.|..J.^.u..%" },
  { offset: "00000020:", hex: "ca35 ba17 665b 8600 29ae 998b ef74 a4ce", text: ".5..f[..)....t.." },
];

const SOURCES = [
  { title: "IETF RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3", detail: "August 2018 · Abstract" },
  { title: "IETF RFC 6797 — HTTP Strict Transport Security (HSTS)", detail: "November 2012 · Abstract, §1, §6.1.1" },
  { title: "Chromium blog — An Update on the Lock Icon", detail: "2 May 2023 · blog.chromium.org" },
  { title: "Amazon S3 User Guide — Blocking public access to your Amazon S3 storage", detail: "docs.aws.amazon.com · read 11 December 2026" },
  { title: "AWS News Blog — Amazon S3 security changes are coming in April of 2023", detail: "13 December 2022 · updated 27 April 2023" },
  { title: "16 CFR § 314.4 — Standards for Safeguarding Customer Information", detail: "FTC Safeguards Rule · eCFR, title 16" },
  { title: "NIST CSRC Glossary — threat modeling", detail: "NIST SP 800-53 Rev. 5 · September 2020" },
  { title: "fast.ai — fastai/data/external.py, the library's dataset addresses", detail: "github.com/fastai/fastai · read 11 December 2026" },
];

/** A short downward arrow between two steps, with its label beside it. */
const Down: React.FC<{ t: number; at: number; label: string; labelAt: number }> = ({ t, at, label, labelAt }) => {
  const on = easeOut(prog(t, labelAt, 0.3));
  return (
    <>
      <div style={{ position: "absolute", left: 96, top: at, opacity: on }}>
        <svg width={26} height={80} style={{ display: "block" }}>
          <line x1={6} y1={0} x2={6} y2={66} stroke={C.accent} strokeWidth={2.5} />
          <polygon points="6,80 0,68 12,68" fill={C.accent} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 150, top: at + 24, ...mono(19, C.accentInk, 500), letterSpacing: "0.1em", opacity: on }}>{label}</div>
    </>
  );
};

const BridgeScene: React.FC<SceneProps> = ({ t, at, end }) => {
  const tease = at("next-artifact");
  const bridge = at("bridge");
  const next = at("next");
  // Once the next episode is named, the address moves up to make room for its title.
  const lift = easeInOut(prog(t, next, 0.45));

  return (
    <AbsoluteFill>
      {/* Next episode's artifact: one sentence, one command, forty-eight bytes */}
      <Show t={t} from={0} out={bridge} style={{ position: "absolute", inset: 0 }}>
        <Kicker style={{ position: "absolute", left: 96, top: 104 }}>NEXT EPISODE · THE LOCK ITSELF</Kicker>
        <Show t={t} from={tease + 2.1} style={{ position: "absolute", left: 96, top: 158 }}>
          <div style={mono(18, C.muted, 500)}>BEFORE · message.txt · 31 BYTES</div>
          <div style={{ ...head(44), marginTop: 8 }}>“Meet me at the bridge at nine.”</div>
        </Show>
        <Show t={t} from={tease + 4.7} dist={0}>
          <Down t={t} at={264} label="ONE COMMAND" labelAt={tease + 4.7} />
          <div style={{ position: "absolute", left: 96, right: 96, top: 366, background: C.accentSoft, borderRadius: 6, padding: "18px 28px", ...mono(24, C.ink) }}>
            <span style={{ color: C.accent }}>$ </span>
            {"openssl enc -aes-256-cbc -pbkdf2 -in message.txt -out message.enc -pass pass:river-lantern-77"}
          </div>
          <div style={{ position: "absolute", left: 124, top: 452, ...mono(18, C.muted) }}>The words in this command are explained in the next episode.</div>
        </Show>
        <Show t={t} from={tease + 6.3} dist={0}>
          <Down t={t} at={500} label="AFTERWARDS" labelAt={tease + 6.3} />
          <div style={{ position: "absolute", left: 96, top: 604, width: 1728 }}>
            <div style={mono(18, C.accentInk, 500)}>AFTER · message.enc · 48 BYTES</div>
            <div style={{ marginTop: 10 }}>
              {CIPHERTEXT.map((line) => (
                <div key={line.offset} style={{ ...mono(26, C.body), lineHeight: 1.6 }}>
                  <span style={{ color: C.muted }}>{line.offset}  </span>
                  <span>{line.hex}</span>
                  <span style={{ color: C.muted }}>  {line.text}</span>
                </div>
              ))}
            </div>
          </div>
        </Show>
        <Show t={t} from={tease + 9.8} style={{ position: "absolute", left: 96, right: 96, top: 794 }}>
          <div style={{ ...head(44, 500), lineHeight: 1.25 }}>Forty-eight bytes that say nothing — until someone with the right secret reads them again.</div>
        </Show>
      </Show>

      {/* The bridge */}
      <Show t={t} from={bridge} out={end} style={{ position: "absolute", inset: 0 }}>
        <Show t={t} from={bridge} out={next} dist={0} style={{ position: "absolute", left: 96, top: 262, fontSize: 44, lineHeight: 1.4, color: C.body }}>
          The written version of this episode,
          <br />
          every source I cited,
          <br />
          and a plain definition of every term you just heard:
        </Show>
        <div style={{ position: "absolute", left: 96, right: 96, top: 474 - 320 * lift }}>
          <Kicker>THIS EPISODE, IN WRITING</Kicker>
          <div style={{ borderTop: `1.5px solid ${C.line}`, paddingTop: 34, marginTop: 22 }}>
            <div style={{ ...mono(72, C.accentInk, 500), letterSpacing: "-0.01em" }}>[SITE]/crypto/1/ep05</div>
          </div>
        </div>
        <Show t={t} from={next + 0.2} style={{ position: "absolute", left: 96, top: 372 }}>
          <div style={mono(22, C.accentInk, 500)}>NEXT · COURSE 1 · EPISODE 1</div>
          <div style={{ ...head(68), lineHeight: 1.16, marginTop: 18 }}>
            What Is Cryptography?
            <br />
            Locking a Message in Plain Sight.
          </div>
        </Show>
      </Show>

      {/* The sources, held to the end */}
      <Show t={t} from={end + 0.3} dist={0} style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 140, right: 140, top: 230 }}>
          <div style={{ height: 1.5, background: C.line }} />
          <div style={{ ...mono(22, C.muted, 500), letterSpacing: "0.1em", marginTop: 30 }}>PRIMARY SOURCES &amp; SPECIFICATIONS</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "52px 72px", marginTop: 44 }}>
            {SOURCES.map((source) => (
              <div key={source.title}>
                <div style={{ fontSize: 27, fontWeight: 600, lineHeight: 1.25, color: C.ink }}>{source.title}</div>
                <div style={{ ...mono(20, C.muted), marginTop: 6 }}>{source.detail}</div>
              </div>
            ))}
          </div>
          <div style={{ ...mono(19, C.body), borderTop: `1px solid ${C.lineSoft}`, marginTop: 44, paddingTop: 24 }}>
            {"Wiretap, bucket and header responses recorded on this machine, 11 December 2026 · build/ep05/artifacts/lab/"}
          </div>
        </div>
      </Show>
    </AbsoluteFill>
  );
};
export const SCENES: Record<string, ComponentType<SceneProps>> = {
  hook: HookScene,
  wiretap: WiretapScene,
  states: StatesScene,
  threatmodel: ThreatScene,
  transit: TransitScene,
  rest: RestScene,
  proof: ProofScene,
  takeaway: TakeawayScene,
  bridge: BridgeScene,
};
