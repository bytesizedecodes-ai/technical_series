// One programme: every course it plans, level by level and module by module, with the episode that
// was made for each row and how far it has come. The glossary and the sources follow as written.
import { api } from "../api.js";
import { h, icon, num } from "../dom.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Card, CardHeader, CardTitle, Progress, ProgressIndicator } from "../components.js";
import { copyText, errorState, fileButton, firstParagraph, loadingState, markdown, pageHead, tag } from "../ui.js";
import { flags } from "../status.js";

/** The episode made for a row of the plan, by where it says it sits. */
const episodeFor = (episodes, courseId, level, number) => episodes.find((episode) => episode.course?.id === courseId && episode.course.level === level && episode.course.number === number) ?? null;

const askFor = (course, level, planned) =>
  `Write the script for ${course.id} C${level.number} · ${planned.number}: "${planned.title}" (level ${level.number}, episode ${planned.number}; hook: ${planned.hook}; on screen: ${planned.artifact}). Follow the technical-video skill, then show me the script for approval.`;

const planRow = (course, level, planned, episode) =>
  h(
    "li",
    { class: `plan__row${episode ? "" : " plan__row--empty"}` },
    h("span", { class: "plan__no" }, String(planned.number).padStart(2, "0")),
    h(
      "div",
      { class: "plan__main" },
      episode ? h("a", { class: "plan__title", href: `/episodes/${episode.id}` }, planned.title) : h("span", { class: "plan__title" }, planned.title),
      h("p", { class: "plan__artifact" }, planned.artifact),
      planned.hook || planned.terms.length
        ? h("div", { class: "terms" }, planned.hook ? tag(planned.hook, "hook") : null, ...planned.terms.slice(0, 9).map((term) => tag(term)), planned.terms.length > 9 ? tag(`+${planned.terms.length - 9}`) : null)
        : null,
    ),
    h(
      "div",
      { class: "plan__side" },
      episode
        ? [flags(episode), h("a", { class: "mono small plan__ep", href: `/episodes/${episode.id}` }, episode.id, icon("chevronRight"))]
        : [h("span", { class: "muted small" }, "not started"), Button({ variant: "ghost", size: "xs", title: "Copy a request for this episode", onclick: () => void copyText(askFor(course, level, planned), "The request is on the clipboard. Paste it into ZCode.") }, icon("copy"), "Ask for it")],
    ),
  );

export function courseView(main, courseId, app) {
  const body = h("div", { class: "stack" });
  const crumbs = Breadcrumb({ class: "workbench__crumbs" }, BreadcrumbList({}, BreadcrumbItem({}, BreadcrumbLink({ href: "/courses" }, "Courses")), BreadcrumbSeparator(), BreadcrumbItem({}, BreadcrumbPage({}, courseId))));

  const draw = (course, episodes) => {
    document.title = `${course.title} — Patchbay`;
    const total = course.levels.reduce((n, level) => n + (level.declared ?? level.episodes.length), 0);
    const withVideo = course.levels.reduce((n, level) => n + level.rendered, 0);
    body.replaceChildren(
      pageHead(course.title, null, Button({ as: "a", href: "/method", variant: "outline" }, icon("doc"), "Method"), fileButton(course.file, course.file.path.split("/").pop())),
      h("p", { class: "lead" }, ...firstParagraph(course.intro)),
      h(
        "div",
        { class: "row small mono muted" },
        `${num(course.levels.length)} courses`,
        h("span", { class: "dotsep" }, "·"),
        `${num(total)} episodes planned`,
        h("span", { class: "dotsep" }, "·"),
        `${num(course.levels.reduce((n, level) => n + level.started, 0))} started`,
        h("span", { class: "dotsep" }, "·"),
        `${num(withVideo)} with a video`,
        h("span", { class: "dotsep" }, "·"),
        `${num(course.levels.reduce((n, level) => n + level.published, 0))} published`,
      ),
      ...course.levels.map((level) =>
        h(
          "section",
          { class: "level", id: `c${level.number}` },
          h(
            "div",
            { class: "level__head" },
            h("span", { class: "level__no mono" }, `C${level.number}`),
            h("h2", { class: "level__title" }, level.title),
            h("span", { class: "spacer" }),
            Progress({ class: "level__bar", "aria-label": `${level.started} of ${level.declared ?? level.episodes.length} started` }, ProgressIndicator({ width: `${(level.declared ?? 0) ? (level.started / level.declared) * 100 : 0}%` })),
            h("span", { class: "mono small muted nowrap" }, `${level.started}/${level.declared ?? level.episodes.length} started · ${level.rendered} video · ${level.published} published`),
          ),
          ...level.modules.map((module) =>
            h(
              "div",
              { class: "module" },
              module.title ? h("h3", { class: "module__title" }, module.title) : null,
              h("ol", { class: "plan" }, ...module.episodes.map((planned) => planRow(course, level, planned, episodeFor(episodes, course.id, level.number, planned.number)))),
            ),
          ),
        ),
      ),
      ...course.sections.map((section) => Card({ flush: true, class: "doc-card" }, CardHeader({ flush: true }, CardTitle({}, section.title)), h("div", { class: "doc-card__body" }, markdown(section.markdown)))),
    );
  };

  const load = async () => {
    try {
      const [one, all] = await Promise.all([api.get(`/api/courses/${courseId}`), api.get("/api/episodes")]);
      const first = !main.contains(crumbs);
      if (first) main.replaceChildren(crumbs, body);
      draw(one.course, all.episodes);
      if (first) {
        const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
        if (target) target.scrollIntoView({ block: "start" });
        else window.scrollTo(0, 0);
      }
    } catch (error) {
      body.replaceChildren(errorState(error.message, () => void load(), `Nothing to show for ${courseId}`));
      if (!main.contains(crumbs)) main.replaceChildren(crumbs, body);
    }
  };

  main.append(loadingState(`Reading ${courseId}…`));
  void load();
  return { refresh: load };
}
