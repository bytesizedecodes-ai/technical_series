// Full-size frames, one at a time: zoom and pan, step through with the arrow keys, a note on any frame.
import { Button } from "./components.js";
import { h, icon } from "./dom.js";

const KEY = (extra) => h("kbd", { class: "viewer__key" }, extra);

/**
 * `items` are [{ src, alt, caption, noteKey, meta: [[label, value], …] }]. With `notes` (from notes.js)
 * a side panel takes a note on the current frame and lists the set's notes.
 */
export function openViewer({ items, index = 0, title = "", notes = null, onClose = null }) {
  const opener = document.activeElement;
  let current = Math.max(0, Math.min(index, items.length - 1));
  let scale = 1;
  let fit = true;
  const pan = { x: 0, y: 0 };

  const position = h("span", { class: "viewer__position" });
  const zoomLabel = h("span", { class: "viewer__zoom", "aria-live": "off" }, "Fit");
  const image = h("img", { class: "viewer__image", alt: "", draggable: "false" });
  // A frame's size is known only once it has loaded, and "fit" depends on it.
  image.addEventListener("load", () => apply());
  const stage = h("div", { class: "viewer__stage" }, image);
  const meta = h("div", { class: "viewer__meta" });
  const caption = h("p", { class: "viewer__caption" });
  const strip = h("div", { class: "viewer__strip", role: "listbox", "aria-label": "Frames" });
  const noteButton = Button({ variant: "ghost", size: "sm", class: "viewer__notetoggle", onclick: () => setPanel(!panel.open) }, icon("flag"), "Add note");
  const noteText = h("textarea", { class: "viewer__noteinput", rows: 6, placeholder: "What should change on this frame? It is saved in this browser.", "aria-label": "Note on this frame" });
  const noteList = h("ul", { class: "viewer__notelist" });
  const panel = h("aside", { class: "viewer__panel", "aria-label": "Notes on these frames" }, h("div", { class: "viewer__panelhead" }, h("strong", null, "Notes"), h("span", { class: "viewer__notecount" })), noteText, noteList);
  const close = () => {
    document.removeEventListener("keydown", onKey);
    overlay.remove();
    document.body.classList.remove("viewer-open");
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    onClose?.();
  };
  const control = (name, label, onclick, key) => Button({ variant: "ghost", size: "icon-sm", class: "viewer__btn", "aria-label": label, title: key ? `${label} (${key})` : label, onclick }, icon(name));
  const overlay = h(
    "div",
    { class: "viewer", role: "dialog", "aria-modal": "true", "aria-label": title || "Frames" },
    h(
      "header",
      { class: "viewer__bar viewer__bar--top" },
      h("span", { class: "viewer__title" }, title),
      h(
        "div",
        { class: "viewer__tools" },
        control("zoomOut", "Zoom out", () => zoomBy(1 / 1.25), "−"),
        Button({ variant: "ghost", size: "sm", class: "viewer__zoombtn", onclick: () => setZoom(), title: "Actual pixels (1)" }, zoomLabel),
        control("zoomIn", "Zoom in", () => zoomBy(1.25), "+"),
        control("fit", "Fit the window", () => { fit = true; apply(); }, "0"),
        h("span", { class: "viewer__sep" }),
        control("chevronLeft", "Previous frame", () => step(-1), "←"),
        position,
        control("chevronRight", "Next frame", () => step(1), "→"),
        h("span", { class: "viewer__sep" }),
        Button({ variant: "ghost", size: "icon-sm", class: "viewer__btn", "aria-label": "Close", title: "Close (Esc)", onclick: close }, icon("x")),
      ),
    ),
    h("div", { class: "viewer__body" }, stage, panel),
    strip,
    h("footer", { class: "viewer__bar viewer__bar--bottom" }, meta, caption, h("div", { class: "viewer__actions" }, notes ? noteButton : null)),
    h("p", { class: "viewer__help" }, "Scroll to zoom", KEY(" + "), KEY(" − "), "fit", KEY(" 0 "), "move between frames", KEY(" ← "), KEY(" → "), "note", KEY(" N ")),
  );

  // ── Zoom and pan ────────────────────────────────────────────────────────────

  const fitScale = () => (image.naturalWidth ? Math.min((stage.clientWidth - 32) / image.naturalWidth, (stage.clientHeight - 32) / image.naturalHeight) : 1);

  function apply() {
    if (fit) {
      scale = fitScale();
      pan.x = 0;
      pan.y = 0;
      zoomLabel.textContent = "Fit";
    } else zoomLabel.textContent = `${Math.round(scale * 100)}%`;
    // The frame's centre sits at the centre of the stage, moved by the pan and scaled about itself.
    image.style.transform = `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${scale})`;
  }

  /** Zoom around a point of the stage, so the place under the pointer stays under it. */
  function zoomAt(next, origin) {
    const rect = stage.getBoundingClientRect();
    const cx = origin ? origin[0] - rect.left - rect.width / 2 : 0;
    const cy = origin ? origin[1] - rect.top - rect.height / 2 : 0;
    const from = fit ? fitScale() : scale;
    const to = Math.max(0.1, Math.min(8, next));
    pan.x = cx - ((cx - pan.x) * to) / from;
    pan.y = cy - ((cy - pan.y) * to) / from;
    scale = to;
    fit = false;
    apply();
  }

  const zoomBy = (factor) => zoomAt((fit ? fitScale() : scale) * factor);

  /** Actual pixels: one pixel of the frame is one pixel of the screen. */
  const setZoom = () => zoomAt(1);

  stage.addEventListener("wheel", (event) => {
    event.preventDefault();
    zoomBy(event.deltaY < 0 ? 1.15 : 1 / 1.15);
  }, { passive: false });
  stage.addEventListener("dblclick", (event) => {
    if (fit) zoomAt(1, [event.clientX, event.clientY]);
    else {
      fit = true;
      apply();
    }
  });
  stage.addEventListener("pointerdown", (event) => {
    if (fit || event.button !== 0) return;
    const start = { x: event.clientX - pan.x, y: event.clientY - pan.y };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add("is-dragging");
    const move = (moved) => {
      pan.x = moved.clientX - start.x;
      pan.y = moved.clientY - start.y;
      apply();
    };
    const up = () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.classList.remove("is-dragging");
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", up);
  });
  new ResizeObserver(() => { if (fit) apply(); }).observe(stage);

  // ── Notes ───────────────────────────────────────────────────────────────────

  const currentNoteKey = () => items[current]?.noteKey ?? null;

  function drawNotes() {
    const all = notes.all();
    panel.querySelector(".viewer__notecount").textContent = all.length ? `${all.length} on this set` : "none yet";
    noteButton.replaceChildren(...[icon("flag"), all.some((note) => note.noteKey === currentNoteKey()) ? "Edit note" : "Add note", all.length ? h("span", { class: "viewer__badge" }, all.length) : null].filter(Boolean));
    noteText.value = notes.get(currentNoteKey());
    noteList.replaceChildren(
      ...(all.length
        ? all.map((note) => h("li", { class: "viewer__noteitem" }, h("button", { type: "button", class: "viewer__notejump", onclick: () => jumpTo(note.noteKey) }, h("span", { class: "mono" }, note.noteKey), h("span", { class: "viewer__notetext" }, note.text))))
        : [h("li", { class: "viewer__noteempty" }, "Nothing noted yet. Click a frame's note button, or press N, and write what should change.")]),
    );
  }

  noteText.addEventListener("input", () => {
    notes.set(currentNoteKey(), noteText.value);
    drawNotes();
  });

  function setPanel(open) {
    panel.open = open;
    overlay.classList.toggle("viewer--noting", open);
    if (open) noteText.focus();
    else overlay.querySelector(".viewer__zoombtn")?.focus({ preventScroll: true });
  }

  const jumpTo = (noteKey) => {
    const at = items.findIndex((item) => item.noteKey === noteKey);
    if (at >= 0) show(at);
  };

  // ── Moving between frames ───────────────────────────────────────────────────

  function show(at) {
    current = (at + items.length) % items.length;
    const item = items[current];
    image.src = item.src;
    image.alt = item.alt ?? "";
    // The zoom stays where it was put, so the same corner can be compared frame after frame.
    apply();
    position.textContent = `${current + 1} of ${items.length}`;
    meta.replaceChildren(...(item.meta ?? []).map(([label, value]) => h("span", { class: "viewer__chip" }, h("span", { class: "viewer__chiplabel" }, label), value)));
    caption.textContent = item.caption ?? "";
    caption.hidden = !item.caption;
    for (const thumb of strip.children) thumb.setAttribute("aria-selected", thumb.dataset.index === String(current) ? "true" : "false");
    strip.querySelector('[aria-selected="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
    if (notes) drawNotes();
    // The next frames on either side are ready before they are needed.
    for (const offset of [1, -1, 2]) {
      const neighbour = items[(current + offset + items.length) % items.length];
      if (neighbour && !neighbour.prefetched) {
        neighbour.prefetched = true;
        new Image().src = neighbour.src;
      }
    }
  }

  const step = (direction) => show(current + direction);
  strip.replaceChildren(
    ...items.map((item, at) => h("button", { type: "button", class: "viewer__thumb", role: "option", dataset: { index: String(at) }, "aria-label": item.alt ?? `Frame ${at + 1}`, onclick: () => show(at) }, h("img", { src: item.src, alt: "", loading: "lazy" }))),
  );

  function onKey(event) {
    const typing = event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement;
    // Escape always leaves whatever has the focus: first the note, then the viewer.
    if (event.key === "Escape") {
      event.preventDefault();
      if (typing) noteText.blur();
      if (notes && panel.open) setPanel(false);
      else close();
      return;
    }
    if (typing) return;
    if (notes && (event.key === "n" || event.key === "N")) {
      event.preventDefault();
      setPanel(!panel.open);
      return;
    }
    switch (event.key) {
      case "Escape":
        close();
        break;
      case "ArrowLeft":
      case "ArrowUp":
      case "PageUp":
        event.preventDefault();
        step(-1);
        break;
      case "ArrowRight":
      case "ArrowDown":
      case "PageDown":
      case " ":
        event.preventDefault();
        step(1);
        break;
      case "Home":
        event.preventDefault();
        show(0);
        break;
      case "End":
        event.preventDefault();
        show(items.length - 1);
        break;
      case "+":
      case "=":
        event.preventDefault();
        zoomBy(1.25);
        break;
      case "-":
      case "_":
        event.preventDefault();
        zoomBy(1 / 1.25);
        break;
      case "0":
        event.preventDefault();
        fit = true;
        apply();
        break;
      case "1":
        event.preventDefault();
        setZoom();
        break;
      default:
    }
  }

  document.getElementById("modal-root").append(overlay);
  document.body.classList.add("viewer-open");
  document.addEventListener("keydown", onKey);
  show(current);
  overlay.querySelector(".viewer__zoombtn")?.focus({ preventScroll: true });
  return { close, show };
}
