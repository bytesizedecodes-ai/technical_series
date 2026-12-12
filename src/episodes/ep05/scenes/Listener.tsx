import { Arrow, Marker, Node, Tag } from "../../../components/Diagram";
import { FILL, Screen, Show, text } from "../../../components/Screen";
import type { SceneProps } from "../../../episode";
import { C } from "../../../theme";
import { prog } from "../../../anim";
import { AT, LABEL, ACCENT_LABEL } from "../parts";
import { said } from "../timing";

// 03 / THE LISTENER — the data's route, every box that can copy it, and the wiretap with its two properties.
// B · B. The same path is drawn twice: first bare, then with the wiretap on it — a before and after.

export const ListenerScene: React.FC<SceneProps> = (p) => {
  const { scene, t, at } = p;
  const w = (cue: string, word = 1) => said(p, cue, word);
  const wiretapAt = at("listen-4");

  return (
    <>
      {/* The route: device, boxes, server */}
      <Show t={t} from={0} out={wiretapAt} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="Your data's route across the network" />
        <div style={{ ...AT, top: 340 }}>
          <Node x={96} y={0} w={300} title="YOUR DEVICE" sub="where the login is typed" />
          <Node x={572} y={0} w={300} title="THE ROUTER" sub="the box that hands traffic on" faded />
          <Node x={1048} y={0} w={300} title="A MACHINE IN BETWEEN" sub="one of the boxes on the route" faded />
          <Node x={1524} y={0} w={300} title="THE SERVER" sub="the machine on the other end" faded />
          <Arrow x1={396} x2={572} y={50} progress={prog(t, w("listen-2", 8), 0.8)} />
          <Arrow x1={872} x2={1048} y={50} progress={prog(t, w("listen-3", 2), 0.8)} />
          <Arrow x1={1348} x2={1524} y={50} progress={prog(t, w("listen-3", 10), 0.8)} />
        </div>
        <Show t={t} from={w("listen-3", 16)} style={{ ...AT, top: 540 }}>
          <div style={text(36, C.dangerInk, 600)}>Every box on the path can copy what passes.</div>
        </Show>
        <Show t={t} from={w("listen-1", 2)} style={{ ...AT, top: 620 }}>
          <div style={text(30, C.muted)}>The attacker sits somewhere on that path.</div>
        </Show>
        <Show t={t} from={w("listen-1", 2)} style={{ ...AT, top: 672 }}>
          <div style={LABEL}>SOMEWHERE BETWEEN THE TWO ENDS</div>
        </Show>
      </Show>

      {/* The wiretap, on the same path */}
      <Show t={t} from={wiretapAt} style={FILL}>
        <Screen category="B" chapter={scene.chapter} title="The wiretap" />
        <Show t={t} from={w("listen-4", 14)} style={{ ...AT, top: 250 }}>
          <Tag x={810} top={0} width={300} tone="warning" align="center">THE WIRETAP</Tag>
        </Show>
        <div style={{ ...AT, top: 340 }}>
          <Node x={96} y={0} w={300} title="YOUR DEVICE" />
          <Node x={572} y={0} w={300} title="THE ROUTER" />
          <Node x={1048} y={0} w={300} title="A MACHINE IN BETWEEN" />
          <Node x={1524} y={0} w={300} title="THE SERVER" />
          <Arrow x1={396} x2={572} y={50} progress={1} />
          <Arrow x1={872} x2={1048} y={50} progress={1} />
          <Arrow x1={1348} x2={1524} y={50} progress={1} />
        </div>
        <Show t={t} from={w("listen-4", 14)} style={{ ...AT, top: 0 }}>
          <Marker x={960} y={390} />
        </Show>
        <Show t={t} from={w("listen-4b", 10)} style={{ ...AT, top: 500 }}>
          <div style={text(28, C.muted)}>No specialist needed: a borrowed wifi, a machine inside the path, a monitor at the far end.</div>
        </Show>
        <Show t={t} from={w("listen-5", 4)} style={{ ...AT, top: 580 }}>
          <div style={text(40, C.navy, 600)}>It changes nothing. It records everything.</div>
        </Show>
        <Show t={t} from={w("listen-6", 12)} style={{ ...AT, top: 740 }}>
          <div style={ACCENT_LABEL}>ITS FIRST RECORDING: A PLAIN-LINE LOGIN</div>
        </Show>
      </Show>
    </>
  );
};
