// Topic pitches: every set in docs/pitches/, each pitch as a card, the chosen one marked.
import { api } from "../api.js";
import { h, icon, timeAgo } from "../dom.js";
import { Button, Card, CardAction, CardDescription, CardHeader, CardTitle } from "../components.js";
import { copyButton, emptyState, errorState, fileButton, loadingState, pageHead, tag } from "../ui.js";

const field = (term, value) => (value ? [h("dt", null, term), h("dd", null, value)] : []);

const pitchCard = (pitch, index, chosen) =>
  h(
    "li",
    { class: `pitch${chosen ? " pitch--chosen" : ""}` },
    h("h3", { class: "pitch__title" }, h("span", { class: "pitch__no mono" }, String(index + 1).padStart(2, "0")), pitch.title, chosen ? tag("chosen") : null),
    pitch.thesis ? h("p", { class: "pitch__thesis" }, pitch.thesis) : null,
    h(
      "dl",
      { class: "pitch__facts" },
      ...field("Why now", pitch.why_now),
      ...(pitch.artifacts?.length ? [h("dt", null, "On screen"), h("dd", null, h("ul", { class: "plain-list" }, ...pitch.artifacts.map((item) => h("li", null, item))))] : []),
      ...field("Risk", pitch.risk),
    ),
    pitch.sources?.length
      ? h("details", { class: "pitch__more" }, h("summary", null, `${pitch.sources.length} primary sources`), h("ul", { class: "plain-list" }, ...pitch.sources.map((source) => (/^https?:\/\//.test(source) ? h("li", null, h("a", { href: source, target: "_blank", rel: "noopener noreferrer" }, source.replace(/^https?:\/\//, "").slice(0, 90))) : h("li", null, source)))))
      : null,
  );

const pitchSet = (set) =>
  Card(
    { flush: true, class: "pitchset" },
    CardHeader(
      { flush: true },
      CardTitle({}, set.title),
      CardDescription({}, [set.created ? `pitched ${timeAgo(new Date(set.created).getTime() / 1000)}` : "", set.seed ? `from the idea: “${set.seed}”` : "", set.episode ? `became ${set.episode}` : ""].filter(Boolean).join(" · ")),
      CardAction({}, set.episode ? Button({ as: "a", href: `/episodes/${set.episode}`, variant: "outline", size: "sm" }, "Open the episode") : null, fileButton(set.file, set.file.path.split("/").pop())),
    ),
    set.error ? h("p", { class: "pitchset__error" }, icon("alert"), set.error) : null,
    set.pitches.length ? h("ol", { class: "pitches" }, ...set.pitches.map((pitch, index) => pitchCard(pitch, index, set.chosen === index))) : h("p", { class: "pitchset__error muted" }, "This file has no pitches in it."),
  );

export function pitchesView(main, app) {
  const list = h("div", { class: "stack" });
  const head = pageHead("Pitches", null, Button({ as: "a", href: "/courses", variant: "outline" }, icon("book"), "Courses"));

  const draw = (sets) => {
    head.querySelector(".count")?.remove();
    head.querySelector("h1")?.append(h("span", { class: "count" }, sets.length));
    list.replaceChildren(
      ...(sets.length
        ? sets.map(pitchSet)
        : [Card({}, emptyState({ title: "No pitches yet", text: "Ask ZCode for topic pitches and they are kept in docs/pitches/.", action: copyButton("Pitch four episode topics for the next episode of the cryptography course and write them to docs/pitches/<name>.json: for each pitch a title, a one-sentence thesis, why now, the real artifacts that would be on screen, the primary sources, and the risk.", "Copy a request") }))]),
    );
  };

  const load = async () => {
    try {
      draw((await api.get("/api/pitches")).pitches);
    } catch (error) {
      list.replaceChildren(Card({}, errorState(error.message, () => void load())));
    }
  };

  main.append(head, list);
  list.append(Card({}, loadingState("Reading the pitches…")));
  void load();
  return { refresh: load };
}
