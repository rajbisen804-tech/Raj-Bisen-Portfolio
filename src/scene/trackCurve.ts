import * as THREE from "three";
import { HIGHWAY_STOPS, type StopId } from "../data/portfolio";

// Expanded scenic closed-loop Indian expressway circuit (~1.45x scale for spacious stops & sweeping bends)
const TRACK_WAYPOINTS = [
  [0, 0],
  [128, -28],
  [195, 82],
  [92, 175],
  [0, 115],
  [-128, 185],
  [-192, 46],
  [-102, -88],
].map(([x, z]) => new THREE.Vector3(x, 0, z));

export const TRACK_CURVE = new THREE.CatmullRomCurve3(TRACK_WAYPOINTS, true);
export const TRACK_LENGTH = TRACK_CURVE.getLength();

export interface TrackSample {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  headingY: number;
}

/**
 * Samples a world point & tangent along the closed expressway with lateral offset (+right / -left).
 */
export function sampleTrackAt(arcDist: number, lateralOffset = 0): TrackSample {
  const u = (((arcDist / TRACK_LENGTH) % 1) + 1) % 1;
  const p = TRACK_CURVE.getPointAt(u);
  const t = TRACK_CURVE.getTangentAt(u).normalize();

  p.x += -t.z * lateralOffset;
  p.z += t.x * lateralOffset;

  return {
    position: p,
    tangent: t,
    headingY: Math.atan2(t.x, t.z),
  };
}

/** Distance from arbitrary (x, z) point to closest road sample (for smooth foliage & terrain carving) */
export const ROAD_CENTERLINE_SAMPLES: THREE.Vector3[] = Array.from(
  { length: 240 },
  (_, i) => sampleTrackAt((i / 240) * TRACK_LENGTH, 0).position
);

export function distanceToRoadXZ(x: number, z: number): number {
  let minD2 = Infinity;
  for (let i = 0; i < ROAD_CENTERLINE_SAMPLES.length; i++) {
    const p = ROAD_CENTERLINE_SAMPLES[i];
    const dx = x - p.x;
    const dz = z - p.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < minD2) minD2 = d2;
  }
  return Math.sqrt(minD2);
}

export interface StopTrackPlacement {
  stopId: StopId;
  stopNum: string;
  label: string;
  landmarkType: string;
  title: string;
  subtitle: string;
  accent: string;
  s: number;
  point: TrackSample;
}

export const STOP_PLACEMENTS: StopTrackPlacement[] = HIGHWAY_STOPS.map(
  (stop, idx) => {
    const s = (TRACK_LENGTH * (idx + 0.55)) / HIGHWAY_STOPS.length;
    return {
      stopId: stop.id,
      stopNum: stop.stopNum,
      label: stop.label,
      landmarkType: stop.landmarkType,
      title: stop.title,
      subtitle: stop.subtitle,
      accent: stop.accent,
      s,
      point: sampleTrackAt(s, 12.6),
    };
  }
);

/** Precomputed normalized [x, y] points (0..100%) for the Radar GPS Minimap */
export const MINIMAP_POINTS = (() => {
  const raw = Array.from({ length: 96 }, (_, i) =>
    sampleTrackAt((i / 96) * TRACK_LENGTH, 0).position
  );
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  raw.forEach((p) => {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  });
  const span = Math.max(maxX - minX, maxZ - minZ) || 1;
  const toSvg = (p: THREE.Vector3) => ({
    x: 12 + ((p.x - minX) / span) * 76,
    y: 12 + ((p.z - minZ) / span) * 76,
  });

  const loopPts = raw.map(toSvg);
  const stopDots = STOP_PLACEMENTS.map((sp) => ({
    stopId: sp.stopId,
    stopNum: sp.stopNum,
    label: sp.label,
    accent: sp.accent,
    ...toSvg(sampleTrackAt(sp.s, 0).position),
  }));

  return {
    pathD: loopPts.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ") + " Z",
    stops: stopDots,
    toSvg,
  };
})();
