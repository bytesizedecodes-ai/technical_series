// Operator settings: how much the agents may do on their own.
import { api } from "../api.js";
import { h, icon } from "../dom.js";
import { errorState, loadingState, toast } from "../ui.js";

const ROLES = ["orchestrator", "researcher", "builder", "critic"];

const numberField = (settings, key, label, hint, min, max) =>
  h("div", { class: "field" }, h("label", { for: `set-${key}` }, label), h("input", { class: "input", id: `set-${key}`, name: key, type: "number", min, max, step: 1, value: settings[key], "aria-describedby": `set-${key}-hint` }), h("p", { class: "hint", id: `set-${key}-hint` }, hint));

export function settingsView(main, app) {
  const form = h("form", { class: "settings", novalidate: "" });
  const error = h("div");
  let settings = null;
  // Edits in progress are never overwritten by a background refresh.
  let dirty = false;
  form.addEventListener("input", () => {
    dirty = true;
  });

  const save = async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const toolsets = Object.fromEntries(ROLES.map((role) => [role, String(data.get(`toolsets-${role}`) ?? "").trim()]));
    try {
      settings = await api.put("/api/settings", {
        yolo: data.get("yolo") === "on",
        maxFixRounds: Number(data.get("maxFixRounds")),
        maxConcurrentRuns: Number(data.get("maxConcurrentRuns")),
        maxRunMinutes: Number(data.get("maxRunMinutes")),
        toolsets,
      });
      error.replaceChildren();
      dirty = false;
      toast("Settings saved. They apply to the next agent run.");
      draw();
    } catch (err) {
      error.replaceChildren(h("p", { class: "banner", role: "alert" }, icon("alert"), err.message));
    }
  };

  const draw = () => {
    form.replaceChildren(
      h(
        "section",
        { class: "pane", "aria-labelledby": "set-auto" },
        h("div", { class: "pane__head" }, h("h2", { id: "set-auto" }, "HOW FAR THE AGENTS GO ON THEIR OWN")),
        h(
          "div",
          { class: "pane__body stack" },
          numberField(settings, "maxFixRounds", "Automatic fix rounds", "How many times the critic may send work back to an agent before it comes to you with the findings unresolved.", 0, 20),
          numberField(settings, "maxConcurrentRuns", "Concurrent runs", "Agent runs in flight at once. Two episodes can work in parallel if they use different profiles.", 1, 20),
          numberField(settings, "maxRunMinutes", "Run time limit", "An agent run still going after this many minutes is stopped. Its thread can be resumed with Retry.", 1, 1440),
          h("div", { class: "field" }, h("label", { for: "set-toolsets" }, "Toolsets per profile"), h("div", { class: "toolsets", id: "set-toolsets" }, ...ROLES.flatMap((role) => [h("label", { for: `toolsets-${role}` }, role), h("input", { class: "input", id: `toolsets-${role}`, name: `toolsets-${role}`, value: settings.toolsets[role] ?? "", spellcheck: "false" })])), h("p", { class: "hint" }, "Comma-separated Hermes toolsets. Kanban, delegation and browser tools are deliberately left out, so the agents cannot touch a board or spawn other agents.")),
          h(
            "div",
            { class: "field" },
            h("label", { for: "set-yolo" }, "Approvals"),
            h("div", { class: "check" }, h("input", { type: "checkbox", id: "set-yolo", name: "yolo", checked: settings.yolo }), h("span", null, "Run agents unattended (skip command approval prompts). ", h("span", { class: "muted" }, "Leave this on for autonomous runs. With it off, an agent that asks for approval waits for an answer nobody gives, until the run limit stops it."))),
          ),
        ),
      ),
      error,
      h("div", { class: "row" }, h("button", { class: "btn btn--primary", type: "submit" }, icon("check"), "Save settings"), h("a", { class: "btn", href: "/rack" }, "Check the rack")),
      h(
        "section",
        { class: "pane", "aria-labelledby": "set-paths" },
        h("div", { class: "pane__head" }, h("h2", { id: "set-paths" }, "WHERE THINGS LIVE")),
        h("dl", { class: "kv pane__body" }, h("dt", null, "Repository"), h("dd", { class: "mono" }, app.root ?? ""), h("dt", null, "Patchbay data"), h("dd", { class: "mono" }, app.dataDir ?? ""), h("dt", null, "Sign-offs"), h("dd", null, "Nothing passes a sign-off without you. Four per episode: brief, script, visuals and voice, master and package.")),
      ),
      h(
        "section",
        { class: "pane", "aria-labelledby": "set-dev" },
        h("div", { class: "pane__head" }, h("h2", { id: "set-dev" }, "CHANGING PATCHBAY")),
        h(
          "dl",
          { class: "kv pane__body" },
          h("dt", null, "Ask the patchbay agent"),
          h("dd", null, "In Hermes, the ", h("span", { class: "mono" }, "patchbay"), " profile, a member of the ", h("span", { class: "mono" }, "Youtube-content-creation"), " room, develops and maintains this console. It takes questions, bugs and change requests, and keeps ", h("span", { class: "mono" }, "patchbay/ROADMAP.md"), " of what is open."),
          h("dt", null, "Try a change for free"),
          h("dd", null, h("span", { class: "mono" }, "cd patchbay && npm run rehearse"), " runs the real app with scripted agents in a scratch copy, on port 4180. A real agent run spends tokens."),
          h("dt", null, "The code"),
          h("dd", null, h("span", { class: "mono" }, "patchbay/DEVELOPING.md"), " is the map of the code, the rules and the way to verify a change."),
        ),
      ),
    );
  };

  const load = async () => {
    try {
      const state = await api.get("/api/state");
      settings = state.settings;
      app.root = state.root;
      app.dataDir = state.data_dir;
      draw();
    } catch (err) {
      form.replaceChildren(errorState(err.message, load));
    }
  };

  form.addEventListener("submit", save);
  form.append(loadingState("Loading settings…"));
  main.append(h("div", { class: "page-head" }, h("div", null, h("div", { class: "eyebrow" }, "Operator"), h("h1", null, "Settings"))), form);
  void load();
  return { refresh: () => (dirty ? undefined : load()) };
}
