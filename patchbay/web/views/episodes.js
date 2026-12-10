// Every episode and where it stands.
import { api } from "../api.js";
import { h, icon, num, timeAgo } from "../dom.js";
import { Button, Card, TabsList, TabsTrigger, cn } from "../components.js";
import { badge, emptyState, errorState, loadingState, tokenNote, tracker } from "../ui.js";

const FILTERS = [
  { id: "all", label: "All", test: () => true },
  { id: "needs", label: "Needs you", test: (episode) => episode.needs_human },
  { id: "running", label: "In progress", test: (episode) => ["running", "draft"].includes(episode.status) || episode.active },
  { id: "finished", label: "Finished", test: (episode) => ["approved", "published", "imported"].includes(episode.status) },
];

const row = (episode) =>
  h(
    "a",
    { class: cn("episode-row", episode.needs_human && "episode-row--waiting"), href: `/episodes/${episode.id}`, "aria-label": `${episode.id} ${episode.title}` },
    h(
      "div",
      { style: { minWidth: 0 } },
      h("div", { class: "episode-row__id" }, episode.id, episode.spec?.target_seconds ? ` · about ${num(episode.spec.target_seconds)} s` : "", episode.duration ? ` · ${num(Math.round(episode.duration))} s` : ""),
      h("div", { class: "episode-row__title" }, episode.title),
      episode.thesis ? h("div", { class: "episode-row__thesis" }, episode.thesis) : episode.seed ? h("div", { class: "episode-row__thesis" }, episode.seed) : null,
    ),
    tracker(episode, { compact: true }),
    h("div", { class: "episode-row__meta" }, badge(episode.needs_human ? "needs_human" : episode.status), tokenNote(episode), episode.updated_at ? h("span", { title: new Date(episode.updated_at * 1000).toLocaleString() }, timeAgo(episode.updated_at)) : null),
  );

export function episodesView(main, app) {
  let episodes = null;
  let filter = "all";
  const list = h("div", { class: "episode-list" });
  const count = h("span", { class: "count" });
  const filters = TabsList({ role: "group", "aria-label": "Filter episodes" });

  const draw = () => {
    const current = FILTERS.find((option) => option.id === filter) ?? FILTERS[0];
    const shown = (episodes ?? []).filter(current.test);
    filters.replaceChildren(
      ...FILTERS.map((option) => TabsTrigger({ type: "button", active: option.id === filter, "aria-pressed": option.id === filter, onclick: () => { filter = option.id; draw(); } }, option.label)),
    );
    count.textContent = `${shown.length} of ${episodes.length}`;
    if (!episodes.length) {
      list.replaceChildren(
        Card({}, emptyState({
          title: "No episodes yet",
          text: "Patchbay runs your four Hermes profiles through one pipeline — brief, script, scenes, render, package — and brings each stage to you for a sign-off.",
          action: Button({ as: "a", href: "/new" }, icon("plus"), "Start the first episode"),
        })),
      );
      return;
    }
    // The spread matters: a single array argument would be flattened to text.
    list.replaceChildren(
      ...(shown.length
        ? shown.map(row)
        : [
            Card({}, emptyState({
              title: current.id === "needs" ? "Nothing is waiting on you" : "No episodes here",
              text: current.id === "needs"
                ? "Agents can work in the background. When a stage needs a sign-off, it appears here and in the counter on the Episodes tab."
                : "No episode matches this filter yet.",
            })),
          ]),
    );
  };

  const load = async () => {
    try {
      const state = await api.get("/api/state");
      episodes = state.episodes;
      app.settings = state.settings;
      draw();
    } catch (error) {
      list.replaceChildren(Card({}, errorState(error.message, load)));
    }
  };

  main.append(
    h(
      "div",
      { class: "page-head" },
      h("h1", null, "Episodes ", count),
      h("div", { class: "row" }, filters, Button({ as: "a", href: "/new" }, icon("plus"), "New episode")),
    ),
    list,
  );
  list.append(Card({}, loadingState("Loading episodes…")));
  void load();
  return { refresh: load };
}
