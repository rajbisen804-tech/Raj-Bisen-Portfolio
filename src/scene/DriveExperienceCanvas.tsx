import React, { Component, Suspense, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { HIGHWAY_STOPS } from "../data/portfolio";
import { simAudio } from "../game/SimAudio";
import { useDriveStore } from "../store/useDriveStore";
import HighwayLoopWorld from "./HighwayLoopWorld";
import StopLandmarks from "./StopLandmarks";
import MovingTraffic from "./MovingTraffic";
import SculptedRoadster from "./SculptedRoadster";
import { STOP_PLACEMENTS, TRACK_LENGTH, sampleTrackAt } from "./trackCurve";

class CanvasFallbackBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { broken: boolean }
> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    if (this.state.broken) return null;
    return this.props.children;
  }
}

function DriveLoopController() {
  const carRef = useRef<THREE.Group>(null);
  const sRef = useRef(0);
  const offRef = useRef(2.2);
  const speedRef = useRef(0);
  const steerRef = useRef(0);
  const lastSyncRef = useRef(0);
  const lastBlinkRef = useRef(false);
  const lastNotifIdxRef = useRef(-1);

  const camBackRef = useRef(new THREE.Vector3());
  const camLookRef = useRef(new THREE.Vector3());
  const camInitRef = useRef(false);

  const { camera } = useThree();

  const cameraMode = useDriveStore((s) => s.cameraMode);
  const indicators = useDriveStore((s) => s.indicators);
  const setApproachingStop = useDriveStore((s) => s.setApproachingStop);
  const clearDismissedStop = useDriveStore((s) => s.clearDismissedStop);
  const updateTelemetry = useDriveStore((s) => s.updateTelemetry);
  const clearAutopilot = useDriveStore((s) => s.clearAutopilot);

  const [hudMirror, setHudMirror] = useState({
    speedKmh: 0,
    rawSpeed: 0,
    steerAngle: 0,
    gear: "D",
    rpmNorm: 0.14,
    activeStopText: "01 ABOUT ME",
    leftBlink: false,
    rightBlink: false,
  });

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const store = useDriveStore.getState();
    const { controls, analogSteer, targetStopIdx, dismissedStopIdx, started, exploreModalStopId } = store;

    const blinkOn = Math.floor(state.clock.elapsedTime * 2.2) % 2 === 0;
    if (indicators !== "off" && blinkOn !== lastBlinkRef.current) {
      lastBlinkRef.current = blinkOn;
      simAudio.playIndicatorClick(blinkOn);
    }

    if (exploreModalStopId) {
      speedRef.current *= 0.85;
    } else if (targetStopIdx >= 0 && STOP_PLACEMENTS[targetStopIdx]) {
      // Smooth autopilot cruising right to selected stop bay
      const targetS = STOP_PLACEMENTS[targetStopIdx].s;
      let d = ((targetS - (sRef.current % TRACK_LENGTH)) + TRACK_LENGTH) % TRACK_LENGTH;
      if (d > TRACK_LENGTH - 2) d = 0;

      speedRef.current = Math.min(38, Math.max(4, d * 0.72));
      offRef.current += (2.2 - offRef.current) * dt * 2.2;
      steerRef.current += (0 - steerRef.current) * dt * 6;

      if (d < 1.1) {
        speedRef.current = 0;
        clearAutopilot();
        simAudio.playArrivalChime();
      }
    } else {
      if (controls.down) {
        speedRef.current -= 46 * dt;
        if (speedRef.current < 0) speedRef.current = 0;
      } else if (controls.reverse) {
        speedRef.current = Math.max(-18, speedRef.current - 26 * dt);
      } else if (controls.up) {
        speedRef.current = Math.min(36, speedRef.current + 30 * dt);
      } else {
        speedRef.current *= Math.max(0, 1 - 0.65 * dt);
        if (Math.abs(speedRef.current) < 0.25) speedRef.current = 0;
      }

      const digitalSteer = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
      const targetSteer = analogSteer !== null ? analogSteer : digitalSteer;
      steerRef.current += (targetSteer - steerRef.current) * Math.min(1, dt * 10);

      const steerGain = Math.min(1, Math.abs(speedRef.current) / 7 + 0.25);
      offRef.current = Math.max(
        -5.0,
        Math.min(5.0, offRef.current + steerRef.current * 7.2 * dt * steerGain)
      );
    }

    sRef.current = ((sRef.current + speedRef.current * dt) % TRACK_LENGTH + TRACK_LENGTH) % TRACK_LENGTH;

    const { position, tangent, headingY } = sampleTrackAt(sRef.current, offRef.current);

    if (carRef.current) {
      carRef.current.position.copy(position);
      carRef.current.rotation.y = headingY - steerRef.current * 0.12;
      carRef.current.updateMatrixWorld();
    }

    const speedKmh = Math.abs(speedRef.current) * 3.5;
    const gear =
      speedRef.current < -0.5
        ? "R"
        : speedKmh < 1.2
        ? "P"
        : String(Math.min(6, Math.max(1, Math.ceil(speedKmh / 22))));
    const rpmNorm =
      speedKmh < 1.5
        ? controls.up
          ? 0.42
          : 0.14
        : 0.25 + ((speedKmh % 22) / 22) * 0.65;

    simAudio.updateEngine({
      rpmNorm,
      speedKmh,
      accelerating: controls.up,
      braking: controls.down,
    });

    // Camera Views: Exterior (DEFAULT 3rd-Person Thar Chase) | Cockpit | Cinematic
    if (cameraMode === "cockpit" && carRef.current) {
      const eye = new THREE.Vector3(-0.4, 1.5, -0.04).applyMatrix4(carRef.current.matrixWorld);
      const look = new THREE.Vector3(-0.32 + steerRef.current * 0.35, 1.32, 28).applyMatrix4(
        carRef.current.matrixWorld
      );
      camera.position.copy(eye);
      camera.lookAt(look);
      camInitRef.current = true;
    } else if (cameraMode === "cinematic") {
      const angle = state.clock.elapsedTime * 0.42;
      camBackRef.current
        .copy(position)
        .addScaledVector(tangent, -8 + Math.cos(angle) * 5);
      camBackRef.current.x += Math.sin(angle) * 6.5;
      camBackRef.current.y = 4.4;
      if (!camInitRef.current) {
        camera.position.copy(camBackRef.current);
        camInitRef.current = true;
      } else {
        camera.position.lerp(camBackRef.current, 1 - Math.pow(0.02, dt));
      }
      camLookRef.current.copy(position).addScaledVector(tangent, 6);
      camLookRef.current.y = 1.6;
      camera.lookAt(camLookRef.current);
    } else {
      // Exterior Default: Third-person SUV perspective framing full Pearl White Thar + RAJ BISEN plate & open highway ahead
      camBackRef.current.copy(position).addScaledVector(tangent, -6.3);
      camBackRef.current.y = 2.72;
      if (!camInitRef.current) {
        camera.position.copy(camBackRef.current);
        camInitRef.current = true;
      } else {
        camera.position.lerp(camBackRef.current, 1 - Math.pow(0.008, dt));
      }
      camLookRef.current.copy(position).addScaledVector(tangent, 26);
      camLookRef.current.y = 1.15;
      camera.lookAt(camLookRef.current);
    }

    // Approach Destination Slowdown & Banner Notification (wider 24m braking zone beside big billboard)
    const nearIdx = STOP_PLACEMENTS.findIndex((st) => {
      const diff = Math.abs(st.s - sRef.current);
      return Math.min(diff, TRACK_LENGTH - diff) < 24;
    });

    if (nearIdx < 0 && dismissedStopIdx >= 0) {
      clearDismissedStop();
    }

    // Gently bleed excess speed when entering a destination zone effortlessly without pressing Gas
    if (nearIdx >= 0 && !controls.up && !controls.reverse && targetStopIdx < 0) {
      speedRef.current *= Math.max(0, 1 - 1.65 * dt);
    }

    const activeIdx =
      started && nearIdx >= 0 && nearIdx !== dismissedStopIdx ? nearIdx : -1;

    if (activeIdx !== lastNotifIdxRef.current) {
      lastNotifIdxRef.current = activeIdx;
      setApproachingStop(activeIdx >= 0 ? STOP_PLACEMENTS[activeIdx].stopId : null);
      if (activeIdx >= 0) simAudio.playArrivalChime();
    }

    const now = performance.now();
    if (now - lastSyncRef.current > 48) {
      lastSyncRef.current = now;
      const lBlink = (indicators === "left" || indicators === "hazard") && blinkOn;
      const rBlink = (indicators === "right" || indicators === "hazard") && blinkOn;

      // Nearest stop for Cockpit Nav Display
      let nearestStop = HIGHWAY_STOPS[0];
      let bestDist = Infinity;
      STOP_PLACEMENTS.forEach((sp, i) => {
        const diff = Math.min(
          Math.abs(sp.s - sRef.current),
          TRACK_LENGTH - Math.abs(sp.s - sRef.current)
        );
        if (diff < bestDist) {
          bestDist = diff;
          nearestStop = HIGHWAY_STOPS[i];
        }
      });

      setHudMirror({
        speedKmh,
        rawSpeed: speedRef.current,
        steerAngle: steerRef.current,
        gear,
        rpmNorm,
        activeStopText: `${nearestStop.stopNum} ${nearestStop.label}`,
        leftBlink: lBlink,
        rightBlink: rBlink,
      });

      updateTelemetry({
        s: sRef.current,
        offset: offRef.current,
        speed: speedRef.current,
        speedKmh,
        steerAngle: steerRef.current,
        gear,
        rpmNorm,
        worldX: position.x,
        worldZ: position.z,
      });
    }
  });

  return (
    <SculptedRoadster
      carGroupRef={carRef}
      inCockpit={cameraMode === "cockpit"}
      speedKmh={hudMirror.speedKmh}
      rawSpeed={hudMirror.rawSpeed}
      steerAngle={hudMirror.steerAngle}
      gear={hudMirror.gear}
      rpmNorm={hudMirror.rpmNorm}
      activeStopText={hudMirror.activeStopText}
      leftBlink={hudMirror.leftBlink}
      rightBlink={hudMirror.rightBlink}
    />
  );
}

export default function DriveExperienceCanvas() {
  const quality = useDriveStore((s) => s.quality);
  const setWebglFailed = useDriveStore((s) => s.setWebglFailed);

  const dprMax = quality === "high" ? 2 : quality === "medium" ? 1.5 : 1;

  return (
    <CanvasFallbackBoundary onFail={() => setWebglFailed(true)}>
      <div className="canvas-stage-3d">
        <Canvas
          shadows={quality !== "low"}
          dpr={[1, dprMax]}
          camera={{ fov: 62, near: 0.1, far: 540 }}
          gl={{
            antialias: quality !== "low",
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.24,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setWebglFailed(true);
            });
          }}
        >
          <Suspense fallback={null}>
            <HighwayLoopWorld />
            <StopLandmarks />
            <MovingTraffic />
            <DriveLoopController />

            {quality === "high" && (
              <EffectComposer>
                <Bloom
                  mipmapBlur
                  luminanceThreshold={0.95}
                  intensity={0.32}
                />
              </EffectComposer>
            )}
          </Suspense>
        </Canvas>
      </div>
    </CanvasFallbackBoundary>
  );
}
