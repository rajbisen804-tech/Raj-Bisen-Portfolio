import React, { Suspense, lazy, useEffect, useState } from "react";
import { simAudio } from "./game/SimAudio";
import { useDriveStore } from "./store/useDriveStore";
import StartOverlay from "./components/ui/StartOverlay";
import CinematicLoader from "./components/ui/CinematicLoader";
import DriveHud from "./components/ui/DriveHud";
import SimulatorControls from "./components/ui/SimulatorControls";
import MilestonePanel from "./components/ui/MilestonePanel";
import ListView from "./components/ui/ListView";
import ResumeModal from "./components/ResumeModal";

const DriveExperienceCanvas = lazy(() => import("./scene/DriveExperienceCanvas"));

export default function App() {
  const viewMode = useDriveStore((s) => s.viewMode);
  const started = useDriveStore((s) => s.started);
  const exploreModalStopId = useDriveStore((s) => s.exploreModalStopId);
  const setControl = useDriveStore((s) => s.setControl);
  const clearControls = useDriveStore((s) => s.clearControls);
  const cycleCameraMode = useDriveStore((s) => s.cycleCameraMode);
  const setHornActive = useDriveStore((s) => s.setHornActive);
  const openExploreModal = useDriveStore((s) => s.openExploreModal);

  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    return () => {
      simAudio.dispose();
    };
  }, []);

  useEffect(() => {
    if (viewMode !== "drive") return undefined;

    const keyMap: Record<string, "up" | "down" | "left" | "right" | "reverse"> = {
      ArrowUp: "up",
      KeyW: "up",
      ArrowDown: "down",
      KeyS: "down",
      Space: "down",
      ArrowLeft: "left",
      KeyA: "left",
      ArrowRight: "right",
      KeyD: "right",
      KeyR: "reverse",
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const store = useDriveStore.getState();
      if (!store.loadingDone || store.exploreModalStopId || resumeOpen) return;

      if (e.code === "KeyC" || e.key.toLowerCase() === "c") {
        e.preventDefault();
        cycleCameraMode();
        return;
      }

      if (e.code === "KeyH" || e.key.toLowerCase() === "h") {
        setHornActive(true);
        simAudio.setHorn(true);
        return;
      }

      if (e.code === "Enter" && store.approachingStopId) {
        e.preventDefault();
        openExploreModal(store.approachingStopId);
        return;
      }

      const mapped = keyMap[e.code];
      if (!mapped || !store.started) return;
      e.preventDefault();
      setControl(mapped, true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "KeyH" || e.key.toLowerCase() === "h") {
        setHornActive(false);
        simAudio.setHorn(false);
        return;
      }
      const mapped = keyMap[e.code];
      if (mapped) setControl(mapped, false);
    };

    const onBlur = () => {
      clearControls();
      simAudio.setHorn(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [
    viewMode,
    started,
    resumeOpen,
    setControl,
    clearControls,
    cycleCameraMode,
    setHornActive,
    openExploreModal,
  ]);

  return (
    <div className="drive-app-root">
      <Suspense fallback={null}>
        <DriveExperienceCanvas />
      </Suspense>

      <CinematicLoader />

      {viewMode === "list" ? (
        <ListView onOpenResume={() => setResumeOpen(true)} />
      ) : (
        <>
          <DriveHud onOpenResume={() => setResumeOpen(true)} />
          <StartOverlay />
          {started && !exploreModalStopId && <SimulatorControls />}
          <MilestonePanel onOpenResume={() => setResumeOpen(true)} />
        </>
      )}

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
