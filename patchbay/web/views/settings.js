// Operator settings: how much the agents may do on their own.
import { api } from "../api.js";
import { h, icon } from "../dom.js";
import { Alert, AlertDescription, Button, Card, CardContent, CardHeader, CardTitle, Field, FieldDescription, Input, Label, Switch } from "../components.js";
import { errorState, loadingState, toast } from "../ui.js";

const ROLES = ["orchestrator", "researcher", "builder", "critic"];

const numberField = (settings, key, label, hint, min, max) =>
  Field({}, Label({ for: `set-${key}` }, label), Input({ id: `set-${key}`, name: key, type: "number", min, max, step: 1, value: settings[key], "aria-describedby": `set-${key}-hint` }), FieldDescription({ id: `set-${key}-hint` }, hint));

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
      toast("Settings saved. They apply to the next agent run.", "success");
      draw();
    } catch (err) {
      error.replaceChildren(Alert({ variant: "destructive" }, icon("alert"), AlertDescription({}, err.message)));
    }
  };

  const draw = () => {
    form.replaceChildren(
      Card(
        { as: "section", "aria-labelledby": "set-auto" },
        CardHeader({}, CardTitle({ id: "set-auto" }, "How far the agents go on their own")),
        CardContent(
          { class: "grid gap-5" },
          h("div", { class: "grid-2" }, numberField(settings, "maxFixRounds", "Automatic fix rounds", "How many times the critic may send work back to an agent before it comes to you with the findings unresolved.", 0, 20), numberField(settings, "maxConcurrentRuns", "Concurrent runs", "Agent runs in flight at once. Two episodes can work in parallel if they use different profiles.", 1, 20)),
          numberField(settings, "maxRunMinutes", "Run time limit", "An agent run still going after this many minutes is stopped. Its thread can be resumed with Retry.", 1, 1440),
          Field(
            {},
            Label({ for: "set-toolsets" }, "Toolsets per profile"),
            h("div", { class: "toolsets", id: "set-toolsets" }, ...ROLES.flatMap((role) => [h("label", { for: `toolsets-${role}` }, role), Input({ id: `toolsets-${role}`, name: `toolsets-${role}`, value: settings.toolsets[role] ?? "", spellcheck: "false" })])),
            FieldDescription({}, "Comma-separated Hermes toolsets. Kanban, delegation and browser tools are deliberately left out, so the agents cannot touch a board or spawn other agents."),
          ),
          Field(
            {},
            Label({ for: "set-yolo" }, "Approvals"),
            h("label", { class: "switch-row" }, Switch({ id: "set-yolo", name: "yolo", checked: settings.yolo }), h("span", { class: "leading-snug" }, "Run agents unattended (skip command approval prompts). ", h("span", { class: "muted" }, "Leave this on for autonomous runs. With it off, an agent that asks for approval waits for an answer nobody gives, until the run limit stops it."))),
          ),
        ),
      ),
      error,
      h("div", { class: "row" }, Button({ type: "submit" }, icon("check"), "Save settings"), Button({ as: "a", variant: "outline", href: "/rack" }, "Check the rack")),
      Card(
        { as: "section", "aria-labelledby": "set-paths" },
        CardHeader({}, CardTitle({ id: "set-paths" }, "Where things live")),
        CardContent({}, h("dl", { class: "kv" }, h("dt", null, "Repository"), h("dd", { class: "mono" }, app.root ?? ""), h("dt", null, "Patchbay data"), h("dd", { class: "mono" }, app.dataDir ?? ""), h("dt", null, "Sign-offs"), h("dd", null, "Nothing passes a sign-off without you. Four per episode: brief, script, visuals and voice, master and package."))),
      ),
      Card(
        { as: "section", "aria-labelledby": "set-dev" },
        CardHeader({}, CardTitle({ id: "set-dev" }, "Changing Patchbay")),
        CardContent(
          {},
          h(
            "dl",
            { class: "kv" },
            h("dt", null, "Ask the patchbay agent"),
            h("dd", null, "In Hermes, the ", h("span", { class: "mono" }, "patchbay"), " profile, a member of the ", h("span", { class: "mono" }, "Youtube-content-creation"), " room, develops and maintains this console. It takes questions, bugs and change requests, and keeps ", h("span", { class: "mono" }, "patchbay/ROADMAP.md"), " of what is open."),
            h("dt", null, "Try a change for free"),
            h("dd", null, h("span", { class: "mono" }, "cd patchbay && npm run rehearse"), " runs the real app with scripted agents in a scratch copy, on port 4180. A real agent run spends tokens."),
            h("dt", null, "The code"),
            h("dd", null, h("span", { class: "mono" }, "patchbay/DEVELOPING.md"), " is the map of the code, the rules and the way to verify a change."),
          ),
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
      form.replaceChildren(Card({}, errorState(err.message, load)));
    }
  };

  form.addEventListener("submit", save);
  form.append(Card({}, loadingState("Loading settings…")));
  main.append(h("div", { class: "page-head" }, h("h1", null, "Settings")), form);
  void load();
  return { refresh: () => (dirty ? undefined : load()) };
}
