// Everything that changed in the repository, newest first. Files that were written together count
// as one change: a render puts dozens of files on disk within a minute.
import { api } from "../api.js";
import { h, timeAgo } from "../dom.js";
import { Card, Select } from "../components.js";
import { errorState, loadingState, pageHead } from "../ui.js";

const GROUPS = {
  course: ["Course plan", "plan"],
  pitches: ["Pitches", "plan"],
  research: ["Research", "research"],
  sources: ["Sources", "research"],
  script: ["Script", "write"],
  timeline: ["Narration", "write"],
  scenes: ["Scenes", "build"],
  voice: ["Recordings", "build"],
  frames: ["Frames", "render"],
  video: ["Video", "render"],
  package: ["Package", "render"],
};

/** Changes that came together are one entry. */
export function collapse(changes) {
  const out = [];
  for (const change of changes) {
    const last = out[out.length - 1];
    if (last && last.episode_id === change.episode_id && last.group === change.group && Math.floor(last.mtime / 60) === Math.floor(change.mtime / 60)) {
      last.count += 1;
      last.mtime = Math.max(last.mtime, change.mtime);
    } else out.push({ ...change, count: 1 });
  }
  return out;
}

export const changeRow = (change) =>
  h(
    "li",
    { class: "change" },
    h("time", { class: "mono muted nowrap", datetime: new Date(change.mtime * 1000).toISOString() }, timeAgo(change.mtime)),
    change.episode_id ? h("a", { class: "mono change__ep", href: `/episodes/${change.episode_id}` }, change.episode_id) : h("span", { class: "mono change__ep muted" }, "—"),
    h("span", { class: `change__group change__group--${(GROUPS[change.group] ?? ["", "other"])[1]}` }, GROUPS[change.group]?.[0] ?? change.group),
    h("span", { class: "change__path mono" }, change.count > 1 ? `${change.count} files · last ` : "", change.path),
  );

export function activityView(main, app) {
  const list = h("ol", { class: "feed" });
  const card = Card({ flush: true }, h("div", { class: "feed-wrap" }, list));
  let area = "all";
  const filter = Select(
    { "aria-label": "Show", class: "w-auto", onchange: (event) => { area = event.target.value; draw(); } },
    h("option", { value: "all", selected: "" }, "Everything"),
    h("option", { value: "plan" }, "Plans and pitches"),
    h("option", { value: "research" }, "Research and sources"),
    h("option", { value: "write" }, "Script and narration"),
    h("option", { value: "build" }, "Scenes and recordings"),
    h("option", { value: "render" }, "Frames, video, package"),
  );
  const head = pageHead("Activity", null, filter);
  let changes = [];

  const draw = () => {
    const shown = collapse(changes).filter((change) => area === "all" || (GROUPS[change.group] ?? ["", "other"])[1] === area);
    head.querySelector(".count")?.remove();
    head.querySelector("h1")?.append(h("span", { class: "count" }, shown.length ? `${shown.length} changes` : ""));
    list.replaceChildren(
      ...(shown.length
        ? shown.map(changeRow)
        : [h("li", { class: "feed__empty muted" }, changes.length ? "Nothing of that kind changed yet." : "Nothing in the repository yet.")]),
    );
  };

  const load = async () => {
    try {
      changes = (await api.get("/api/activity?limit=400")).changes;
      draw();
    } catch (error) {
      head.querySelector(".count")?.remove();
      list.replaceChildren(h("li", { class: "feed__empty" }, errorState(error.message, () => void load())));
    }
  };

  main.append(head, card);
  list.append(h("li", { class: "feed__empty" }, loadingState("Reading what changed…")));
  void load();
  return { refresh: load };
}
