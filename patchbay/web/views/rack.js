// The rack: one unit per Hermes profile, with a pre-flight check of everything the pipeline needs.
import { api } from "../api.js";
import { elapsed, h, icon, setIntervalTick, timeAgo, tokens } from "../dom.js";
import { errorState, loadingState, STEP_TITLES } from "../ui.js";

const now = () => Math.floor(Date.now() / 1000);

function unit(unit, index, tick) {
  const active = unit.active;
  const lastFailed = unit.last && ["failed", "cancelled", "interrupted"].includes(unit.last.status);
  const led = active ? "led--running" : lastFailed ? "led--failed" : "led";
  const status = h("span", { class: "unit__now" });
  const paint = () => {
    status.replaceChildren(
      active
        ? h("span", null, h("a", { href: `/episodes/${active.episode_id}` }, active.episode_id), ` · ${STEP_TITLES[active.step] ?? active.step} · `, h("span", { "data-live": "1" }, elapsed(now() - active.since)))
        : h("span", null, h("span", { class: "muted" }, "Idle"), unit.last ? h("span", { class: "muted" }, ` · last: ${unit.last.episode_id} ${unit.last.status} ${timeAgo(unit.last.ended_at)}`) : "", unit.last?.error ? h("span", { class: "unit__err" }, ` · ${unit.last.error.split("\n")[0].slice(0, 90)}`) : ""),
    );
  };
  paint();
  tick(paint);
  return h(
    "li",
    { class: "unit", "aria-label": `${unit.profile}: ${active ? "running" : "idle"}` },
    h("span", { class: "unit__n" }, `U${index + 1}`),
    h("div", null, h("div", { class: "unit__name" }, h("i", { class: `led ${led}`, "aria-hidden": "true" }), unit.profile), h("div", { class: "unit__role" }, unit.role)),
    status,
    h("span", { class: "muted small nowrap", title: "Tokens used through Patchbay" }, `${tokens(unit.tokens)} tokens`),
  );
}

function rail() {
  return h("div", { class: "rail", "aria-hidden": "true" }, ...Array.from({ length: 5 }, () => h("i")));
}

export function rackView(main, app) {
  const units = h("ol", { class: "units" });
  const gateways = h("div", { class: "row" });
  const env = h("ul", { class: "env" });
  const rackBody = h("div", { class: "rack" }, rail(), units, h("div", { class: "rail rail--right", "aria-hidden": "true" }, ...Array.from({ length: 5 }, () => h("i"))));
  const ticks = [];
  const tick = (fn) => ticks.push(fn);

  const drawEnv = (result) => {
    env.replaceChildren(
      ...result.checks.map((check) =>
        h("li", { class: check.status }, icon(check.status === "ok" ? "check" : check.status === "warn" ? "alert" : "x"), h("span", null, check.name), h("span", { class: "detail" }, check.detail)),
      ),
    );
  };

  const load = async () => {
    try {
      const rack = await api.get("/api/rack");
      ticks.length = 0;
      units.replaceChildren(...rack.units.map((unit, index) => unit(unit, index, tick)));
      gateways.replaceChildren(
        ...(Array.isArray(rack.gateways)
          ? rack.gateways.map((gateway) => h("span", { class: `chip${gateway.running ? " chip--running" : " chip--failed"}` }, gateway.running ? "gateway up" : "gateway down", h("span", { class: "chip__name" }, gateway.profile)))
          : [h("span", { class: "chip chip--failed" }, "gateways unreachable")]),
      );
    } catch (error) {
      units.replaceChildren(h("li", { class: "unit" }, errorState(error.message, load)));
    }
  };
  const loadEnv = async () => {
    try {
      drawEnv(await api.get("/api/environment"));
    } catch (error) {
      env.replaceChildren(h("li", { class: "fail" }, icon("x"), h("span", null, "Pre-flight"), h("span", { class: "detail" }, error.message)));
    }
  };

  units.append(loadingState("Reading the rack…"));
  env.append(loadingState("Running the pre-flight checks…"));
  main.append(
    h("div", { class: "page-head" }, h("div", null, h("div", { class: "eyebrow" }, "Hermes profiles"), h("h1", null, "Rack"))),
    h("div", { class: "stack" },
      h("section", { class: "pane", "aria-label": "Agents" }, h("div", { class: "pane__head" }, h("h2", null, "UNITS"), gateways), h("div", { class: "pane__body" }, rackBody)),
      h("section", { class: "pane", "aria-label": "Pre-flight" }, h("div", { class: "pane__head" }, h("h2", { class: "spacer", style: { flex: 1 } }, "PRE-FLIGHT"), h("button", { class: "btn btn--small", onclick: () => void loadEnv() }, icon("refresh"), "Check again")), env),
    ),
  );
  const stop = setIntervalTick(() => ticks.forEach((fn) => fn()), 1000);
  void load();
  void loadEnv();
  return { refresh: load, unmount: stop };
}
