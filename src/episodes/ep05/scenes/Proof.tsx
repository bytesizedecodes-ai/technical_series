import type { CSSProperties } from "react";
import { HexDump, Terminal, Window } from "../../../components/Code";
import { Steps } from "../../../components/Diagram";
import { FILL, Screen, Show, mono, stageAt, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";
import { PLAIN_MARKS, PLAIN_REQUEST, SECURE_BLOCK } from "../wire";

// 07 / RUN IT YOURSELF — the whole experiment, in one script. A: the three files it is made of · C: the six
// steps as the terminal recorded them, one step on screen at a time · A: what the script leaves behind. Every
// line is copied from build/ep05/artifacts/lab/transcript.txt and the two wiretap logs. Nothing on screen
// says where these files are kept: no episode names the repository or a path inside it.

const AT: CSSProperties = { position: "absolute", left: 96, right: 96 };
const TERMINAL: CSSProperties = { position: "absolute", left: 520, top: 236, width: 1304 };
const LABEL: CSSProperties = { ...text(T.label, C.muted, 600), letterSpacing: "0.06em" };
const ROW: CSSProperties = { display: "grid", gridTemplateColumns: "560px 1fr" };
// A size every recorded command fits, wrapping at a space where one is longer than the window.
const SIZE = 24;

const STEPS = ["the login page", "the wiretap", "the plain login", "the secure login", "the public bucket", "the login page's rules"];
const FILES = [
  { name: "run.sh", what: "the whole experiment, in six steps" },
  { name: "login-server.mjs", what: "the login page, plain and secure" },
  { name: "relay.mjs", what: "the wiretap" },
];
const LOGS = ["transcript.txt", "wiretap-plain.log", "wiretap-secure.log"];
const ANSWERS = [
  { what: "the plain login", answer: "READABLE", tone: "warning" as const },
  { what: "the secure login", answer: "UNREADABLE", tone: "success" as const },
  { what: "the public bucket", answer: "READABLE", tone: "warning" as const },
  { what: "the login page's rule", answer: "SECURE TRANSPORT ONLY", tone: "success" as const },
];
const OBSERVE = [
  "One command — and the login page is listening on two addresses.",
  "The wiretap forwards every byte, and writes down what it saw.",
  "The login goes through the wiretap, to the plain address.",
  "The request, then your username, then your password.",
  "The same login, to the secure address.",
  "209 bytes, starting 17 03 03. Not one readable letter.",
  "The wiretap knows that bytes crossed, and how many. It cannot see what they said.",
  "Readable: the server asked for nothing.",
  "The site's own rule: secure transport only.",
  "31,536,000 seconds — that is one year.",
];

export const ProofScene: React.FC<SceneProps> = ({ scene, t, at }) => {
  const files = at("files");
  const s1 = at("step-one");
  const s2 = at("step-two");
  const s3 = at("step-three");
  const s4 = at("step-four");
  const s5 = at("step-five");
  const s6 = at("step-six");
  const read = at("read");
  const block = at("block");
  const nothing = at("nothing");
  const year = at("year");
  const done = at("done");
  // The script is named while "the whole experiment" is said; the two programs it starts arrive on "Three
  // files: one script, and the two programs it starts" — seventeen of the cue's twenty-six words in.
  const listed = files + (s1 - files - 0.98) * (17 / 26);
  const fileAt = [files + 1.4, listed + 0.6, listed + 1.4];
  // Step six's lines wait until "200: readable." has been said of step five's answer.
  const six = s6 + 2.4;
  const step = stageAt(t, [s1, s2, s3, s4, s5, six]);
  const observeAt = [s1 + 4.7, s2 + 3.2, s3 + 1.8, read + 2.9, s4 + 1.6, block + 0.5, nothing + 3.4, s5 + 2.3, six + 4.4, year + 1.9];

  return (
    <>
      {/* The three files */}
      <Show t={t} from={0} out={s1} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="The whole experiment — so you do not have to take my word for it" titleSize={52} />
        <div style={{ ...AT, top: 250 }}>
          <Window title="THE EXPERIMENT" meta="THREE FILES">
            <div style={{ ...ROW, ...LABEL, paddingBottom: 18, borderBottom: `1px solid ${C.lineSoft}` }}>
              <div>FILE</div>
              <div>WHAT IT IS</div>
            </div>
            {FILES.map((file, i) => (
              <Show
                key={file.name}
                t={t}
                from={fileAt[i]}
                dist={0}
                style={{ ...ROW, alignItems: "baseline", padding: "30px 0", borderBottom: `1px solid ${C.lineSoft}` }}
              >
                <div style={{ ...mono(36, C.charcoal) }}>{file.name}</div>
                <div style={{ ...text(T.body, C.muted) }}>{file.what}</div>
              </Show>
            ))}
          </Window>
        </div>
      </Show>

      {/* The six steps, one at a time */}
      <Show t={t} from={s1} out={done} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Run it yourself, step by step" />
        <Steps items={STEPS} current={step} style={{ position: "absolute", left: 96, top: 250, width: 384 }} />
        <div style={TERMINAL}>
          <Window title="TERMINAL · run.sh" meta="RECORDED 11 DEC 2026">
            {/* 1 · the login page */}
            <Show t={t} from={s1} out={s2} dist={0}>
              <Terminal
                t={t}
                size={SIZE}
                lines={[
                  { at: s1 + 3.5, kind: "cmd", text: "node login-server.mjs cert.pem key.pem" },
                  { at: s1 + 4.7, kind: "out", text: "login page, plain:  http://127.0.0.1:8081" },
                  { at: s1 + 5.1, kind: "out", text: "login page, secure: https://127.0.0.1:8443" },
                ]}
              />
            </Show>
            {/* 2 · the wiretap */}
            <Show t={t} from={s2} out={s3} dist={0}>
              <Terminal
                t={t}
                size={SIZE}
                lines={[
                  { at: s2 + 3, kind: "cmd", text: "node relay.mjs 8080 8081 wiretap-plain.log" },
                  { at: s2 + 4, kind: "cmd", text: "node relay.mjs 8442 8443 wiretap-secure.log" },
                ]}
              />
            </Show>
            {/* 3 · the plain login, and what the wiretap wrote down */}
            <Show t={t} from={s3} out={s4} dist={0}>
              <Terminal
                t={t}
                size={SIZE}
                lines={[
                  { at: s3 + 1.6, kind: "cmd", text: "curl -s -d 'user=asha&password=river-lantern-77' http://127.0.0.1:8080/login" },
                  { at: s3 + 2.8, kind: "out", text: "signed in as asha" },
                ]}
              />
              <Show t={t} from={read + 0.5} dist={0}>
                <Terminal
                  t={t}
                  size={SIZE}
                  lines={[
                    { at: read + 0.5, kind: "cmd", text: "grep -c 'password=river-lantern-77' wiretap-plain.log" },
                    { at: read + 2.6, kind: "out", text: "1", tone: "warning" },
                  ]}
                />
                <Show t={t} from={read + 2.9} dist={0}>
                  <div style={{ ...text(T.small, C.muted), margin: "16px 0 10px" }}>wiretap-plain.log · its last three lines</div>
                  <HexDump lines={PLAIN_REQUEST.slice(9)} size={SIZE} marks={PLAIN_MARKS} />
                </Show>
              </Show>
            </Show>
            {/* 4 · the secure login, the block, and the empty search */}
            <Show t={t} from={s4} out={s5} dist={0}>
              <Terminal
                t={t}
                size={SIZE}
                lines={[
                  { at: s4 + 1.4, kind: "cmd", text: "curl -sk -d 'user=asha&password=river-lantern-77' https://127.0.0.1:8442/login" },
                  { at: s4 + 2.3, kind: "out", text: "signed in as asha" },
                ]}
              />
              <Show t={t} from={block + 0.5} out={nothing + 0.4} dist={0}>
                <div style={{ ...text(T.small, C.muted), margin: "16px 0 10px" }}>wiretap-secure.log · the block that carries the same login</div>
                <HexDump lines={SECURE_BLOCK.slice(0, 2)} size={SIZE} />
              </Show>
              <Show t={t} from={nothing + 0.5} dist={0}>
                <Terminal
                  t={t}
                  size={SIZE}
                  lines={[
                    { at: nothing + 0.7, kind: "cmd", text: "grep -c 'password=river-lantern-77' wiretap-secure.log" },
                    { at: nothing + 2.8, kind: "out", text: "0", tone: "success" },
                  ]}
                />
              </Show>
            </Show>
            {/* 5 · the public bucket */}
            <Show t={t} from={s5} out={six} dist={0}>
              <Terminal
                t={t}
                size={SIZE}
                lines={[
                  { at: s5 + 1.4, kind: "cmd", text: "curl -sI https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz" },
                  { at: s5 + 2.3, kind: "out", text: "HTTP/1.1 200 OK", markAt: six },
                ]}
              />
            </Show>
            {/* 6 · the login page's rules */}
            <Show t={t} from={six} dist={0}>
              <Terminal
                t={t}
                size={SIZE}
                lines={[
                  {
                    at: six + 0.4,
                    kind: "cmd",
                    text: 'curl -sI https://github.com/login | grep -i -E "^(HTTP|strict-transport-security|server:)"',
                  },
                  { at: six + 1.6, kind: "out", text: "HTTP/2 200" },
                  {
                    at: six + 2,
                    kind: "out",
                    text: "strict-transport-security: max-age=31536000; includeSubDomains; preload",
                    tone: "success",
                    markAt: year + 0.2,
                    markTone: "success",
                  },
                  { at: six + 2.5, kind: "out", text: "server: github.com" },
                ]}
              />
            </Show>
          </Window>
        </div>
        <div style={{ ...AT, top: 712 }}>
          <div style={LABEL}>WHAT YOU ARE LOOKING AT</div>
          {OBSERVE.map((line, i) => (
            <Show key={line} t={t} from={observeAt[i]} out={observeAt[i + 1]} dist={0} style={{ ...text(34, C.navy, 500), lineHeight: 1.35, marginTop: 14 }}>
              {line}
            </Show>
          ))}
        </div>
      </Show>

      {/* What the script leaves behind */}
      <Show t={t} from={done} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="One script you can run yourself" />
        <div style={{ position: "absolute", left: 96, top: 270, width: 760 }}>
          <Show t={t} from={done + 0.8} dist={0}>
            <div style={LABEL}>SIX STEPS · ONE SCRIPT</div>
            <div style={{ ...mono(44, C.navy, 600), marginTop: 16 }}>run.sh</div>
          </Show>
          <Show t={t} from={done + 2.6} style={{ marginTop: 56 }}>
            <div style={LABEL}>THREE LOGS, LEFT BESIDE IT</div>
            <div style={{ ...mono(30, C.charcoal), marginTop: 16 }}>{LOGS.join("\n")}</div>
          </Show>
        </div>
        <Show t={t} from={done + 5} dist={0} style={{ position: "absolute", left: 1000, top: 270, width: 824 }}>
          <div style={LABEL}>THE FOUR ANSWERS, IN THEM</div>
          {ANSWERS.map((row) => (
            <div key={row.what} style={{ display: "grid", gridTemplateColumns: "1fr 400px", alignItems: "center", height: 86, borderTop: `1px solid ${C.line}` }}>
              <div style={{ ...text(T.body, C.navy, 500) }}>{row.what}</div>
              <div style={{ ...mono(T.label, row.tone === "success" ? C.success : C.danger, 600) }}>{row.answer}</div>
            </div>
          ))}
          <div style={{ height: 0, borderTop: `1px solid ${C.line}` }} />
        </Show>
      </Show>
    </>
  );
};

