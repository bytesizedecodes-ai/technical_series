// What to ask ZCode next, as text to paste into the ZCode app. Patchbay starts nothing itself: it
// looks at what is on disk and writes the request for the step that is missing.
import { h, icon, mmss } from "./dom.js";
import { copyButton } from "./ui.js";

const nextTag = (tag) => {
  const match = /^v(\d+)$/.exec(tag ?? "");
  return match ? `v${Number(match[1]) + 1}` : "v2";
};

const where = (episode) => (episode.course ? `${episode.course.id}, course ${episode.course.level} episode ${episode.course.number}` : "not linked to a course");

const approve = "Show me the result and wait for my approval before the next step.";

export function suggestions(episode) {
  const id = episode.id;
  const status = episode.status;
  const out = [];
  const built = Math.max(episode.script?.mtime ?? 0, episode.timeline?.mtime ?? 0, ...(episode.scenes?.files ?? []).map((file) => file.mtime));
  const framesAt = episode.frames[0]?.created_at ?? 0;
  if (!status.script) {
    out.push({
      label: "Write the script",
      prompt: `Research and write the script for ${id} (${where(episode)}), following the technical-video skill: check every claim against a primary source, write build/${id}/sources.md and src/episodes/${id}/script.json, run the phoneme check and export the recording sheet. ${approve}`,
    });
  }
  if (status.script && !status.timeline) {
    out.push({
      label: "Build the draft narration",
      prompt: `Build the draft narration for ${id}: run npm run voice -- ${id} --check, then npm run voice -- ${id}. Tell me how many cues are my own recordings and how many are draft TTS.`,
    });
  }
  if (status.timeline && !status.scenes) {
    out.push({
      label: "Build the scenes",
      prompt: `Build the Remotion scenes for ${id} from the approved script and timeline.json, following the technical-video skill. Register the composition as "${id}" in src/Root.tsx and make npm run typecheck pass. ${approve}`,
    });
  }
  if (status.scenes && (!status.frames || framesAt < built)) {
    out.push({
      label: status.frames ? "Render the frames again" : "Render review frames",
      prompt: `Render one review frame per cue for ${id} with npm run still -- ${id} --tag ${nextTag(episode.frames[0]?.tag)}, then look at every frame and fix clipped text, misaligned arrows and dead whitespace before you show me.`,
    });
  }
  if (status.frames && !status.video) {
    out.push({
      label: "Render the video",
      prompt: `Render ${id} with npm run render -- ${id}, then run every check in the pre-delivery checklist of AGENTS.md on the encoded file and report the measurements. ${approve}`,
    });
  }
  // Recordings that arrived after the last render are not in the film yet.
  const newestTake = Math.max(0, ...(episode.voice?.files ?? []).map((file) => file.mtime));
  if (newestTake > (episode.videos[0]?.mtime ?? 0)) {
    out.push({
      label: "Merge my recordings",
      prompt: `My recordings for ${id} are in voice/${id}/. Build the narration with npm run voice -- ${id} and confirm that every cue is my own recording, then render the frames again with npm run still -- ${id} --tag ${nextTag(episode.frames[0]?.tag)} and the master with npm run render -- ${id}. Run every check in the pre-delivery checklist of AGENTS.md and report the measurements. ${approve}`,
    });
  }
  if (status.script && !status.thumbnail) {
    out.push({
      label: "Design the thumbnail",
      prompt: `Write the thumbnail title of ${id} in src/episodes/${id}/meta.json as "thumbnail" — one to three short lines of about 14 characters, the last one blue — and render it with npm run thumbnail -- ${id}, following the thumbnail template of the technical-video skill. Show it to me full size and at the size it appears in YouTube search. ${approve}`,
    });
  }
  if (status.video && !status.package) {
    out.push({
      label: "Write the YouTube package",
      prompt: `Watch the rendered master of ${id} and write its YouTube package to build/${id}/youtube/package.md, following the technical-video skill: three titles under 60 characters, a description of 120 to 180 words ending with the primary sources, one chapter per scene with times from timeline.json, 8 to 12 tags, and the upload checklist. Then put the package beside the film, its captions and the thumbnail in the episode's upload folder with npm run deliver -- ${id}.`,
    });
  }
  if (status.video && status.package && !status.published) {
    out.push({
      label: "Record the upload",
      prompt: `${id} is on YouTube. Record its URL as "youtube_url" in src/episodes/${id}/meta.json; I will paste the URL next.`,
    });
  }
  return out;
}

/** The first suggestion is the step that comes next; the rest are there for later. */
export function promptList(items, { limit = 4 } = {}) {
  const shown = items.slice(0, limit);
  if (!shown.length) return h("p", { class: "muted small" }, "Nothing is missing: this episode is complete.");
  return h(
    "ol",
    { class: "prompts" },
    ...shown.map((item, index) =>
      h(
        "li",
        { class: "prompt" },
        h("div", { class: "prompt__head" }, h("span", { class: "prompt__no" }, index === 0 ? "NEXT" : String(index + 1)), h("strong", null, item.label), h("span", { class: "spacer" }), copyButton(item.prompt, "Copy prompt", `Copied: ${item.label.toLowerCase()}. Paste it into ZCode.`)),
        h("p", { class: "prompt__text" }, item.prompt),
      ),
    ),
  );
}

/** One sentence on how far an episode has come, for the lists. */
export function progress(summary) {
  const status = summary.status;
  if (status.published) return `Published${summary.youtube_url ? ` · ${summary.youtube_url.replace(/^https?:\/\/(www\.)?/, "")}` : ""}`;
  if (status.video) return `Video rendered${summary.duration ? ` · ${mmss(summary.duration)}` : ""}${status.package ? " · package written" : ""}`;
  if (status.frames) return `Frames rendered (${summary.frame_tag})`;
  if (status.scenes) return "Scenes built";
  if (status.timeline) return "Draft narration built";
  if (status.script) return `${summary.scenes} scenes · ${summary.cues} cues scripted`;
  if (status.research) return "Research started";
  return "Not started";
}

export const promptIcon = () => icon("terminal");
