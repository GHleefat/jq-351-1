import { create } from "zustand";
import type { PhysicsState, PinMode, SceneMode } from "@/types";

const DEFAULTS: Omit<
  PhysicsState,
  keyof {
    setGravity: never;
    setStiffness: never;
    setDamping: never;
    setWindX: never;
    setWindY: never;
    setPinMode: never;
    setSceneMode: never;
    resetToDefaults: never;
    applyScenePreset: never;
  }
> = {
  gravity: 0.4,
  stiffness: 0.85,
  damping: 0.985,
  windX: 0,
  windY: 0,
  gridCols: 25,
  gridRows: 18,
  pinMode: "top",
  sceneMode: "curtain",
  iterationCount: 5,
};

export const usePhysicsStore = create<PhysicsState>((set) => ({
  ...DEFAULTS,

  setGravity: (v) => set({ gravity: v }),
  setStiffness: (v) => set({ stiffness: v }),
  setDamping: (v) => set({ damping: v }),
  setWindX: (v) => set({ windX: v }),
  setWindY: (v) => set({ windY: v }),
  setPinMode: (m) => set({ pinMode: m }),
  setSceneMode: (m) => set({ sceneMode: m }),

  resetToDefaults: () => set(DEFAULTS),

  applyScenePreset: (mode: SceneMode) => {
    switch (mode) {
      case "flag":
        set({
          sceneMode: "flag",
          pinMode: "left",
          gravity: 0.3,
          stiffness: 0.75,
          damping: 0.99,
          windX: 0.25,
          windY: 0,
          gridCols: 30,
          gridRows: 18,
          iterationCount: 4,
        } as Partial<PhysicsState>);
        break;
      case "trampoline":
        set({
          sceneMode: "trampoline",
          pinMode: "corners",
          gravity: 0.5,
          stiffness: 0.92,
          damping: 0.97,
          windX: 0,
          windY: 0,
          gridCols: 20,
          gridRows: 20,
          iterationCount: 6,
        } as Partial<PhysicsState>);
        break;
      case "curtain":
        set({
          sceneMode: "curtain",
          pinMode: "top",
          gravity: 0.4,
          stiffness: 0.85,
          damping: 0.985,
          windX: 0.05,
          windY: 0,
          gridCols: 28,
          gridRows: 22,
          iterationCount: 5,
        } as Partial<PhysicsState>);
        break;
      case "free":
        set({
          sceneMode: "free",
          pinMode: "none",
          gravity: 0.5,
          stiffness: 0.9,
          damping: 0.98,
          windX: 0,
          windY: 0,
          gridCols: 22,
          gridRows: 16,
          iterationCount: 5,
        } as Partial<PhysicsState>);
        break;
    }
  },
}));
