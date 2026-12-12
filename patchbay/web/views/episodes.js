// Every episode on disk, one row each: what it is, where it sits in its course, and how far it has come.
import { api } from "../api.js";
import { h, icon, timeAgo } from "../dom.js";
import { Card } from "../components.js";
import { copyButton, emptyState, errorState, loadingState, pageHead, tag } from "../ui.js";
import { flags } from "../status.js";

const row = (episode) =>
  h(
    "a",
    { class: "episode-row", href: `/episodes/${episode.id}`, "aria-label": `${episode.id} ${episode.title}` },
    h(
      "div",
      { class: "episode-row__what" },
      h("div", { class: "episode-row__id" }, h("span", { class: "mono" }, episode.id), episode.course ? tag(`C${episode.course.level} · ${episode.course.number}`) : tag("outside a course")),
      // An episode with no script has no title yet: the id is already above, so the row says what is there instead.
      h("div", { class: `episode-row__title${episode.title === episode.id ? " muted" : ""}` }, episode.title === episode.id ? (episode.status.research ? "No script yet — research material only" : "No script yet") : episode.title),
      h("div", { class: "episode-row__meta mono muted" }, [
        episode.scenes ? `${episode.scenes} scenes · ${episode.cues} cues` : "",
        episode.frames ? `${episode.frames} frames (${episode.frame_tag})` : "",
        episode.duration ? `${Math.floor(episode.duration / 60)}:${String(Math.round(episode.duration % 60)).padStart(2, "0")}` : "",
      ].filter(Boolean).join(" · ")),
    ),
    flags(episode),
    h("span", { class: "episode-row__when small muted nowrap" }, timeAgo(episode.updated_at), icon("chevronRight")),
  );

export function episodesView(main, app) {
  const list = h("div", { class: "episode-list" });
  const head = pageHead("Episodes", null, copyButton("Start the next episode of the six-level cryptography programme and show me the script for approval before you build anything.", "Copy a request", "Copied. Paste it into ZCode."));

  const draw = (episodes) => {
    head.querySelector(".count")?.remove();
    head.querySelector("h1")?.append(h("span", { class: "count" }, episodes.length));
    if (!episodes.length) {
      list.replaceChildren(Card({}, emptyState({ title: "No episode on disk yet", text: "An episode exists here once it has a folder or a file: a script, research material, frames or a video." })));
      return;
    }
    list.replaceChildren(...episodes.map(row));
  };

  const load = async () => {
    try {
      draw((await api.get("/api/episodes")).episodes);
    } catch (error) {
      list.replaceChildren(Card({}, errorState(error.message, () => void load())));
    }
  };

  main.append(head, list);
  list.append(Card({}, loadingState("Reading the episodes…")));
  void load();
  return { refresh: load };
}
