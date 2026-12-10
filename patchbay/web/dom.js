// Small DOM helpers: an element builder, a monoline icon set, and formatting.

/** h("button", { class: "btn", onclick: fn }, "Save") — children may be nodes, strings, arrays, null. */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class" || key === "className") el.className = value;
      else if (key === "style" && typeof value === "object") Object.assign(el.style, value);
      else if (key === "dataset") Object.assign(el.dataset, value);
      else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2).toLowerCase(), value);
      else if (value === true) el.setAttribute(key, "");
      else el.setAttribute(key, String(value));
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

const ICONS = {
  check: "M5 12.5l4.5 4.5L19 7",
  x: "M6 6l12 12M18 6L6 18",
  alert: "M12 4L2.5 20h19L12 4zM12 10v5M12 17.6v.4",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.5c0-3.6 3.6-6 8-6s8 2.4 8 6",
  bot: "M5 9h14v10H5zM9 9V5.5h6V9M2.5 12v4M21.5 12v4M9 13.5v1M15 13.5v1",
  tool: "M14.7 6.3a4 4 0 0 0-5 5L4 16.9V20h3.1l5.6-5.7a4 4 0 0 0 5-5l-2.8 2.8-2.1-2.1 1.9-3.7z",
  play: "M8 5v14l11-7z",
  stop: "M7 7h10v10H7z",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  arrowLeft: "M19 12H5M11 6l-6 6 6 6",
  chevronRight: "M9 6l6 6-6 6",
  chevronDown: "M6 9l6 6 6-6",
  file: "M7 3h7l5 5v13H7zM14 3v5h5",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5v.5",
  film: "M4 5h16v14H4zM4 9.5h16M4 14.5h16M8.5 5v14M15.5 5v14",
  doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h6",
  refresh: "M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5",
  settings: "M4 7h10M18 7h2M4 17h4M12 17h8M14 4.5v5M8 14.5v5",
  plus: "M12 5v14M5 12h14",
  external: "M14 5h5v5M19 5l-9 9M19 14v5H5V5h5",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  diamond: "M12 3.5l8.5 8.5-8.5 8.5L3.5 12z",
  send: "M4 12l16-8-6 16-2.6-6.4L4 12z",
  folder: "M3 6h6l2 2h10v11H3z",
  rack: "M4 4h16v16H4zM4 10h16M4 15h16M7 7h.5M7 12.5h.5M7 17.5h.5",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.5M4.5 12h.5M4.5 18h.5",
  mic: "M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6",
  skip: "M6 5v14l8.5-7zM18 5v14",
  text: "M5 6h14M12 6v13",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  archive: "M3 4h18v5H3zM5 9h14v11H5zM10 13h4",
  trash: "M5 7h14M10 7V4.5h4V7M7 7l1 13.5h8L17 7M10 11v6M14 11v6",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.5",
  loader: "M21 12a9 9 0 1 1-9-9",
};

/** 1.6px monoline icon drawn in the current text colour. `attrs` are set on the svg (a class sizes it). */
export function icon(name, label = "", attrs = {}) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  // A definite size, so the icon takes its place in a flex row instead of collapsing or wrapping its label.
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.6");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", label ? "false" : "true");
  svg.setAttribute("role", label ? "img" : "presentation");
  if (label) svg.setAttribute("aria-label", label);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", ICONS[name] ?? ICONS.file);
  svg.append(path);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === "class") svg.setAttribute("class", value);
    else if (key === "style" && typeof value === "object") Object.assign(svg.style, value);
    else svg.setAttribute(key, String(value));
  }
  // A named icon is shown to assistive technology; an unlabelled one is decoration.
  if (attrs["aria-label"] && !("aria-hidden" in attrs)) svg.removeAttribute("aria-hidden");
  return svg;
}

export const withIcon = (name, ...children) => [icon(name), ...children];

const pad = (n) => String(n).padStart(2, "0");

export const clock = (seconds) => (seconds == null ? "" : new Date(seconds * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

export function timeAgo(seconds, now = Date.now() / 1000) {
  if (seconds == null) return "";
  const delta = Math.max(0, Math.round(now - seconds));
  if (delta < 45) return "just now";
  if (delta < 3600) return `${Math.round(delta / 60)} min ago`;
  if (delta < 86400) return `${Math.floor(delta / 3600)} h ${pad(Math.round((delta % 3600) / 60))} min ago`;
  return new Date(seconds * 1000).toLocaleDateString([], { month: "short", day: "numeric" });
}

/** 0:03:12 for a timer that is still running. */
export function elapsed(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export const mmss = (seconds) => {
  const s = Math.max(0, Math.round(seconds ?? 0));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

export const num = (value) => (typeof value === "number" ? value.toLocaleString() : String(value ?? ""));

export function tokens(value) {
  const n = Number(value) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export const bytes = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
};

export const short = (text, max = 120) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export const kindIcon = (kind) =>
  ({ image: "image", video: "film", audio: "mic", captions: "doc", document: "doc", data: "file", file: "file" })[kind] ?? "file";

/** Pass a refreshable clock so timers stay honest without re-rendering the view. */
export function setIntervalTick(fn, ms = 1000) {
  const id = setInterval(fn, ms);
  return () => clearInterval(id);
}
