// Patchbay — browser app. Path routing, one live event stream, and views that refetch on change.
import { api, subscribe } from "./api.js";
import { h } from "./dom.js";
import { Badge, TabsList, TabsTrigger } from "./components.js";
import { debounce, errorState } from "./ui.js";
import { activityView } from "./views/activity.js";
import { episodesView } from "./views/episodes.js";
import { episodeView } from "./views/episode.js";
import { intakeView } from "./views/intake.js";
import { rackView } from "./views/rack.js";
import { settingsView } from "./views/settings.js";

const MARK = h(
  "svg",
  { class: "wordmark__mark", viewBox: "0 0 32 32", "aria-hidden": "true" },
  ...[
    ["rect", { width: 32, height: 32, rx: 6, fill: "#0F172A" }],
    ["circle", { cx: 11, cy: 11, r: 4.2, fill: "none", stroke: "#ECEFF3", "stroke-width": 2 }],
    ["circle", { cx: 21, cy: 21, r: 4.2, fill: "none", stroke: "#1D4ED8", "stroke-width": 2 }],
    ["path", { d: "M11 15.5v5.7h5.5", fill: "none", stroke: "#ECEFF3", "stroke-width": 2 }],
  ].map(([tag, attrs]) => h(tag, attrs)),
);

const VIEWS = [
  { pattern: /^\/$/, tab: "episodes", title: "Episodes", mount: (main) => episodesView(main, app) },
  { pattern: /^\/new$/, tab: "episodes", title: "New episode", mount: (main) => intakeView(main, app) },
  { pattern: /^\/episodes\/(ep\d+)$/, tab: "episodes", title: "Episode", mount: (main, match) => episodeView(main, match[1], app) },
  { pattern: /^\/rack$/, tab: "rack", title: "Rack", mount: (main) => rackView(main, app) },
  { pattern: /^\/activity$/, tab: "activity", title: "Activity", mount: (main) => activityView(main, app) },
  { pattern: /^\/settings$/, tab: "settings", title: "Settings", mount: (main) => settingsView(main, app) },
];

const app = {
  needs: 0,
  live: true,
  settings: null,
  view: null,
  path: location.pathname,
  navigate(path) {
    history.pushState({}, "", path);
    render();
  },
};

function topbar(active) {
  const tab = (href, id, label, count) =>
    TabsTrigger(
      { as: "a", href, active: active === id, "aria-current": active === id ? "page" : undefined },
      label,
      count ? Badge({ variant: "destructive", class: "h-4 min-w-4 px-1 tabular-nums", "aria-label": `${count} need you` }, count) : null,
    );
  return h(
    "header",
    { class: "topbar", id: "topbar" },
    h("a", { class: "wordmark", href: "/", "aria-label": "Patchbay, episodes" }, MARK, h("span", { class: "wordmark__name" }, "PATCHBAY"), h("span", { class: "wordmark__sub" }, "TECHNICAL SERIES")),
    h("nav", { "aria-label": "Sections" }, TabsList({}, tab("/", "episodes", "Episodes", app.needs), tab("/rack", "rack", "Rack"), tab("/activity", "activity", "Activity"), tab("/settings", "settings", "Settings"))),
    h("div", { class: `topbar__status${app.live ? "" : " live--off"}`, role: "status" }, h("span", { class: "live" }, h("i", { class: "live__dot", "aria-hidden": "true" }), app.live ? "server connected" : "reconnecting…"), app.needs ? h("span", null, `${app.needs} waiting on you`) : null),
  );
}

function drawTopbar() {
  const bar = document.getElementById("topbar");
  const focused = bar.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  bar.replaceWith(topbar(VIEWS.find((view) => view.pattern.test(app.path))?.tab));
  if (focused) [...document.querySelectorAll("[data-slot=tabs-trigger]")].find((tab) => tab.getAttribute("href") === focused)?.focus();
}

async function refreshCounts() {
  try {
    const state = await api.get("/api/state");
    app.needs = state.episodes.filter((episode) => episode.needs_human).length;
    app.settings = state.settings;
    app.live = true;
  } catch {
    app.live = false;
  }
  drawTopbar();
}

const refetch = debounce(async () => {
  await refreshCounts();
  await app.view?.refresh?.();
}, 180);

function render() {
  app.path = location.pathname;
  const main = document.getElementById("main");
  app.view?.unmount?.();
  app.view = null;
  // The previous page goes before the next one mounts; a view only ever appends to main.
  main.replaceChildren();
  const route = VIEWS.find((view) => view.pattern.test(app.path));
  drawTopbar();
  if (!route) {
    main.replaceChildren(errorState(`There is no page at ${app.path}.`, () => app.navigate("/"), "No such page"));
    return;
  }
  document.title = `${route.title} — Patchbay`;
  const mount = () => {
    app.view?.unmount?.();
    try {
      app.view = route.mount(main, route.pattern.exec(app.path)) ?? null;
    } catch (error) {
      main.replaceChildren(errorState(error.message, mount));
    }
  };
  mount();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// Same-origin links travel through the router; anything with a modifier opens normally.
document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest("a[href]");
  if (!link || link.target || link.hasAttribute("download")) return;
  const href = link.getAttribute("href");
  if (/^[a-z]+:|^\/\//i.test(href)) return;
  event.preventDefault();
  app.navigate(href);
});
window.addEventListener("popstate", render);

// The one live stream: `change` refetches the visible view, `trace` streams into the episode view.
subscribe({
  change: () => refetch(),
  event: (message) => {
    refetch();
    app.view?.onEvent?.(message);
  },
  trace: (message) => app.view?.onTrace?.(message),
  error: () => {
    app.live = false;
    drawTopbar();
  },
});

app.refresh = refetch;
refetch();
render();
