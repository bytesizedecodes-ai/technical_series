// The Sources, Voiceover, Package and Files tabs: the documents around an episode, read from the repository.
import { fileUrl } from "../api.js";
import { Badge, Card, CardDescription, CardHeader, CardTitle, Progress, ProgressIndicator } from "../components.js";
import { bytes, by, h, icon, kindOf, timeAgo } from "../dom.js";
import { suggestions } from "../prompts.js";
import { copyButton, emptyState, fetchText, fileButton, fileRow, lazy, markdown, tag } from "../ui.js";
import { openViewer } from "../viewer.js";

/** A card whose heading rules it off from its content, the way a pane of the inspector does. */
const pane = (title, description, ...body) => Card({ flush: true }, CardHeader({ flush: true }, CardTitle({}, title), description ? CardDescription({}, description) : null), ...body);

/** A document from the repository: its heading, a row with the file, then the rendered text. */
const documentCard = (title, description, file, body) =>
  Card(
    { flush: true, class: "doc-card" },
    CardHeader({ flush: true }, CardTitle({}, title), description ? CardDescription({}, description) : null),
    file ? h("div", { class: "doc-card__tools border-t-0" }, h("span", { class: "muted small wrap" }, file.path), h("span", { class: "spacer" }), fileButton(file, file.path.split("/").pop())) : null,
    h("div", { class: "doc-card__body" }, body),
  );

// ── Sources ───────────────────────────────────────────────────────────────────

export function buildSources(episode) {
  const extras = episode.extras ?? [];
  const images = extras.filter((file) => kindOf(file.path) === "image");
  const others = extras.filter((file) => kindOf(file.path) !== "image");
  if (!episode.sources && !extras.length) {
    return {
      el: emptyState({
        title: "No research yet",
        text: "Every claim in the script is checked against a primary source and listed in sources.md; the captures and transcripts it rests on are kept beside it.",
        action: copyButton(suggestions(episode)[0]?.prompt ?? "", "Copy the request", "Copied. Paste it into ZCode."),
      }),
      cleanup() {},
    };
  }
  const body = episode.sources ? lazy(() => fetchText(episode.sources.path), (text) => markdown(text), "Reading sources.md…", "sources.md is missing") : null;
  const el = h(
    "div",
    { class: "stack" },
    body ? documentCard("sources.md", "One entry per source: its link, the claim it supports, and when it was checked.", episode.sources, body.el) : null,
    images.length
      ? pane(
          "Captures and page scans",
          by(images.length, "file") + " from the research. Click one to read it full size.",
          h(
            "div",
            { class: "thumbs" },
            ...images.map((file, index) =>
              h(
                "button",
                {
                  type: "button",
                  class: "thumb",
                  "aria-haspopup": "dialog",
                  "aria-label": `Open ${file.path} full size`,
                  onclick: () => openViewer({ items: images.map((image) => ({ src: fileUrl(image.path), alt: image.path.split("/").pop() })), index, title: `${episode.id} · research` }),
                },
                h("img", { src: fileUrl(file.path), alt: "", loading: "lazy", decoding: "async" }),
                h("span", { class: "thumb__name mono" }, file.path.split("/").pop()),
              ),
            ),
          ),
        )
      : null,
    others.length ? pane("Research files", null, h("ul", { class: "file-list" }, ...others.map((file) => fileRow(file, timeAgo(file.mtime))))) : null,
  );
  return { el, cleanup() {} };
}

// ── Voiceover ─────────────────────────────────────────────────────────────────

export function buildVoice(episode) {
  const voice = episode.voice;
  const script = episode.script;
  if (!script) {
    return {
      el: emptyState({ title: "No script to record yet", text: "Recordings are matched to the cues of a script: one file per cue named after the cue, or scene-<id> for a whole scene." }),
      cleanup() {},
    };
  }
  const total = voice?.cues ?? 0;
  const human = voice?.human_cues ?? 0;
  const draft = total - human;
  const files = voice?.files ?? [];
  const el = h(
    "div",
    { class: "stack" },
    Card(
      { flush: true },
      CardHeader(
        { flush: true },
        CardTitle({}, "Voice coverage"),
        CardDescription({}, "Drop recordings into ", h("code", null, `voice/${episode.id}/`), ": ", h("code", null, "<cue>.m4a"), " for one cue, or ", h("code", null, "scene-<id>.m4a"), " for a whole scene. Ask ZCode to build the narration again afterwards."),
      ),
      h(
        "div",
        { class: "coverage" },
        h("div", { class: "coverage__numbers" }, h("strong", null, by(human, "cue")), h("span", { class: "muted" }, ` of ${by(total, "cue")} are your recordings`), draft ? h("span", { class: "muted" }, ` · ${by(draft, "cue")} still draft speech`) : null),
        Progress({ "aria-hidden": "true" }, ProgressIndicator({ width: total ? `${(human / total) * 100}%` : "0%" }), ProgressIndicator({ width: total ? `${(draft / total) * 100}%` : "0%", tone: "tts" })),
      ),
    ),
    episode.recording_sheet
      ? documentCard("Recording sheet", "The lines to read, each with the file name to save it under.", episode.recording_sheet, lazy(() => fetchText(episode.recording_sheet.path), (text) => markdown(text), "Reading the recording sheet…", "The recording sheet is missing").el)
      : pane("Recording sheet", "Not exported yet. It lists every line to read with the file name to save it under.", h("div", { class: "pane-actions" }, copyButton(`Export the recording sheet for ${episode.id}: npm run voice -- ${episode.id} --script`, "Copy the request", "Copied. Paste it into ZCode."))),
    files.length
      ? pane("Recordings", by(files.length, "file") + " in the episode's voice folder.", h("ul", { class: "file-list voicelist" }, ...files.map((file) => h("li", { class: "voicerow" }, h("audio", { controls: "", preload: "none", src: fileUrl(file.path), "aria-label": `Play ${file.name}` }), h("span", { class: "file-row__name" }, file.name), h("span", { class: "muted small nowrap" }, file.cue ? `cue ${file.cue}` : `scene ${file.scene}`), h("span", { class: "file-row__meta" }, bytes(file.size))))))
      : null,
    voice?.missing?.length ? pane("Still to record", "These cues have no recording and will be draft speech in the render.", h("div", { class: "terms" }, ...voice.missing.map((cue) => tag(cue)))) : null,
  );
  return { el, cleanup() {} };
}

// ── Package ───────────────────────────────────────────────────────────────────

const CHAPTER = /^\s*(?:[-*]\s+|\d+[.)]\s+)?(\d{1,2}:\d{2}(?::\d{2})?)\s+[-—–:]*\s*(.+?)\s*$/;

const seconds = (stamp) => {
  const parts = stamp.split(":").map(Number);
  return parts.reduce((total, part) => total * 60 + part, 0);
};

/** The YouTube thumbnail: the picture, what it measures, and whether YouTube takes it. */
function thumbnailPane(episode) {
  const thumbnail = episode.thumbnail;
  if (!thumbnail) {
    return pane(
      "Thumbnail",
      "The picture viewers see before they choose the video. It is typeset from the series template in real text, never drawn by an image model.",
      h("div", { class: "pane-actions" }, copyButton(suggestions(episode).find((item) => /thumbnail/i.test(item.label))?.prompt ?? "", "Copy the request", "Copied. Paste it into ZCode.")),
    );
  }
  const measured = thumbnail.width != null ? `${thumbnail.width} × ${thumbnail.height}` : "not a readable PNG";
  return pane(
    "Thumbnail",
    "The picture viewers see before they choose the video. Click it to see it full size.",
    h(
      "div",
      { class: "thumbnail" },
      h(
        "button",
        {
          type: "button",
          class: "thumbnail__shot",
          "aria-haspopup": "dialog",
          "aria-label": `Open the thumbnail of ${episode.id} full size`,
          onclick: () => openViewer({ items: [{ src: fileUrl(thumbnail.path), alt: `${episode.id} thumbnail` }], title: `${episode.id} · thumbnail` }),
        },
        h("img", { src: fileUrl(thumbnail.path), alt: "", loading: "lazy", decoding: "async" }),
      ),
      h(
        "div",
        { class: "thumbnail__meta" },
        thumbnail.ready ? Badge({ variant: "default" }, icon("check"), "Ready for YouTube") : Badge({ variant: "destructive" }, icon("x"), "Not what YouTube takes"),
        h("span", { class: "muted small" }, [measured, bytes(thumbnail.size), thumbnail.ready ? "" : "YouTube takes 16:9, at least 640 px wide, under 50 MB"].filter(Boolean).join(" · ")),
      ),
      h("p", { class: "mono small muted wrap" }, thumbnail.path, ` · changed ${timeAgo(thumbnail.mtime)}`),
    ),
  );
}

/** The folder everything goes to YouTube from, with the files it should hold: those on disk as rows, the others named. */
function uploadPane(episode) {
  const upload = episode.upload;
  if (!upload) return null;
  const name = (file) => file.path.split("/").pop();
  const row = (file, missing, hint) =>
    file
      ? fileRow(file, timeAgo(file.mtime))
      : h("li", { class: "file-row" }, h("span", { class: "file-row__name" }, missing), h("span", { class: "file-row__meta" }, hint));
  const renamed = (video, ext) => name(video).replace(/\.(mp4|webm)$/i, ext);
  const rows = [
    ...(episode.videos.length ? episode.videos.map((video) => row(video)) : [row(null, "the film.mp4", "not rendered yet")]),
    ...episode.videos.flatMap((video) => [row(video.srt, renamed(video, ".srt"), "not copied yet")]),
    row(episode.thumbnail, "thumbnail.png", "not rendered yet"),
    row(upload.package, "package.md", episode.package ? "not copied yet" : "no package written yet"),
  ];
  // The copy is made by `npm run deliver`; a package edited after it was copied is older than its copy should be.
  const stale = upload.package && episode.package && upload.package.mtime < episode.package.mtime;
  return pane(
    "Upload folder",
    h("span", null, "Everything that goes to YouTube Studio, in one folder: ", h("code", null, `${upload.dir}/`), stale ? `. Its package.md is older than ${episode.package.path}: run npm run deliver -- ${episode.id} to copy it again.` : ". Click a file to open it where it is."),
    h("ul", { class: "file-list" }, ...rows),
  );
}

export function buildPackage(episode, { goTo }) {
  // The thumbnail is part of what goes to YouTube Studio, so it is shown before the package document exists.
  const upload = uploadPane(episode);
  const thumbnail = thumbnailPane(episode);
  if (!episode.package) {
    return {
      el: h("div", { class: "stack" }, upload, thumbnail, emptyState({
        title: "No YouTube package yet",
        text: "Titles, a description with the primary sources, one chapter per scene, and tags.",
        action: copyButton(suggestions(episode).find((item) => /package/i.test(item.label))?.prompt ?? "", "Copy the request", "Copied. Paste it into ZCode."),
      })),
      cleanup() {},
    };
  }
  const chapters = h("ol", { class: "chapters chapters--list" });
  const body = lazy(
    () => fetchText(episode.package.path),
    (text) => {
      const found = text.split("\n").map((line) => CHAPTER.exec(line)).filter((match) => match && !/^https?:/i.test(match[2])).slice(0, 60);
      chapters.replaceChildren(
        ...(found.length
          ? found.map((match) => h("li", null, h("button", { type: "button", class: "chapter", onclick: () => goTo("video", seconds(match[1])) }, h("span", { class: "chapter__time" }, match[1]), h("span", { class: "chapter__name" }, match[2]))))
          : [h("li", { class: "muted small" }, "No chapter lines were found in the package.")]),
      );
      return markdown(text);
    },
    "Reading the package…",
    "package.md is missing",
  );
  const el = h(
    "div",
    { class: "stack" },
    upload,
    thumbnail,
    episode.videos.length ? pane("Chapters", "Click one to watch that scene.", chapters) : null,
    documentCard("package.md", "What goes into YouTube Studio.", episode.package, body.el),
    episode.meta?.youtube_url ? pane("On YouTube", null, h("a", { class: "linkish", href: episode.meta.youtube_url, target: "_blank", rel: "noopener noreferrer" }, icon("external"), episode.meta.youtube_url)) : null,
  );
  return { el, cleanup() {} };
}

// ── Files ─────────────────────────────────────────────────────────────────────

export function buildFiles(episode) {
  // Only the files that exist: an episode without sources.md has no Sources group at all.
  const existing = (files) => files.filter(Boolean);
  const groups = [
    ["Script and narration", existing([episode.script, episode.timeline, episode.captions, episode.recording_sheet, ...(episode.narration ?? [])])],
    ["Sources", existing([episode.sources])],
    ["Scenes", episode.scenes?.files ?? []],
    ["Upload folder — film, captions, thumbnail, package copy", existing([...episode.videos.flatMap((video) => existing([video, video.srt])), episode.thumbnail, episode.upload?.package])],
    ["Voice recordings", episode.voice?.files ?? []],
    ["YouTube package", existing([episode.package])],
    ["Frames", episode.frames.flatMap((set) => [...set.frames, ...set.sheets])],
    ["Research", episode.extras ?? []],
  ].filter(([, files]) => files.length);
  const el = h(
    "div",
    { class: "stack" },
    ...(groups.length
      ? groups.map(([title, files]) => pane(title, by(files.length, "file"), h("ul", { class: "file-list" }, ...files.map((file) => fileRow(file, timeAgo(file.mtime))))))
      : [emptyState({ title: "Nothing on disk yet", text: `There is no file for ${episode.id} in the repository yet.`, action: copyButton(suggestions(episode)[0]?.prompt ?? "", "Copy the request", "Copied. Paste it into ZCode.") })]),
  );
  return { el, cleanup() {} };
}
