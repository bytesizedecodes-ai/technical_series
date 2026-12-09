// The rack: one unit per Hermes profile, with a pre-flight check of everything the pipeline needs.
import { api } from "../api.js";
import { elapsed, h, icon, setIntervalTick, timeAgo } from "../dom.js";
import { chip, errorState, loadingState, STEP_TITLES, tokenNote } from "../ui.js";

const now = () => Math.floor(Date.now() / 1000);

function unitRow(unit, index, gateways, tick) {
  const active = unit.active;
  const lastFailed = unit.last && ["failed", "cancelled", "interrupted"].includes(unit.last.status);
  const led = active ? "led--running" : lastFailed ? "led--failed" : "led";
  const gateway = Array.isArray(gateways) ? gateways.find((g) => g.profile === unit.profile) : null;
  const link = gateway ? (gateway.running ? `gateway up` : "gateway down") : "gateway unknown";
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
    { class: `unit${gateway && !gateway.running ? " unit--down" : ""}`, "aria-label": `${unit.profile}: ${active ? "running" : "idle"}` },
    h("span", { class: "unit__n" }, `U${index + 1}`),
    h("div", { class: "unit__id" }, h("div", { class: "unit__name" }, h("i", { class: `led ${led}`, "aria-hidden": "true" }), unit.profile), h("div", { class: "unit__role" }, unit.role)),
    status,
    h("div", { class: "unit__side" }, h("span", { class: gateway && !gateway.running ? "unit__err" : "muted" }, link), h("span", { class: "muted" }, tokenNote(unit, "Tokens used through Patchbay"))),
  );
}

/** A rack rail with one screw per unit. */
const rail = (units) => h("div", { class: "rail", "aria-hidden": "true" }, ...Array.from({ length: units }, () => h("i")));

export function rackView(main, app) {
  const gateways = h("span");
  const env = h("ul", { class: "env" });
  const rackBody = h("div", { class: "rack" });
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
      rackBody.replaceChildren(
        rail(rack.units.length),
        h("ol", { class: "units" }, ...rack.units.map((unit, index) => unitRow(unit, index, rack.gateways, tick))),
        h("div", { class: "rail rail--right", "aria-hidden": "true" }, ...Array.from({ length: rack.units.length }, () => h("i"))),
      );
      const team = Array.isArray(rack.gateways) ? rack.gateways.filter((gateway) => rack.units.some((unit) => unit.profile === gateway.profile)) : [];
      const down = team.filter((gateway) => !gateway.running).length;
      gateways.replaceChildren(chip(down ? "failed" : "done", team.length ? (down ? `${down} gateway${down === 1 ? "" : "s"} down` : "all gateways up") : "gateways unreachable"));
    } catch (error) {
      rackBody.replaceChildren(h("div", { class: "rack__state" }, errorState(error.message, load)));
      gateways.replaceChildren();
    }
  };
  const loadEnv = async () => {
    try {
      drawEnv(await api.get("/api/environment"));
    } catch (error) {
      env.replaceChildren(h("li", { class: "fail" }, icon("x"), h("span", null, "Pre-flight"), h("span", { class: "detail" }, error.message)));
    }
  };

  env.append(loadingState("Running the pre-flight checks…"));
  main.append(
    h("div", { class: "page-head" }, h("div", null, h("div", { class: "eyebrow" }, "Hermes profiles"), h("h1", null, "Rack"))),
    h("div", { class: "stack" },
      h("section", { class: "pane", "aria-label": "Agents" }, h("div", { class: "pane__head" }, h("h2", null, "UNITS"), h("span", { class: "spacer" }), gateways), h("div", { class: "pane__body" }, rackBody)),
      h("section", { class: "pane", "aria-label": "Pre-flight" }, h("div", { class: "pane__head" }, h("h2", { class: "spacer", style: { flex: 1 } }, "PRE-FLIGHT"), h("button", { class: "btn btn--small", onclick: () => void loadEnv() }, icon("refresh"), "Check again")), env),
    ),
  );
  const stop = setIntervalTick(() => ticks.forEach((fn) => fn()), 1000);
  void load();
  void loadEnv();
  return { refresh: load, unmount: stop };
}
