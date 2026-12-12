// Every course (a level of a programme), one card each: how many of its episodes are planned,
// started, rendered and published.
import { api } from "../api.js";
import { h, icon } from "../dom.js";
import { Button, Card, CardDescription, CardHeader, CardTitle, Progress, ProgressIndicator } from "../components.js";
import { emptyState, errorState, loadingState, pageHead } from "../ui.js";

/** Every course in the curriculum, with the programme it belongs to. */
export const courseEntries = (programmes) =>
  (programmes ?? []).flatMap((programme) => (programme.levels ?? []).map((level) => ({ programme, level })));

/** A course as a card, linking to its section of the programme page. */
export function courseCard(programme, level) {
  const planned = level.declared ?? level.episodes?.length ?? 0;
  return Card(
    { as: "a", href: `/courses/${programme.id}#c${level.number}`, class: "course-card" },
    CardHeader({}, CardTitle({}, `C${level.number} — ${level.title}`), CardDescription({}, `${programme.id} · ${level.started} of ${planned} episodes started · ${level.rendered} with a video · ${level.published} published`)),
    h(
      "div",
      { class: "course-card__progress" },
      Progress({ class: "course-card__bar", "aria-label": `${level.started} of ${planned} started` }, ProgressIndicator({ width: planned ? (level.started / planned) * 100 : 0 })),
      h("span", { class: "mono small muted nowrap" }, `${level.started}/${planned} started · ${level.rendered} video`),
    ),
  );
}

export function coursesView(main, app) {
  const list = h("div", { class: "stack" });
  const head = pageHead("Courses", null, Button({ as: "a", href: "/method", variant: "outline" }, icon("doc"), "Method"));

  const draw = (courses) => {
    const entries = courseEntries(courses);
    head.querySelector(".count")?.remove();
    head.querySelector("h1")?.append(h("span", { class: "count" }, entries.length));
    list.replaceChildren(
      ...(entries.length
        ? entries.map(({ programme, level }) => courseCard(programme, level))
        : [Card({}, emptyState({ title: "No course yet", text: "The curriculum is a document in docs/curriculum/: a title, and one table of episodes per course (level). Ask ZCode for one and it appears here." }))]),
    );
  };

  const load = async () => {
    try {
      draw((await api.get("/api/courses")).courses);
    } catch (error) {
      list.replaceChildren(Card({}, errorState(error.message, () => void load())));
    }
  };

  main.append(head, list);
  list.append(Card({}, loadingState("Reading the courses…")));
  void load();
  return { refresh: load };
}
