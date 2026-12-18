import { HeroPosePreset } from "../../engine/heroCharacter";
import { HeroExpression } from "../../engine/heroFaceRig";
import { FloatingFxMode } from "../../engine/heroPropsAndBubbles";

export type Ep2SetId = "setA" | "setB" | "setC" | "setD" | "setE" | "setF" | "setG";
export type Ep2MoodId = "dark_coldopen" | "morning_day" | "warm_night" | "chaos_overcast" | "sunny_day" | "evening_neon" | "golden_sunset" | "starry_night";

export interface CameraKeyframe {
  /** Global video timestamp in seconds */
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov?: number;
  /** Depth-of-field bokeh aperture (0 = crisp wide, 0.0024-0.0032 = creamy close-up bokeh!) */
  aperture?: number;
  maxblur?: number;
}

export interface HeroActionCue {
  t: number;
  pos: [number, number, number];
  rotY: number;
  pose: HeroPosePreset;
  expr: HeroExpression;
  vfx?: FloatingFxMode;
  talk?: boolean;
}

export interface Ep2SceneSegment {
  id: string;
  title: string;
  startSec: number;
  endSec: number;
  set: Ep2SetId;
  mood: Ep2MoodId;
  /** Optional on-screen chapter card (e.g. "7:02 AM", "1 MONTH LATER", "1 YEAR LATER") */
  chapterTitle?: string;
  chapterDuration?: number;
  /** Smooth one-camera continuous keyframes inside this environment */
  cameraPath: CameraKeyframe[];
  /** Hero position, pose, expression & Stage 4 VFX cues inside this environment */
  heroCues: HeroActionCue[];
  /** Optional subtle dip-to-black fade at start (for major time jumps) */
  fadeInSec?: number;
}

export interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
}
