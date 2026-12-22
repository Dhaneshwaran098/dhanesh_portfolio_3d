import type { RefObject } from "react";
import type { Group, Mesh, Points, PointLight, ShaderMaterial } from "three";

export type IntroControls = {
  interactive: boolean;
  burst: number;
  particleSpeed: number;
  swirl: number;
  /** Studio light level, 0..1: the product is revealed by light, not by scale. */
  studio: number;
  /** Projector power, 0..1: ignites its light sources in sequence. */
  power: number;
  /** Panel build-up, 0..1. */
  reveal: number;
  /** Turn of the studio lighting around the set, in radians. */
  sweep: number;
  /** The panel artwork has been drawn, so every material and texture of the intro is in the scene. */
  artworkReady: boolean;
  /** Height the camera aims at. */
  lookY: number;
  // Live telemetry for debug HUD
  time: number;
  duration: number;
  phase: string;
  panelRotX: number;
  panelRotY: number;
  panelRotZ: number;
  panelPosX: number;
  panelPosY: number;
  panelPosZ: number;
  camPosX: number;
  camPosY: number;
  camPosZ: number;
  camFov: number;
  // Timeline control hook for debugger
  seekTime?: (time: number) => void;
  togglePlay?: () => void;
  isPlaying?: boolean;
  // Manual Rotation Diagnostics for ?rotationTest
  manualOverride?: boolean;
  manualRotX?: number;
  manualRotY?: number;
  manualRotZ?: number;
  setManualRot?: (xDeg: number, yDeg: number, zDeg: number) => void;
};


export type IntroRefs = {
  projector: RefObject<Group | null>;
  outerRing: RefObject<Group | null>;
  innerRing: RefObject<Group | null>;
  /** Gold optical rings that rise out of the deck. */
  liftOuter: RefObject<Group | null>;
  liftInner: RefObject<Group | null>;
  energyCore: RefObject<Mesh | null>;
  beam: RefObject<Group | null>;
  panelRig: RefObject<Group | null>;
  panel: RefObject<Group | null>;
  panelShader: RefObject<ShaderMaterial | null>;
  beamLight: RefObject<PointLight | null>;
  rimLight: RefObject<PointLight | null>;
  ambient: RefObject<Points | null>;
  rising: RefObject<Points | null>;
  burst: RefObject<Points | null>;
  flash: RefObject<Group | null>;
  flashMaterial: RefObject<ShaderMaterial | null>;
  controls: { current: IntroControls };
};

