import type { ComponentType } from "react";
import type { SceneProps } from "../../episode";
import { BridgeScene } from "./scenes/Bridge";
import { HookScene } from "./scenes/Hook";
import { KeyScene } from "./scenes/Key";
import { NamesScene } from "./scenes/Names";
import { ProofScene } from "./scenes/Proof";
import { SightScene } from "./scenes/Sight";
import { StakesScene } from "./scenes/Stakes";
import { TakeawayScene } from "./scenes/Takeaway";
import { UnlockScene } from "./scenes/Unlock";

// The scenes of Course 1 · Episode 1, one file each under ./scenes, built on the shared design system in
// src/components. The scene behind each cue id is timed with at("cue") and said("cue", word), so a change
// to the narration moves the picture with it. Which cue shows what is written up in storyboard.json.
export const SCENES: Record<string, ComponentType<SceneProps>> = {
  hook: HookScene,
  stakes: StakesScene,
  names: NamesScene,
  key: KeyScene,
  unlock: UnlockScene,
  sight: SightScene,
  proof: ProofScene,
  takeaway: TakeawayScene,
  bridge: BridgeScene,
};
