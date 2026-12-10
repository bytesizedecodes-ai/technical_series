// Shared interface pieces: badges, the tracker, dialogs, the lightbox, state panels, a safe markdown renderer.
import { h, icon, tokens } from "./dom.js";
import { Alert, AlertDescription, Badge, Button, DialogClose, DialogFooter, DialogHeader, DialogTitle, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Skeleton } from "./components.js";

export const STAGES = [
  { id: "brief", label: "Brief", steps: ["pitch", "spec", "brief"] },
  { id: "script", label: "Script", steps: ["script", "script_review", "script_signoff", "voice_draft"] },
  { id: "scenes", label: "Scenes", steps: ["scenes", "stills", "scenes_review", "visuals_signoff"] },
  { id: "render", label: "Render", steps: ["render"] },
  { id: "package", label: "Package", steps: ["package", "final_signoff"] },
];

export const STEP_TITLES = {
  pitch: "Topic pitches",
  spec: "Episode brief",
  brief: "Brief sign-off",
  script: "Research & script",
  script_review: "Critic reviewing the script",
  script_signoff: "Script sign-off",
  voice_draft: "Draft narration",
  scenes: "Scene build",
  stills: "Review stills",
  scenes_review: "Critic reviewing the scenes",
  visuals_signoff: "Visuals sign-off",
  render: "Final render & verify",
  package: "YouTube package",
  final_signoff: "Master sign-off",
};

/** Step and episode statuses: the badge variant, and what it says. */
const STATUS = {
  pending: ["outline", "Not started"],
  ready: ["running", "Queued"],
  running: ["running", "Running"],
  needs_human: ["waiting", "Needs you"],
  waiting: ["waiting", "Needs you"],
  failed: ["destructive", "Failed"],
  cancelled: ["destructive", "Cancelled"],
  interrupted: ["destructive", "Interrupted"],
  done: ["default", "Done"],
  approved: ["default", "Signed off"],
  published: ["default", "Uploaded"],
  draft: ["outline", "Draft"],
  imported: ["outline", "Imported"],
  archived: ["outline", "Archived"],
  skipped: ["outline", "Skipped"],
};

/** A status badge: cobalt while something runs, crimson when it needs you, solid ink when it is done. */
export function badge(status, label) {
  const [variant, text] = STATUS[status] ?? ["outline", status];
  return Badge({ variant }, text === "Needs you" ? icon("diamond") : text === "Running" || text === "Queued" ? icon("clock") : null, label ?? text);
}

export const agentBadge = (profile) => Badge({ variant: "secondary", class: "font-mono" }, profile);

/** Tokens used, and the share of them that came back from the model's prompt cache, which is billed far lower. */
export function tokenNote(use, title = "Tokens used by the agents") {
  const total = Number(use?.tokens ?? 0);
  const share = total ? Math.round((Number(use?.tokens_cached ?? 0) / total) * 100) : 0;
  const note = share ? `${title}. ${share}% of these were re-read from the model's prompt cache, which the provider bills far lower than new input.` : title;
  return h("span", { title: note }, `${tokens(total)} tokens`, share ? h("span", { class: "muted" }, ` · ${share}% cached`) : null);
}

/** One run's tokens from its row (`tokens_in`, `tokens_out`, `tokens_cached`). */
export function runTokenNote(run) {
  const input = Number(run?.tokens_in ?? 0);
  const output = Number(run?.tokens_out ?? 0);
  return tokenNote({ tokens: input + output, tokens_cached: Number(run?.tokens_cached ?? 0) }, "Tokens used by this run");
}

/** The episode's five stages as a signal path: what is done, what is running, what waits for you. */
export function tracker(episode, { compact = false } = {}) {
  const steps = episode.steps ?? {};
  const current = episode.current_step;
  if (episode.origin === "imported") {
    // Nothing was tracked for an imported episode, so the signal path would be five empty stages.
    return compact
      ? h("span", { class: "muted small" }, "Imported from the repository")
      : h(
          "div",
          { class: "tracker tracker--imported", role: "img", "aria-label": "Produced before Patchbay" },
          h("div", { class: "stage stage--done" }, h("div", { class: "stage__label" }, "Produced before Patchbay"), h("div", { class: "stage__note" }, "No step history: its files are listed with the episode.")),
        );
  }
  return h(
    "ol",
    { class: `tracker${compact ? " tracker--compact" : ""}`, "aria-label": "Stages of this episode" },
    STAGES.map((stage) => {
      const statuses = stage.steps.map((id) => steps[id] ?? "pending");
      const isCurrent = stage.steps.includes(current);
      let tone = "";
      let note = "";
      if (statuses.includes("needs_human")) {
        tone = "waiting";
        note = `Waiting for you: ${STEP_TITLES[stage.steps[stage.steps.findIndex((id) => steps[id] === "needs_human")]]}`;
      } else if (isCurrent && ["running", "ready", "pending"].includes(steps[current])) {
        tone = "running";
        note = steps[current] === "running" ? STEP_TITLES[current] : `Next: ${STEP_TITLES[current]}`;
      } else if (isCurrent && ["failed", "cancelled", "interrupted"].includes(steps[current])) {
        tone = "failed";
        note = `${STEP_TITLES[current]}: ${STATUS[steps[current]][1].toLowerCase()}`;
      } else {
        const last = statuses[statuses.length - 1];
        if (["done", "approved"].includes(last)) tone = "done";
      }
      return h("li", { class: `stage${tone ? ` stage--${tone}` : ""}${isCurrent ? " stage--current" : ""}` }, h("div", { class: "stage__label" }, tone === "running" ? h("span", { class: "running-dot", "aria-hidden": "true" }) : null, stage.label), note ? h("div", { class: "stage__note" }, note) : null);
    }),
  );
}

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
  setTimeout(() => el.remove(), kind === "error" ? 9000 : 4500);
}

export function lightbox(src, caption = "") {
  const opener = document.activeElement;
  const close = () => {
    overlay.remove();
    document.removeEventListener("keydown", onKey);
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
  };
  const overlay = h(
    "div",
    {
      class: "lightbox",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": caption || "Image",
      onclick: (event) => event.target === overlay && close(),
    },
    Button({ variant: "ghost", size: "icon-sm", "aria-label": "Close image", onclick: close }, icon("x")),
    h("figure", null, h("img", { src, alt: caption || "", onclick: (event) => event.stopPropagation() }), caption ? h("figcaption", null, caption) : null),
  );
  const onKey = (event) => {
    if (event.key === "Escape") close();
  };
  document.addEventListener("keydown", onKey);
  document.getElementById("modal-root").append(overlay);
  overlay.querySelector("button").focus();
}

/** A modal dialog. `body` is a node; `actions` are [{label, value, primary, danger}]. Resolves with the clicked value. */
export function dialog({ title, body, actions = [{ label: "Close", value: null }], validate }) {
  return new Promise((resolve) => {
    const close = (value) => {
      el.close();
      el.remove();
      resolve(value);
    };
    const el = h(
      "dialog",
      { "aria-label": title },
      DialogClose({ onclick: () => close(null) }),
      DialogHeader({}, DialogTitle({}, title)),
      body,
      DialogFooter({}, actions.map((action) => Button({ variant: action.danger ? "destructive" : action.primary ? "default" : "outline", onclick: () => {
        if (validate && !validate()) return;
        close(action.value);
      } }, action.label))),
    );
    el.addEventListener("cancel", (event) => {
      event.preventDefault();
      close(null);
    });
    document.getElementById("modal-root").append(el);
    el.showModal();
    el.querySelector("input, textarea, select, [data-slot=dialog-footer] button")?.focus();
  });
}

export async function confirmDialog({ title, message, confirmLabel = "Confirm", danger = false }) {
  const value = await dialog({ title, body: h("p", { class: "lead" }, message), actions: [{ label: "Cancel", value: false }, { label: confirmLabel, value: true, primary: !danger, danger }] });
  return value === true;
}

// ── State panels: empty, loading, error ───────────────────────────────────────

const RACK_ART = h(
  "svg",
  { class: "h-[72px] w-[180px] text-border", viewBox: "0 0 180 72", fill: "none", stroke: "currentColor", "stroke-width": 1.5, "aria-hidden": "true" },
  ...[
    "M2 6h176v60H2z",
    "M2 26h176",
    "M2 46h176",
    "M14 12h10",
    "M14 32h10",
    "M14 52h10",
    "M150 12h16v8h-16z",
    "M150 32h16v8h-16z",
    "M150 52h16v8h-16z",
  ].map((d) => h("path", { d })),
);

export function emptyState({ title, text, action }) {
  return Empty(
    { class: "md:p-6" },
    EmptyHeader({}, EmptyMedia({}, RACK_ART), EmptyTitle({}, title), text ? EmptyDescription({}, text) : null),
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

// ── Markdown (headings, lists, links, emphasis, code) with every character escaped ──

const inline = (text) => {
  const out = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) out.push(h("strong", null, token.slice(2, -2)));
    else if (token.startsWith("`")) out.push(h("code", null, token.slice(1, -1)));
    else {
      const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      out.push(/^https?:\/\//.test(href) ? h("a", { href, target: "_blank", rel: "noopener noreferrer" }, label) : label);
    }
    last = match.index + token.length;
  }
  out.push(text.slice(last));
  return out;
};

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
  /** `| a | b |` rows, the second one being the `| --- |` separator. */
  const cells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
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
          "table",
          null,
          h("thead", null, h("tr", null, ...head.map((cell) => h("th", null, ...inline(cell))))),
          h("tbody", null, ...body.map((row) => h("tr", null, ...head.map((_, column) => h("td", null, ...inline(row[column] ?? "")))))),
        ),
      );
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      closeList();
      root.append(h(`h${Math.min(heading[1].length, 3)}`, null, ...inline(heading[2])));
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
      list.el.append(h("li", null, ...inline((bullet ?? numbered)[1])));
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
