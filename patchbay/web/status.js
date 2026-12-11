// "What exists" for an episode, as a row of flags: filled when the file is on disk, hollow when it is
// not. The server writes the detail beside each flag (`notes`), so lists and the episode page agree.
import { h } from "./dom.js";

export const FLAGS = [
  ["research", "Research"],
  ["script", "Script"],
  ["timeline", "Narration"],
  ["scenes", "Scenes"],
  ["frames", "Frames"],
  ["video", "Video"],
  ["thumbnail", "Thumbnail"],
  ["package", "Package"],
  ["published", "Published"],
];

/** `episode` is an episode summary: its `status` and (for the detail) its `notes`. */
export function flags(episode, { detail = false } = {}) {
  const status = episode.status ?? {};
  return h(
    "ul",
    { class: `flags${detail ? " flags--detail" : ""}`, "aria-label": "What exists for this episode" },
    ...FLAGS.map(([key, label]) =>
      h(
        "li",
        { class: `flag${status[key] ? " flag--on" : ""}${key === "published" && status[key] ? " flag--live" : ""}` },
        h("i", { class: "flag__dot", "aria-hidden": "true" }),
        h("span", { class: "flag__label" }, label),
        detail && episode.notes?.[key] ? h("span", { class: "flag__note" }, episode.notes[key]) : null,
        detail && !status[key] ? h("span", { class: "flag__note muted" }, "not yet") : null,
      ),
    ),
  );
}
