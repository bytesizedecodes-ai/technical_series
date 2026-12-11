// Every course, one card each: how many of its episodes are planned, started, rendered and published.
import { api } from "../api.js";
import { h, icon } from "../dom.js";
import { Button, Card, CardDescription, CardHeader, CardTitle, Progress, ProgressIndicator } from "../components.js";
import { emptyState, errorState, loadingState, markdown, pageHead } from "../ui.js";

/** A course as a card: its levels as rows, each with a bar of the episodes that have been started. */
export function courseCard(course, { intro = false } = {}) {
  const levels = course.levels ?? [];
  const total = (key) => levels.reduce((n, level) => n + (Number(level[key]) || 0), 0);
  const planned = total("declared") || levels.length;
  const started = total("started");
  const rendered = total("rendered");
  const published = total("published");
  return Card(
    { as: "a", href: `/courses/${course.id}`, class: "course-card" },
    CardHeader({}, CardTitle({}, course.title), CardDescription({}, `${started} of ${planned} episodes started · ${rendered} with a video · ${published} published`)),
    intro && course.intro ? h("div", { class: "course-card__intro" }, ...[...markdown(course.intro).children].map((paragraph) => h("p", null, ...[...paragraph.childNodes]))) : null,
    h(
      "div",
      { class: "course-card__levels" },
      ...levels.map((level) =>
        h(
          "div",
          { class: "course-card__level" },
          h("span", { class: "mono course-card__no" }, `C${level.number}`),
          h("span", { class: "course-card__name" }, level.title),
          Progress({ class: "course-card__bar", "aria-label": `${level.started} of ${level.declared ?? level.episodes?.length ?? 0} started` }, ProgressIndicator({ width: `${(level.declared ?? 0) ? (level.started / level.declared) * 100 : 0}%` })),
          h("span", { class: "mono small muted nowrap" }, `${level.started}/${level.declared ?? level.episodes?.length ?? 0} started · ${level.rendered} video`),
        ),
      ),
    ),
  );
}

export function coursesView(main, app) {
  const list = h("div", { class: "stack" });
  const head = pageHead("Courses", null, Button({ as: "a", href: "/method", variant: "outline" }, icon("doc"), "Method"));

  const draw = (courses) => {
    head.querySelector(".count")?.remove();
    head.querySelector("h1")?.append(h("span", { class: "count" }, courses.length));
    list.replaceChildren(
      ...(courses.length
        ? courses.map((course) => courseCard(course, { intro: true }))
        : [Card({}, emptyState({ title: "No course yet", text: "A course is a document in docs/curriculum/: a title, and one table of episodes per level. Ask ZCode for one and it appears here." }))]),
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
