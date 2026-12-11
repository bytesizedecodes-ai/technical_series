import type { ComponentType } from "react";
import type { SceneProps } from "../../episode";
import { BridgeScene } from "./scenes/Bridge";
import { HookScene } from "./scenes/Hook";
import { ProofScene } from "./scenes/Proof";
import { RestScene } from "./scenes/Rest";
import { StatesScene } from "./scenes/States";
import { TakeawayScene } from "./scenes/Takeaway";
import { ThreatScene } from "./scenes/Threat";
import { TransitScene } from "./scenes/Transit";
import { WiretapScene } from "./scenes/Wiretap";

// The scenes of Course 1 · Episode 0, one file each under ./scenes, built on the shared design system in
// src/components. The scene behind each cue id is timed with at("cue"), so a change to the narration moves the
// picture with it. Which cue shows what is written up in storyboard.json.
export const SCENES: Record<string, ComponentType<SceneProps>> = {
  hook: HookScene,
  wiretap: WiretapScene,
  states: StatesScene,
  threatmodel: ThreatScene,
  transit: TransitScene,
  rest: RestScene,
  proof: ProofScene,
  takeaway: TakeawayScene,
  bridge: BridgeScene,
};
