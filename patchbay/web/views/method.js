// The teaching method of the six-level programme: docs/curriculum/README.md as it is written.
import { api } from "../api.js";
import { h } from "../dom.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Card } from "../components.js";
import { errorState, fetchText, fileButton, lazy, loadingState, markdown } from "../ui.js";

export function methodView(main, app) {
  const body = h("div");
  const crumbs = Breadcrumb({ class: "workbench__crumbs" }, BreadcrumbList({}, BreadcrumbItem({}, BreadcrumbLink({ href: "/courses" }, "Courses")), BreadcrumbSeparator(), BreadcrumbItem({}, BreadcrumbPage({}, "Method"))));
  const page = h("div", { class: "reading" }, crumbs, h("h1", null, "Teaching method"), body);

  const load = async () => {
    try {
      const state = await api.get("/api/state");
      if (!main.contains(page)) {
        main.replaceChildren(page);
        window.scrollTo(0, 0);
      }
      body.replaceChildren(
        state.method
          ? Card({ flush: true, class: "doc-card" }, h("div", { class: "doc-card__tools" }, h("span", { class: "muted small" }, "docs/curriculum/README.md"), h("span", { class: "spacer" }), fileButton({ path: state.method }, "Open the file")), h("div", { class: "doc-card__body" }, lazy(() => fetchText(state.method), (text) => markdown(text), "Reading the method…", "The method file is missing").el))
          : errorState("There is no docs/curriculum/README.md yet.", () => void load(), "No method written"),
      );
    } catch (error) {
      body.replaceChildren(errorState(error.message, () => void load()));
      if (!main.contains(page)) main.replaceChildren(page);
    }
  };

  main.append(loadingState("Reading the method…"));
  void load();
  return { refresh: load };
}
