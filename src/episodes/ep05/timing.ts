import type { SceneProps } from "../../episode";

type Anchored = Pick<SceneProps, "scene" | "at">;

/**
 * When a word of a cue is spoken. A cue's seconds are shared out evenly between its words (the narration
 * keeps a steady pace), so `said(p, "plain-4", 8)` is the moment word 8 of the cue `plain-4` is reached. A
 * landmark goes in the first four fifths of its cue, so the picture never waits for the next one.
 */
export const said = (p: Anchored, cue: string, word = 1): number => {
  const caption = p.scene.captions.find((c) => c.cue === cue);
  if (!caption) throw new Error(`ep05: no cue "${cue}" in scene "${p.scene.id}"`);
  const count = caption.show.split(/\s+/).length;
  return p.at(cue) + ((Math.min(Math.max(word, 1), count) - 1) / count) * (caption.end - caption.start);
};
