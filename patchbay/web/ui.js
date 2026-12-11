// Shared interface pieces: page heads, tags, copy buttons, dialogs, state panels, opening a repository
// file, and a safe markdown renderer.
import { fileUrl } from "./api.js";
import { Button, DialogClose, DialogFooter, DialogHeader, DialogTitle, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Skeleton } from "./components.js";
import { bytes, h, icon, kindIcon, kindOf, noEmoji } from "./dom.js";
import { openViewer } from "./viewer.js";

export function debounce(fn, ms = 160) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// ── Feedback ─────────────────────────────────────────────────────────────────

export function toast(message, kind = "info") {
  const region = document.getElementById("toast-region");
  const el = h("div", { class: `toast toast--${kind}` }, icon(kind === "error" ? "alert" : kind === "info" ? "info" : "check"), message);
  region.append(el);
  setTimeout(() => el.remove(), kind === "error" ? 9000 : 4000);
}

/** Text onto the clipboard, with a word when it is there. */
export async function copyText(text, message = "Copied.") {
  try {
    await navigator.clipboard.writeText(text);
    toast(message, "success");
    return true;
  } catch {
    toast("The browser would not let the page copy. Select the text and copy it yourself.", "error");
    return false;
  }
}

/** A quiet button that puts `text` on the clipboard: how a prompt reaches ZCode. */
export function copyButton(text, label = "Copy", message = "Copied.") {
  return Button({ variant: "ghost", size: "xs", class: "copy", onclick: () => void copyText(typeof text === "function" ? text() : text, message) }, icon("copy"), label);
}

/** A modal dialog. `body` is a node; `actions` are [{label, value, primary, danger}]. Resolves with the clicked value. */
export function dialog({ title, body, actions = [{ label: "Close", value: null }], wide = false }) {
  return new Promise((resolve) => {
    const close = (value) => {
      el.close();
      el.remove();
      resolve(value);
    };
    const el = h(
      "dialog",
      { class: wide ? "dialog--wide" : "", "aria-label": title },
      DialogClose({ onclick: () => close(null) }),
      DialogHeader({}, DialogTitle({}, title)),
      body,
      DialogFooter({}, actions.map((action) => Button({ variant: action.danger ? "destructive" : action.primary ? "default" : "outline", onclick: () => close(action.value) }, action.label))),
    );
    el.addEventListener("cancel", (event) => {
      event.preventDefault();
      close(null);
    });
    document.getElementById("modal-root").append(el);
    el.showModal();
    el.querySelector("[data-slot=dialog-footer] button")?.focus();
  });
}

// ── State panels: empty, loading, error ───────────────────────────────────────

const FRAME_ART = h(
  "svg",
  { class: "h-[72px] w-[180px] text-border", viewBox: "0 0 180 72", fill: "none", stroke: "currentColor", "stroke-width": 1.5, "aria-hidden": "true" },
  ...["M2 6h176v60H2z", "M2 20h48v46H2z", "M58 30h70M58 40h50M58 50h60", "M136 30h42v30h-42z"].map((d) => h("path", { d })),
);

export function emptyState({ title, text, action }) {
  return Empty(
    { class: "md:p-6" },
    EmptyHeader({}, EmptyMedia({}, FRAME_ART), EmptyTitle({}, title), text ? EmptyDescription({}, text) : null),
    action ? EmptyContent({}, action) : null,
  );
}

export function loadingState(label = "Loading…") {
  return Empty({ role: "status", class: "md:p-6" }, EmptyHeader({}, Skeleton({ class: "h-3 w-40", "aria-hidden": "true" }), h("span", { class: "small muted" }, label)));
}

export function errorState(message, onRetry, title = "That did not load") {
  return Empty(
    { role: "alert", class: "md:p-6" },
    EmptyHeader({}, EmptyTitle({}, title), EmptyDescription({}, message)),
    onRetry ? EmptyContent({}, Button({ variant: "outline", size: "sm", onclick: onRetry }, icon("refresh"), "Try again")) : null,
  );
}

// ── Page pieces ───────────────────────────────────────────────────────────────

export function pageHead(title, count, ...actions) {
  return h(
    "div",
    { class: "page-head" },
    h("h1", null, title, count != null ? h("span", { class: "count" }, count) : null),
    actions.filter(Boolean).length ? h("div", { class: "row" }, ...actions.filter(Boolean)) : null,
  );
}

/** A small mono label: a cue id, a hook type, a version tag. */
export const tag = (text, tone = "") => h("span", { class: `tag${tone ? ` tag--${tone}` : ""}` }, text);

/** A titled group inside a card. Its label is the heading of the group. */
export function block(label, ...children) {
  return h("div", { class: "block" }, label ? h("div", { class: "block__title" }, label) : null, ...children);
}

/** Term/value rows. `pairs` are [term, value]. */
export const kv = (pairs) => h("dl", { class: "kv" }, ...pairs.filter(([, value]) => value != null && value !== false).flatMap(([term, value]) => [h("dt", null, term), h("dd", null, value)]));

export const plainList = (items) => (Array.isArray(items) && items.length ? h("ul", { class: "plain" }, ...items.map((item) => h("li", null, item))) : null);

// ── Files ────────────────────────────────────────────────────────────────────

export async function fetchText(path) {
  const response = await fetch(fileUrl(path));
  if (!response.ok) throw new Error(`${path}: ${response.status === 404 ? "not found" : `the server answered ${response.status}`}`);
  return response.text();
}

/** Fill a box from a file in the repository, with its own loading and error states. */
export function lazy(load, render, label, missingTitle) {
  const box = h("div");
  let runId = 0;
  const run = async () => {
    const id = ++runId;
    box.replaceChildren(loadingState(label));
    try {
      const result = await load();
      // A later refresh has taken over while this one was reading.
      if (id !== runId) return;
      box.replaceChildren(render(result));
    } catch (error) {
      if (id !== runId) return;
      box.replaceChildren(errorState(error.message, () => void run(), missingTitle));
    }
  };
  void run();
  return { el: box, reload: run };
}

const TEXT_FILE = /\.(md|srt|vtt|json|txt|ts|tsx|mjs|css|log)$/i;

/** Show a repository file the way its kind asks: an image full size, sound in a dialog, text rendered, the rest in a new tab. */
export function openFile(file, title = file.path) {
  const url = fileUrl(file.path);
  const kind = kindOf(file.path);
  if (kind === "image") {
    openViewer({ items: [{ src: url, alt: title }], title });
    return;
  }
  if (kind === "audio") {
    const media = h("audio", { controls: "", preload: "none", src: url, style: { width: "100%" } });
    void dialog({ title, body: h("div", null, media, h("p", { class: "mono small muted wrap" }, file.path)), actions: [{ label: "Open the file in a new tab", value: "open" }] }).then((value) => {
      if (value === "open") window.open(url, "_blank", "noopener");
    });
    return;
  }
  if (TEXT_FILE.test(file.path)) {
    void (async () => {
      let text;
      try {
        text = await fetchText(file.path);
      } catch (error) {
        toast(error.message, "error");
        return;
      }
      const value = await dialog({
        title,
        wide: true,
        body: h("div", { class: "doc" }, /\.md$/i.test(file.path) ? markdown(text) : h("pre", { class: "pre" }, text)),
        actions: [{ label: "Copy", value: "copy" }, { label: "Open raw", value: "open" }],
      });
      if (value === "open") window.open(url, "_blank", "noopener");
      if (value === "copy") await copyText(text, "The file is on the clipboard.");
    })();
    return;
  }
  window.open(url, "_blank", "noopener");
}

/** A file as a button: icon, name, size. */
export function fileButton(file, label = file.path.split("/").pop()) {
  return Button({ variant: "outline", size: "sm", class: "mono", title: file.path, onclick: () => openFile(file, file.path) }, icon(kindIcon(kindOf(file.path))), h("span", { class: "truncate" }, label), file.size ? h("span", { class: "muted" }, bytes(file.size)) : null);
}

/** A file as a row of a file list: icon, path, size, when it changed. */
export function fileRow(file, when) {
  const meta = [file.size ? bytes(file.size) : "", when ?? ""].filter(Boolean).join(" · ");
  return h("li", null, h("button", { type: "button", class: "file-row", title: file.path, onclick: () => openFile(file, file.path) }, icon(kindIcon(kindOf(file.path))), h("span", { class: "file-row__name" }, file.path), meta ? h("span", { class: "file-row__meta" }, meta) : null));
}

// ── Markdown (headings, lists, tables, links, emphasis, code) with every character escaped ──

const inline = (text) => {
  const out = [];
  const source = noEmoji(text);
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  for (const match of source.matchAll(pattern)) {
    if (match.index > last) out.push(source.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) out.push(h("strong", null, token.slice(2, -2)));
    else if (token.startsWith("`")) out.push(h("code", null, token.slice(1, -1)));
    else {
      const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      // A link to another repository file opens it here; anything else goes out.
      const local = !/^[a-z]+:|^\/\//i.test(href) ? href.replace(/^\.\//, "") : null;
      out.push(local ? h("a", { href: "#", onclick: (event) => { event.preventDefault(); openFile({ path: local }, local); } }, label) : h("a", { href, target: "_blank", rel: "noopener noreferrer" }, label));
    }
    last = match.index + token.length;
  }
  out.push(source.slice(last));
  return out;
};

/** The first paragraph of a text as inline nodes, with its code spans, emphasis and links rendered. */
export function firstParagraph(text) {
  const rendered = markdown(String(text ?? "").split(/\n\s*\n/)[0]);
  return [...(rendered.firstChild?.childNodes ?? [])];
}

export function markdown(source) {
  const root = h("div", { class: "markdown" });
  const lines = String(source ?? "").replace(/\r/g, "").split("\n");
  let paragraph = [];
  let list = null;
  let code = null;
  const flush = () => {
    if (paragraph.length) root.append(h("p", null, ...inline(paragraph.join(" "))));
    paragraph = [];
  };
  const closeList = () => {
    list = null;
  };
  /** `| a | b |` rows, the second one being the `| --- |` separator. A `\|` inside a cell is a pipe character. */
  const cells = (line) => line.trim().replace(/^\||\|$/g, "").replace(/\\\|/g, "\u0000").split("|").map((cell) => cell.trim().replaceAll("\u0000", "|"));
  const isSeparator = (line) => /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes("-");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (code) {
      if (/^```/.test(line)) {
        code.parent.append(code.pre);
        code = null;
      } else code.pre.textContent += `${line}\n`;
      continue;
    }
    if (/^```/.test(line)) {
      flush();
      closeList();
      const pre = h("pre");
      code = { pre, parent: root };
      continue;
    }
    if (line.trim().startsWith("|") && isSeparator(lines[i + 1] ?? "")) {
      flush();
      closeList();
      const head = cells(line);
      const body = [];
      for (i += 2; i < lines.length && lines[i].trim().startsWith("|"); i++) body.push(cells(lines[i]));
      i -= 1;
      root.append(
        h(
          "div",
          { class: "table-wrap" },
          h(
            "table",
            // A table that numbers its rows keeps the number column narrow, however long the text columns are.
            { class: head[0]?.trim() === "#" ? "table--numbered" : null },
            h("thead", null, h("tr", null, ...head.map((cell) => h("th", null, ...inline(cell))))),
            h("tbody", null, ...body.map((row) => h("tr", null, ...head.map((_, column) => h("td", null, ...inline(row[column] ?? "")))))),
          ),
        ),
      );
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      closeList();
      root.append(h(`h${Math.min(heading[1].length, 4)}`, { class: heading[1].length > 2 ? "markdown__sub" : "" }, ...inline(heading[2])));
      continue;
    }
    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      flush();
      const type = bullet ? "ul" : "ol";
      if (!list || list.type !== type) {
        list = { type, el: h(type) };
        root.append(list.el);
      }
      // A checklist keeps its box, ticked or not.
      const task = /^\[([ xX])\]\s+(.*)$/.exec((bullet ?? numbered)[1]);
      list.el.append(h("li", { class: task ? "task" : "" }, task ? [h("span", { class: `task__box${task[1] === " " ? "" : " task__box--done"}`, "aria-label": task[1] === " " ? "not done" : "done" }, task[1] === " " ? null : icon("check")), ...inline(task[2])] : inline((bullet ?? numbered)[1])));
      continue;
    }
    if (/^\s*---+\s*$/.test(line)) {
      flush();
      closeList();
      root.append(h("hr", null));
      continue;
    }
    closeList();
    if (!line.trim()) flush();
    else paragraph.push(line.trim());
  }
  if (code) root.append(code.pre);
  flush();
  return root;
}
