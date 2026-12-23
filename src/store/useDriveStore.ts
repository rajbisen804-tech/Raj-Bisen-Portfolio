import { create } from "zustand";
import { HIGHWAY_STOPS, type StopId } from "../data/portfolio";

export type CameraMode = "exterior" | "cockpit" | "cinematic";
export type ViewMode = "drive" | "list";
export type QualityMode = "low" | "medium" | "high";
export type AtmosphereMode = "sunset" | "night";
export type IndicatorMode = "off" | "left" | "right" | "hazard";

export interface ControlsInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  reverse: boolean;
}

export interface LoopTelemetry {
  s: number;
  offset: number;
  speed: number;
  speedKmh: number;
  steerAngle: number;
  gear: string;
  rpmNorm: number;
  worldX: number;
  worldZ: number;
}

interface DriveStore {
  loadingDone: boolean;
  started: boolean;
  viewMode: ViewMode;
  quality: QualityMode;
  atmosphere: AtmosphereMode;
  cameraMode: CameraMode;
  webglFailed: boolean;
  soundMuted: boolean;
  indicators: IndicatorMode;
  hornActive: boolean;
  targetStopIdx: number;
  approachingStopId: StopId | null;
  exploreModalStopId: StopId | null;
  dismissedStopIdx: number;
  visitedStops: StopId[];
  controls: ControlsInput;
  analogSteer: number | null;
  telemetry: LoopTelemetry;

  finishLoading: () => void;
  beginDrive: () => void;
  openListView: () => void;
  backToDrive: () => void;
  setWebglFailed: (failed: boolean) => void;
  cycleCameraMode: () => void;
  toggleSoundMuted: () => void;
  cycleQuality: () => void;
  setQuality: (q: QualityMode) => void;
  toggleAtmosphere: () => void;
  setAtmosphere: (a: AtmosphereMode) => void;
  toggleIndicator: (dir: Exclude<IndicatorMode, "off">) => void;
  setHornActive: (active: boolean) => void;
  driveToStopIndex: (idx: number) => void;
  driveToStopId: (id: StopId) => void;
  clearAutopilot: () => void;
  setApproachingStop: (id: StopId | null) => void;
  openExploreModal: (id: StopId) => void;
  closeExploreModal: () => void;
  dismissStopNotification: (idx: number) => void;
  clearDismissedStop: () => void;
  setControl: (key: keyof ControlsInput, pressed: boolean) => void;
  setAnalogSteer: (val: number | null) => void;
  clearControls: () => void;
  updateTelemetry: (next: Partial<LoopTelemetry>) => void;
}

// Exterior hood/chase view is default on Start Journey; Cockpit & Cinematic switchable anytime
const CAMERA_CYCLE: CameraMode[] = ["exterior", "cockpit", "cinematic"];
const QUALITY_CYCLE: QualityMode[] = ["low", "medium", "high"];

export const useDriveStore = create<DriveStore>((set, get) => ({
  loadingDone: false,
  started: false,
  viewMode: "drive",
  quality: "medium", // Crisp balanced default on normal laptops, upgradeable to High or Low
  atmosphere: "sunset",
  cameraMode: "exterior",
  webglFailed: false,
  soundMuted: true,
  indicators: "off",
  hornActive: false,
  targetStopIdx: -1,
  approachingStopId: null,
  exploreModalStopId: null,
  dismissedStopIdx: -1,
  visitedStops: [],
  controls: {
    up: false,
    down: false,
    left: false,
    right: false,
    reverse: false,
  },
  analogSteer: null,
  telemetry: {
    s: 0,
    offset: 2.2,
    speed: 0,
    speedKmh: 0,
    steerAngle: 0,
    gear: "D",
    rpmNorm: 0.14,
    worldX: 0,
    worldZ: 0,
  },

  finishLoading: () => set({ loadingDone: true }),

  beginDrive: () => set({ started: true, viewMode: "drive" }),

  openListView: () => set({ viewMode: "list" }),

  backToDrive: () => set({ started: true, viewMode: "drive" }),

  setWebglFailed: (failed) =>
    set({
      webglFailed: failed,
      viewMode: failed ? "list" : get().viewMode,
    }),

  cycleCameraMode: () => {
    const curr = get().cameraMode;
    const next = CAMERA_CYCLE[(CAMERA_CYCLE.indexOf(curr) + 1) % CAMERA_CYCLE.length];
    set({ cameraMode: next });
  },

  toggleSoundMuted: () => set((s) => ({ soundMuted: !s.soundMuted })),

  cycleQuality: () => {
    const curr = get().quality;
    const next = QUALITY_CYCLE[(QUALITY_CYCLE.indexOf(curr) + 1) % QUALITY_CYCLE.length];
    set({ quality: next });
  },

  setQuality: (q) => set({ quality: q }),

  toggleAtmosphere: () =>
    set((s) => ({ atmosphere: s.atmosphere === "sunset" ? "night" : "sunset" })),

  setAtmosphere: (atmosphere) => set({ atmosphere }),

  toggleIndicator: (dir) =>
    set((s) => ({ indicators: s.indicators === dir ? "off" : dir })),

  setHornActive: (active) => set({ hornActive: active }),

  driveToStopIndex: (idx) =>
    set({
      started: true,
      viewMode: "drive",
      targetStopIdx: idx,
      exploreModalStopId: null,
      approachingStopId: null,
      dismissedStopIdx: -1,
    }),

  driveToStopId: (id) => {
    const idx = HIGHWAY_STOPS.findIndex((s) => s.id === id);
    if (idx < 0) return;
    get().driveToStopIndex(idx);
  },

  clearAutopilot: () => set({ targetStopIdx: -1 }),

  setApproachingStop: (id) =>
    set((s) => (s.approachingStopId === id ? s : { approachingStopId: id })),

  openExploreModal: (id) =>
    set((s) => ({
      exploreModalStopId: id,
      visitedStops: s.visitedStops.includes(id)
        ? s.visitedStops
        : [...s.visitedStops, id],
    })),

  closeExploreModal: () => set({ exploreModalStopId: null }),

  dismissStopNotification: (idx) =>
    set({
      dismissedStopIdx: idx,
      approachingStopId: null,
    }),

  clearDismissedStop: () => set({ dismissedStopIdx: -1 }),

  setControl: (key, pressed) =>
    set((s) => {
      if (s.controls[key] === pressed) return s;
      const cancelAuto =
        pressed && (key === "up" || key === "down" || key === "left" || key === "right" || key === "reverse");
      return {
        controls: { ...s.controls, [key]: pressed },
        targetStopIdx: cancelAuto ? -1 : s.targetStopIdx,
      };
    }),

  setAnalogSteer: (val) =>
    set((s) => ({
      analogSteer: val === null ? null : Math.max(-1, Math.min(1, val)),
      targetStopIdx: val !== null ? -1 : s.targetStopIdx,
    })),

  clearControls: () =>
    set({
      controls: {
        up: false,
        down: false,
        left: false,
        right: false,
        reverse: false,
      },
      analogSteer: null,
      hornActive: false,
    }),

  updateTelemetry: (next) =>
    set((s) => ({
      telemetry: { ...s.telemetry, ...next },
    })),
}));
