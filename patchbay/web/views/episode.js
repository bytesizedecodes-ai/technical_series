// One episode: where it stands, what the agents are doing about it, and the sign-off when it is your turn.
import { api, fileUrl } from "../api.js";
import { bytes, clock, elapsed, h, icon, kindIcon, mmss, num, setIntervalTick, timeAgo, tokens } from "../dom.js";
import { agentBadge, badge, confirmDialog, dialog, errorState, lightbox, loadingState, markdown, runTokenNote, STEP_TITLES, toast, tokenNote, tracker } from "../ui.js";
import { AccordionContent, AccordionItem, AccordionTrigger, Alert, AlertDescription, AlertTitle, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Field, FieldDescription, FieldError, Input, Label, Progress, ProgressIndicator, Select, Separator, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Textarea, cn } from "../components.js";

const GATES = {
  brief: { n: 1, heading: "Sign off the brief", blurb: "Research starts from this page. Correct anything here first, or send it back with a note." },
  script_signoff: { n: 2, heading: "Sign off the script", blurb: "This is the text you will record. The critic has checked it against the sources; read it once the way a viewer will hear it." },
  visuals_signoff: { n: 3, heading: "Sign off the scenes", blurb: "One frame per scene, taken from the composition itself. These layouts are what get rendered." },
  final_signoff: { n: 4, heading: "Sign off the master", blurb: "The encoded film, measured, and the upload package. Watch it once before it goes to YouTube Studio." },
};

const RUNNING_TEXT = {
  pitch: "Searching current AI and security developments and opening their primary sources before pitching four topics.",
  spec: "Turning the topic into a brief: thesis, audience, length, chapters and the artifacts to put on screen.",
  script: "Checking every claim against a primary source, then writing the narration and the recording sheet.",
  script_review: "Reading the script and its sources on its own, looking for claims the sources do not support.",
  voice_draft: "Building the draft narration track and the timeline the scenes are cut to.",
  scenes: "Writing the Remotion scenes for this episode and checking preview frames.",
  stills: "Rendering one review frame per scene and tiling the contact sheet.",
  scenes_review: "Looking at every review frame and at the code behind it.",
  render: "Rendering the 1080p master, then measuring it: ffprobe, loudness, audio in every caption window.",
  package: "Auditing the master and writing the titles, description, chapters and tags.",
};

const ADHOC_TEXT = {
  voice_draft: "Rebuilding the narration from the recordings in the episode's voice folder.",
  stills: "Rendering a fresh review frame for every scene.",
  render: "Rendering the master again with the current narration, then measuring it.",
};

const STAGE_LABEL = { brief: "Brief stage", script: "Script stage", scenes: "Scenes stage", render: "Render", package: "Package" };
const STAGE_TITLE = "data-stage-title";

const RE_RENDER = {
  title: "Render the master again?",
  message: "Patchbay rebuilds the narration from the recordings now in the voice folder and renders the master again. It takes a few minutes, and the new film comes back here for a fresh sign-off.",
  confirmLabel: "Render again",
};

// ── Small pieces ───────────────────────────────────────────────────────────────

/** A container that is only rebuilt when its key changes, so focus, playback and scroll survive refreshes. */
const slot = (initialKey) => {
  const el = h("div");
  let key = initialKey ?? null;
  return {
    el,
    draw(nextKey, build) {
      if (nextKey === key) return;
      key = nextKey;
      el.replaceChildren(...[].concat(build()).filter((node) => node != null && node !== false));
    },
  };
};

const block = (label, ...children) => h("div", { class: "block" }, h("div", { class: "block__title" }, label), ...children);
const list = (items) => (Array.isArray(items) && items.length ? h("ul", { class: "plain" }, ...items.map((item) => h("li", null, item))) : null);
const row = (term, value) => [h("dt", null, term), h("dd", null, value ?? "—")];

async function fetchText(path) {
  const response = await fetch(fileUrl(path));
  if (!response.ok) throw new Error(`${path}: ${response.status === 404 ? "not found" : `the server answered ${response.status}`}`);
  return response.text();
}

/** Fill a box from a file in the repository, with its own loading and error states. */
function lazy(load, render, label, missingTitle) {
  const box = h("div");
  const run = async () => {
    box.replaceChildren(loadingState(label));
    try {
      box.replaceChildren(render(await load()));
    } catch (error) {
      box.replaceChildren(errorState(error.message, () => void run(), missingTitle));
    }
  };
  void run();
  return box;
}

const readStore = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is unavailable: the ticks then last for this page only.
  }
};

function openArtifact(artifact) {
  const url = fileUrl(artifact.path);
  if (artifact.kind === "image") return lightbox(url, artifact.path);
  if (artifact.kind === "video" || artifact.kind === "audio") {
    const media = h(artifact.kind === "video" ? "video" : "audio", { controls: "", src: url, style: { width: "100%" } });
    void dialog({ title: artifact.title, body: h("div", null, media, h("p", { class: "mono small muted" }, artifact.path)), actions: [{ label: "Open the file in a new tab", value: "open" }] }).then((value) => {
      if (value === "open") window.open(url, "_blank", "noopener");
    });
    return;
  }
  if (/\.(md|srt|json|txt|ts|tsx)$/i.test(artifact.path)) {
    void (async () => {
      let text;
      try {
        text = await fetchText(artifact.path);
      } catch (error) {
        toast(error.message, "error");
        return;
      }
      const value = await dialog({
        title: artifact.path,
        body: h("div", { class: "doc" }, /\.md$/i.test(artifact.path) ? markdown(text) : h("pre", { class: "pre" }, text)),
        actions: [{ label: "Open raw", value: "open" }],
      });
      if (value === "open") window.open(url, "_blank", "noopener");
    })();
    return;
  }
  window.open(url, "_blank", "noopener");
}

const open = (artifact) => (event) => { event.preventDefault(); openArtifact(artifact); };
const fileIcon = (artifact) => icon(kindIcon(artifact.kind));

/** A file as a quiet button, for the one or two files a panel mentions. */
function artifactLink(artifact) {
  return Button({ as: "a", variant: "outline", size: "sm", class: "font-mono", href: fileUrl(artifact.path), title: artifact.path, onclick: open(artifact) }, fileIcon(artifact), h("span", { class: "truncate" }, artifact.title), artifact.size ? h("span", { class: "muted" }, bytes(artifact.size)) : null);
}

/** A file as a row of the Files card: icon, name, and the size in a column of its own. */
function fileRow(artifact) {
  return h("li", null, h("a", { class: "file-row", href: fileUrl(artifact.path), title: artifact.path, onclick: open(artifact) }, fileIcon(artifact), h("span", { class: "file-row__name" }, artifact.title), artifact.size ? h("span", { class: "file-row__size" }, bytes(artifact.size)) : null));
}

/** A note the operator writes before an action. Resolves with the text, or null when cancelled. */
async function noteDialog({ title, label, hint, confirmLabel, rows = 5, required = true }) {
  const input = Textarea({ id: "dialog-note", rows });
  const error = FieldError({});
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    error.textContent = "";
  });
  const value = await dialog({
    title,
    body: Field({}, Label({ for: "dialog-note" }, label), input, FieldDescription({}, hint), error),
    actions: [{ label: "Cancel", value: null }, { label: confirmLabel, value: true, primary: true }],
    validate: () => {
      if (required && !input.value.trim()) {
        input.setAttribute("aria-invalid", "true");
        error.textContent = "Write something first: the agents work from exactly what you give them.";
        input.focus();
        return false;
      }
      return true;
    },
  });
  return value ? input.value.trim() : null;
}

// ── Run log ────────────────────────────────────────────────────────────────────

const toolDetail = (input) => {
  if (input == null) return "";
  if (typeof input !== "object") return String(input);
  const value = input;
  if (typeof value.command === "string") return value.command;
  if (Array.isArray(value.command)) return value.command.map(String).join(" ");
  if (value.command && typeof value.command === "object") return toolDetail(value.command);
  for (const key of ["path", "file_path", "pattern", "query", "url", "skill", "description", "prompt"]) if (typeof value[key] === "string") return value[key];
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
};

const eventDetail = (event) => {
  // A stream event is stored as it arrived (type, name, input…); a log line from a Patchbay job as { line }.
  let stored = event.data ?? {};
  if (typeof stored === "string") {
    try {
      stored = JSON.parse(stored);
    } catch {
      stored = {};
    }
  }
  const d = stored.type ? stored : {};
  switch (event.type) {
    case "init":
      return { mark: "bot", what: "Session started", detail: [d.model, d.session_id].filter(Boolean).join(" · ") };
    case "text":
      return { mark: "bot", text: String(d.text ?? "") };
    case "tool_use": {
      const detail = toolDetail(d.input).replace(/\s+/g, " ");
      return { mark: "tool", what: String(d.name ?? "tool"), detail: detail.length > 240 ? `${detail.slice(0, 239)}…` : detail };
    }
    case "tool_result": {
      const output = typeof d.output === "string" ? d.output : JSON.stringify(d.output ?? "");
      return { mark: d.is_error ? "alert" : "check", what: [String(d.name ?? "tool"), d.duration_ms != null ? `${Math.round(Number(d.duration_ms))} ms` : ""].filter(Boolean).join(" · "), raw: output.slice(0, 20_000), rawLabel: `result · ${bytes(output.length) || `${output.length} B`}` };
    }
    case "log": {
      const line = String(stored.line ?? "");
      return { mark: "log", detail: line, tone: /^(FAIL|Error|error:)/.test(line) ? "fail" : line.startsWith("$ ") ? "cmd" : "" };
    }
    case "result": {
      const r = d.record && typeof d.record === "object" ? d.record : d;
      const t = r.tokens && typeof r.tokens === "object" ? r.tokens : {};
      const total = Number(t.input ?? t.prompt_tokens ?? 0) + Number(t.output ?? t.completion_tokens ?? 0);
      return {
        mark: Number(r.exit_code) === 0 ? "check" : "alert",
        what: `${r.error ? "Run failed" : "Run finished"} · exit ${String(r.exit_code ?? "?")}${r.duration_ms != null ? ` · ${elapsed(Number(r.duration_ms) / 1000)}` : ""}${total ? ` · ${tokens(total)} tokens` : ""}`,
        raw: [r.error, r.text].filter(Boolean).join("\n\n").slice(0, 20_000),
        rawLabel: "final message",
      };
    }
    default:
      return { mark: "file", what: event.type, detail: JSON.stringify(stored).slice(0, 240) };
  }
};

function renderEvent(event) {
  const e = eventDetail(event);
  if (e.text !== undefined) return h("div", { class: `ev ev--${event.type}` }, icon(e.mark), h("p", null, e.text));
  if (e.raw !== undefined) {
    return h("div", { class: `ev ev--${event.type}${e.mark === "alert" ? " is-error" : ""}` }, icon(e.mark), h("div", null, h("div", { class: "ev__what" }, e.what), h("details", null, h("summary", null, e.rawLabel), h("pre", null, e.raw))));
  }
  return h("div", { class: `ev ev--${event.type}${e.tone ? ` ev--${e.tone}` : ""}` }, icon(e.mark), h("div", { class: "ev__body" }, e.what ? h("div", { class: "ev__what" }, e.what) : null, e.detail ? h("div", { class: "ev__detail" }, e.detail) : null));
}

const HOME = 400;

/** The stream of one agent run: what it said, every tool call and result, and the output of Patchbay's own jobs. */
function tracePanel(episodeId) {
  const list = h("div", { class: "trace__list", role: "log", "aria-label": "Run log" });
  const select = Select({ class: "trace__select", "aria-label": "Run to show" });
  const meta = h("div", { class: "trace__meta" });
  const followBtn = Button({ variant: "outline", size: "sm", onclick: () => { follow = true; if (runs[0]) void open(runs[0]); } }, "Follow the latest run");
  const note = Button({ variant: "link", class: "trace__note", onclick: () => { limit = Math.max(limit * 4, shown + 1); void open(run); } });
  let runs = [];
  let run = null;
  let seq = 0;
  let follow = true;
  let stick = true;
  let shown = 0;
  let limit = HOME;
  let loading = false;
  let generation = 0;
  let paragraph = null;
  const pending = [];

  const el = Card({ as: "section", flush: true, class: "trace", "aria-labelledby": "trace-title" }, CardHeader({ flush: true }, CardTitle({ id: "trace-title" }, "Run log"), CardAction({}, select, followBtn)), meta, list);
  list.addEventListener("scroll", () => {
    stick = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
  });

  const paintMeta = () => {
    if (!run) {
      meta.replaceChildren(h("span", { class: "small muted" }, "Nothing has run for this episode yet."));
      return;
    }
    const span = run.started_at ? `${clock(run.started_at)}${run.ended_at ? ` – ${clock(run.ended_at)}` : " – now"}` : "";
    // The native method prints a null argument as the word "null", so the list is filtered here.
    meta.replaceChildren(
      ...[
        run.profile ? agentBadge(run.profile) : Badge({ variant: "outline" }, "patchbay job"),
        h("span", null, STEP_TITLES[run.step_id] ?? run.step_id ?? ""),
        h("span", { class: cn("muted", run.status === "failed" && "unit__err") }, run.status ?? ""),
        run.id ? h("span", { class: "muted" }, `run #${run.id}`) : null,
        span ? h("span", { class: "muted" }, span) : null,
        run.tokens_in || run.tokens_out ? h("span", { class: "muted" }, runTokenNote(run)) : null,
      ].filter(Boolean),
    );
  };

  const paintSelect = () => {
    // With nothing to choose from, the controls would only be two empty boxes.
    select.hidden = followBtn.hidden = !runs.length;
    select.replaceChildren(...runs.slice(0, 12).map((r) => h("option", { value: r.id, selected: r.id === run?.id }, `#${r.id} ${r.profile ?? "patchbay"} · ${STEP_TITLES[r.step_id] ?? r.step_id} · ${r.status}`)));
    select.disabled = !runs.length;
    if (runs.length) followBtn.hidden = follow;
  };
  paintMeta();
  paintSelect();

  /** Sequence number of the first row on screen. The limit counts rows; the note counts the events before it. */
  const firstSeq = () => Number(list.querySelector(".ev")?.dataset.seq ?? seq + 1);
  const paintNote = () => {
    const first = firstSeq();
    note.hidden = first <= 1;
    note.textContent = first > 1 ? `${num(first - 1)} earlier events are not shown · load them` : "";
  };

  const scroll = (force) => {
    if (stick || force) list.scrollTop = list.scrollHeight;
  };

  const trim = () => {
    while (shown > limit && note.nextElementSibling) {
      note.nextElementSibling.remove();
      shown -= 1;
    }
    paintNote();
  };

  /** Put one event at the end of the log. Prose streamed in pieces joins the paragraph above it, whatever the piece size. */
  const append = (event) => {
    const row = renderEvent(event);
    const prose = row.classList.contains("ev--text") ? row.lastElementChild : null;
    if (prose) {
      const piece = String(prose.textContent ?? "");
      if (paragraph) {
        paragraph.textContent += piece;
        return;
      }
      if (!piece.trim()) return;
      paragraph = prose;
      paragraph.textContent = piece.replace(/^\s+/, "");
    } else {
      // A paragraph ends here; the line breaks after it are not part of it.
      if (paragraph) paragraph.textContent = paragraph.textContent.trimEnd();
      paragraph = null;
    }
    row.dataset.seq = String(event.seq);
    list.append(row);
    shown += 1;
  };

  /** The stream as it is drawn: pieces of prose joined into paragraphs, everything else one row each. */
  const rowsOf = (events) => {
    const groups = [];
    for (const event of events) {
      const detail = eventDetail(event);
      if (detail.text === undefined) groups.push({ seq: event.seq, event });
      else if (groups.at(-1)?.text !== undefined) groups.at(-1).text += String(detail.text);
      else groups.push({ seq: event.seq, text: String(detail.text) });
    }
    return groups.map((group) => group.event ?? { seq: group.seq, type: "text", data: { type: "text", text: group.text } });
  };

  async function open(next) {
    const mine = ++generation;
    run = next;
    seq = 0;
    shown = 0;
    stick = true;
    loading = true;
    paragraph = null;
    pending.length = 0;
    list.replaceChildren(note);
    paintMeta();
    paintSelect();
    paintNote();
    try {
      let events = [];
      let latest = 0;
      do {
        const page = await api.get(`/api/episodes/${episodeId}/trace/${next.id}?after=${seq}`);
        if (mine !== generation) return;
        latest = Number(page.latest) || 0;
        for (const event of page.events ?? []) {
          events.push(event);
          seq = Math.max(seq, Number(event.seq) || 0);
        }
      } while (seq < latest);
      if (mine !== generation) return;
      // The limit counts what is drawn, not stream events: one long final answer must not push every tool
      // call out of the window.
      const rows = rowsOf(events);
      for (const row of rows.length > limit ? rows.slice(-limit) : rows) append(row);
      if (paragraph) paragraph.textContent = paragraph.textContent.trimEnd();
      loading = false;
      trim();
      // Events that streamed in while the backlog was loading.
      for (const message of pending.splice(0)) onTrace(message);
      scroll(true);
    } catch (error) {
      if (mine !== generation) return;
      loading = false;
      list.append(h("div", { class: "idle-box" }, error.message));
    }
  }

  function onTrace(message) {
    if (message.episode_id !== episodeId) return;
    if (loading) {
      if (message.run_id === run?.id) pending.push(message);
      return;
    }
    if (!follow && message.run_id !== run?.id) return;
    if (message.run_id !== run?.id) {
      void open({ id: message.run_id, status: "running" });
      return;
    }
    const next = Number(message.seq) || 0;
    if (next <= seq) return;
    if (next > seq + 1) {
      void open(run);
      return;
    }
    seq = next;
    // A live frame carries the entry under `event`/`data`; the backlog endpoint returns it flat.
    append({ seq: next, ts: message.ts, type: message.event, data: message.data });
    trim();
    scroll(false);
  }

  select.addEventListener("change", () => {
    const chosen = runs.find((r) => r.id === Number(select.value));
    if (!chosen) return;
    follow = false;
    void open(chosen);
    paintSelect();
  });

  function setRuns(next) {
    runs = next;
    if (follow) {
      const latest = runs[0] ?? null;
      if (latest && latest.id !== run?.id) void open(latest);
      else if (latest && run && !loading) {
        run = latest;
        paintMeta();
      }
    }
    paintSelect();
  }

  const show = (stepId) => {
    const latest = runs.find((r) => r.step_id === stepId);
    if (!latest) return;
    follow = false;
    void open(latest);
    paintSelect();
    el.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  return { el, setRuns, onTrace, show };
}

// ── The page ───────────────────────────────────────────────────────────────────

function situation(detail, byId) {
  const ep = detail.episode;
  if (ep.origin === "imported") return { kind: "imported" };
  const run = detail.inflight[0] ?? null;
  if (run || detail.adhoc) return { kind: "running", run };
  if (ep.status === "archived") return { kind: "archived" };
  if (!ep.current_step) return { kind: ep.status === "published" ? "published" : "approved" };
  const step = byId[ep.current_step];
  if (["failed", "cancelled", "interrupted"].includes(step.status)) return { kind: "failed", step };
  if (step.status === "needs_human") return { kind: step.def.kind === "gate" ? "gate" : "choice", step };
  return { kind: "queued", step };
}

export function episodeView(main, id, app) {
  const now = () => Math.floor(Date.now() / 1000);
  let detail = null;
  let lastKind = null;
  let panelKey = null;
  let ticks = [];
  /** What the operator has open that a background refresh must not wipe. */
  const ui = { briefEditing: false, notes: {} };
  const tick = (fn) => ticks.push(fn);

  const notice = slot();
  const head = slot();
  const track = slot();
  const panel = slot("loading");
  const steps = slot();
  const voice = slot();
  const files = slot();
  const log = slot();
  const trace = tracePanel(id);

  main.append(
    notice.el,
    head.el,
    track.el,
    h(
      "div",
      { class: "episode-grid" },
      h("div", { class: "episode-main stack" }, panel.el, trace.el),
      h("aside", { class: "episode-aside stack", "aria-label": "Episode record" }, steps.el, voice.el, files.el, log.el),
    ),
  );
  panel.draw("loading", () => [loadingState(`Reading ${id}…`)]);

  const byIdOf = (d) => Object.fromEntries(d.steps.map((s) => [s.id, s]));
  const accept = (next) => {
    detail = next;
    trace.setRuns(next.runs ?? []);
    draw();
  };

  /** POST an action; the answer is the episode as it stands now. */
  const send = async (route, body, success) => {
    try {
      const next = await api.post(`/api/episodes/${id}/${route}`, body);
      if (success) toast(success);
      if (next?.episode) accept(next);
      else await load();
    } catch (error) {
      toast(error.message, "error");
    }
  };

  const rerun = async (jobs, confirmation) => {
    if (confirmation && !(await confirmDialog(confirmation))) return;
    try {
      await api.post(`/api/episodes/${id}/rerun`, { jobs });
      await load();
    } catch (error) {
      toast(error.message, "error");
    }
  };

  let loading = false;
  let again = false;
  const load = async () => {
    if (loading) {
      again = true;
      return;
    }
    loading = true;
    try {
      const next = await api.get(`/api/episodes/${id}`);
      notice.draw("ok", () => []);
      accept(next);
    } catch (error) {
      if (error.status === 404 && !detail) {
        app.navigate("/");
        toast(`There is no episode called ${id} any more.`);
      } else {
        notice.draw("down", () => [Alert({ variant: "destructive" }, icon("alert"), AlertDescription({}, error.message, Button({ variant: "outline", size: "sm", onclick: () => void load() }, "Try again")))]);
      }
    } finally {
      loading = false;
      if (again) {
        again = false;
        void load();
      }
    }
  };

  const draw = () => {
    const d = detail;
    const byId = byIdOf(d);
    const ep = d.episode;
    const index = d.steps.findIndex((s) => s.id === ep.current_step);
    const waiting = d.steps.some((s) => s.status === "needs_human");

    head.draw(JSON.stringify([ep, d.tokens, waiting, d.inflight.length, Boolean(d.adhoc), d.artifacts.length]), () => header(d, index, waiting));
    track.draw(JSON.stringify([d.steps.map((s) => s.status), ep.current_step]), () => [tracker({ ...ep, steps: Object.fromEntries(d.steps.map((s) => [s.id, s.status])) })]);

    const s = situation(d, byId);
    const sig = JSON.stringify([s.kind, d.adhoc, d.inflight.map((r) => r.run_id), d.steps.map((x) => [x.status, x.attempt, x.ended_at, x.fix_rounds]), d.voice?.human_cues, ui.briefEditing]);
    const arrival = s.kind !== lastKind;
    lastKind = s.kind;
    // Live timers belong to the panel that registered them, so they are cleared only when it is rebuilt.
    if (sig !== panelKey) {
      panelKey = sig;
      ticks = [];
    }
    panel.draw(sig, () => stagePanel(d, byId, s));
    if (arrival && ["gate", "choice"].includes(s.kind)) {
      const heading = panel.el.querySelector(`[${STAGE_TITLE}]`);
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }

    // An imported episode has no step history and is never re-rendered, so it gets its files and nothing else.
    const recorded = ep.origin !== "imported";
    trace.el.hidden = !recorded;
    steps.draw(JSON.stringify([recorded, d.steps.map((x) => [x.status, x.fix_rounds]), d.runs.map((r) => [r.id, r.step_id])]), () => [recorded ? stepsTable(d) : null]);
    voice.draw(JSON.stringify([recorded, d.voice, byId.voice_draft.status, byId.voice_draft.ended_at, byId.scenes.status, byId.render.ended_at, Boolean(d.adhoc || d.inflight.length), ep.status, ep.current_step, d.artifacts.map((a) => a.path)]), () => [recorded ? voicePanel(d, byId) : null]);
    files.draw(JSON.stringify(d.artifacts.map((a) => [a.path, a.size])), () => [filesPanel(d)]);
    log.draw(JSON.stringify([recorded, d.events.map((e) => e.id), d.decisions.filter((x) => x.action === "auto_fix").map((x) => x.id)]), () => [recorded ? logPanel(d, byId) : null]);
  };

  // ── Header ───────────────────────────────────────────────────────────────────

  const header = (d, index, waiting) => {
    const ep = d.episode;
    const menu = h("div", { class: "row" });
    if (ep.origin !== "imported") {
      // An episode on YouTube keeps its master: a restart would end in a render that overwrites it.
      if (ep.status !== "published") menu.append(Button({ variant: "outline", size: "sm", onclick: () => void restartFlow(d, index) }, icon("refresh"), "Restart from a step…"));
      if (ep.status !== "archived") menu.append(Button({ variant: "outline", size: "sm", onclick: () => void archive() }, icon("archive"), "Archive"));
      if (["pitch", "spec", "brief"].includes(ep.current_step) && !d.inflight.length && !d.artifacts.length) menu.append(Button({ variant: "destructive", size: "sm", onclick: () => void remove() }, icon("trash"), "Delete draft"));
    }
    return h(
      "header",
      { class: "episode-head" },
      Breadcrumb({}, BreadcrumbList({}, BreadcrumbItem({}, BreadcrumbLink({ href: "/" }, "Episodes")), BreadcrumbSeparator(), BreadcrumbItem({}, BreadcrumbPage({}, ep.id.toUpperCase())))),
      h("div", { class: "row" }, waiting ? badge("needs_human") : badge(ep.status, ep.status === "approved" ? "Master signed off" : undefined), h("span", { class: "spacer" }), menu),
      h("h1", null, ep.title),
      ep.thesis ? h("p", { class: "lead" }, ep.thesis) : ep.seed ? h("p", { class: "lead muted" }, ep.seed) : null,
      h(
        "div",
        { class: "episode-meta" },
        d.stage ? h("span", null, STAGE_LABEL[d.stage]) : null,
        ep.composition_id ? h("span", null, `composition ${ep.composition_id}`) : null,
        ep.duration ? h("span", null, mmss(ep.duration)) : null,
        d.tokens ? tokenNote(d, "Tokens used by the agents so far") : null,
        h("span", { title: new Date(ep.updated_at * 1000).toLocaleString() }, `updated ${timeAgo(ep.updated_at)}`),
      ),
    );
  };

  const restartFlow = async (d, index) => {
    const choices = d.steps.slice(0, index < 0 ? d.steps.length : index + 1);
    const select = Select({ id: "restart-step" }, ...choices.map((s) => h("option", { value: s.id }, s.def.title)));
    const reason = Textarea({ id: "restart-reason", rows: 3, placeholder: "Optional: what should come out differently this time" });
    const value = await dialog({
      title: "Restart from an earlier step",
      body: h(
        "div",
        { class: "stack" },
        h("p", { class: "small" }, "Everything from this step on is done again, from scratch. Files already on disk are rewritten by the agents, and the sign-offs after it are cleared. The reason is handed to the agent as a note."),
        Field({}, Label({ for: "restart-step" }, "Step"), select),
        Field({}, Label({ for: "restart-reason" }, "Reason"), reason),
      ),
      actions: [{ label: "Cancel", value: null }, { label: "Restart", value: true, danger: true }],
    });
    if (value) await send("restart", { step: select.value, reason: reason.value }, `Restarted from ${STEP_TITLES[select.value]}.`);
  };

  const archive = async () => {
    if (!(await confirmDialog({ title: `Archive ${id}?`, message: "It leaves the active work and any run in progress is stopped. Nothing is deleted, and you can restart it from a step later.", confirmLabel: "Archive", danger: true }))) return;
    await send("archive", {}, `Archived ${id}.`);
  };

  const remove = async () => {
    if (!(await confirmDialog({ title: `Delete the draft ${id}?`, message: "This removes the episode from Patchbay. It only works while no files have been written for it.", confirmLabel: "Delete", danger: true }))) return;
    try {
      await api.post(`/api/episodes/${id}/delete`, {});
      app.navigate("/");
      toast(`Deleted the draft ${id}.`);
    } catch (error) {
      toast(error.message, "error");
    }
  };

  // ── Stage panels ─────────────────────────────────────────────────────────────

  const stagePanel = (d, byId, s) => {
    switch (s.kind) {
      case "imported":
        return importedPanel(d);
      case "running":
        return runningPanel(d, byId, s);
      case "archived":
        return archivedPanel(d);
      case "approved":
      case "published":
        return donePanel(d, byId, s.kind);
      case "failed":
        return failedPanel(s);
      case "choice":
        return pitchesPanel(d, s);
      case "gate":
        return gatePanel(d, byId, s);
      default:
        return queuedPanel(d, s);
    }
  };

  const titleAttrs = { id: "stage-title", [STAGE_TITLE]: "", tabindex: "-1" };

  const runningPanel = (d, byId, s) => {
    const step = s.run ? byId[s.run.step] : null;
    const profile = s.run?.profile ?? null;
    const since = s.run?.since ?? 0;
    const live = h("span", null, elapsed(now() - since));
    tick(() => {
      live.textContent = elapsed(now() - since);
    });
    const text = d.adhoc ? ADHOC_TEXT[d.adhoc] : RUNNING_TEXT[step?.id] ?? "";
    return Card(
      { as: "section", "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle(titleAttrs, step ? (STEP_TITLES[step.id] ?? step.def.title) : "Patchbay job"), step ? CardDescription({ class: "font-mono text-xs uppercase tracking-[0.04em]" }, step.def.title) : null, CardAction({}, profile ? agentBadge(profile) : null, badge("running"))),
      CardContent({ class: "running" }, icon(profile ? "bot" : "tool"), h("div", null, h("p", { class: "lead" }, text), h("p", { class: "small muted" }, "Running for ", live, " · every tool call and result appears in the run log below."))),
      CardFooter({ class: "border-t" }, Button({ variant: "outline", onclick: () => void stop() }, icon("stop"), "Stop this run"), h("span", { class: "muted small" }, "Stopping keeps the agent's thread; Retry continues it.")),
    );
  };

  const stop = async () => {
    if (!(await confirmDialog({ title: "Stop this run?", message: "The run is interrupted where it stands. The agent's thread is kept, so Retry continues it with everything it had read.", confirmLabel: "Stop the run", danger: true }))) return;
    await send("cancel", {});
  };

  /** A source link says which document it opens: five links that all read "www.rfc-editor.org" tell nobody anything. */
  const sourceLabel = (source) => {
    try {
      const url = new URL(source);
      const label = `${url.host.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}`;
      return label.length > 72 ? `${label.slice(0, 44)}…${label.slice(-24)}` : label;
    } catch {
      return source;
    }
  };
  const sourceLink = (source) => (/^https?:\/\//.test(source) ? h("a", { href: source, target: "_blank", rel: "noopener noreferrer", title: source }, sourceLabel(source)) : source);

  const ARTIFACTS_SHOWN = 2;

  // The decision is between four topics, so what decides it stays visible: the thesis, the reason now and the
  // risk. The evidence behind a pitch (every artifact, every source) is one click further down.
  const pitchCard = (pitch, index) => {
    const strings = (value) => (Array.isArray(value) ? value : []).filter((item) => typeof item === "string" && item.trim());
    const artifacts = strings(pitch.artifacts);
    const sources = strings(pitch.sources);
    return h(
      "article",
      { class: "pitch" },
      h("h3", null, h("span", { class: "pitch__no", "aria-hidden": "true" }, String(index + 1).padStart(2, "0")), pitch.title),
      typeof pitch.thesis === "string" ? h("p", { class: "pitch__thesis" }, pitch.thesis) : null,
      h(
        "dl",
        null,
        pitch.why_now ? [h("dt", null, "Why now"), h("dd", null, pitch.why_now)] : null,
        artifacts.length
          ? [
              h("dt", null, "On screen"),
              h("dd", null, list(artifacts.slice(0, ARTIFACTS_SHOWN)), artifacts.length > ARTIFACTS_SHOWN ? h("details", { class: "pitch__more" }, h("summary", null, `${artifacts.length - ARTIFACTS_SHOWN} more on screen`), list(artifacts.slice(ARTIFACTS_SHOWN))) : null),
            ]
          : null,
        pitch.risk ? [h("dt", null, "Risk"), h("dd", null, pitch.risk)] : null,
      ),
      sources.length ? h("details", { class: "pitch__more" }, h("summary", null, `${sources.length} primary ${sources.length === 1 ? "source" : "sources"}`), h("ul", { class: "plain" }, ...sources.map((source) => h("li", null, sourceLink(source))))) : null,
      Button({ onclick: () => void send("select-pitch", { index }, `Topic chosen: ${pitch.title}. The orchestrator is drafting the brief.`) }, "Use this topic"),
    );
  };

  const pitchesPanel = (d, s) => {
    const step = s.step;
    const pitches = Array.isArray(step.output.pitches) ? step.output.pitches : [];
    const report = step.output.report ?? {};
    // The pitches run edge to edge across the card, divided by hairlines: options to compare, not cards inside the card.
    return Card(
      { as: "section", signoff: true, "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle({ class: "text-lg", ...titleAttrs }, "Choose a topic"), CardDescription({}, "Pick one and the orchestrator drafts the brief from it, or start from a brief of your own."), CardAction({}, Badge({ variant: "secondary" }, "00 · Topic pitches"), agentBadge("researcher"))),
      CardContent({ class: "grid gap-4" },
        step.input.seed ? block("Your request", h("p", null, step.input.seed)) : null,
        report.summary ? h("p", { class: "small muted" }, report.summary) : null,
        pitches.length ? null : errorState("The researcher finished without a usable list of topics. Ask it for new pitches below.", null, "No topics came back"),
      ),
      pitches.length ? h("div", { class: "pitches" }, ...pitches.map(pitchCard)) : null,
      CardFooter({},
        Button(
          {
            variant: "outline",
            onclick: async () => {
              const note = await noteDialog({ title: "Ask for different topics", label: "What should the pitches get right?", hint: "For example: too broad, already covered, no primary sources behind them, or a direction to aim for instead.", confirmLabel: "Ask the researcher" });
              if (note) await send("new-pitches", { note }, "Asked the researcher for new pitches.");
            },
          },
          icon("refresh"),
          "Ask for different topics",
        ),
        Button(
          {
            variant: "outline",
            onclick: async () => {
              const brief = await noteDialog({ title: "Write the brief yourself", label: "The brief", hint: "A paragraph is enough: the mechanism to explain, who it is for, and roughly how long it should run. The orchestrator turns it into the full brief.", confirmLabel: "Draft from my brief", rows: 7 });
              if (brief) await send("own-brief", { brief }, "The orchestrator is drafting the brief from your text.");
            },
          },
          icon("text"),
          "Write the brief myself",
        ),
      ),
    );
  };

  const gatePanel = (d, byId, s) => {
    const step = s.step;
    const def = step.def;
    const meta = GATES[step.id];
    const subject = byId[def.target];
    const previous = d.steps[d.steps.indexOf(step) - 1];
    const review = ["script_review", "scenes_review"].includes(previous?.id) ? previous : null;
    const producer = { brief: "orchestrator", script_signoff: "researcher", visuals_signoff: "builder", final_signoff: "builder" }[step.id];

    // The checklist is ticked by hand, once per version of the work; ticks for an older version do not count.
    const key = `patchbay:checklist:${id}:${step.id}:${subject?.ended_at ?? ""}:${review?.ended_at ?? ""}`;
    let saved = readStore(key, []);
    if (!Array.isArray(saved)) saved = [];
    const boxes = [];
    const hint = h("span", { class: "muted small" }, "Tick every item to enable the sign-off.");
    const signOff = Button({ onclick: () => void send("approve", { note: note.value.trim() || undefined }, "Signed off. The next step has started.") }, icon("check"), "Sign off");
    signOff.setAttribute("aria-describedby", `signoff-hint-${step.id}`);
    const sync = () => {
      signOff.disabled = !boxes.every((box) => box.checked);
      hint.hidden = !signOff.disabled;
    };
    const checklist = h(
      "ul",
      { class: "checklist" },
      ...def.checklist.map((text, i) => {
        const input = Checkbox({ id: `check-${step.id}-${i}`, checked: saved.includes(i) });
        input.addEventListener("change", () => {
          saved = boxes.flatMap((box, n) => (box.checked ? [n] : []));
          writeStore(key, saved);
          sync();
        });
        boxes.push(input);
        return h("li", null, input, h("label", { for: input.id, class: "text-sm leading-snug" }, text));
      }),
    );
    sync();
    const note = Input({ id: `note-${step.id}`, placeholder: "Note for the record (optional)", value: ui.notes[step.id] ?? "" });
    note.addEventListener("input", () => {
      ui.notes[step.id] = note.value;
    });

    const body = { brief: briefBody, script_signoff: scriptBody, visuals_signoff: visualsBody, final_signoff: (detail, steps) => finalBody(detail, steps, { atGate: true }) }[step.id](d, byId);
    return Card(
      { as: "section", signoff: true, "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle({ class: "text-lg", ...titleAttrs }, meta.heading), CardDescription({}, meta.blurb), CardAction({}, Badge({ variant: "secondary" }, `Sign-off ${meta.n} of 4`), producer ? agentBadge(producer) : null, verdictBadge(review))),
      CardContent({ class: "grid gap-4" }, body, block("Before you sign", checklist)),
      CardFooter({}, signOff, hint, Separator({ orientation: "vertical", class: "h-5 self-center" }), h("div", { class: "min-w-[200px] flex-[1_1_260px]" }, note), ...def.fixTargets.map(fixButton(byId))),
    );
  };

  const fixButton = (byId) => (target) =>
    Button(
      {
        variant: "outline",
        onclick: async () => {
          const who = byId[target.step]?.def.profile;
          const note = await noteDialog({ title: target.label, label: "What should change?", hint: `Your note goes to the ${who ?? "agent"} as it is. Be specific: name the chapter, cue or frame.`, confirmLabel: "Send it back" });
          if (note) await send("request-changes", { target: target.step, note }, `${target.label}: sent back.`);
        },
      },
      target.label,
    );

  // ── What each sign-off shows ──────────────────────────────────────────────────

  const verdictBadge = (review) => (review?.output?.review?.verdict === "changes_requested" ? badge("failed", "Critic: changes requested") : review?.output?.review ? badge("done", "Critic: pass") : null);

  const findings = (items, label) =>
    items.length
      ? block(
          label,
          h(
            "ul",
            { class: "findings" },
            ...items.map((f) =>
              h("li", { class: cn("finding", `finding--${["blocker", "major"].includes(f.severity) ? f.severity : "minor"}`) }, h("span", { class: "sev" }, f.severity), h("div", { class: "min-w-0" }, f.where ? h("div", { class: "finding__where" }, f.where) : null, h("div", null, f.issue), f.fix ? h("div", { class: "finding__fix" }, h("b", null, "Fix: "), f.fix) : null)),
            ),
          ),
        )
      : null;

  const reviewBlock = (review, target) => {
    if (review?.status !== "done" || !review.output?.review) return null;
    const { review: verdict, unresolved = [], minor = [], images_viewed } = review.output;
    const open = verdict.verdict === "changes_requested";
    const rounds = target?.fix_rounds ?? 0;
    const max = app.settings?.maxFixRounds ?? 2;
    const minors = open ? verdict.findings.filter((f) => f.severity === "minor") : minor.length ? minor : verdict.findings;
    return block(
      "Critic review",
      h("div", { class: "review__lead" }, verdictBadge(review), verdict.summary ? h("p", { class: "lead" }, verdict.summary) : null),
      rounds && !open ? h("p", { class: "small muted" }, `The critic sent this back ${rounds} time${rounds === 1 ? "" : "s"}; the findings were fixed before the final review.`) : null,
      images_viewed === false ? Alert({ variant: "info" }, icon("info"), AlertDescription({}, "The critic could not view the images, so its verdict covers the code only. Look at every frame yourself.")) : null,
      open ? h("p", { class: "small" }, `The critic still has ${unresolved.length} unresolved finding${unresolved.length === 1 ? "" : "s"} after ${max} fix round${max === 1 ? "" : "s"}. Send the work back with a note, or sign off if you disagree with it.`) : null,
      findings(unresolved, "Still open"),
      findings(minors, "Minor notes"),
    );
  };

  const agentReport = (step) => {
    if (!step?.def?.profile) return null;
    const report = step.output.report ?? {};
    const files = Array.isArray(report.files) ? report.files : [];
    if (!report.summary && !report.notes?.length && !report.open_questions?.length && !files.length) return null;
    return block(
      `The ${step.def.profile}'s report`,
      report.summary ? h("p", null, report.summary) : null,
      files.length
        ? h("p", { class: "small wrap" }, h("span", { class: "muted" }, "Files: "), files.flatMap((file) => [h("a", { class: "mono", href: fileUrl(file), onclick: (event) => { event.preventDefault(); openArtifact({ path: file, kind: "file", title: file.split("/").pop() }); } }, file), "  "]))
        : null,
      list(report.notes),
      list(report.open_questions),
    );
  };

  const briefBody = (d, byId) => {
    const spec = d.episode.spec ?? {};
    const report = byId.spec.output.report ?? {};
    const input = byId.spec.input ?? {};
    if (ui.briefEditing) return briefForm(d, spec);
    return h(
      "div",
      { class: "stack" },
      report.summary ? h("p", { class: "lead" }, report.summary) : null,
      h(
        "dl",
        { class: "sheet" },
        row("Title", spec.title),
        row("Thesis", spec.thesis),
        row("Audience", spec.audience),
        row("Target length", spec.target_seconds ? `${mmss(spec.target_seconds)} of narration` : null),
        row("Output", `out/${d.episode.slug}.mp4`),
        row("Signature artifacts", list(spec.signature_artifacts)),
        row("Differs from earlier episodes", spec.repetition_check),
      ),
      block(
        "Chapters",
        h(
          "ol",
          { class: "chapters" },
          ...(spec.chapters ?? []).map((c) =>
            h("li", { class: "chapter" }, h("span", { class: "chapter__name" }, c.chapter), h("span", null, h("div", null, c.purpose), c.artifacts?.length ? h("div", { class: "chapter__art" }, "On screen: ", c.artifacts.join(" · ")) : null)),
          ),
        ),
      ),
      input.selected_pitch ? block("Topic chosen", h("p", null, h("strong", null, input.selected_pitch.title), input.selected_pitch.why_now ? ` — ${input.selected_pitch.why_now}` : "")) : null,
      input.brief ? block("From your brief", h("p", { class: "wrap" }, input.brief)) : null,
      report.notes?.length || report.open_questions?.length ? block("The orchestrator noted", list(report.open_questions), list(report.notes)) : null,
      h("div", { class: "row" }, Button({ variant: "outline", onclick: () => { ui.briefEditing = true; draw(); } }, icon("edit"), "Edit the brief")),
    );
  };

  const briefForm = (d, spec) => {
    const field = (control, label, hint) => Field({}, Label({ for: control.id }, label), control, hint ? FieldDescription({}, hint) : null);
    const input = (name, value, props = {}) => Input({ id: `brief-${name}`, value: value ?? "", ...props });
    const rows = h("div", { class: "edit-rows" });
    let added = 0;
    const addRow = (chapter = {}) => {
      const row = h(
        "div",
        { class: "edit-row", dataset: { id: chapter.id || `chapter-${++added}` } },
        Input({ value: chapter.chapter ?? "", placeholder: "03 / NAME", "aria-label": "Chapter label" }),
        Input({ value: chapter.purpose ?? "", placeholder: "What this chapter establishes", "aria-label": "Chapter purpose" }),
        Input({ value: (chapter.artifacts ?? []).join(", "), placeholder: "What is on screen, comma-separated", "aria-label": "What is on screen" }),
        Button({ variant: "ghost", size: "icon-sm", type: "button", "aria-label": "Remove this chapter", onclick: () => row.remove() }, icon("x")),
      );
      rows.append(row);
    };
    (spec.chapters ?? []).forEach((chapter) => addRow(chapter));
    const form = h(
      "form",
      {
        class: "form",
        onsubmit: async (event) => {
          event.preventDefault();
          const value = (name) => form.querySelector(`#brief-${name}`).value.trim();
          const chapters = [...rows.children].flatMap((row) => {
            const [chapter, purpose, artifacts] = [...row.querySelectorAll("input")].map((i) => i.value.trim());
            return chapter ? [{ id: row.dataset.id, chapter, purpose, artifacts: artifacts.split(",").map((a) => a.trim()).filter(Boolean) }] : [];
          });
          try {
            accept(
              await api.put(`/api/episodes/${id}/brief`, {
                title: value("title"),
                thesis: value("thesis"),
                audience: value("audience"),
                target_seconds: Number(value("seconds")),
                slug: value("slug"),
                chapters,
                signature_artifacts: value("art").split("\n").map((a) => a.trim()).filter(Boolean),
                repetition_check: spec.repetition_check,
              }),
            );
            ui.briefEditing = false;
            toast("Brief saved.");
          } catch (error) {
            toast(error.message, "error");
          }
        },
      },
      field(input("title", spec.title), "Title"),
      field(Textarea({ id: "brief-thesis", rows: 2 }, spec.thesis ?? ""), "Thesis", "One sentence about the mechanism the viewer will understand."),
      field(input("audience", spec.audience), "Audience"),
      h("div", { class: "grid-2" }, field(input("seconds", spec.target_seconds, { type: "number", min: 60, max: 3600, step: 1 }), "Target length (seconds)"), field(input("slug", d.episode.slug.replace(new RegExp(`^${id}-`), "")), "Slug for the output files")),
      field(rows, "Chapters", "Labels follow the house style 01 / NAME."),
      Button({ variant: "outline", size: "sm", type: "button", onclick: () => addRow() }, icon("plus"), "Add a chapter"),
      field(Textarea({ id: "brief-art", rows: 3 }, (spec.signature_artifacts ?? []).join("\n")), "Signature artifacts", "One per line."),
      h("div", { class: "row" }, Button({ type: "submit" }, icon("check"), "Save the brief"), Button({ variant: "outline", type: "button", onclick: () => { ui.briefEditing = false; draw(); } }, "Cancel")),
    );
    return form;
  };

  const scriptTable = (script) => {
    const scenes = Array.isArray(script.scenes) ? script.scenes : [];
    let cues = 0;
    let words = 0;
    const same = "Same text as the caption";
    return h(
      "div",
      { class: "grid gap-2" },
      h("div", { class: "table-wrap" },
        Table(
          { class: "table--script" },
          TableHeader({}, TableRow({}, TableHead({}, "Cue"), TableHead({}, "Narration — what you record"), TableHead({}, "Caption (.srt)"))),
          TableBody(
            {},
            ...scenes.flatMap((scene) => [
              TableRow({ class: "scene-row" }, TableCell({ colspan: 3 }, scene.chapter ?? scene.id, h("span", { class: "muted" }, `   ${scene.id} · ${(scene.captions ?? []).length} cues`))),
              ...(scene.captions ?? []).map((c) => {
                cues += 1;
                words += String(c.say ?? c.show ?? "").split(/\s+/).filter(Boolean).length;
                return TableRow({}, TableCell({ class: "cue" }, c.cue), TableCell({}, c.say || c.show), TableCell({ class: c.say && c.show && c.say !== c.show ? "" : "muted small" }, c.say && c.show && c.say !== c.show ? c.show : same));
              }),
            ]),
          ),
        )),
      h("p", { class: "small muted" }, `${scenes.length} scene${scenes.length === 1 ? "" : "s"} · ${cues} cues · about ${num(words)} words`),
    );
  };

  const scriptBody = (d, byId) =>
    h(
      "div",
      { class: "stack" },
      reviewBlock(byId.script_review, byId.script),
      block("The script", lazy(() => fetchText(`src/episodes/${id}/script.json`), (text) => scriptTable(JSON.parse(text)), "Reading the script…", "The script could not be read")),
      block("Primary sources", lazy(() => fetchText(`build/${id}/sources.md`), (text) => markdown(text), "Reading sources.md…", "sources.md is missing")),
      agentReport(byId.script),
    );

  /** One frame as wide as the column, to be read in place: its name beneath, the full size one click away. */
  const frame = (src, caption, alt) =>
    h(
      "figure",
      { class: "sheet-shot" },
      h("img", { src: fileUrl(src), alt, loading: "lazy", onclick: () => lightbox(fileUrl(src), alt) }),
      h("figcaption", null, h("span", null, caption), Button({ variant: "link", size: "xs", "aria-label": `Open ${alt} full size`, onclick: () => lightbox(fileUrl(src), alt) }, icon("external"), "Open full size")),
    );
  const frameButton = (src, caption, alt) => frame(src, caption, alt);
  const sheet = (src, caption) => frame(src, caption, caption);

  const visualsBody = (d, byId) => {
    const stills = byId.stills.output ?? {};
    const samples = Array.isArray(stills.samples) && stills.samples.length ? stills.samples : (stills.frames ?? []).map((frame) => ({ frame }));
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row small mono muted" },
        stills.typecheck === "pass" ? badge("done", "Typecheck: pass") : badge("failed", "Typecheck: not passed"),
        stills.composition_id ? h("span", null, `composition ${stills.composition_id}`) : null,
        h("span", null, `${samples.length} scene${samples.length === 1 ? "" : "s"} · ${mmss(stills.duration)}`),
      ),
      stills.sheet ? sheet(stills.sheet, `Contact sheet: one frame per scene, late in each scene`) : null,
      samples.length ? h("div", { class: "shots" }, ...samples.map((sample, i) => frameButton(sample.frame, `${i + 1} of ${samples.length}  ·  ${sample.chapter ?? sample.scene ?? "Scene"}${sample.chapter && sample.scene ? "  ·  " + sample.scene : ""}  ·  ${sample.t != null ? mmss(sample.t) : ""}`, `${sample.chapter ?? sample.scene ?? "Scene"} at ${mmss(sample.t)}`))) : null,
      reviewBlock(byId.scenes_review, byId.scenes),
      agentReport(byId.scenes),
    );
  };

  const player = (render) =>
    h(
      "div",
      { class: "player" },
      h("video", { controls: "", preload: "metadata", src: fileUrl(render.video), poster: render.title_frame ? fileUrl(render.title_frame) : undefined }),
      h(
        "div",
        { class: "player__bar" },
        h("span", null, `${mmss(render.duration)} · 1920 × 1080 · 30 fps`),
        h("span", { class: "spacer" }),
        render.srt ? Button({ as: "a", variant: "outline", size: "sm", href: fileUrl(render.srt) }, icon("doc"), "Captions (.srt)") : null,
        Button({ as: "a", variant: "outline", size: "sm", href: fileUrl(render.video), target: "_blank", rel: "noopener" }, icon("external"), "Open the file"),
      ),
    );

  const checksTable = (verification) => {
    const checks = Array.isArray(verification.checks) ? verification.checks : [];
    const loud = verification.loudness ?? {};

    return block(
      "Measured on the encoded file",
      checks.length
        ? Table(
            { class: "table--checks" },
            TableBody(
              {},
              ...checks.map((c) =>
                TableRow(
                  { class: c.pass ? "pass" : "fail" },
                  TableCell({ class: cn("glyph", c.pass ? "pass" : "fail") }, icon(c.pass ? "check" : "x")),
                  TableCell({}, c.name),
                  TableCell({}, c.actual),
                  TableCell({}, c.expected),
                ),
              ),
            ),
          )
        : null,
      loud.integrated_lufs != null || loud.true_peak_dbfs != null
        ? h("p", { class: "small muted" }, [`integrated ${loud.integrated_lufs} LUFS`, loud.true_peak_dbfs != null ? `true peak ${loud.true_peak_dbfs} dBFS` : "", loud.lra_lu != null ? `range ${loud.lra_lu} LU` : ""].filter(Boolean).join(" · "))
        : null,
    );
  };

  const finalBody = (d, byId, { atGate = false, frozen = false } = {}) => {
    const render = byId.render.output ?? {};
    const report = byId.package.output.report ?? {};
    const cues = Number(render.cues ?? 0);
    const tts = Number(render.tts_cues ?? 0);
    const human = Number(render.human_cues ?? 0);
    // A master rendered again outlives the package written for the one before it.
    const stalePackage = atGate && !frozen && render.video && byId.package.ended_at && byId.render.ended_at > byId.package.ended_at;
    return h(
      "div",
      { class: "stack" },
      render.video
        ? tts > 0
          ? frozen
            ? h("p", { class: "small muted" }, `Narration as uploaded: ${human === 1 ? "1 cue is" : `${human} cues are`} your own recording${human === 1 ? "" : "s"}; ${tts === 1 ? "1 cue is" : `${tts} cues are`} draft TTS.`)
            : Alert(
                { variant: "destructive" },
                icon("alert"),
                AlertTitle({}, `Draft voice: ${tts} of ${cues} cues are synthetic.`),
                AlertDescription(
                  {},
                  h("p", null, "The channel publishes with your voiceover. Record the cues into the episode's voice folder (see Voiceover on the right), then render the master again."),
                  atGate ? Button({ variant: "outline", size: "sm", onclick: () => void rerun(["voice_draft", "render"], RE_RENDER) }, "Render again with my recordings") : null,
                ),
              )
          : h("p", { class: "small muted" }, `Voiceover: all ${human} cues are your own recordings.`)
        : null,
      render.video ? player(render) : null,
      stalePackage
        ? Alert(
            { variant: "info" },
            icon("info"),
            AlertTitle({}, "The package is older than this master."),
            AlertDescription(
              {},
              h("p", null, "The film was rendered again after the critic wrote it, so its chapter times may be off."),
              Button(
                {
                  variant: "outline",
                  size: "sm",
                  onclick: () =>
                  void send(
                    "request-changes",
                    { target: "package", note: "The master was rendered again with a new narration build. Take the chapter times from the current timeline.json, check the description against the film as it is now, and re-audit the extracted frames." },
                    "The critic is updating the package.",
                  ),
                },
                "Have the critic update it",
              ),
            ),
          )
        : null,
      checksTable(render.verification ?? {}),
      render.sheet || render.closing_frame
        ? block(
            "Frames from the encoded file",
            h("div", { class: "shots" }, ...(render.sheet ? [sheet(render.sheet, "2 × 2 verification sheet")] : []), ...(render.closing_frame ? [sheet(render.closing_frame, "Closing frame: primary sources")] : []), ...(render.title_frame ? [sheet(render.title_frame, "Title frame")] : [])),
            render.frames?.length ? h("div", { class: "shots" }, ...render.frames.map((frame, i) => frameButton(frame, `Sample ${i + 1}`, `Sampled frame ${i + 1} from the master`))) : null,
          )
        : null,
      byId.package.status === "done"
        ? block(
            "YouTube package",
            report.recommended_title ? h("p", null, h("span", { class: "muted" }, "Recommended title: "), h("strong", null, report.recommended_title)) : null,
            report.tags?.length ? h("p", { class: "small" }, h("span", { class: "muted" }, "Tags: "), report.tags.join(", ")) : null,
            lazy(() => fetchText(report.file ?? `build/${id}/youtube/package.md`), (text) => markdown(text), "Reading the package…", "package.md is missing"),
            Array.isArray(report.audit) && report.audit.length ? h("ul", { class: "plain audit" }, ...report.audit.map((a) => h("li", null, icon(a.result === "pass" ? "check" : "alert"), h("span", null, h("strong", null, a.check), a.note ? ` — ${a.note}` : "")))) : null,
          )
        : null,
      agentReport(byId.package),
    );
  };

  const donePanel = (d, byId, kind) => {
    const ep = d.episode;
    const published = kind === "published";
    const render = byId.render.output ?? {};
    const pkg = byId.package.output.report ?? {};
    const upload = (path, label) => (path ? Button({ as: "a", variant: "outline", size: "sm", href: fileUrl(path), download: "" }, icon("download"), label, h("span", { class: "muted" }, path.split("/").pop())) : null);
    return Card(
      { as: "section", signoff: true, "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle({ class: "text-lg", ...titleAttrs }, published ? "Uploaded to YouTube" : "Ready for YouTube Studio"), CardDescription({}, published ? "This episode is on the channel. Its master, captions and package stay here for the record." : "Upload the film, the captions and the description by hand in YouTube Studio, then mark the episode as uploaded."), CardAction({}, badge(published ? "published" : "approved"))),
      CardContent({ class: "grid gap-4" }, finalBody(d, byId, { frozen: published }), block("To upload", h("div", { class: "flex flex-wrap gap-2" }, upload(render.video, "Film"), upload(render.srt, "Captions"), upload(pkg.file, "Package")))),
      CardFooter({},
        published
          ? ep.youtube_url ? Button({ as: "a", variant: "outline", href: ep.youtube_url, target: "_blank", rel: "noopener noreferrer" }, icon("external"), "Watch it on YouTube") : null
          : Button({ onclick: () => void markUploaded() }, icon("check"), "Mark as uploaded"),
        !published && d.voice?.human_cues ? Button({ variant: "outline", onclick: () => void rerun(["voice_draft", "render"], RE_RENDER) }, icon("refresh"), "Render again with the recordings in the voice folder") : null,
      ),
    );
  };

  const markUploaded = async () => {
    const input = Input({ id: "upload-url", placeholder: "https://www.youtube.com/watch?v=… (optional)" });
    const error = FieldError({});
    const value = await dialog({
      title: `Mark ${id} as uploaded`,
      body: Field({}, Label({ for: "upload-url" }, "Video URL"), input, FieldDescription({}, "Paste the link if you have it; Patchbay keeps it with the episode."), error),
      actions: [{ label: "Not yet", value: null }, { label: "Mark as uploaded", value: true, primary: true }],
      validate: () => {
        if (input.value.trim() && !/^https?:\/\/\S+$/.test(input.value.trim())) {
          error.textContent = "The URL must start with http:// or https://.";
          input.focus();
          return false;
        }
        return true;
      },
    });
    if (value) await send("published", { url: input.value.trim() }, `${id} is marked as uploaded.`);
  };

  const failedPanel = (s) => {
    const step = s.step;
    const what = { failed: "failed", cancelled: "was stopped", interrupted: "was interrupted" }[step.status] ?? "failed";
    const who = step.def.profile;
    return Card(
      { as: "section", destructive: true, "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle(titleAttrs, STEP_TITLES[step.id] ?? step.def.title), CardDescription({ class: "font-mono text-xs uppercase tracking-[0.04em]" }, step.def.title), CardAction({}, who ? agentBadge(who) : null, badge(step.status))),
      CardContent(
        { class: "grid gap-4" },
        h("p", { class: "lead" }, who ? `${who[0].toUpperCase()}${who.slice(1)} ${what} during this step. Its thread is kept: a retry continues the same conversation, so nothing it has read is lost.` : `This step ${what}.`),
        h("pre", { class: "pre failbox" }, step.error ?? "No error was recorded."),
        who ? h("p", { class: "small muted" }, "If it stopped with a question, answer it in the note. The note is read before it continues.") : null,
      ),
      CardFooter(
        { class: "border-t" },
        Button(
          {
            onclick: async () => {
              const note = who ? await noteDialog({ title: "Retry", label: "Note for the agent", hint: "Optional. Answer its questions or say what it should do differently.", confirmLabel: "Retry", required: false }) : "";
              if (note !== null) await send("retry", { note: note || undefined }, "Retrying.");
            },
          },
          icon("refresh"),
          who ? "Retry with a note…" : "Retry",
        ),
      ),
    );
  };

  const queuedPanel = (d, s) =>
    Card(
      { as: "section", "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle(titleAttrs, STEP_TITLES[s.step.id] ?? s.step.def.title), CardDescription({ class: "font-mono text-xs uppercase tracking-[0.04em]" }, s.step.def.title), CardAction({}, badge("ready"))),
      CardContent({ class: "grid gap-2" }, h("p", { class: "lead" }, RUNNING_TEXT[s.step.id] ?? "This step is next."), h("p", { class: "small muted" }, "It starts as soon as a run slot is free.")),
    );

  const archivedPanel = (d) =>
    Card(
      { as: "section", "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle(titleAttrs, "Archived"), CardAction({}, badge("archived"))),
      CardContent({ class: "grid gap-4" }, h("p", { class: "lead" }, "This episode is archived. Nothing runs for it until you restart it from a step."), Button({ variant: "outline", onclick: () => void restartFlow(d, d.steps.findIndex((x) => x.id === d.episode.current_step)) }, icon("refresh"), "Restart from a step…")),
    );

  const importedPanel = (d) => {
    const artifacts = d.artifacts;
    const video = artifacts.find((a) => a.kind === "video");
    const images = artifacts.filter((a) => a.kind === "image");
    const poster = artifacts.find((a) => a.kind === "image" && a.path.includes("title-frame"));
    const captions = artifacts.find((a) => a.kind === "captions" && a.path.startsWith("out/"));
    // The page header and the tracker already say this episode predates Patchbay; the card shows what it has.
    return Card(
      { as: "section", "aria-labelledby": "stage-title" },
      CardHeader({}, CardTitle({ class: "text-lg", ...titleAttrs }, "The master and its frames"), CardDescription({}, "This episode was made before Patchbay existed, so it has no step history. Its files are listed on the right."), CardAction({}, badge("imported"))),
      CardContent(
        { class: "grid gap-4" },
        video ? player({ video: video.path, duration: d.episode.duration, title_frame: poster?.path, srt: captions?.path }) : null,
        images.length ? h("div", { class: "shots" }, ...images.map((a) => frameButton(a.path, a.title, a.path))) : null,
      ),
    );
  };

  // ── The record beside the stage ───────────────────────────────────────────────

  const stepsTable = (d) => {
    const rows = d.steps.filter((s) => !["pending", "skipped"].includes(s.status));
    if (!rows.length) return null;
    const perStep = {};
    for (const run of d.runs) perStep[run.step_id] = (perStep[run.step_id] ?? 0) + Number(run.tokens_in ?? 0) + Number(run.tokens_out ?? 0);
    return Card(
      { as: "section", flush: true, "aria-label": "Step log" },
      CardHeader({ flush: true }, CardTitle({}, "Step log")),
      Table(
        { class: "table--steps" },
        TableBody({}, ...rows.map((s) => TableRow({}, TableCell({}, h("div", { class: "mono small" }, s.def.title), s.fix_rounds ? h("div", { class: "muted small" }, `fix round ${s.fix_rounds}`) : null), TableCell({}, badge(s.status)), TableCell({ class: "mono small muted nowrap" }, s.def.profile ? tokens(perStep[s.id] ?? 0) : ""), TableCell({ class: "w-10" }, d.runs.some((r) => r.step_id === s.id) ? Button({ variant: "ghost", size: "icon-sm", "aria-label": `Show the run log of ${s.def.title}`, onclick: () => trace.show(s.id) }, icon("list")) : null)))),
      ),
    );
  };

  const voicePanel = (d, byId) => {
    const v = d.voice;
    if (!v) return null;
    const ep = d.episode;
    const built = byId.voice_draft.status === "done" ? byId.voice_draft.output ?? {} : null;
    const pct = v.cues ? Math.round((100 * v.human_cues) / v.cues) : 0;
    const current = d.steps.findIndex((s) => s.id === ep.current_step);
    const at = (stepId) => d.steps.findIndex((s) => s.id === stepId);
    const busy = Boolean(d.adhoc || d.inflight.length);
    const sheet = d.artifacts.find((a) => a.path === `build/${id}/voiceover-script.md`);
    const apply =
      !v.recorded.length || busy || byId.scenes.status !== "done" || ["published", "archived"].includes(ep.status)
        ? null
        : current >= at("scenes") && current <= at("visuals_signoff")
          ? Button({ variant: "outline", onclick: () => void rerun(["voice_draft", "stills"], { title: "Use your recordings?", message: "Patchbay rebuilds the narration from the recordings now in the voice folder and renders a fresh review frame for every scene, because scene timings follow the narration. It takes a few minutes.", confirmLabel: "Rebuild narration and frames" }) }, icon("refresh"), "Apply to narration and frames")
          : current >= at("render")
            ? Button({ variant: "outline", onclick: () => void rerun(["voice_draft", "render"], RE_RENDER) }, icon("refresh"), "Render again with these")
            : null;
    return Card(
      { as: "section", "aria-label": "Voiceover" },
      CardHeader({}, CardTitle({}, "Voiceover"), CardAction({}, v.complete ? badge("done", "complete") : v.human_cues ? badge("running", `${v.human_cues} / ${v.cues}`) : null)),
      CardContent(
        { class: "grid gap-3" },
        h("p", { class: "small" }, h("span", { class: "mono" }, `voice/${id}/`), h("br"), h("span", { class: "muted" }, "One file per cue named after the cue, or a whole scene as scene-<id>.")),
        Progress({ role: "img", "aria-label": `${v.human_cues} of ${v.cues} cues recorded` }, ProgressIndicator({ width: `${pct}%` }), pct < 100 ? ProgressIndicator({ tone: "tts", width: `${100 - pct}%` }) : null),
        h("p", { class: "small" }, v.complete ? `All ${v.cues} cues have your recording.` : v.human_cues ? `${v.human_cues} of ${v.cues} cues recorded; the other ${v.cues - v.human_cues} are draft TTS.` : `No recordings yet. All ${v.cues} cues are draft TTS for now.`),
        v.scene_takes.length ? h("p", { class: "small muted" }, "Whole-scene takes: ", v.scene_takes.join(", ")) : null,
        v.missing.length ? AccordionItem({ class: "-my-1" }, AccordionTrigger({ class: "py-2 text-[13px]" }, `${v.missing.length} cues without a recording`), AccordionContent({ class: "pb-2" }, h("p", { class: "mono muted wrap" }, v.missing.join(", ")))) : null,
        sheet ? h("p", null, artifactLink(sheet)) : null,
        built ? h("p", { class: "small muted" }, `Last narration build: ${built.human_cues} human, ${built.tts_cues} draft TTS · ${mmss(built.duration)}`) : null,
        apply,
      ),
    );
  };

  const filesPanel = (d) => {
    if (!d.artifacts.length) return null;
    const order = Object.fromEntries(d.steps.map((s, i) => [s.id, i]));
    const artifacts = [...d.artifacts].sort((a, b) => (order[a.step_id] ?? 99) - (order[b.step_id] ?? 99) || a.path.localeCompare(b.path));
    return Card({ as: "section", flush: true, "aria-label": "Files" }, CardHeader({ flush: true }, CardTitle({}, "Files"), CardAction({}, h("span", { class: "small muted" }, artifacts.length))), h("ul", { class: "file-list" }, ...artifacts.map(fileRow)));
  };

  const logPanel = (d, byId) => {
    // The critic's automatic fix rounds are decisions too; their notes are what was sent back.
    const rows = [
      ...d.events.map((e) => ({ ts: e.ts, who: e.actor, text: e.message, note: null })),
      ...d.decisions
        .filter((x) => x.action === "auto_fix")
        .map((x) => ({ ts: x.ts, who: "critic", text: `Sent back to ${byId[x.target]?.def.title ?? x.target}`, note: x.note })),
    ]
      .sort((x, y) => y.ts - x.ts)
      .slice(0, 40);
    return Card(
      { as: "section", flush: true, "aria-label": "Record" },
      CardHeader({ flush: true }, CardTitle({}, "Record")),
      rows.length
        ? h(
            "ol",
            { class: "decisions" },
            ...rows.map((row) => h("li", null, h("div", { class: "what" }, clock(row.ts), "  ", row.who), h("div", { class: "note" }, row.text), row.note ? h("pre", { class: "pre small muted wrap" }, row.note) : null)),
          )
        : h("p", { class: "px-6 py-4 text-[13px] text-muted-foreground" }, "Nothing recorded yet. Every sign-off, note and fix round appears here."),
    );
  };

  const stopClock = setIntervalTick(() => ticks.forEach((fn) => fn()), 1000);
  void load();

  return {
    refresh: load,
    onTrace: trace.onTrace,
    onEvent: (message) => {
      const event = message.event;
      // Another episode reaching a sign-off or failing is worth a word, even when you are looking at this one.
      if (event?.episode_id && event.episode_id !== id && ["needs_human", "failed", "interrupted"].includes(event.type)) {
        toast(h("span", null, h("a", { href: `/episodes/${event.episode_id}` }, `${event.episode_id}: `), event.message), event.type === "needs_human" ? "info" : "error");
      }
    },
    unmount: stopClock,
  };
}

function host(source) {
  try {
    return new URL(source).hostname.replace(/^www\./, "");
  } catch {
    return source;
  }
}
