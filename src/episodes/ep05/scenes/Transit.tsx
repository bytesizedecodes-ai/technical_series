import type { CSSProperties } from "react";
import { easeOut, prog } from "../../../anim";
import { Definition, Highlight, Point, Quote, Takeaway } from "../../../components/Blocks";
import { Terminal, Window } from "../../../components/Code";
import { Arrow, Node, Tag } from "../../../components/Diagram";
import { FILL, Screen, Show, TITLE, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";

// 05 / IN TRANSIT — the address, the tool behind its extra letter, the standard's purpose, the browser's mark,
// and the site's own line. B: browser and website · A: the quoted sources · C: the recorded terminal.

const AT: CSSProperties = { position: "absolute", left: 96, right: 96 };
/** The live address of a real login page, with the letter that makes the difference. */
const ADDRESS = "github.com/login";

export const TransitScene: React.FC<SceneProps> = ({ scene, t, at }) => {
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
  // The browser's mark: the lock until the announcement, then the settings icon drawn in its place.
  const tuned = easeOut(prog(t, icon + 5.1, 0.4));

  return (
    <>
      {/* The address */}
      <Show t={t} from={0} out={tls} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="For data in transit, the protection has a name" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", ...text(T.label, C.muted, 600), letterSpacing: "0.06em" }}>
          A REAL LOGIN PAGE
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 392, textAlign: "center", ...mono(76, C.navy, 500) }}>
          http
          <span
            style={{
              background: C.accentTint,
              color: C.accentInk,
              borderRadius: 6,
              padding: "0 4px",
              opacity: 0.4 + 0.6 * easeOut(prog(t, address + 6, 0.4)),
            }}
          >
            s
          </span>
          ://
          {ADDRESS}
        </div>
        <Show t={t} from={address + 6.2} style={FILL}>
          <Tag x={463} top={530} width={400} align="center">
            THE EXTRA LETTER
          </Tag>
        </Show>
        <Show t={t} from={address + 8.8} dist={0} style={FILL}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 612, textAlign: "center", ...mono(52, C.muted) }}>http://{ADDRESS}</div>
          <Tag x={0} top={714} width={1920} align="center" style={{ ...text(T.body, C.muted) }}>
            the plain address
          </Tag>
        </Show>
      </Show>

      {/* The tool behind the extra letter */}
      <Show t={t} from={tls} out={rfc} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The extra letter means: everything in between is scrambled" titleSize={52} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 204, textAlign: "center", ...mono(34, C.navy, 500) }}>
          http<span style={{ background: C.accentTint, color: C.accentInk, borderRadius: 4, padding: "0 3px" }}>s</span>://
          {ADDRESS}
        </div>
        <Node x={296} y={400} w={300} h={120} title="BROWSER" size={28} />
        <Node x={1324} y={400} w={300} h={120} title="WEBSITE" size={28} />
        <Arrow x1={596} x2={1324} y={424} progress={prog(t, tls + 0.5, 0.7)} label="a brief hello" labelDy={-56} />
        <Show t={t} from={tls + 1.2} dist={0} style={FILL}>
          <Tag x={596} top={442} width={728} align="center" style={{ ...text(T.label, C.muted, 400) }}>
            sent before anything is scrambled
          </Tag>
        </Show>
        <Arrow x1={596} x2={1324} y={522} progress={prog(t, tls + 2.8, 0.7)} colour={C.accent} width={10} />
        <Arrow x1={1324} x2={596} y={588} progress={prog(t, tls + 4.0, 0.7)} colour={C.accent} width={10} />
        <Show t={t} from={tls + 4.9} style={FILL}>
          <Tag x={596} top={612} width={728} tone="info" align="center">
            everything after it travels scrambled
          </Tag>
        </Show>
        <Show t={t} from={tls + 7.7} style={{ ...AT, top: 724 }}>
          <Definition term="TLS">the tool that does it — Episode 16 shows how it works</Definition>
        </Show>
      </Show>

      {/* The standard's own statement of purpose */}
      <Show t={t} from={rfc} out={mark} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The standard states its purpose in one sentence" />
        <Show t={t} from={rfc + 0.2} style={{ ...AT, top: 250 }}>
          <Quote title="RFC 8446 · The Transport Layer Security (TLS) Protocol Version 1.3" meta="IETF · August 2018" size={46}>
            TLS allows client/server applications to communicate over the Internet in a way that is{" "}
            <Highlight t={t} from={designed + 0.2}>designed to</Highlight> prevent <Highlight t={t} from={rfc + 9.8}>eavesdropping</Highlight>,{" "}
            <Highlight t={t} from={rfc + 10.7}>tampering</Highlight>, and <Highlight t={t} from={rfc + 11.6}>message forgery</Highlight>.
          </Quote>
        </Show>
        <Show t={t} from={designed + 3.4} style={{ ...AT, top: 660 }}>
          <Takeaway size={36}>
            No protection is a promise. It is an engineering answer to a specific threat — here, the threat is someone listening on the path.
          </Takeaway>
        </Show>
      </Show>

      {/* The browser's mark, in the address bar */}
      <Show t={t} from={mark} out={meaning} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <Show t={t} from={mark} out={icon + 5.1} dist={0} style={TITLE}>
          How do you know you have the protection?
        </Show>
        <Show t={t} from={icon + 5.1} dist={0} style={TITLE}>
          Chrome replaced the lock with a settings icon
        </Show>
        <Show
          t={t}
          from={mark + 1}
          dist={0}
          style={{
            position: "absolute",
            left: 340,
            top: 300,
            width: 1240,
            height: 112,
            boxSizing: "border-box",
            background: C.surface,
            border: `1.5px solid ${C.line}`,
            borderRadius: 56,
            display: "flex",
            alignItems: "center",
            padding: "0 44px",
            gap: 32,
          }}
        >
          <div style={{ position: "relative", width: 48, height: 56, flexShrink: 0 }}>
            <svg width={48} height={56} viewBox="0 0 52 60" style={{ position: "absolute", inset: 0, opacity: 1 - tuned }}>
              <path d="M14 28 V20 a12 12 0 0 1 24 0 V28" fill="none" stroke={C.accent} strokeWidth={3} />
              <rect x={8} y={28} width={36} height={26} rx={3} fill="none" stroke={C.accent} strokeWidth={3} />
              <circle cx={26} cy={39} r={4} fill="none" stroke={C.accent} strokeWidth={2.5} />
              <line x1={26} y1={43} x2={26} y2={48} stroke={C.accent} strokeWidth={2.5} />
            </svg>
            <svg width={48} height={56} viewBox="0 0 52 60" style={{ position: "absolute", inset: 0, opacity: tuned }}>
              <line x1={6} y1={20} x2={46} y2={20} stroke={C.accent} strokeWidth={3} />
              <circle cx={32} cy={20} r={6} fill={C.surface} stroke={C.accent} strokeWidth={3} />
              <line x1={6} y1={42} x2={46} y2={42} stroke={C.accent} strokeWidth={3} />
              <circle cx={18} cy={42} r={6} fill={C.surface} stroke={C.accent} strokeWidth={3} />
            </svg>
          </div>
          <div style={{ ...mono(40, C.navy, 500) }}>
            http<span style={{ background: C.accentTint, color: C.accentInk, borderRadius: 4, padding: "0 3px" }}>s</span>://
            {ADDRESS}
          </div>
        </Show>
        <Show t={t} from={mark + 5.6} out={icon + 0.2} style={{ ...AT, top: 510, ...text(38, C.navy, 500), lineHeight: 1.35 }}>
          The address starts with https — and the browser marks the connection as secure.
        </Show>
        <Show t={t} from={icon + 0.2} out={icon + 5.1} style={{ ...AT, top: 510, ...text(38, C.navy, 500), lineHeight: 1.35 }}>
          Chrome used to draw a small lock there.
        </Show>
        <Show t={t} from={icon + 5.1} style={{ ...AT, top: 510, ...text(38, C.navy, 500), lineHeight: 1.35 }}>
          Announced May 2023: a settings icon instead — a secure connection should be the normal state.
        </Show>
      </Show>

      {/* What the mark means, in the browser maker's own words */}
      <Show t={t} from={meaning} out={header} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="What the mark means" />
        <Show t={t} from={meaning + 0.3} style={{ ...AT, top: 270 }}>
          <Quote title="Chromium blog · An Update on the Lock Icon" meta="2 May 2023" size={46}>
            The lock icon is meant to indicate that the network connection is a{" "}
            <Highlight t={t} from={meaning + 4.2}>secure channel between the browser and site</Highlight> and that the network connection{" "}
            <Highlight t={t} from={meaning + 7.4}>cannot be tampered with or eavesdropped on by third parties</Highlight>.
          </Quote>
        </Show>
      </Show>

      {/* The site's own line, and what happens over the plain address */}
      <Show t={t} from={header} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="A second clue, from the website itself" />
        <div style={{ ...AT, top: 236 }}>
          <Window title="TERMINAL · A REAL LOGIN PAGE, ASKED FOR ITS RULES" meta="RECORDED 11 DEC 2026">
            <Terminal
              t={t}
              lines={[
                { at: header + 4, kind: "cmd", text: 'curl -sI https://github.com/login | grep -i -E "^(HTTP|strict-transport-security|server:)"' },
                { at: header + 4.9, kind: "out", text: "HTTP/2 200" },
                {
                  at: header + 5.3,
                  kind: "out",
                  text: "strict-transport-security: max-age=31536000; includeSubDomains; preload",
                  tone: "success",
                  markAt: hsts + 0.3,
                  markOut: moved + 5.4,
                  markTone: "success",
                },
                { at: header + 5.8, kind: "out", text: "server: github.com" },
                { at: moved + 5.6, kind: "note", text: "and over the plain address:" },
                { at: moved + 6, kind: "cmd", text: 'curl -sI http://github.com/login | grep -i -E "^(HTTP|location)"' },
                { at: moved + 7.2, kind: "out", text: "HTTP/1.1 301 Moved Permanently", tone: "success", markAt: moved + 7.2, markTone: "success" },
                { at: moved + 7.7, kind: "out", text: "Location: https://github.com/login" },
              ]}
              reserve={false}
            />
          </Window>
        </div>
        <Show t={t} from={hsts + 0.2} out={moved + 4.6} style={{ ...AT, top: 570 }}>
          <Point n="1">
            <span style={{ ...mono(T.body, C.successInk, 600) }}>strict-transport-security</span> — the site telling browsers how to reach it
          </Point>
          <Show t={t} from={hsts + 4.2} style={{ marginTop: 28 }}>
            <Point n="2">
              <span style={{ ...mono(T.body, C.navy, 500) }}>max-age=31536000</span> — the secure version only, for the next year
            </Point>
          </Show>
          <Show t={t} from={hsts + 8.1} style={{ marginTop: 28 }}>
            <Point n="3">
              <span style={{ ...mono(T.body, C.navy, 500) }}>includeSubDomains; preload</span> — and no way to be talked out of it
            </Point>
          </Show>
        </Show>
        <Show t={t} from={moved + 7.4} style={{ ...AT, top: 720 }}>
          <Takeaway label="MOVED" size={T.body}>
            <span style={{ ...mono(T.body, C.navy, 500) }}>301 Moved Permanently</span> — the new address is the secure one.
          </Takeaway>
        </Show>
      </Show>
    </>
  );
};
