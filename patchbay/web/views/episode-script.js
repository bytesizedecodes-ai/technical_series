// The Script tab: the narration as it is recorded and captioned, scene by scene and cue by cue, with
// where each cue sits in the film and whether a recording of it exists.
import { by, h, mmss, mmssT } from "../dom.js";
import { suggestions } from "../prompts.js";
import { copyButton, emptyState, tag } from "../ui.js";

/** About 150 words a minute: the pace the draft speed is set for. */
const WORDS_PER_SECOND = 2.5;

export function buildScript(episode) {
  const script = episode.script;
  const scenes = script?.data?.scenes ?? [];
  if (!scenes.length) {
    return {
      el: emptyState({
        title: "No script yet",
        text: "The script is the narration: one cue per complete sentence, with what is said and what is captioned.",
        action: copyButton(suggestions(episode)[0]?.prompt ?? "", "Copy the request", "Copied. Paste it into ZCode."),
      }),
      cleanup() {},
    };
  }
  const times = new Map((episode.timeline?.data.scenes ?? []).map((scene) => [scene.id, { start: scene.start, end: scene.end, at: new Map(scene.captions.map((caption) => [caption.cue, caption])) }]));
  const voice = episode.voice;
  const recorded = new Set(voice?.recorded ?? []);
  const takes = new Set((voice?.scene_takes ?? []).map((name) => name.replace(/^scene-/, "")));

  const cueRow = (scene, caption) => {
    const at = times.get(scene.id)?.at.get(caption.cue);
    const human = recorded.has(caption.cue);
    const say = caption.say ?? caption.show ?? "";
    const show = caption.show ?? "";
    return h(
      "li",
      { class: "cue" },
      h("span", { class: "cue__time mono" }, at ? mmssT(at.start) : "–:––.–"),
      h("span", { class: "cue__id mono" }, caption.cue),
      h(
        "div",
        { class: "cue__text" },
        h("p", { class: "cue__say" }, say),
        show && show !== say ? h("p", { class: "cue__show" }, h("span", { class: "cue__showlabel" }, "caption"), show) : null,
      ),
      h("span", { class: `cue__voice${human ? " is-human" : ""}`, title: human ? "Your recording is in the episode's voice folder" : voice ? "Draft speech until you record it" : "" }, human ? "REC" : voice ? "TTS" : ""),
      copyButton(say, "Copy line", "The line is on the clipboard."),
    );
  };

  const words = script.words;
  const el = h(
    "div",
    { class: "stack" },
    h(
      "div",
      { class: "row small mono muted" },
      by(script.scenes, "scene"),
      h("span", { class: "dotsep" }, "·"),
      by(script.cues, "cue"),
      h("span", { class: "dotsep" }, "·"),
      by(words, "word"),
      h("span", { class: "dotsep" }, "·"),
      script.data.speed ? `draft speed ${script.data.speed}` : null,
      h("span", { class: "dotsep" }, "·"),
      episode.timeline ? `${mmss(episode.timeline.data.duration)} long` : `about ${mmss(words / WORDS_PER_SECOND)} at 150 words a minute`,
      ...(voice
        ? [h("span", { class: "dotsep" }, "·"), `${by(voice.human_cues, "cue")} recorded, ${by(voice.cues - voice.human_cues, "cue")} draft`]
        : []),
    ),
    ...scenes.map((scene) => {
      const time = times.get(scene.id);
      return h(
        "section",
        { class: "scene" },
        h(
          "h2",
          { class: "scene__head" },
          h("span", { class: "scene__chapter" }, scene.chapter ?? scene.id),
          scene.chapter && scene.chapter !== scene.id ? h("span", { class: "mono muted" }, scene.id) : null,
          h("span", { class: "spacer" }),
          time ? h("span", { class: "mono muted" }, `${mmss(time.start)}–${mmss(time.end)}`) : null,
          takes.has(scene.id) ? tag("scene take recorded") : null,
        ),
        h("ol", { class: "cues" }, ...scene.captions.map((caption) => cueRow(scene, caption))),
      );
    }),
  );

  return { el, cleanup() {} };
}
