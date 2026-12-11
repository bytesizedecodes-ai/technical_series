import type { CSSProperties } from "react";
import { FILL, OVERLAY, Screen, Show, heading, mono, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C, T } from "../../../theme";
import { Window } from "../../../components/Code";
import { Tag } from "../../../components/Diagram";

// 09 / NEXT: ONE COMMAND — the tease, the bridge, the sources. C: next episode's artifact · A: the bridge and
// the next episode's title, then the primary sources held to the end of the film. The bridge points at the
// video's description and nowhere else: no episode speaks or shows a site address.

const AT: CSSProperties = { position: "absolute", left: 96, right: 96 };
const LABEL: CSSProperties = { ...text(T.label, C.muted, 600), letterSpacing: "0.04em" };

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

/** A short downward arrow, the one way the system joins a step to the next below it. */
const Down: React.FC<{ top: number }> = ({ top }) => (
  <svg width={1920} height={1080} style={OVERLAY}>
    <line x1={116} y1={top} x2={116} y2={top + 54} stroke={C.accent} strokeWidth={3} />
    <polygon points={`116,${top + 68} ${108},${top + 54} ${124},${top + 54}`} fill={C.accent} />
  </svg>
);

export const BridgeScene: React.FC<SceneProps> = ({ scene, t, at, end }) => {
  const tease = at("next-artifact");
  const bridge = at("bridge");
  const next = at("next");

  return (
    <>
      {/* Next episode's artifact: one sentence, one command, forty-eight bytes */}
      <Show t={t} from={0} out={bridge} style={FILL}>
        <Screen category="C" chapter={scene.chapter} title="Next comes the lock itself" />
        <Show t={t} from={tease + 2.1} dist={0} style={{ ...AT, top: 232 }}>
          <div style={LABEL}>BEFORE · message.txt · 31 BYTES</div>
          <div style={{ ...heading(44), marginTop: 10 }}>“Meet me at the bridge at nine.”</div>
        </Show>
        <Show t={t} from={tease + 4.7} dist={0} style={FILL}>
          <Down top={346} />
          <Tag x={150} top={368}>
            ONE COMMAND
          </Tag>
          <div style={{ ...AT, top: 430 }}>
            <Window title="TERMINAL" meta="EXPLAINED IN THE NEXT EPISODE">
              <div style={{ ...mono(T.code, C.navy, 500) }}>
                <span style={{ color: C.muted }}>$ </span>
                {"openssl enc -aes-256-cbc -pbkdf2 -in message.txt -out message.enc -pass pass:river-lantern-77"}
              </div>
            </Window>
          </div>
        </Show>
        <Show t={t} from={tease + 6.3} dist={0} style={FILL}>
          <Down top={588} />
          <Tag x={150} top={610}>
            AFTERWARDS
          </Tag>
          <div style={{ ...AT, top: 672 }}>
            <div style={{ ...LABEL, ...text(T.label, C.accentInk, 600) }}>AFTER · message.enc · 48 BYTES</div>
            <div style={{ marginTop: 14 }}>
              {CIPHERTEXT.map((line) => (
                <div key={line.offset} style={{ ...mono(T.code, C.charcoal), lineHeight: 1.6 }}>
                  <span style={{ color: C.muted }}>{line.offset}  </span>
                  <span>{line.hex}</span>
                  <span style={{ color: C.muted }}>  {line.text}</span>
                </div>
              ))}
            </div>
          </div>
        </Show>
        <Show t={t} from={tease + 9.8} style={{ ...AT, top: 872, ...heading(36, 500), lineHeight: 1.3 }}>
          Forty-eight bytes that say nothing — until someone with the right secret reads them again.
        </Show>
      </Show>

      {/* The bridge: what the description holds */}
      <Show t={t} from={bridge} out={next} style={FILL}>
        <Screen category="A" chapter={scene.chapter} title="This episode, in writing" />
        <Show t={t} from={bridge + 0.4} style={{ ...AT, top: 250 }}>
          <div style={{ ...text(38, C.navy, 500), lineHeight: 1.3 }}>Every source I cited</div>
          <Show t={t} from={bridge + 1.4} dist={0} style={{ ...text(38, C.navy, 500), lineHeight: 1.3, marginTop: 26 }}>
            A plain definition of every term you just heard
          </Show>
        </Show>
        <Show t={t} from={bridge + 4.4} style={{ ...AT, top: 520 }}>
          <div style={{ borderTop: `1.5px solid ${C.line}`, paddingTop: 40 }}>
            <div style={{ ...text(T.label, C.accentInk, 600), letterSpacing: "0.08em" }}>WHERE TO FIND THEM</div>
            <div style={{ ...heading(64), color: C.accentInk, marginTop: 18 }}>The description of this video</div>
          </div>
        </Show>
      </Show>

      {/* The next episode */}
      <Show t={t} from={next} out={end} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ ...AT, top: 360, ...text(26, C.accentInk, 600), letterSpacing: "0.08em" }}>NEXT · COURSE 1 · EPISODE 1</div>
        <div style={{ ...AT, top: 412, ...heading(72), lineHeight: 1.18 }}>
          What Is Cryptography?
          <br />
          Locking a Message in Plain Sight.
        </div>
      </Show>

      {/* The sources, held to the end */}
      <Show t={t} from={end + 0.3} dist={0} style={FILL}>
        <Screen category="A" chapter={scene.chapter} />
        <div style={{ position: "absolute", left: 140, right: 140, top: 170 }}>
          <div style={{ height: 1.5, background: C.line }} />
          <div style={{ ...text(T.label, C.muted, 600), letterSpacing: "0.1em", marginTop: 30 }}>PRIMARY SOURCES &amp; SPECIFICATIONS</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px 72px", marginTop: 40 }}>
            {SOURCES.map((source) => (
              <div key={source.title}>
                <div style={{ ...text(T.label, C.navy, 600), lineHeight: 1.3 }}>{source.title}</div>
                <div style={{ ...text(T.small, C.muted), marginTop: 6 }}>{source.detail}</div>
              </div>
            ))}
          </div>
          <div style={{ ...text(T.small, C.charcoal), borderTop: `1px solid ${C.lineSoft}`, marginTop: 44, paddingTop: 24 }}>
            Wiretap, bucket and header responses recorded on this machine, 11 December 2026
          </div>
        </div>
      </Show>
    </>
  );
};
