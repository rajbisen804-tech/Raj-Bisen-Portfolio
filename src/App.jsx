import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { PROJECTS } from "./data/portfolioData";
import {
  CHECKPOINTS,
  MAX_LANE_OFFSET,
  ROAD_TOTAL_DISTANCE,
} from "./game/routeCheckpoints";
import SoundEngine from "./game/SoundEngine";
import FallbackWorld2D from "./game/FallbackWorld2D";
import CockpitHUD from "./components/game/CockpitHUD";
import DestinationDetailModal from "./components/game/DestinationDetailModal";
import ProjectDetailModal from "./components/ProjectDetailModal";
import ResumeModal from "./components/ResumeModal";

const DrivingWorld3D = lazy(() => import("./game/DrivingWorld3D"));

const MAX_FORWARD_SPEED = 42; // ~143 KM/H
const MAX_REVERSE_SPEED = -28; // ~95 KM/H

export default function App() {
  const telemetryRef = useRef({
    distance: 88, // Parked facing Stop 01 Archway
    velocity: 0,
    speedKmh: 0,
    laneX: 0,
    steerAngle: 0,
    gear: "P",
    rpmNorm: 0.14,
  });

  const controlsRef = useRef({
    gas: false,
    brake: false,
    left: false,
    right: false,
    reverse: false,
  });

  const autoStopCpRef = useRef(null);
  const autoCruiseTargetRef = useRef(null);
  const suppressedStopIdRef = useRef(CHECKPOINTS[0].id);
  const savedRoadPoseRef = useRef(null);
  const soundRef = useRef(null);

  const [hudTelemetry, setHudTelemetry] = useState({ ...telemetryRef.current });
  const [controlsUi, setControlsUi] = useState({ ...controlsRef.current });
  const [visitedStopIds, setVisitedStopIds] = useState([CHECKPOINTS[0].id]);
  const [arrivedCheckpoint, setArrivedCheckpoint] = useState(CHECKPOINTS[0]);
  const [exploreCheckpointId, setExploreCheckpointId] = useState(null);
  const [focusedProjectId, setFocusedProjectId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isFallback2D, setIsFallback2D] = useState(false);
  const [autoPilotTargetId, setAutoPilotTargetId] = useState(null);

  const isOverlayOpen = Boolean(
    exploreCheckpointId || selectedProject || resumeOpen
  );

  const isOverlayOpenRef = useRef(false);
  isOverlayOpenRef.current = isOverlayOpen;

  // Lazy initialize SoundEngine
  if (!soundRef.current) {
    soundRef.current = new SoundEngine();
  }

  useEffect(() => {
    return () => {
      soundRef.current?.dispose();
    };
  }, []);

  const markVisited = useCallback((stopId) => {
    setVisitedStopIds((prev) =>
      prev.includes(stopId) ? prev : [...prev, stopId]
    );
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundRef.current?.setEnabled(next);
      return next;
    });
  }, []);

  const triggerArrival = useCallback(
    (cp) => {
      autoStopCpRef.current = null;
      autoCruiseTargetRef.current = null;
      setAutoPilotTargetId(null);
      suppressedStopIdRef.current = cp.id;
      telemetryRef.current.velocity = 0;
      telemetryRef.current.speedKmh = 0;
      telemetryRef.current.gear = "P";
      telemetryRef.current.rpmNorm = 0.14;
      setArrivedCheckpoint(cp);
      markVisited(cp.id);
      soundRef.current?.playCheckpointArrival();
    },
    [markVisited]
  );

  const handleControlPress = useCallback((key, isDown) => {
    controlsRef.current[key] = isDown;
    setControlsUi((prev) =>
      prev[key] === isDown ? prev : { ...prev, [key]: isDown }
    );

    if (isDown) {
      // Cancel assisted autopilot on manual input
      autoCruiseTargetRef.current = null;
      setAutoPilotTargetId(null);

      // Clear arrival popup & start rolling if driver accelerates or reverses
      if (key === "gas" || key === "reverse") {
        autoStopCpRef.current = null;
        setArrivedCheckpoint(null);
      }
    }
  }, []);

  // Keyboard Driving Controls (W/Up, S/Down/Space, A/Left, D/Right, R, Enter)
  useEffect(() => {
    const mapKey = (code, key) => {
      const k = key.toLowerCase();
      if (code === "KeyW" || code === "ArrowUp" || k === "w") return "gas";
      if (code === "KeyS" || code === "ArrowDown" || code === "Space" || k === "s")
        return "brake";
      if (code === "KeyA" || code === "ArrowLeft" || k === "a") return "left";
      if (code === "KeyD" || code === "ArrowRight" || k === "d") return "right";
      if (code === "KeyR" || k === "r") return "reverse";
      return null;
    };

    const onKeyDown = (e) => {
      if (isOverlayOpenRef.current) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.code === "Enter" && arrivedCheckpoint) {
        e.preventDefault();
        savedRoadPoseRef.current = {
          distance: telemetryRef.current.distance,
          laneX: telemetryRef.current.laneX,
        };
        setExploreCheckpointId(arrivedCheckpoint.id);
        return;
      }

      const ctrl = mapKey(e.code, e.key);
      if (!ctrl) return;
      if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
      handleControlPress(ctrl, true);
    };

    const onKeyUp = (e) => {
      const ctrl = mapKey(e.code, e.key);
      if (!ctrl) return;
      handleControlPress(ctrl, false);
    };

    const clearAll = () => {
      controlsRef.current = {
        gas: false,
        brake: false,
        left: false,
        right: false,
        reverse: false,
      };
      setControlsUi({ ...controlsRef.current });
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearAll);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearAll);
    };
  }, [arrivedCheckpoint, handleControlPress]);

  // Master 60fps Car Physics & Checkpoint Collision Loop
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let lastHudSync = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const t = telemetryRef.current;
      const c = controlsRef.current;

      if (!isOverlayOpenRef.current) {
        const autoTarget = autoCruiseTargetRef.current;

        if (autoTarget) {
          const delta = autoTarget.z - t.distance;
          const absDelta = Math.abs(delta);
          const dir = delta >= 0 ? 1 : -1;

          // Center vehicle smoothly during autopilot cruise
          t.laneX += (0 - t.laneX) * Math.min(1, dt * 4);
          t.steerAngle += (0 - t.steerAngle) * Math.min(1, dt * 8);

          if (absDelta < 2.2) {
            triggerArrival(autoTarget);
          } else {
            const desiredSpeed =
              absDelta > 45 ? dir * 42 : dir * Math.max(8, absDelta * 0.85);
            t.velocity += (desiredSpeed - t.velocity) * Math.min(1, dt * 3.8);
            t.distance = Math.max(
              0,
              Math.min(ROAD_TOTAL_DISTANCE, t.distance + t.velocity * dt)
            );
          }
        } else if (autoStopCpRef.current) {
          // Smooth automatic checkpoint braking right into the gantry bay
          const targetCp = autoStopCpRef.current;
          const delta = targetCp.z - t.distance;
          const absDelta = Math.abs(delta);
          t.velocity *= Math.pow(0.04, dt);
          t.distance += (targetCp.z - t.distance) * Math.min(1, dt * 5.2);

          if (absDelta < 1.35 || Math.abs(t.velocity) < 1.2) {
            t.distance = targetCp.z;
            triggerArrival(targetCp);
          }
        } else {
          // Manual Acceleration, Braking & Reverse Physics
          if (c.brake) {
            if (Math.abs(t.velocity) < 1.2) {
              t.velocity = 0;
            } else {
              const decel = t.velocity > 0 ? -56 : 56;
              t.velocity += decel * dt;
            }
          } else if (c.gas) {
            t.velocity = Math.min(MAX_FORWARD_SPEED, t.velocity + 34 * dt);
          } else if (c.reverse) {
            t.velocity = Math.max(MAX_REVERSE_SPEED, t.velocity - 30 * dt);
            soundRef.current?.playReverseBeep();
          } else {
            // Smooth aerodynamic rolling drag
            t.velocity *= Math.pow(0.28, dt);
            if (Math.abs(t.velocity) < 0.25) t.velocity = 0;
          }

          // Steering input & lateral lane responsiveness
          const steerInput = (c.right ? 1 : 0) - (c.left ? 1 : 0);
          t.steerAngle += (steerInput - t.steerAngle) * Math.min(1, dt * 10);

          const lateralGrip = Math.max(0.25, Math.min(1, Math.abs(t.velocity) / 14 + 0.35));
          t.laneX = Math.max(
            -MAX_LANE_OFFSET,
            Math.min(MAX_LANE_OFFSET, t.laneX + t.steerAngle * 7.8 * lateralGrip * dt)
          );

          const prevDist = t.distance;
          t.distance = Math.max(
            0,
            Math.min(ROAD_TOTAL_DISTANCE, t.distance + t.velocity * dt)
          );

          // Stop cleanly at road termini
          if (
            (t.distance <= 0 && t.velocity < 0) ||
            (t.distance >= ROAD_TOTAL_DISTANCE && t.velocity > 0)
          ) {
            t.velocity = 0;
          }

          // Unsuppress stop once driver moves out of its bay radius
          if (suppressedStopIdRef.current) {
            const supCp = CHECKPOINTS.find(
              (cp) => cp.id === suppressedStopIdRef.current
            );
            if (supCp && Math.abs(t.distance - supCp.z) > 22) {
              suppressedStopIdRef.current = null;
            }
          }

          // Detect approaching/crossing a Checkpoint to trigger automatic stop
          if (Math.abs(t.velocity) > 1.2) {
            for (const cp of CHECKPOINTS) {
              if (cp.id === suppressedStopIdRef.current) continue;
              const crossedForward =
                t.velocity > 0 && prevDist < cp.z - 6 && t.distance >= cp.z - 6;
              const crossedBackward =
                t.velocity < 0 && prevDist > cp.z + 6 && t.distance <= cp.z + 6;
              if (crossedForward || crossedBackward) {
                autoStopCpRef.current = cp;
                break;
              }
            }
          }
        }

        // Speedometer, Virtual 6-Speed Gear & Engine RPM calculation
        t.speedKmh = Math.abs(t.velocity) * 3.4;
        if (t.velocity < -0.5) {
          t.gear = "R";
          t.rpmNorm = 0.22 + (t.speedKmh / 100) * 0.65;
        } else if (t.speedKmh < 1.5) {
          t.gear = "P";
          t.rpmNorm = c.gas ? 0.45 : 0.14;
        } else {
          const gearIdx = Math.min(6, Math.max(1, Math.ceil(t.speedKmh / 24)));
          t.gear = String(gearIdx);
          const gearFloor = (gearIdx - 1) * 24;
          const withinGear = (t.speedKmh - gearFloor) / 24;
          t.rpmNorm = 0.3 + Math.min(0.68, Math.max(0.05, withinGear * 0.66));
        }

        soundRef.current?.updatePhysics({
          speedKmh: t.speedKmh,
          rpmNorm: t.rpmNorm,
          accelerating: c.gas || Boolean(autoCruiseTargetRef.current),
          braking: c.brake || Boolean(autoStopCpRef.current),
        });
      }

      if (now - lastHudSync > 45) {
        lastHudSync = now;
        setHudTelemetry({ ...t });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [triggerArrival]);

  // Nearest active, previous, and upcoming checkpoints relative to current carZ
  const { activeCheckpoint, nextCheckpoint, prevCheckpoint } = useMemo(() => {
    const dist = hudTelemetry.distance;
    let closest = CHECKPOINTS[0];
    let minD = Infinity;

    for (const cp of CHECKPOINTS) {
      const d = Math.abs(cp.z - dist);
      if (d < minD) {
        minD = d;
        closest = cp;
      }
    }

    const next = CHECKPOINTS.find((cp) => cp.z > dist + 14) || null;
    const pastCandidates = CHECKPOINTS.filter((cp) => cp.z < dist - 18);
    const prev =
      pastCandidates.length > 0
        ? pastCandidates[pastCandidates.length - 1]
        : null;

    return {
      activeCheckpoint: closest,
      nextCheckpoint: next,
      prevCheckpoint: prev,
    };
  }, [hudTelemetry.distance]);

  const exploreCheckpoint = useMemo(
    () => CHECKPOINTS.find((c) => c.id === exploreCheckpointId) || null,
    [exploreCheckpointId]
  );

  const handleExploreDestination = useCallback((cpId, projectId = null) => {
    const cp = CHECKPOINTS.find((c) => c.id === cpId);
    if (!cp) return;
    savedRoadPoseRef.current = {
      distance: telemetryRef.current.distance,
      laneX: telemetryRef.current.laneX,
    };
    telemetryRef.current.velocity = 0;
    telemetryRef.current.speedKmh = 0;
    setFocusedProjectId(projectId);
    setExploreCheckpointId(cp.id);
    soundRef.current?.updatePhysics({ speedKmh: 0, rpmNorm: 0.14 });
  }, []);

  const handleBackToRoad = useCallback(() => {
    if (savedRoadPoseRef.current) {
      telemetryRef.current.distance = savedRoadPoseRef.current.distance;
      telemetryRef.current.laneX = savedRoadPoseRef.current.laneX;
      telemetryRef.current.velocity = 0;
      telemetryRef.current.speedKmh = 0;
      setHudTelemetry({ ...telemetryRef.current });
    }
    setFocusedProjectId(null);
    setExploreCheckpointId(null);
  }, []);

  const handleCruiseToStop = useCallback(
    (stopId) => {
      const targetCp = CHECKPOINTS.find((c) => c.id === stopId);
      if (!targetCp) return;

      // Close modal if triggered from outside
      setExploreCheckpointId(null);
      setFocusedProjectId(null);
      autoStopCpRef.current = null;
      suppressedStopIdRef.current = null;
      setArrivedCheckpoint(null);

      if (Math.abs(telemetryRef.current.distance - targetCp.z) < 4) {
        telemetryRef.current.distance = targetCp.z;
        triggerArrival(targetCp);
        return;
      }

      autoCruiseTargetRef.current = targetCp;
      setAutoPilotTargetId(targetCp.id);
    },
    [triggerArrival]
  );

  const handleNavigateInModal = useCallback(
    (stopId) => {
      const cp = CHECKPOINTS.find((c) => c.id === stopId);
      if (!cp) return;
      telemetryRef.current.distance = cp.z;
      telemetryRef.current.laneX = 0;
      telemetryRef.current.velocity = 0;
      telemetryRef.current.speedKmh = 0;
      savedRoadPoseRef.current = { distance: cp.z, laneX: 0 };
      suppressedStopIdRef.current = cp.id;
      setArrivedCheckpoint(cp);
      markVisited(cp.id);
      setExploreCheckpointId(cp.id);
    },
    [markVisited]
  );

  const handleSelectProjectBuilding = useCallback(
    (projectId) => {
      handleExploreDestination("projects", projectId);
    },
    [handleExploreDestination]
  );

  return (
    <div className="simulator-root">
      {/* 1. First-Person 3D Highway World OR Graceful 2D Perspective Fallback */}
      {isFallback2D ? (
        <FallbackWorld2D
          telemetryRef={telemetryRef}
          activeCheckpoint={activeCheckpoint}
        />
      ) : (
        <Suspense
          fallback={
            <FallbackWorld2D
              telemetryRef={telemetryRef}
              activeCheckpoint={activeCheckpoint}
            />
          }
        >
          <DrivingWorld3D
            telemetryRef={telemetryRef}
            activeZoneAccent={activeCheckpoint?.accent}
            activeSkyHex={activeCheckpoint?.skyHex}
            activeFogHex={activeCheckpoint?.fogHex}
            exploreMode={Boolean(exploreCheckpointId)}
            onSelectProjectBuilding={handleSelectProjectBuilding}
            onWebGLUnavailable={() => setIsFallback2D(true)}
          />
        </Suspense>
      )}

      {/* 2. Realistic First-Person Cockpit Dashboard, Mirror & Controls */}
      <CockpitHUD
        telemetry={hudTelemetry}
        controlsState={controlsUi}
        activeCheckpoint={activeCheckpoint}
        nextCheckpoint={nextCheckpoint}
        prevCheckpoint={prevCheckpoint}
        arrivedCheckpoint={exploreCheckpointId ? null : arrivedCheckpoint}
        visitedStopIds={visitedStopIds}
        soundEnabled={soundEnabled}
        isFallback2D={isFallback2D}
        autoPilotTargetId={autoPilotTargetId}
        onToggleSound={handleToggleSound}
        onControlPress={handleControlPress}
        onExploreDestination={(id) => handleExploreDestination(id, null)}
        onCruiseToStop={handleCruiseToStop}
        onDismissArrival={() => {
          if (arrivedCheckpoint) {
            suppressedStopIdRef.current = arrivedCheckpoint.id;
          }
          setArrivedCheckpoint(null);
        }}
        onOpenResume={() => setResumeOpen(true)}
      />

      {/* 3. Full-Screen Animated Destination Detail Showroom */}
      <AnimatePresence>
        {exploreCheckpoint && (
          <DestinationDetailModal
            checkpoint={exploreCheckpoint}
            initialFocusProjectId={focusedProjectId}
            onBackToRoad={handleBackToRoad}
            onNavigateStop={handleNavigateInModal}
            onOpenProject={(proj) => setSelectedProject(proj)}
            onOpenResume={() => setResumeOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* 4. Project Specification Modal & Resume Summary Modal */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
