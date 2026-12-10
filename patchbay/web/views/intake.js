// Starting an episode: give a seed and either brainstorm topics or brief it directly.
import { api } from "../api.js";
import { h, icon } from "../dom.js";
import { Button, Card, CardContent, CardHeader, CardTitle, Field, FieldDescription, FieldError, Label, Textarea } from "../components.js";
import { agentBadge, toast } from "../ui.js";

const FLOW = [
  { title: "Pitches", agent: "researcher", text: "Four topics from current AI and security developments, each checked against its primary sources. You choose one, or write your own brief." },
  { title: "Brief", agent: "orchestrator", text: "Thesis, audience, length and chapters. You sign it off before any research is done." },
  { title: "Script", agent: "researcher", text: "Every claim checked against a primary source, then the narration. The critic audits it first; you sign it off second." },
  { title: "Narration", agent: "patchbay", text: "Patchbay builds the draft narration track and the timeline. Your own recordings go into the episode's voice folder whenever they are ready; every render merges them." },
  { title: "Scenes", agent: "builder", text: "Remotion scenes showing the subject's real artifacts. You review the stills and record your voiceover." },
  { title: "Render & package", agent: "critic", text: "Patchbay renders and verifies the master; the critic writes the title, description and chapters. You watch it once and sign off." },
];

export function intakeView(main, app) {
  let error = null;
  let busy = null;

  const input = Textarea({
    id: "seed",
    rows: 5,
    placeholder: "e.g. Why “harvest now, decrypt later” makes today’s recorded TLS traffic a problem, for developers who do not live in cryptography",
    "aria-describedby": "seed-hint seed-error",
  });
  input.addEventListener("input", () => {
    if (!error) return;
    error = null;
    input.removeAttribute("aria-invalid");
    message.replaceChildren();
  });

  const message = FieldError({ id: "seed-error" });
  const buttons = h("div", { class: "row" });
  const drawButtons = () => {
    const disabled = Boolean(busy);
    buttons.replaceChildren(
      Button({ type: "button", onclick: () => void start("pitch"), disabled, "aria-busy": busy === "pitch" }, icon("bot"), busy === "pitch" ? "Pitching topics…" : "Brainstorm topics"),
      h("span", { class: "muted small" }, "or"),
      Button({ variant: "outline", type: "button", onclick: () => void start("brief"), disabled, "aria-busy": busy === "brief" }, icon("text"), busy === "brief" ? "Drafting the brief…" : "Use this as the brief"),
    );
  };

  const start = async (kind) => {
    const text = input.value.trim();
    if (!text) {
      error = "Write a sentence or two first. The agents work from what you give them.";
      input.setAttribute("aria-invalid", "true");
      message.textContent = error;
      input.focus();
      return;
    }
    busy = kind;
    drawButtons();
    try {
      const detail = await api.post("/api/episodes", kind === "pitch" ? { seed: text } : { brief: text });
      toast(`Started ${detail.episode.id}: the ${kind === "pitch" ? "researcher is pitching topics" : "orchestrator is drafting the brief"}.`);
      app.navigate(`/episodes/${detail.episode.id}`);
    } catch (err) {
      error = err.message;
      busy = null;
      message.textContent = error;
      drawButtons();
    }
  };
  drawButtons();

  main.append(
    h("div", { class: "page-head" }, h("h1", null, "New episode")),
    h(
      "div",
      { class: "split" },
      Card(
        { as: "form", "aria-labelledby": "intake-title", onsubmit: (event) => { event.preventDefault(); void start("pitch"); } },
        CardHeader({}, CardTitle({ id: "intake-title" }, "Start an episode")),
        CardContent({ class: "gap-4" },
          Field({}, Label({ for: "seed" }, "What should the episode be about?"), input, FieldDescription({ id: "seed-hint" }, "A rough idea is enough for a brainstorm. A paragraph naming the mechanism you want explained is enough for a brief.")),
          message,
          buttons,
        ),
      ),
      Card(
        { as: "aside", "aria-labelledby": "flow-title" },
        CardHeader({}, CardTitle({ id: "flow-title" }, "What happens next")),
        CardContent({}, h("ol", { class: "flow" }, ...FLOW.map((item, i) => h("li", { class: "flow__item" }, h("span", { class: "flow__n" }, String(i + 1).padStart(2, "0")), h("div", null, h("div", { class: "row" }, h("h3", null, item.title), agentBadge(item.agent)), h("p", { class: "small muted" }, item.text)))))),
      ),
    ),
  );
  input.focus();
}
