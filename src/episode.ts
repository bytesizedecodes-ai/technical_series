export type CaptionTiming = { cue: string; show: string; start: number; end: number };

export type SceneTiming = {
  id: string;
  chapter: string;
  /** Absolute seconds, from the start of the video. */
  start: number;
  end: number;
  captions: CaptionTiming[];
};

export type Timeline = {
  id: string;
  title: string;
  fps: number;
  /** Path inside Remotion's public folder. */
  audio: string;
  duration: number;
  scenes: SceneTiming[];
};

export type SceneProps = {
  scene: SceneTiming;
  /** Seconds since this scene started. */
  t: number;
  /** Scene-local time at which a narration cue starts. */
  at: (cue: string) => number;
  /** Scene-local time at which the last caption of this scene ends. */
  end: number;
};
