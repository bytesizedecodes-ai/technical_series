// Everything that happened, newest first, across every episode.
import { api } from "../api.js";
import { clock, h, timeAgo } from "../dom.js";
import { emptyState, errorState, loadingState } from "../ui.js";

const ACTOR = { patchbay: "Patchbay", you: "You" };

export function eventRow(event) {
  return h(
    "li",
    { class: `event${event.type ? ` event--${event.type}` : ""}` },
    h("time", { datetime: new Date(event.ts * 1000).toISOString(), title: new Date(event.ts * 1000).toLocaleString() }, clock(event.ts)),
    h("span", { class: "who" }, ACTOR[event.actor] ?? event.actor),
    event.episode_id ? h("a", { class: "mono small", href: `/episodes/${event.episode_id}` }, event.episode_id) : h("span", null),
    h("span", { class: "msg" }, event.message),
  );
}

export function activityView(main, app) {
  let events = [];
  let episodes = [];
  let filter = "";
  const list = h("ol", { class: "feed", "aria-label": "Activity" });
  const select = h("select", { class: "select", id: "activity-filter", onchange: () => { filter = select.value; draw(); } });
  const body = h("div", { class: "pane__body pane__body--flush" });

  const draw = () => {
    select.replaceChildren(h("option", { value: "" }, "All episodes"), ...episodes.map((episode) => h("option", { value: episode.id, selected: filter === episode.id }, `${episode.id} · ${episode.title}`)));
    const shown = events.filter((event) => !filter || event.episode_id === filter);
    body.replaceChildren(
      shown.length
        ? list
        : emptyState({ title: "Nothing here yet", text: filter ? "No activity for this episode yet. It appears here the moment an agent or a job starts." : "Start an episode and every agent run, sign-off and result shows up here." }),
    );
    list.replaceChildren(...shown.map(eventRow));
  };

  const load = async () => {
    try {
      [events, episodes] = await Promise.all([api.get("/api/activity?limit=150"), (await api.get("/api/state")).episodes]);
      draw();
    } catch (error) {
      body.replaceChildren(errorState(error.message, load));
    }
  };

  body.append(loadingState());
  main.append(
    h("div", { class: "page-head" }, h("div", null, h("div", { class: "eyebrow" }, "Audit trail"), h("h1", null, "Activity")), h("div", { class: "field" }, h("label", { for: "activity-filter" }, "Episode"), select)),
    h("section", { class: "pane", "aria-label": "Recent activity" }, body),
  );
  return {
    refresh: load,
    onEvent: (message) => {
      if (message.event) {
        events = [message.event, ...events].slice(0, 150);
        if (episodes.length) draw();
      }
    },
  };
}
