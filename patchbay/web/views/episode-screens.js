// The Screens tab: every review frame of one render, grouped by scene, each with its caption. A click
// opens it full size; a note on a frame becomes a prompt for ZCode.
import { fileUrl } from "../api.js";
import { Alert, AlertDescription, AlertTitle, Button, Select } from "../components.js";
import { by, h, icon, mmss, mmssT, timeAgo } from "../dom.js";
import { notesFor } from "../notes.js";
import { copyButton, emptyState, tag } from "../ui.js";
import { openViewer } from "../viewer.js";

/** The set of frames last opened on any episode page, so moving between pages keeps the choice. */
let chosen = null;

const nextTag = (current) => {
  const match = /^v(\d+)$/.exec(current ?? "");
  return match ? `v${Number(match[1]) + 1}` : "v2";
};

const renderCommand = (episode) => `npm run still -- ${episode.id} --tag ${nextTag(episode.frames[0]?.tag)}`;

/** Frames that belong together: by scene when the manifest says so, otherwise in one group. */
function groups(set) {
  const out = new Map();
  for (const frame of set.frames) {
    const key = frame.scene ?? "";
    if (!out.has(key)) out.set(key, { chapter: frame.chapter, scene: frame.scene, frames: [] });
    out.get(key).frames.push(frame);
  }
  return [...out.values()];
}

function notesPrompt(episode, set, notes) {
  const frames = new Map(set.frames.map((frame) => [frame.file, frame]));
  const lines = notes.map((note) => {
    const frame = frames.get(note.noteKey);
    const where = frame ? [frame.chapter, frame.cue, mmssT(frame.t)].filter(Boolean).join(" · ") : note.noteKey;
    return `- ${where} (${note.noteKey}): ${note.text}`;
  });
  return `Fix these frames in ${episode.id} (screens ${set.tag}):\n${lines.join("\n")}\nThen render the frames again with ${renderCommand(episode)} and check every one before you show me.`;
}

const shot = (set, frame, index, noted) =>
  h(
    "button",
    { type: "button", class: `shot${noted ? " shot--noted" : ""}`, dataset: { index: String(index) }, "aria-haspopup": "dialog", "aria-label": `Open the frame at ${mmssT(frame.t)}${frame.cue ? `, cue ${frame.cue}` : ""}` },
    h("span", { class: "shot__frame" }, h("img", { src: fileUrl(`${set.dir}/${frame.file}`), alt: "", loading: "lazy", decoding: "async" })),
    h("span", { class: "shot__bar" }, h("span", { class: "mono" }, frame.t != null ? mmssT(frame.t) : frame.file), frame.cue ? h("span", { class: "mono muted" }, frame.cue) : null, h("span", { class: "spacer" }), noted ? icon("flag", "Has a note") : null),
    frame.show ? h("span", { class: "shot__text" }, frame.show) : null,
  );

export function buildScreens(episode) {
  const sets = episode.frames.filter((set) => set.frames.length || set.sheets.length);
  if (!sets.length) {
    return {
      el: emptyState({
        title: "No frames yet",
        text: "Frames come from the composition before the full render: one per cue, with its caption. ZCode renders them when you ask.",
        action: copyButton(`Render one review frame per cue for ${episode.id} with ${renderCommand(episode)}, then look at every frame.`, "Copy the request", "Copied. Paste it into ZCode."),
      }),
      cleanup() {},
    };
  }
  if (!sets.some((set) => set.tag === chosen)) chosen = sets[0].tag;
  const set = sets.find((item) => item.tag === chosen) ?? sets[0];
  const notes = notesFor(`${episode.id}:${set.tag}`);

  const selector = Select(
    { "aria-label": "Frames from", class: "w-auto screens__select", onchange: (event) => { chosen = event.target.value; rebuild(); } },
    ...sets.map((item) => h("option", { value: item.tag, ...(item.tag === set.tag ? { selected: "" } : {}) }, `${item.tag} · ${by(item.frames.length, "frame")} · ${timeAgo(item.created_at)}`)),
  );
  const notesBox = h("div", { class: "screens__notes" });
  const scenesBox = h("div", { class: "scenes" });
  const toolbar = h(
    "div",
    { class: "screens__bar" },
    h("label", { class: "screens__pick" }, "Frames from", selector),
    tag(set.every === "cue" ? "one per cue" : set.every === "scene" ? "one per scene" : set.every === "master" ? "cut from the film" : "frames"),
    set.composition ? tag(set.composition) : null,
    set.duration ? tag(mmss(set.duration)) : null,
    h("span", { class: "spacer" }),
    set.sheets.length ? Button({ variant: "outline", size: "sm", onclick: () => openViewer({ items: set.sheets.map((sheet) => ({ src: fileUrl(sheet.path), alt: "Contact sheet" })), title: `${episode.id} · contact sheets` }) }, icon("grid"), `Contact sheet${set.sheets.length === 1 ? "" : "s"}`) : null,
  );
  // The frames were rendered from an older script or an older scene build.
  const changed = Math.max(episode.script?.mtime ?? 0, episode.timeline?.mtime ?? 0, ...(episode.scenes?.files ?? []).map((file) => file.mtime));
  const stale = set.every !== "master" && changed > set.created_at + 1;

  const el = h(
    "div",
    { class: "stack" },
    toolbar,
    stale
      ? Alert(
          { variant: "info" },
          icon("info"),
          AlertTitle({}, "The scenes or the script changed after these frames were rendered."),
          AlertDescription({}, h("p", null, "What you see here is the earlier state. Ask ZCode to render them again.", " ", copyButton(`Render the frames of ${episode.id} again with ${renderCommand(episode)} and check every one.`, "Copy the request"))),
        )
      : null,
    notesBox,
    scenesBox,
  );

  const item = (frame) => ({
    src: fileUrl(`${set.dir}/${frame.file}`),
    alt: `${frame.chapter ?? "Frame"} at ${mmssT(frame.t)}`,
    caption: frame.show ?? "",
    noteKey: frame.file,
    meta: [["Time", mmssT(frame.t)], ...(frame.chapter ? [["Scene", frame.chapter]] : []), ...(frame.cue ? [["Cue", frame.cue]] : [])],
  });

  const open = (index) =>
    openViewer({
      items: set.frames.map(item),
      index,
      title: `${episode.id} · screens ${set.tag}`,
      notes,
      onClose: () => markNotes(),
    });

  /** Marks the frames that carry a note, and lists the notes with the prompt they make. */
  function markNotes() {
    const all = notes.all();
    const noted = new Set(all.map((note) => note.noteKey));
    scenesBox.querySelectorAll(".shot").forEach((button) => {
      const frame = set.frames[Number(button.dataset.index)];
      button.classList.toggle("shot--noted", frame != null && noted.has(frame.file));
    });
    notesBox.replaceChildren(
      ...(all.length
        ? [
            h(
              "div",
              { class: "notehead" },
              h("strong", null, by(all.length, "note")),
              h("span", { class: "muted small" }, "kept in this browser"),
              h("span", { class: "spacer" }),
              copyButton(() => notesPrompt(episode, set, all), "Copy as a prompt", "The notes are a prompt on the clipboard. Paste it into ZCode."),
              Button({ variant: "ghost", size: "xs", onclick: () => { notes.clear(); markNotes(); } }, icon("trash"), "Clear"),
            ),
            h("ul", { class: "notes" }, ...all.map((note) => h("li", { class: "notes__row" }, h("button", { type: "button", class: "notes__jump", onclick: () => open(set.frames.findIndex((frame) => frame.file === note.noteKey)) }, icon("image"), h("span", { class: "mono" }, note.noteKey)), h("span", { class: "notes__text" }, note.text)))),
          ]
        : [h("p", { class: "muted small" }, "Open a frame and press N to note what should change on it. The notes become one prompt for ZCode.")]),
    );
  }

  function rebuild() {
    const next = buildScreens(episode);
    cleanup();
    el.replaceWith(next.el);
    cleanup = next.cleanup ?? null;
  }

  let cleanup = () => {};
  scenesBox.replaceChildren(
    ...groups(set).map((group) =>
      h(
        "section",
        { class: "scene" },
        h(
          "h2",
          { class: "scene__head" },
          h("span", { class: "scene__chapter" }, group.chapter ?? (set.every === "master" ? "From the encoded film" : "Frames")),
          group.scene && group.chapter !== group.scene ? h("span", { class: "mono muted" }, group.scene) : null,
          h("span", { class: "spacer" }),
          h("span", { class: "mono muted" }, by(group.frames.length, "frame"), group.frames[0]?.t != null ? ` · ${mmss(group.frames[0].t)}–${mmss(group.frames[group.frames.length - 1].t)}` : ""),
        ),
        h("div", { class: "shots" }, ...group.frames.map((frame, index) => shot(set, frame, set.frames.indexOf(frame), notes.get(frame.file) !== ""))),
      ),
    ),
  );
  scenesBox.addEventListener("click", (event) => {
    const button = event.target.closest(".shot");
    if (button) open(Number(button.dataset.index));
  });
  markNotes();

  return { el, cleanup: () => void cleanup() };
}
