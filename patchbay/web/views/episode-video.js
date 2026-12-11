// The Video tab: the master in a review player, the lines of the film under it, and what the encoded
// file measures. Patchbay measures when the page is opened; ZCode measures before it delivers.
import { api } from "../api.js";
import { Alert, AlertDescription, AlertTitle, Badge, Card, CardDescription, CardHeader, CardTitle, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components.js";
import { bytes, by, h, icon, mmssT, timeAgo } from "../dom.js";
import { createPlayer } from "../player.js";
import { copyButton, emptyState, errorState, loadingState } from "../ui.js";

export function buildVideo(episode, { initialSeek = null } = {}) {
  const [video] = episode.videos;
  if (!video) {
    return {
      el: emptyState({
        title: "No video yet",
        text: episode.status.frames ? "The frames are the last step before the render. Ask ZCode to render the master and run the checks from AGENTS.md." : "The master is rendered after the scenes and their review frames.",
        action: copyButton(`Render ${episode.id} with npm run render -- ${episode.id}, then run every check in the pre-delivery checklist of AGENTS.md on the encoded file and report the measurements.`, "Copy the request", "Copied. Paste it into ZCode."),
      }),
      cleanup() {},
    };
  }

  const timeline = episode.timeline?.data ?? null;
  const player = createPlayer({ video, timeline, voice: episode.voice });
  if (initialSeek != null) player.seek(initialSeek);
  const measures = h("div", { class: "measures" });
  const cues = episode.script?.cues ?? 0;
  const human = episode.voice?.human_cues ?? 0;
  const draft = cues - human;

  const el = h(
    "div",
    { class: "stack" },
    draft > 0
      ? Alert(
          { variant: "info" },
          icon("info"),
          AlertTitle({}, `Draft voice: ${by(draft, "cue")} ${draft === 1 ? "is" : "are"} synthetic.`),
          AlertDescription({}, h("p", null, `The channel publishes with your voiceover. Record ${human ? "the rest" : "the cues"} into voice/${episode.id}/ and ask ZCode to build the narration and render again.`)),
        )
      : cues && human === cues
        ? h("p", { class: "small muted" }, `Voiceover: all ${by(human, "cue")} are your own recordings.`)
        : null,
    Card({ flush: true, class: "player-card" }, player.el),
    h(
      "div",
      { class: "video-grid" },
      Card(
        { flush: true, class: "transcript-card" },
        CardHeader({ flush: true }, CardTitle({}, "Lines"), CardDescription({}, timeline ? "Click a line to jump to it. REC is your recording, TTS the draft." : "There is no timeline.json, so the lines and their times are not known.")),
        player.transcript,
      ),
      Card(
        { flush: true, class: "measure-card" },
        CardHeader({ flush: true }, CardTitle({}, "Measured on the encoded file"), CardDescription({}, "ffprobe, loudness (ebur128), and the audio level inside every caption.")),
        measures,
      ),
    ),
    h("p", { class: "mono small muted wrap" }, video.path, video.size ? ` · ${bytes(video.size)}` : "", ` · changed ${timeAgo(video.mtime)}`, video.srt ? ` · captions ${video.srt.path}` : ""),
  );

  /** What one silent caption is called in the list under the checks. */
  const where = (level) => [level.scene ? `${level.scene} / ` : "", level.cue, mmssT(level.start)].join("");

  function draw(result) {
    const failed = result.checks.filter((check) => !check.pass);
    const loud = result.loudness ?? {};
    return h(
      "div",
      { class: "stack measures__body" },
      h(
        "div",
        { class: "row" },
        result.pass ? Badge({ variant: "default" }, icon("check"), "Passes every check") : Badge({ variant: "destructive" }, icon("x"), `${by(failed.length, "check")} ${failed.length === 1 ? "fails" : "fail"}`),
        h("span", { class: "muted small" }, [loud.integrated_lufs != null ? `${loud.integrated_lufs} LUFS` : "", loud.true_peak_dbfs != null ? `true peak ${loud.true_peak_dbfs} dBFS` : "", loud.lra_lu != null ? `range ${loud.lra_lu} LU` : ""].filter(Boolean).join(" · ")),
      ),
      Table(
        { class: "table--checks" },
        TableHeader({}, TableRow({}, TableHead({}, "Check"), TableHead({}, "Measured"), TableHead({}, "Expected"))),
        TableBody({}, ...result.checks.map((check) => TableRow({ class: check.pass ? "pass" : "fail" }, TableCell({ class: "glyph" }, icon(check.pass ? "check" : "x")), TableCell({}, check.name), TableCell({}, check.actual), TableCell({}, check.expected)))),
      ),
      result.captions?.silent?.length
        ? h(
            "div",
            { class: "block" },
            h("div", { class: "block__title" }, "Captions with no audio"),
            h("ul", { class: "plain" }, ...result.captions.silent.map((level) => h("li", null, h("button", { type: "button", class: "linkish", onclick: () => player.seek(level.start + 0.01) }, icon("play"), h("span", { class: "mono" }, where(level)), ` ${level.rms_dbfs} dBFS`)))),
          )
        : null,
    );
  }

  let stopped = false;
  const load = async () => {
    measures.replaceChildren(loadingState("Measuring the film…"));
    try {
      const result = await api.get(`/api/episodes/${episode.id}/measure`);
      if (stopped) return;
      player.setLevels(result.captions?.levels ?? []);
      measures.replaceChildren(draw(result));
    } catch (error) {
      if (!stopped) measures.replaceChildren(errorState(error.message, () => void load(), "Not measured"));
    }
  };
  void load();

  return {
    el,
    cleanup() {
      stopped = true;
      player.destroy();
    },
  };
}
