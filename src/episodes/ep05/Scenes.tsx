import type { ComponentType } from "react";
import type { SceneProps } from "../../episode";
import { BridgeScene } from "./scenes/Bridge";
import { BucketScene } from "./scenes/Bucket";
import { HookScene } from "./scenes/Hook";
import { ListenerScene } from "./scenes/Listener";
import { NamingScene } from "./scenes/Naming";
import { PlainScene } from "./scenes/Plain";
import { ProofScene } from "./scenes/Proof";
import { SecureScene } from "./scenes/Secure";
import { StakesScene } from "./scenes/Stakes";
import { TakeawayScene } from "./scenes/Takeaway";

// The scenes of Course 1 · Episode 0, one file each under ./scenes, built on the shared design system in
// src/components. The scene behind each cue id is timed with at("cue") and said("cue", word), so a change
// to the narration moves the picture with it. Which cue shows what is written up in storyboard.json.
export const SCENES: Record<string, ComponentType<SceneProps>> = {
  hook: HookScene,
  stakes: StakesScene,
  listener: ListenerScene,
  plain: PlainScene,
  secure: SecureScene,
  bucket: BucketScene,
  naming: NamingScene,
  proof: ProofScene,
  takeaway: TakeawayScene,
  bridge: BridgeScene,
};
