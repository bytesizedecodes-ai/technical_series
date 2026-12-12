// A review player for one episode's master: a timeline that shows every scene and cue with the audio
// energy under each caption, chapters, a transcript that follows the film, and frame-accurate stepping.
import { fileUrl } from "./api.js";
import { Button, Select } from "./components.js";
import { h, icon, mmss, mmssT } from "./dom.js";

const FRAME = 1 / 30;
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SILENT_DBFS = -45;

const cueAt = (cues, time) => cues.findIndex((cue) => time >= cue.start && time < cue.end);

export function createPlayer({ video, timeline, voice }) {
  const scenes = timeline?.scenes ?? [];
  const cues = scenes.flatMap((scene) => scene.captions.map((caption) => ({ ...caption, scene: scene.id })));
  const recorded = new Set(voice?.recorded ?? []);
  let levels = [];
  let loop = { a: null, b: null };
  let captionsOn = true;
  let duration = timeline?.duration ?? 0;
  let currentCue = -2;
  let currentScene = -2;

  const media = h("video", { class: "player__video", src: fileUrl(video.path), preload: "metadata", playsinline: "" });
  const cc = h("p", { class: "player__cc", "aria-hidden": "true" });
  const canvas = h("canvas", { class: "player__canvas", "aria-hidden": "true" });
  const played = h("div", { class: "player__played" });
  const head = h("div", { class: "player__head" });
  const marks = h("div", { class: "player__marks" });
  const tip = h("div", { class: "player__tip", hidden: "" });
  const track = h(
    "div",
    { class: "player__track", role: "slider", tabindex: "0", "aria-label": "Position in the film", "aria-valuemin": "0", "aria-valuemax": String(Math.round(duration)), "aria-valuenow": "0", title: "Click or drag to move through the film" },
    canvas,
    played,
    marks,
    head,
    tip,
  );
  const playButton = Button({ variant: "default", size: "icon-sm", class: "player__play", "aria-label": "Play", onclick: () => toggle() }, icon("play"));
  const time = h("span", { class: "player__time" }, "00:00.0");
  const total = h("span", { class: "player__time muted" }, duration ? mmss(duration) : "–:––");
  const stepButton = (name, label, delta) => Button({ variant: "ghost", size: "icon-xs", class: "player__btn", "aria-label": label, title: `${label} (, / .)`, onclick: () => { pause(); seek(media.currentTime + delta); } }, icon(name));
  const loopButton = (which) => Button({ variant: "outline", size: "xs", class: "player__loop", "aria-label": `Loop from ${which.toUpperCase()}`, title: `Set point ${which.toUpperCase()} of a loop (${which})`, onclick: () => setLoop(which) }, which.toUpperCase());
  const loopA = loopButton("a");
  const loopB = loopButton("b");
  const loopClear = Button({ variant: "ghost", size: "xs", "aria-label": "Clear the loop", hidden: "", onclick: () => { loop = { a: null, b: null }; drawMarks(); } }, icon("x"), "Clear loop");
  // A component-layer class cannot override the select's own `w-full`: the width goes through `cn`.
  const speed = Select({ "aria-label": "Speed", class: "w-auto player__speed", onchange: (event) => { media.playbackRate = Number(event.target.value); } }, ...SPEEDS.map((value) => h("option", { value: String(value), ...(value === 1 ? { selected: "" } : {}) }, `${value}×`)));
  const ccButton = Button({ variant: "outline", size: "icon-sm", class: "player__btn", "aria-pressed": "true", "aria-label": "Captions", title: "Captions (C)", onclick: () => toggleCaptions() }, icon("captions"));
  const volume = h("input", { type: "range", class: "range", min: "0", max: "1", step: "0.05", value: "1", "aria-label": "Volume" });
  const muteButton = Button({ variant: "ghost", size: "icon-xs", class: "player__btn", "aria-label": "Mute", title: "Mute (M)", onclick: () => toggleMute() }, icon("volume"));
  const fullButton = Button({ variant: "ghost", size: "icon-sm", class: "player__btn", "aria-label": "Full screen", title: "Full screen (F)", onclick: () => fullscreen() }, icon("maximize"));
  const chapters = h("ol", { class: "chapters", "aria-label": "Scenes" });
  const transcript = h("ol", { class: "transcript", "aria-label": "Transcript" });
  const help = h(
    "p",
    { class: "player__help" },
    ...[
      { keys: ["Space"], label: "play" },
      { keys: ["←", "→"], label: "5 s" },
      { keys: ["Shift", "←"], label: "1 s" },
      { keys: [",", "."], label: "one frame" },
      { keys: ["J", "L"], label: "10 s" },
      { keys: ["A", "B"], label: "loop a passage" },
      { keys: ["C"], label: "captions" },
      { keys: ["M"], label: "mute" },
      { keys: ["F"], label: "full screen" },
    ].flatMap(({ keys, label }, index) => [
      ...(index ? [h("span", { class: "player__sep" }, "·")] : []),
      h("span", { class: "player__key" }, ...keys.map((key) => h("kbd", null, key)), h("span", null, label)),
    ]),
  );
  const root = h(
    "div",
    { class: "player", tabindex: "0" },
    h("div", { class: "player__stage" }, media, cc),
    h(
      "div",
      { class: "player__controls" },
      playButton,
      stepButton("stepBack", "One frame back", -FRAME),
      stepButton("stepForward", "One frame forward", FRAME),
      h("span", { class: "player__clock" }, time, h("span", { class: "muted" }, " / "), total),
      h("span", { class: "spacer" }),
      h("span", { class: "player__group" }, loopA, loopB, loopClear),
      speed,
      ccButton,
      muteButton,
      volume,
      fullButton,
    ),
    track,
    chapters,
    h("div", { class: "player__below" }, h("div", { class: "player__legend" }, h("span", null, h("i", { class: "swatch swatch--cue" }), "one bar per caption, by loudness"), h("span", null, h("i", { class: "swatch swatch--silent" }), "silent (below −45 dBFS)")), help),
  );

  // ── Position ────────────────────────────────────────────────────────────────

  const pause = () => media.pause();
  const toggle = () => void (media.paused || media.ended ? media.play() : media.pause());
  const seek = (time_) => {
    media.currentTime = Math.max(0, Math.min(duration || media.duration || time_, time_));
    update();
  };

  function setLoop(which) {
    loop = { ...loop, [which]: media.currentTime };
    // B before A would loop nothing: they swap.
    if (loop.a != null && loop.b != null && loop.b < loop.a) loop = { a: loop.b, b: loop.a };
    drawMarks();
  }

  function drawMarks() {
    const at = (time_) => (duration ? `${(time_ / duration) * 100}%` : "0%");
    loopClear.hidden = loop.a == null && loop.b == null;
    loopA.replaceChildren(loop.a == null ? "A" : mmssT(loop.a));
    loopB.replaceChildren(loop.b == null ? "B" : mmssT(loop.b));
    loopA.classList.toggle("is-set", loop.a != null);
    loopB.classList.toggle("is-set", loop.b != null);
    marks.replaceChildren(...[loop.a == null ? null : h("span", { class: "player__mark", style: { left: at(loop.a) } }, "A"), loop.b == null ? null : h("span", { class: "player__mark player__mark--end", style: { left: at(loop.b) } }, "B")].filter(Boolean));
  }

  function toggleCaptions() {
    captionsOn = !captionsOn;
    cc.hidden = !captionsOn;
    ccButton.setAttribute("aria-pressed", String(captionsOn));
  }

  function toggleMute() {
    media.muted = !media.muted;
    muteButton.replaceChildren(icon(media.muted ? "mute" : "volume"));
    muteButton.setAttribute("aria-label", media.muted ? "Unmute" : "Mute");
  }
  volume.addEventListener("input", () => {
    media.muted = false;
    media.volume = Number(volume.value);
    muteButton.replaceChildren(icon("volume"));
  });

  const fullscreen = () => void (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.());

  /** Scrolls the list, and only the list, to keep the current line in view. `scrollIntoView` scrolls the page too, which takes the film off screen while it plays. */
  function follow(line) {
    const box = transcript.getBoundingClientRect();
    const at = line.getBoundingClientRect();
    if (at.top < box.top) transcript.scrollTop += at.top - box.top;
    else if (at.bottom > box.bottom) transcript.scrollTop += at.bottom - box.bottom;
  }

  /** Everything that follows the playhead: the bar, the clock, the current caption, the current scene and line. */
  function update() {
    const time_ = media.currentTime;
    const full = duration || media.duration || 0;
    const percent = full ? (time_ / full) * 100 : 0;
    played.style.width = `${percent}%`;
    head.style.left = `${percent}%`;
    time.textContent = mmssT(time_);
    track.setAttribute("aria-valuenow", String(Math.round(time_)));
    const cue = cueAt(cues, time_);
    if (cue !== currentCue) {
      currentCue = cue;
      cc.textContent = cue >= 0 ? cues[cue].show : "";
      const before = transcript.querySelector(".is-current");
      if (before) before.classList.remove("is-current");
      if (cue >= 0) {
        const line = transcript.querySelector(`[data-index="${cue}"]`);
        line?.classList.add("is-current");
        if (!media.paused && line) follow(line);
      }
    }
    const scene = scenes.findIndex((item) => time_ >= item.start && time_ < item.end);
    if (scene !== currentScene) {
      currentScene = scene;
      chapters.querySelector(".is-current")?.classList.remove("is-current");
      chapters.querySelector(`[data-index="${scene}"]`)?.classList.add("is-current");
    }
    if (!media.paused && loop.b != null && time_ >= loop.b) seek(loop.a ?? 0);
  }

  const tick = () => {
    update();
    if (!media.paused && !media.ended) requestAnimationFrame(tick);
  };
  media.addEventListener("play", () => {
    playButton.replaceChildren(icon("pause"));
    playButton.setAttribute("aria-label", "Pause");
    requestAnimationFrame(tick);
  });
  media.addEventListener("pause", () => {
    playButton.replaceChildren(icon("play"));
    playButton.setAttribute("aria-label", "Play");
  });
  media.addEventListener("loadedmetadata", () => {
    if (!duration) {
      duration = media.duration;
      total.textContent = mmss(duration);
      track.setAttribute("aria-valuemax", String(Math.round(duration)));
    }
    // Open on the first picture that says something, not on the blank lead-in before the first line.
    const first = cues[0]?.start ?? 0;
    if (media.currentTime === 0 && first > 0.5) seek(first + 0.02);
  });
  // A seek that did not go through `seek` (a media key, the browser's own controls) still moves the bar.
  media.addEventListener("seeked", update);
  // The clock follows the film without the animation frame, which a hidden tab stops running.
  media.addEventListener("timeupdate", update);
  media.addEventListener("error", () => {
    cc.hidden = false;
    cc.textContent = "The browser could not play this file.";
    cc.classList.add("player__cc--error");
  });

  // ── The timeline: click, drag, hover ────────────────────────────────────────

  const timeAt = (event) => {
    const rect = track.getBoundingClientRect();
    return Math.max(0, Math.min(duration || 0, ((event.clientX - rect.left) / rect.width) * (duration || 0)));
  };
  let scrubbing = false;
  track.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    scrubbing = true;
    track.setPointerCapture(event.pointerId);
    seek(timeAt(event));
  });
  track.addEventListener("pointermove", (event) => {
    const time_ = timeAt(event);
    const rect = track.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const cue = cueAt(cues, time_);
    tip.hidden = false;
    tip.style.left = `${x}px`;
    tip.replaceChildren(h("span", { class: "mono" }, mmssT(time_)), cue >= 0 ? cues[cue].show : "");
    if (scrubbing) seek(time_);
  });
  const endScrub = () => {
    scrubbing = false;
  };
  track.addEventListener("pointerup", endScrub);
  track.addEventListener("pointercancel", endScrub);
  track.addEventListener("pointerleave", () => {
    if (!scrubbing) tip.hidden = true;
  });

  // ── Chapters and transcript ─────────────────────────────────────────────────

  chapters.replaceChildren(
    ...(scenes.length
      ? scenes.map((scene, index) => h("li", null, h("button", { type: "button", class: "chapter", dataset: { index: String(index) }, onclick: () => seek(scene.start + 0.01) }, h("span", { class: "chapter__time" }, mmss(scene.start)), h("span", { class: "chapter__name" }, scene.chapter || scene.id))))
      : [h("li", { class: "muted small" }, timeline ? "The timeline has no scenes." : "There is no timeline.json for this episode, so its scenes and captions are not known.")]),
  );
  transcript.replaceChildren(
    ...(cues.length
      ? cues.map((cue, index) => h("li", null, h("button", { type: "button", class: "line", dataset: { index: String(index) }, onclick: () => seek(cue.start + 0.01) }, h("span", { class: "line__time" }, mmssT(cue.start)), h("span", { class: recorded.has(cue.cue) ? "line__voice is-human" : "line__voice" }, recorded.has(cue.cue) ? "REC" : "TTS"), h("span", { class: "line__text" }, cue.show))))
      : [h("li", { class: "muted small" }, "There are no captions to show.")]),
  );

  // ── Drawing: scene bands, cue ticks, and a bar of loudness under each caption ──

  const context = canvas.getContext("2d");
  function draw() {
    const width = track.clientWidth;
    const height = track.clientHeight;
    if (!width || !height) return;
    const ratio = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const full = duration || media.duration || 0;
    if (!full) return;
    const x = (time_) => (time_ / full) * width;
    // Two lanes: the loudness of each caption above, a tick where each caption starts below.
    const energyTop = 6;
    const energyBottom = 34;
    const cueTop = 38;
    context.fillStyle = "#F8FAFC";
    context.fillRect(0, 0, width, height);
    scenes.forEach((scene, index) => {
      if (index % 2 === 0) return;
      context.fillStyle = "#FFFFFF";
      context.fillRect(x(scene.start), 0, x(scene.end) - x(scene.start), height);
    });
    // −60 dBFS is the bottom of the lane and −5 dBFS the top: speech sits in the upper half.
    for (const level of levels) {
      const loudness = Math.max(0, Math.min(1, (level.rms_dbfs + 60) / 55));
      const bar = Math.max(1.5, loudness * (energyBottom - energyTop));
      context.fillStyle = level.rms_dbfs < SILENT_DBFS ? "#C81E1E" : "rgb(15 23 42 / 0.42)";
      context.fillRect(x(level.start) + 0.5, energyBottom - bar, Math.max(1, x(level.end) - x(level.start) - 1), bar);
    }
    context.fillStyle = "#CBD5E1";
    for (const cue of cues) context.fillRect(Math.round(x(cue.start)), cueTop, 1, height - cueTop - 1);
    context.fillStyle = "#94A3B8";
    for (const scene of scenes) context.fillRect(Math.round(x(scene.start)), 0, 1, height);
    if (loop.a != null && loop.b != null) {
      context.fillStyle = "rgb(29 78 216 / 0.1)";
      context.fillRect(x(loop.a), 0, x(loop.b) - x(loop.a), height);
    }
  }
  new ResizeObserver(() => draw()).observe(track);

  // ── Keys, on the whole player ───────────────────────────────────────────────

  root.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
    // A focused button has the space bar of its own.
    if (event.key === " " && event.target instanceof HTMLButtonElement) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const back = event.shiftKey ? 1 : 5;
    const moves = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => seek(media.currentTime - back),
      ArrowRight: () => seek(media.currentTime + back),
      j: () => seek(media.currentTime - 10),
      l: () => seek(media.currentTime + 10),
      ",": () => { pause(); seek(media.currentTime - FRAME); },
      ".": () => { pause(); seek(media.currentTime + FRAME); },
      Home: () => seek(0),
      c: toggleCaptions,
      m: toggleMute,
      f: fullscreen,
      a: () => setLoop("a"),
      b: () => setLoop("b"),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  });

  cc.hidden = !captionsOn;
  drawMarks();
  update();

  return {
    el: root,
    /** The lines of the film, apart from the player so a page can place them beside something else. */
    transcript,
    media,
    seek,
    setLevels(next) {
      levels = Array.isArray(next) ? next : [];
      draw();
    },
    destroy() {
      media.pause();
      media.removeAttribute("src");
      media.load();
    },
  };
}
