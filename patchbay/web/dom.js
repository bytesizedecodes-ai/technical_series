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
  play: "M8 5v14l11-7z",
  pause: "M7.5 5v14M16.5 5v14",
  stepBack: "M6 5v14M18 6l-9 6 9 6z",
  stepForward: "M18 5v14M6 6l9 6-9 6z",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  arrowLeft: "M19 12H5M11 6l-6 6 6 6",
  chevronRight: "M9 6l6 6-6 6",
  chevronLeft: "M15 6l-6 6 6 6",
  chevronDown: "M6 9l6 6 6-6",
  file: "M7 3h7l5 5v13H7zM14 3v5h5",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5v.5",
  film: "M4 5h16v14H4zM4 9.5h16M4 14.5h16M8.5 5v14M15.5 5v14",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h6",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 18.5V5.5M20 18v3H6.5",
  home: "M4 11l8-7 8 7v9h-5v-6h-6v6H4z",
  refresh: "M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5",
  plus: "M12 5v14M5 12h14",
  external: "M14 5h5v5M19 5l-9 9M19 14v5H5V5h5",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  folder: "M3 6h6l2 2h10v11H3z",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.5M4.5 12h.5M4.5 18h.5",
  mic: "M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6",
  text: "M5 6h14M12 6v13",
  trash: "M5 7h14M10 7V4.5h4V7M7 7l1 13.5h8L17 7M10 11v6M14 11v6",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.5",
  loader: "M21 12a9 9 0 1 1-9-9",
  zoomIn: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5M8 11h6M11 8v6",
  zoomOut: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5M8 11h6",
  fit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  volume: "M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11",
  mute: "M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9.5l5 5M21.5 9.5l-5 5",
  captions: "M4 5h16v14H4zM7 12h4M13 12h4M7 15.5h7",
  maximize: "M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M16 21h3a2 2 0 0 0 2-2v-3M8 21H5a2 2 0 0 1-2-2v-3",
  flag: "M6 21V4zM6 5h11l-2.5 3.5L17 12H6",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
  terminal: "M4 5h16v14H4zM7.5 9.5l3 2.5-3 2.5M12.5 15h4",
  loop: "M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M20 4v4.5h-4.5M4 20v-4.5h4.5",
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
  const date = new Date(seconds * 1000);
  const sameYear = date.getFullYear() === new Date(now * 1000).getFullYear();
  return date.toLocaleString([], { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }), hour: "2-digit", minute: "2-digit" });
}

/** h:mm:ss for a timer that is still running. */
export function elapsed(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export const mmss = (seconds) => {
  const s = Math.max(0, Math.round(seconds ?? 0));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

/** mm:ss.t — tenths, for a place in a film. */
export const mmssT = (seconds) => {
  const s = Math.max(0, Number(seconds) || 0);
  return `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}.${Math.floor((s % 1) * 10)}`;
};

export const num = (value) => (typeof value === "number" ? value.toLocaleString() : String(value ?? ""));

export const bytes = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
};

export const short = (text, max = 120) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export const kindOf = (file) =>
  /\.(png|jpe?g|webp|gif|svg)$/i.test(file) ? "image" : /\.(mp4|webm)$/i.test(file) ? "video" : /\.(wav|m4a|mp3|aac|flac|ogg)$/i.test(file) ? "audio" : "file";

export const kindIcon = (kind) => ({ image: "image", video: "film", audio: "mic", file: "file" })[kind] ?? "file";

export const by = (count, singular, plural = `${singular}s`) => `${num(count)} ${count === 1 ? singular : plural}`;

/** The coloured characters course headings open with are not drawn here; the app has its own markers. */
export const noEmoji = (text) => String(text ?? "").replace(/\p{Extended_Pictographic}/gu, "").replace(/[\uFE0F\u200D]/g, "").replace(/ {2,}/g, " ").trim();
