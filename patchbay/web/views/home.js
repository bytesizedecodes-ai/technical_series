// Home: how far each programme and its courses have come, what is being worked on, and what changed in the repository lately.
import { api } from "../api.js";
import { h, icon, timeAgo } from "../dom.js";
import { Button, Card, CardDescription, CardHeader, CardTitle } from "../components.js";
import { changeRow, collapse } from "./activity.js";
import { courseEntries, courseCard } from "./courses.js";
import { errorState, loadingState, pageHead, tag } from "../ui.js";
import { flags } from "../status.js";

export function homeView(main, app) {
  const coursesBox = h("div", { class: "stack" });
  const workBox = h("div", { class: "episode-list" });
  const feed = h("ol", { class: "feed" });
  const stats = h("div", { class: "stats" });
  const head = pageHead("Home", null, Button({ as: "a", href: "/courses", variant: "outline" }, icon("book"), "Courses"));

  const draw = (state, changes) => {
    const episodes = state.episodes;
    stats.replaceChildren(
      ...[
        ["Courses", state.courses.reduce((n, course) => n + (course.levels?.length ?? 0), 0)],
        ["Planned episodes", state.courses.reduce((n, course) => n + course.planned, 0)],
        ["Episodes on disk", episodes.length],
        ["With a video", episodes.filter((episode) => episode.status.video).length],
        ["Published", episodes.filter((episode) => episode.status.published).length],
      ].map(([label, value]) => h("div", { class: "stat" }, h("span", { class: "stat__value" }, String(value)), h("span", { class: "stat__label" }, label))),
    );
    coursesBox.replaceChildren(
      ...(state.courses.length
        ? courseEntries(state.courses).map(({ programme, level }) => courseCard(programme, level))
        : [Card({}, CardHeader({}, CardTitle({}, "No course yet"), CardDescription({}, "A curriculum is a document in docs/curriculum/: one table of episodes per course (level).")))]),
    );
    const open = episodes.filter((episode) => !episode.status.published);
    workBox.replaceChildren(
      ...(open.length
        ? open.map((episode) =>
            h(
              "a",
              { class: "episode-row", href: `/episodes/${episode.id}` },
              h(
                "div",
                { class: "episode-row__what" },
                h("div", { class: "episode-row__id" }, h("span", { class: "mono" }, episode.id), episode.course ? tag(`C${episode.course.level} · ${episode.course.number}`) : null),
                h("div", { class: `episode-row__title${episode.title === episode.id ? " muted" : ""}` }, episode.title === episode.id ? (episode.status.research ? "No script yet — research material only" : "No script yet") : episode.title),
              ),
              flags(episode),
              h("span", { class: "episode-row__when small muted nowrap" }, timeAgo(episode.updated_at), icon("chevronRight")),
            ),
          )
        : [h("p", { class: "muted" }, episodes.length ? "Every episode on disk is published." : "No episode on disk yet — the first script starts the programme.")]),
    );
    feed.replaceChildren(...collapse(changes).slice(0, 10).map(changeRow));
  };

  const load = async () => {
    try {
      const [state, activity] = await Promise.all([api.get("/api/state"), api.get("/api/activity?limit=200")]);
      draw(state, activity.changes);
    } catch (error) {
      stats.replaceChildren();
      coursesBox.replaceChildren(Card({}, errorState(error.message, () => void load())));
    }
  };

  main.append(
    head,
    stats,
    h("div", { class: "home" }, h("section", { class: "stack" }, h("h2", null, "Courses"), coursesBox), h("section", { class: "stack" }, h("h2", null, "In progress"), workBox)),
    h("section", { class: "stack" }, h("h2", null, "Recently changed ", h("a", { class: "linkish small", href: "/activity" }, "everything ", icon("arrowRight"))), Card({ flush: true }, h("div", { class: "feed-wrap" }, feed))),
    h("p", { class: "small muted" }, "ZCode makes the files when you prompt it in its own app. Patchbay only reads them, and these pages follow the repository."),
  );
  stats.append(loadingState("Reading the repository…"));
  void load();
  return { refresh: load };
}
