export interface Particle {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  pinned: boolean;
  mass: number;
}

export interface Constraint {
  p1: number;
  p2: number;
  restLength: number;
}

export type PinMode = "top" | "left" | "corners" | "none" | "custom";
export type SceneMode = "flag" | "trampoline" | "curtain" | "free";

export interface PhysicsState {
  gravity: number;
  stiffness: number;
  damping: number;
  windX: number;
  windY: number;
  gridCols: number;
  gridRows: number;
  pinMode: PinMode;
  sceneMode: SceneMode;
  iterationCount: number;
  setGravity: (v: number) => void;
  setStiffness: (v: number) => void;
  setDamping: (v: number) => void;
  setWindX: (v: number) => void;
  setWindY: (v: number) => void;
  setPinMode: (m: PinMode) => void;
  setSceneMode: (m: SceneMode) => void;
  resetToDefaults: () => void;
  applyScenePreset: (mode: SceneMode) => void;
}
