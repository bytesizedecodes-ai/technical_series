// Starting an episode: give a seed and either brainstorm topics or brief it directly.
import { api } from "../api.js";
import { h, icon } from "../dom.js";
import { agentChip, toast } from "../ui.js";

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

  const input = h("textarea", {
    class: "textarea",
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

  const message = h("p", { class: "field-error", id: "seed-error", role: "alert" });
  const buttons = h("div", { class: "row" });
  const drawButtons = () => {
    const disabled = Boolean(busy);
    buttons.replaceChildren(
      h("button", { class: "btn btn--primary", type: "button", onclick: () => void start("pitch"), disabled, "aria-busy": busy === "pitch" }, icon("bot"), busy === "pitch" ? "Pitching topics…" : "Brainstorm topics"),
      h("span", { class: "muted small" }, "or"),
      h("button", { class: "btn", type: "button", onclick: () => void start("brief"), disabled, "aria-busy": busy === "brief" }, icon("bot"), busy === "brief" ? "Drafting the brief…" : "Use this as the brief"),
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
    h("div", { class: "page-head" }, h("div", null, h("div", { class: "eyebrow" }, "Intake"), h("h1", null, "New episode"))),
    h(
      "div",
      { class: "split" },
      h(
        "form",
        {
          class: "pane",
          "aria-labelledby": "intake-title",
          onsubmit: (event) => {
            event.preventDefault();
            void start("pitch");
          },
        },
        h("div", { class: "pane__head" }, h("h2", { id: "intake-title" }, "00 / INTAKE")),
        h(
          "div",
          { class: "pane__body stack" },
          h("div", { class: "field" }, h("label", { for: "seed" }, "What should the episode be about?"), input, h("p", { class: "hint", id: "seed-hint" }, "A rough idea is enough for a brainstorm. A paragraph naming the mechanism you want explained is enough for a brief.")),
          message,
          buttons,
        ),
      ),
      h(
        "aside",
        { class: "pane", "aria-labelledby": "flow-title" },
        h("div", { class: "pane__head" }, h("h2", { id: "flow-title" }, "WHAT HAPPENS NEXT")),
        h("ol", { class: "pane__body flow" }, ...FLOW.map((item, i) => h("li", { class: "flow__item" }, h("span", { class: "flow__n" }, String(i + 1).padStart(2, "0")), h("div", null, h("div", { class: "row" }, h("h3", null, item.title), agentChip(item.agent)), h("p", { class: "small muted" }, item.text))))),
      ),
    ),
  );
  input.focus();
}
