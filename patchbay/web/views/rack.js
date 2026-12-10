// The rack: one unit per Hermes profile, with a pre-flight check of everything the pipeline needs.
import { api } from "../api.js";
import { elapsed, h, icon, setIntervalTick, timeAgo } from "../dom.js";
import { Button, Card, CardAction, CardHeader, CardTitle } from "../components.js";
import { badge, errorState, loadingState, STEP_TITLES, tokenNote } from "../ui.js";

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
const rail = (units, right = false) => h("div", { class: `rail${right ? " rail--right" : ""}`, "aria-hidden": "true" }, ...Array.from({ length: units }, () => h("i")));

export function rackView(main, app) {
  const gateways = h("span");
  const envBox = h("div");
  const rackBody = h("section", { class: "rack", "aria-label": "Agents" });
  const ticks = [];
  const tick = (fn) => ticks.push(fn);

  const drawEnv = (result) => {
    envBox.replaceChildren(
      h(
        "ul",
        { class: "env" },
        ...result.checks.map((check) => h("li", { class: check.status }, icon(check.status === "ok" ? "check" : check.status === "warn" ? "alert" : "x"), h("span", null, check.name), h("span", { class: "detail" }, check.detail))),
      ),
    );
  };

  const load = async () => {
    try {
      const rack = await api.get("/api/rack");
      ticks.length = 0;
      rackBody.replaceChildren(
        rail(rack.units.length),
        h("div", { class: "rack__body" }, CardHeader({ flush: true }, CardTitle({}, "Units"), CardAction({}, gateways)), h("ol", { class: "units" }, ...rack.units.map((unit, index) => unitRow(unit, index, rack.gateways, tick)))),
        rail(rack.units.length, true),
      );
      const team = Array.isArray(rack.gateways) ? rack.gateways.filter((gateway) => rack.units.some((unit) => unit.profile === gateway.profile)) : [];
      const down = team.filter((gateway) => !gateway.running).length;
      gateways.replaceChildren(badge(down ? "failed" : "done", team.length ? (down ? `${down} gateway${down === 1 ? "" : "s"} down` : "all gateways up") : "gateways unreachable"));
    } catch (error) {
      rackBody.replaceChildren(h("div", { class: "rack__state" }, errorState(error.message, load)));
      gateways.replaceChildren();
    }
  };
  const loadEnv = async () => {
    try {
      drawEnv(await api.get("/api/environment"));
    } catch (error) {
      envBox.replaceChildren(h("ul", { class: "env" }, h("li", { class: "fail" }, icon("x"), h("span", null, "Pre-flight"), h("span", { class: "detail" }, error.message))));
    }
  };

  envBox.append(loadingState("Running the pre-flight checks…"));
  rackBody.append(h("div", { class: "rack__state" }, loadingState("Reading the rack…")));
  main.append(
    h("div", { class: "page-head" }, h("h1", null, "Rack")),
    h("div", { class: "stack" },
      rackBody,
      Card({ as: "section", flush: true, "aria-label": "Pre-flight" }, CardHeader({ flush: true }, CardTitle({}, "Pre-flight"), CardAction({}, Button({ variant: "outline", size: "sm", onclick: () => void loadEnv() }, icon("refresh"), "Check again"))), envBox)),
  );
  const stop = setIntervalTick(() => ticks.forEach((fn) => fn()), 1000);
  void load();
  void loadEnv();
  return { refresh: load, unmount: stop };
}
