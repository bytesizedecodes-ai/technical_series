// One episode: the work itself in a large viewport — the screens, the video, the script, the documents
// around them — and beside it what exists on disk and what to ask ZCode next.
import { api } from "../api.js";
import { by, h, mmss, timeAgo } from "../dom.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Card, CardContent, CardDescription, CardHeader, CardTitle, TabsList, TabsTrigger } from "../components.js";
import { promptList, suggestions } from "../prompts.js";
import { flags } from "../status.js";
import { errorState, kv, loadingState, tag } from "../ui.js";
import { buildFiles, buildPackage, buildSources, buildVoice } from "./episode-files.js";
import { buildScreens } from "./episode-screens.js";
import { buildScript } from "./episode-script.js";
import { buildVideo } from "./episode-video.js";

const TABS = [
  ["screens", "Screens", "grid"],
  ["video", "Video", "film"],
  ["script", "Script", "text"],
  ["sources", "Sources", "doc"],
  ["voice", "Voiceover", "mic"],
  ["package", "Package", "external"],
  ["files", "Files", "folder"],
];
const TAB_IDS = new Set(TABS.map(([id]) => id));

/** The tab a page opens on: the furthest piece of work that exists. */
function firstTab(episode) {
  if (episode.videos.length) return "video";
  if (episode.frames.some((set) => set.frames.length)) return "screens";
  if (episode.script) return "script";
  if (episode.sources || episode.extras.length) return "sources";
  return "files";
}

/** What each tab shows, as one string: when it is unchanged, the tab is left exactly as it is. */
const signature = {
  screens: (episode) => episode.frames.map((set) => `${set.tag}:${set.frames.length}:${set.created_at}`).join("|"),
  video: (episode) => `${episode.videos.map((video) => `${video.path}:${video.size}:${video.mtime}`).join("|")}#${episode.timeline?.mtime ?? 0}#${episode.voice?.human_cues ?? 0}`,
  script: (episode) => `${episode.script?.mtime ?? 0}#${episode.timeline?.mtime ?? 0}#${episode.voice?.files.map((file) => file.path).join(",") ?? ""}`,
  sources: (episode) => `${episode.sources?.mtime ?? 0}|${episode.extras.map((file) => file.path).join(",")}`,
  voice: (episode) => `${episode.script?.mtime ?? 0}#${episode.recording_sheet?.mtime ?? 0}#${episode.voice?.files.map((file) => `${file.path}:${file.size}`).join(",") ?? ""}`,
  package: (episode) => `${episode.package?.mtime ?? 0}#${episode.upload?.dir ?? ""}:${episode.upload?.package?.mtime ?? 0}:${episode.upload?.package?.size ?? 0}#${episode.videos.length}#${episode.thumbnail?.mtime ?? 0}:${episode.thumbnail?.size ?? 0}`,
  files: (episode) => String(episode.updated_at),
};

const headSignature = (episode) => `${episode.title}|${episode.thesis}|${episode.course?.id ?? ""}|${episode.updated_at}|${episode.script?.mtime ?? 0}|${episode.timeline?.mtime ?? 0}`;

export function episodeView(main, id, app) {
  let episode = null;
  let tab = TAB_IDS.has(new URLSearchParams(location.search).get("tab")) ? new URLSearchParams(location.search).get("tab") : null;
  let cleanup = null;
  let pendingSeek = null;
  let panelKey = "";
  let asideKey = "";
  let headKey = "";

  const head = h("div", { class: "workbench__head" });
  // `justify-start`: a centred strip that overflows spills to both sides, and the left part can never be scrolled to.
  const tabs = TabsList({ class: "workbench__tabs justify-start", role: "tablist", "aria-label": "Parts of the episode" });
  const panel = h("div", { class: "workbench__panel", role: "tabpanel" });
  const aside = h("aside", { class: "workbench__aside", "aria-label": "What exists and what to ask for" });
  const page = h("div", { class: "workbench" }, head, h("div", { class: "workbench__main" }, tabs, panel), aside);

  const goTo = (next, seek = null) => {
    if (!TAB_IDS.has(next)) return;
    pendingSeek = seek;
    tab = next;
    history.replaceState({}, "", `?tab=${next}`);
    drawTabs();
    drawPanel();
  };

  const drawTabs = () => {
    tabs.replaceChildren(
      ...TABS.map(([id, label]) => {
        const count = { screens: episode.frames.reduce((n, set) => n + set.frames.length, 0), video: episode.videos.length, script: episode.script?.cues ?? 0, voice: episode.voice?.files.length ?? 0 }[id] ?? 0;
        return TabsTrigger({ type: "button", role: "tab", active: tab === id, "aria-selected": tab === id ? "true" : "false", onclick: () => goTo(id) }, label, count ? h("span", { class: "tabs__count" }, count) : null);
      }),
    );
    // On a narrow screen the strip scrolls: the open tab is brought in front of the edge fade.
    const active = tabs.querySelector('[aria-selected="true"]');
    if (active) {
      const a = active.getBoundingClientRect();
      const t = tabs.getBoundingClientRect();
      const edge = t.right - (parseFloat(getComputedStyle(tabs).paddingRight) || 0);
      if (a.right > edge || a.left < t.left) tabs.scrollLeft += a.left - t.left - 4;
    }
  };

  const drawPanel = () => {
    const key = `${tab}:${signature[tab](episode)}`;
    if (key === panelKey) return;
    panelKey = key;
    cleanup?.();
    cleanup = null;
    const built =
      tab === "screens" ? buildScreens(episode)
      : tab === "video" ? buildVideo(episode, { initialSeek: pendingSeek })
      : tab === "script" ? buildScript(episode)
      : tab === "sources" ? buildSources(episode)
      : tab === "voice" ? buildVoice(episode)
      : tab === "package" ? buildPackage(episode, { goTo })
      : buildFiles(episode);
    pendingSeek = null;
    cleanup = built.cleanup ?? null;
    panel.replaceChildren(built.el);
  };

  const drawHead = () => {
    const key = headSignature(episode);
    if (key === headKey) return;
    headKey = key;
    const { course } = episode;
    const crumbs = course
      ? Breadcrumb({ class: "workbench__crumbs" }, BreadcrumbList({}, BreadcrumbItem({}, BreadcrumbLink({ href: "/courses" }, "Courses")), BreadcrumbSeparator(), BreadcrumbItem({}, BreadcrumbLink({ href: `/courses/${course.id}` }, course.id)), BreadcrumbSeparator(), BreadcrumbItem({}, BreadcrumbPage({}, `Course ${course.level} · ${course.number}`))))
      : Breadcrumb({ class: "workbench__crumbs" }, BreadcrumbList({}, BreadcrumbItem({}, BreadcrumbLink({ href: "/episodes" }, "Episodes")), BreadcrumbSeparator(), BreadcrumbItem({}, BreadcrumbPage({}, "Not in a course"))));
    const facts = [
      episode.script ? `${by(episode.script.scenes, "scene")} · ${by(episode.script.cues, "cue")} · ${by(episode.script.words, "word")}` : null,
      episode.timeline ? mmss(episode.timeline.data.duration) : null,
      episode.planned ? `episode ${episode.course.number} of ${episode.course.title}` : null,
    ].filter(Boolean);
    // replaceChildren turns a null into the text "null"; two text runs beside each other share one gap; and
    // a node used twice is moved, not copied. So every fact and every separator is its own span.
    head.replaceChildren(
      crumbs,
      h("div", { class: "workbench__title" }, h("span", { class: "epid mono" }, episode.id), episode.planned?.hook ? tag(`hook: ${episode.planned.hook}`) : null, h("h1", { class: episode.title === episode.id ? "muted" : null }, episode.title === episode.id ? "No script yet" : episode.title)),
      ...(episode.thesis ? [h("p", { class: "lead" }, episode.thesis)] : []),
      h(
        "p",
        { class: "workbench__meta mono muted" },
        ...facts.flatMap((fact, index) => (index ? [h("span", { class: "dotsep" }, "·"), h("span", null, fact)] : [h("span", null, fact)])),
        h("span", { class: "spacer" }),
        h("span", null, `changed ${timeAgo(episode.updated_at)}`),
      ),
    );
  };

  const drawAside = () => {
    const next = suggestions(episode);
    const key = `${JSON.stringify(episode.status)}|${JSON.stringify(episode.summary.notes)}|${next.map((item) => item.label).join(",")}|${episode.meta?.youtube_url ?? ""}|${episode.planned?.title ?? ""}`;
    if (key === asideKey) return;
    asideKey = key;
    aside.replaceChildren(
      Card({}, CardHeader({}, CardTitle({}, "What exists"), CardDescription({}, "Each flag is a file on disk.")), CardContent({}, flags(episode.summary, { detail: true }))),
      Card(
        {},
        CardHeader({}, CardTitle({}, "Details")),
        CardContent(
          {},
          kv([
            ["Course", episode.course ? h("a", { class: "linkish", href: `/courses/${episode.course.id}` }, episode.course.title) : "Not linked to one"],
            ["Position", episode.course ? `course ${episode.course.level} · episode ${episode.course.number}` : null],
            ["Hook", episode.planned?.hook],
            ["On screen", episode.planned?.artifact],
            ["Introduces", episode.planned?.terms?.length ? h("span", { class: "terms" }, ...episode.planned.terms.map((term) => tag(term))) : null],
            ["Narration", episode.voice ? `${by(episode.voice.human_cues, "cue")} recorded · ${by(episode.voice.cues - episode.voice.human_cues, "cue")} draft` : null],
            ["Folder", h("code", null, `src/episodes/${episode.id}`)],
            ["On YouTube", episode.meta?.youtube_url ? h("a", { class: "linkish", href: episode.meta.youtube_url, target: "_blank", rel: "noopener noreferrer" }, episode.meta.youtube_url.replace(/^https?:\/\/(www\.)?/, "")) : null],
          ]),
        ),
      ),
      Card(
        {},
        CardHeader({}, CardTitle({}, "Ask ZCode"), CardDescription({}, "The next step, written out. Copy it, paste it into the ZCode app, and this page changes when the files do.")),
        CardContent({}, promptList(next)),
      ),
    );
  };

  const draw = () => {
    if (!tab) {
      tab = firstTab(episode);
      history.replaceState({}, "", `?tab=${tab}`);
    }
    drawHead();
    drawTabs();
    drawAside();
    drawPanel();
  };

  const load = async () => {
    try {
      episode = await api.get(`/api/episodes/${id}`);
      // A file arrived or went while the tab was open: the page follows the repository, not its own memory.
      if (!main.contains(page)) {
        main.replaceChildren(page);
        window.scrollTo(0, 0);
      }
      draw();
    } catch (error) {
      cleanup?.();
      cleanup = null;
      main.replaceChildren(errorState(error.message, () => void load(), `Nothing to show for ${id}`));
    }
  };

  main.append(loadingState(`Reading ${id}…`));
  void load();

  return {
    refresh: load,
    unmount() {
      cleanup?.();
      cleanup = null;
    },
  };
}
