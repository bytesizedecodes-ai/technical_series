// Notes on frames, kept in this browser only. They turn what you see into a prompt for ZCode:
// Patchbay never sends them anywhere.

const PREFIX = "patchbay:notes:";

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    return {};
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is unavailable: the note then lasts for this page only.
  }
};

/** The notes on one set of frames. `scope` is `<episode>:<set>`. */
export function notesFor(scope) {
  const key = PREFIX + scope;
  return {
    get(noteKey) {
      return read(key)[noteKey]?.text ?? "";
    },
    set(noteKey, text) {
      const all = read(key);
      if (String(text).trim()) all[noteKey] = { text: String(text).trim(), savedAt: Date.now() };
      else delete all[noteKey];
      write(key, all);
    },
    all() {
      return Object.entries(read(key)).map(([noteKey, note]) => ({ noteKey, text: note.text ?? "", savedAt: note.savedAt ?? 0 }));
    },
    clear() {
      write(key, {});
    },
  };
}

/** Every note on an episode, across its sets of frames: [{ scope, set, noteKey, text, savedAt }]. */
export function episodeNotes(epId) {
  const out = [];
  const prefix = `${PREFIX}${epId}:`;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix)) continue;
    for (const noteKey of Object.keys(read(key))) {
      const note = read(key)[noteKey];
      if (note?.text) out.push({ scope: key.slice(PREFIX.length), set: key.slice(prefix.length), noteKey, text: note.text, savedAt: note.savedAt ?? 0 });
    }
  }
  return out;
}
