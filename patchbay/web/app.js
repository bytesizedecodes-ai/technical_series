// Patchbay — the browser app. Path routing, one live event stream, and views that refetch when a file
// in the repository changes.
import { subscribe } from "./api.js";
import { h } from "./dom.js";
import { TabsList, TabsTrigger } from "./components.js";
import { debounce, errorState } from "./ui.js";
import { activityView } from "./views/activity.js";
import { courseView } from "./views/course.js";
import { coursesView } from "./views/courses.js";
import { episodeView } from "./views/episode.js";
import { episodesView } from "./views/episodes.js";
import { homeView } from "./views/home.js";
import { methodView } from "./views/method.js";
import { pitchesView } from "./views/pitches.js";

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
  { pattern: /^\/$/, tab: "home", title: "Home", mount: (main) => homeView(main, app) },
  { pattern: /^\/courses$/, tab: "courses", title: "Courses", mount: (main) => coursesView(main, app) },
  { pattern: /^\/courses\/([\w-]+)$/, tab: "courses", title: "Course", mount: (main, match) => courseView(main, match[1], app) },
  { pattern: /^\/method$/, tab: "courses", title: "Method", mount: (main) => methodView(main, app) },
  { pattern: /^\/episodes$/, tab: "episodes", title: "Episodes", mount: (main) => episodesView(main, app) },
  { pattern: /^\/episodes\/(ep\d+)$/, tab: "episodes", title: "Episode", mount: (main, match) => episodeView(main, match[1], app) },
  { pattern: /^\/pitches$/, tab: "pitches", title: "Pitches", mount: (main) => pitchesView(main, app) },
  { pattern: /^\/activity$/, tab: "activity", title: "Activity", mount: (main) => activityView(main, app) },
];

const app = {
  live: true,
  view: null,
  path: location.pathname,
  navigate(path) {
    history.pushState({}, "", path);
    render();
  },
};

function topbar(active) {
  const tab = (href, id, label) => TabsTrigger({ as: "a", href, active: active === id, "aria-current": active === id ? "page" : undefined }, label);
  return h(
    "header",
    { class: "topbar", id: "topbar" },
    h("a", { class: "wordmark", href: "/", "aria-label": "Patchbay, home" }, MARK, h("span", { class: "wordmark__name" }, "PATCHBAY"), h("span", { class: "wordmark__sub" }, "TECHNICAL SERIES")),
    h("nav", { "aria-label": "Sections" }, TabsList({}, tab("/", "home", "Home"), tab("/courses", "courses", "Courses"), tab("/episodes", "episodes", "Episodes"), tab("/pitches", "pitches", "Pitches"), tab("/activity", "activity", "Activity"))),
    h("div", { class: `topbar__status${app.live ? "" : " live--off"}`, role: "status" }, h("span", { class: "live" }, h("i", { class: "live__dot", "aria-hidden": "true" }), app.live ? "watching the repository" : "reconnecting…")),
  );
}

function drawTopbar() {
  const bar = document.getElementById("topbar");
  const focused = bar.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  bar.replaceWith(topbar(VIEWS.find((view) => view.pattern.test(app.path))?.tab));
  const next = document.getElementById("topbar");
  if (focused) [...next.querySelectorAll("[data-slot=tabs-trigger]")].find((tab) => tab.getAttribute("href") === focused)?.focus();
  // On a narrow screen the nav scrolls sideways: the open section is brought in front of the edge fade.
  const nav = next.querySelector("nav");
  const current = nav.querySelector('[aria-current="page"]');
  if (current) {
    const c = current.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    const edge = n.right - (parseFloat(getComputedStyle(nav).paddingRight) || 0);
    if (c.right > edge) nav.scrollLeft += c.right - edge + 8;
    else if (c.left < n.left) nav.scrollLeft += c.left - n.left - 8;
  }
  // Once the nav has scrolled, what peeks out at the left is only the end of the previous section: fade it.
  nav.addEventListener("scroll", () => nav.classList.toggle("is-scrolled", nav.scrollLeft > 2), { passive: true });
  nav.classList.toggle("is-scrolled", nav.scrollLeft > 2);
}

const refetch = debounce(async () => {
  app.live = true;
  drawTopbar();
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

// The one live stream: `change` means a file in the repository was added, removed or rewritten.
subscribe({
  change: () => refetch(),
  error: () => {
    app.live = false;
    drawTopbar();
  },
});

app.refresh = refetch;
drawTopbar();
render();
