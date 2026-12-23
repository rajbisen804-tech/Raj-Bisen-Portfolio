import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  Gauge,
  Navigation,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import SplitText from "./motion/SplitText";
import {
  HIGHWAY_STOPS,
  HIGHWAY_VIEWBOX,
  LAMP_PROGRESS_POINTS,
  MILEPOST_MARKERS,
  ROAD_CHEVRON_POINTS,
  ROUTE_TOTAL_KM,
  samplePointTangent,
} from "./highway/highwayConfig";
import HighwayScenery from "./highway/HighwayScenery";
import CruiserVehicle, { MiniCruiserSvg } from "./highway/CruiserVehicle";
import BusStopShelter from "./highway/BusStopShelter";

export { HIGHWAY_STOPS };

export default function HighwayJourney({
  sectionRef,
  activeStopId,
  theaterStopId,
  onSelectStop,
  onCloseTheater,
  onScrollFullDeck,
  renderStopContent,
}) {
  const pathRef = useRef(null);
  const stageFrameRef = useRef(null);
  const driveAnimRef = useRef(null);
  const autoTourTimerRef = useRef(null);
  const carProgressRef = useRef(0.02);
  const hasPlayedIgnitionRef = useRef(false);

  const [carPose, setCarPose] = useState({ x: 35, y: 375, angle: 0 });
  const [routeProgress, setRouteProgress] = useState(0.02);
  const [telemetryKm, setTelemetryKm] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [isDriving, setIsDriving] = useState(false);
  const [isBraking, setIsBraking] = useState(false);
  const [justArrivedStop, setJustArrivedStop] = useState(null);
  const [drivingTarget, setDrivingTarget] = useState(null);
  const [visitedIds, setVisitedIds] = useState(["about"]);
  const [previewStopId, setPreviewStopId] = useState(null);
  const [autoTourActive, setAutoTourActive] = useState(false);

  const [stopGeometry, setStopGeometry] = useState({});
  const [lamps, setLamps] = useState([]);
  const [chevrons, setChevrons] = useState([]);
  const [mileposts, setMileposts] = useState([]);

  const activeTheaterStop = useMemo(
    () => HIGHWAY_STOPS.find((stop) => stop.id === theaterStopId) || null,
    [theaterStopId]
  );

  const currentZone = useMemo(() => {
    const id = drivingTarget || previewStopId || activeStopId || "about";
    return HIGHWAY_STOPS.find((stop) => stop.id === id) || HIGHWAY_STOPS[0];
  }, [activeStopId, drivingTarget, previewStopId]);

  const stopIndexMap = useMemo(() => {
    const map = {};
    HIGHWAY_STOPS.forEach((s, idx) => {
      map[s.id] = idx;
    });
    return map;
  }, []);

  const currentIndex = stopIndexMap[activeStopId] ?? 0;
  const activeStopObj = HIGHWAY_STOPS[currentIndex] || HIGHWAY_STOPS[0];

  const syncCarPoseAtProgress = useCallback((p) => {
    const pathEl = pathRef.current;
    if (!pathEl) return;
    const clamped = Math.max(0.015, Math.min(0.985, p));
    const sample = samplePointTangent(pathEl, clamped, 0, "top");
    setCarPose({ x: sample.roadX, y: sample.roadY, angle: sample.angleDeg });
    setRouteProgress(clamped);
    setTelemetryKm(Math.round((clamped / 0.945) * ROUTE_TOTAL_KM));
  }, []);

  // Measure road geometry for stops, streetlamps, directional chevrons, and mileposts
  useLayoutEffect(() => {
    const computeGeometry = () => {
      const pathEl = pathRef.current;
      if (!pathEl) return;

      const stopsGeo = {};
      HIGHWAY_STOPS.forEach((stop) => {
        stopsGeo[stop.id] = samplePointTangent(pathEl, stop.progress, 0, stop.labelSide);
      });
      setStopGeometry(stopsGeo);

      setLamps(
        LAMP_PROGRESS_POINTS.map((p, idx) =>
          samplePointTangent(pathEl, p, 30, idx % 2 === 0 ? "top" : "top")
        )
      );

      setChevrons(
        ROAD_CHEVRON_POINTS.map((p) => {
          const pt = samplePointTangent(pathEl, p, 0, "top");
          return { x: pt.roadX, y: pt.roadY, angleDeg: pt.angleDeg };
        })
      );

      setMileposts(
        MILEPOST_MARKERS.map((m) => ({
          ...m,
          ...samplePointTangent(pathEl, m.progress, 44, "top"),
        }))
      );

      syncCarPoseAtProgress(carProgressRef.current);
    };

    computeGeometry();
  }, [syncCarPoseAtProgress]);

  const stopAutoTour = useCallback(() => {
    setAutoTourActive(false);
    if (autoTourTimerRef.current) {
      clearTimeout(autoTourTimerRef.current);
      autoTourTimerRef.current = null;
    }
  }, []);

  const driveCarToProgress = useCallback(
    ({
      targetProgress,
      targetStop = null,
      openTheater = false,
      onComplete,
      durationOverride,
    }) => {
      if (driveAnimRef.current) cancelAnimationFrame(driveAnimRef.current);
      const startProgress = carProgressRef.current;
      const dist = Math.abs(targetProgress - startProgress);

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion || dist < 0.015) {
        carProgressRef.current = targetProgress;
        syncCarPoseAtProgress(targetProgress);
        setIsDriving(false);
        setIsBraking(false);
        setSpeedKmh(0);
        setDrivingTarget(null);
        if (targetStop) {
          setTelemetryKm(targetStop.km);
          setVisitedIds((prev) =>
            prev.includes(targetStop.id) ? prev : [...prev, targetStop.id]
          );
          setJustArrivedStop(targetStop.id);
          setTimeout(() => setJustArrivedStop(null), 700);
          onSelectStop?.(targetStop.id, { openTheater });
        }
        onComplete?.();
        return;
      }

      setIsDriving(true);
      setIsBraking(false);
      setDrivingTarget(targetStop?.id || null);

      const duration = durationOverride || Math.min(1250, Math.max(540, dist * 2100));
      const startTime = performance.now();

      const step = (now) => {
        const raw = Math.min(1, (now - startTime) / duration);
        const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        const nextP = startProgress + (targetProgress - startProgress) * eased;
        carProgressRef.current = nextP;
        syncCarPoseAtProgress(nextP);

        // Realistic speed bell curve (0 -> 128 KM/H -> 0) and braking flare in final 22%
        const bell = Math.sin(raw * Math.PI);
        const peakSpeed = dist > 0.25 ? 128 : 96;
        setSpeedKmh(Math.round(bell * peakSpeed));
        setIsBraking(raw > 0.78);

        if (raw < 1) {
          driveAnimRef.current = requestAnimationFrame(step);
        } else {
          setIsDriving(false);
          setIsBraking(false);
          setSpeedKmh(0);
          setDrivingTarget(null);
          if (targetStop) {
            setTelemetryKm(targetStop.km);
            setVisitedIds((prev) =>
              prev.includes(targetStop.id) ? prev : [...prev, targetStop.id]
            );
            setJustArrivedStop(targetStop.id);
            setTimeout(() => setJustArrivedStop(null), 780);
            onSelectStop?.(targetStop.id, { openTheater });
          }
          onComplete?.();
        }
      };

      driveAnimRef.current = requestAnimationFrame(step);
    },
    [onSelectStop, syncCarPoseAtProgress]
  );

  const driveCarToStop = useCallback(
    (stopId, { openTheater = true, userInitiated = true, onComplete } = {}) => {
      if (userInitiated) stopAutoTour();
      const targetStop = HIGHWAY_STOPS.find((stop) => stop.id === stopId);
      if (!targetStop) return;

      setVisitedIds((prev) =>
        prev.includes(stopId) ? prev : [...prev, stopId]
      );

      driveCarToProgress({
        targetProgress: targetStop.progress,
        targetStop,
        openTheater,
        onComplete,
      });
    },
    [driveCarToProgress, stopAutoTour]
  );

  // Scenic Entrance Ignition Roll when Highway Section scrolls into viewport the first time
  useEffect(() => {
    const node = stageFrameRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasPlayedIgnitionRef.current && carProgressRef.current < 0.05) {
          hasPlayedIgnitionRef.current = true;
          driveCarToProgress({
            targetProgress: 0.09,
            durationOverride: 760,
          });
        }
      },
      { threshold: 0.28 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [driveCarToProgress]);

  // Auto-Pilot Scenic Highway Tour
  const handleToggleAutoTour = useCallback(() => {
    if (autoTourActive) {
      stopAutoTour();
      return;
    }

    setAutoTourActive(true);
    let stepCursor = (currentIndex + 1) % HIGHWAY_STOPS.length;

    const runLeg = () => {
      const targetStop = HIGHWAY_STOPS[stepCursor];
      if (!targetStop) return;

      driveCarToProgress({
        targetProgress: targetStop.progress,
        targetStop,
        openTheater: false,
        onComplete: () => {
          stepCursor = (stepCursor + 1) % HIGHWAY_STOPS.length;
          autoTourTimerRef.current = setTimeout(() => {
            setAutoTourActive((stillOn) => {
              if (stillOn) runLeg();
              return stillOn;
            });
          }, 1150);
        },
      });
    };

    runLeg();
  }, [autoTourActive, currentIndex, driveCarToProgress, stopAutoTour]);

  const handleStepStop = useCallback(
    (delta, openTheater = false) => {
      const nextIdx =
        (currentIndex + delta + HIGHWAY_STOPS.length) % HIGHWAY_STOPS.length;
      const nextStop = HIGHWAY_STOPS[nextIdx];
      if (nextStop) {
        driveCarToStop(nextStop.id, { openTheater });
      }
    },
    [currentIndex, driveCarToStop]
  );

  // Sync car cleanly when activeStopId changes externally (e.g. Navbar click)
  useEffect(() => {
    const targetStop = HIGHWAY_STOPS.find((stop) => stop.id === activeStopId);
    if (!targetStop || isDriving) return;
    if (Math.abs(carProgressRef.current - targetStop.progress) > 0.025) {
      carProgressRef.current = targetStop.progress;
      syncCarPoseAtProgress(targetStop.progress);
      setTelemetryKm(targetStop.km);
    }
    setVisitedIds((prev) =>
      prev.includes(targetStop.id) ? prev : [...prev, targetStop.id]
    );
  }, [activeStopId, isDriving, syncCarPoseAtProgress]);

  // Escape closes station theater cleanly
  useEffect(() => {
    if (!activeTheaterStop) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCloseTheater();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTheaterStop, onCloseTheater]);

  useEffect(() => {
    return () => {
      if (driveAnimRef.current) cancelAnimationFrame(driveAnimRef.current);
      if (autoTourTimerRef.current) clearTimeout(autoTourTimerRef.current);
    };
  }, []);

  const handleStageKeyDown = (e) => {
    if (activeTheaterStop) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleStepStop(1, false);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleStepStop(-1, false);
    } else if (e.key === "Enter" && e.target === stageFrameRef.current) {
      e.preventDefault();
      driveCarToStop(activeStopObj.id, { openTheater: true });
    }
  };

  return (
    <>
      <section
        id="roadmap"
        ref={sectionRef}
        className="section-block highway-section-shell"
        aria-label="Interactive Highway Journey"
      >
        <div className="section-container">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">00 / ROUTE I-28 · SCENIC EXPEDITION</p>
              <SplitText
                as="h2"
                text="Cruise the highway. Stop at any bay."
                className="section-title"
              />
            </div>

            <div className="highway-header-actions">
              <p className="section-lead">
                Command the GT Cruiser along 420 KM of expressive terrain—tap any architectural
                bus-stop shelter to brake cleanly into bay and inspect that chapter, or cruise all
                chapters freely below.
              </p>
              <div className="highway-quick-bar">
                <button
                  type="button"
                  className="btn-primary magnetic-btn"
                  onClick={() => driveCarToStop("about", { openTheater: true })}
                >
                  <Play size={14} aria-hidden="true" />
                  <span>Drive to Stop 01: About</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={onScrollFullDeck}
                >
                  <span>Full Chapter Deck</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Panoramic Highway Expedition Container */}
          <div
            ref={stageFrameRef}
            className="highway-stage-frame"
            tabIndex={0}
            onKeyDown={handleStageKeyDown}
            style={{
              "--zone-accent": currentZone.color,
              "--zone-glow": currentZone.glowRgba,
            }}
          >
            {/* Top Cockpit Telemetry Strip */}
            <div className="highway-hud-bar">
              <div className="highway-hud-status">
                <span
                  className={`highway-status-dot ${isDriving ? "driving" : ""}`}
                  style={{ background: currentZone.color }}
                />
                <span>
                  {isDriving
                    ? `ACCELERATING TO STOP ${
                        HIGHWAY_STOPS.find((s) => s.id === drivingTarget)?.number || ""
                      }`
                    : autoTourActive
                    ? `AUTOPILOT TOUR · PARKED AT STOP ${activeStopObj.number}`
                    : `ZONE ${activeStopObj.number} · ${currentZone.biome}`}
                </span>
              </div>

              {/* Digital Odometer + Speedometer Gauges */}
              <div className="highway-telemetry-gauges" aria-label="Cruiser telemetry">
                <div className="telemetry-cell">
                  <Compass size={13} aria-hidden="true" />
                  <span className="telemetry-label">ODOMETER</span>
                  <strong className="telemetry-value">
                    KM {String(telemetryKm).padStart(3, "0")}
                    <small>/{ROUTE_TOTAL_KM}</small>
                  </strong>
                </div>

                <div className="telemetry-divider" aria-hidden="true" />

                <div className="telemetry-cell">
                  <Gauge size={13} aria-hidden="true" />
                  <span className="telemetry-label">SPEED</span>
                  <strong className="telemetry-value">
                    {String(speedKmh).padStart(3, "0")} <small>KM/H</small>
                  </strong>
                </div>

                <div className="telemetry-divider" aria-hidden="true" />

                <div className="telemetry-cell">
                  <Sparkles size={13} aria-hidden="true" />
                  <span className="telemetry-label">STOPS</span>
                  <strong className="telemetry-value">
                    {visitedIds.length}/{HIGHWAY_STOPS.length}
                  </strong>
                </div>
              </div>

              <span className="highway-hud-hint">
                Keys: ← / → to drive · Enter to inspect · Or tap any shelter
              </span>
            </div>

            {/* Panoramic Vector World Canvas (Desktop & Tablet) */}
            <div className="highway-canvas-wrap">
              <svg
                className="highway-svg"
                viewBox={`0 0 ${HIGHWAY_VIEWBOX.width} ${HIGHWAY_VIEWBOX.height}`}
                preserveAspectRatio="xMidYMid meet"
                aria-label="Scenic highway map with 5 interactive glass bus-stop bays"
              >
                <HighwayScenery
                  activeZone={currentZone}
                  routeProgress={routeProgress}
                  lamps={lamps}
                  chevrons={chevrons}
                  mileposts={mileposts}
                  stopGeometry={stopGeometry}
                  activeStopId={activeStopId}
                  visitedIds={visitedIds}
                  pathRef={pathRef}
                />

                <CruiserVehicle
                  pose={carPose}
                  accentColor={currentZone.color}
                  isDriving={isDriving}
                  isBraking={isBraking}
                  justArrived={Boolean(justArrivedStop)}
                />
              </svg>

              {/* HTML Designer Bus-Stop Shelters Locked onto Curve Coordinates */}
              <div className="highway-stops-overlay">
                {HIGHWAY_STOPS.map((stop) => {
                  const pt = stopGeometry[stop.id];
                  if (!pt) return null;
                  return (
                    <BusStopShelter
                      key={stop.id}
                      stop={stop}
                      point={pt}
                      isActive={activeStopId === stop.id}
                      isVisited={visitedIds.includes(stop.id)}
                      onSelect={(id) => driveCarToStop(id, { openTheater: true })}
                      onFocusPreview={(id) => setPreviewStopId(id)}
                    />
                  );
                })}
              </div>
            </div>

            {/* Mobile Vertical Scenic Expedition Spine */}
            <div className="highway-mobile-route">
              <div className="mobile-road-track">
                <div
                  className="mobile-road-fill"
                  style={{ width: `${Math.max(8, routeProgress * 100)}%` }}
                />
                <div
                  className="mobile-road-car"
                  style={{ left: `${Math.min(93, Math.max(7, routeProgress * 100))}%` }}
                >
                  <MiniCruiserSvg color={currentZone.color} />
                </div>
              </div>

              {HIGHWAY_STOPS.map((stop) => {
                const Icon = stop.Icon;
                const isActive = activeStopId === stop.id;
                const isVisited = visitedIds.includes(stop.id);
                return (
                  <button
                    key={`mob-${stop.id}`}
                    type="button"
                    className={`mobile-stop-btn ${isActive ? "active" : ""}`}
                    onClick={() => driveCarToStop(stop.id, { openTheater: true })}
                  >
                    <span
                      className="stop-icon-badge"
                      style={{
                        background: isActive ? stop.color : "rgba(255,255,255,0.08)",
                        color: isActive ? "#08080c" : stop.color,
                      }}
                    >
                      {isVisited && !isActive ? (
                        <Check size={14} strokeWidth={2.5} />
                      ) : (
                        <Icon size={14} strokeWidth={2.2} />
                      )}
                    </span>
                    <div className="mobile-stop-copy">
                      <span className="stop-num-tag">
                        STOP {stop.number} · KM {String(stop.km).padStart(3, "0")}
                      </span>
                      <strong>{stop.shortTitle}</strong>
                      <small>{stop.subtitle}</small>
                    </div>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            {/* Bottom Interactive Cruiser Control Deck */}
            <div className="highway-control-deck">
              <div className="deck-left-nav">
                <button
                  type="button"
                  className="deck-btn"
                  onClick={() => handleStepStop(-1, false)}
                  aria-label="Drive to previous highway stop"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Prev Stop</span>
                </button>

                <button
                  type="button"
                  className={`deck-btn tour-toggle ${autoTourActive ? "running" : ""}`}
                  onClick={handleToggleAutoTour}
                >
                  {autoTourActive ? (
                    <>
                      <Pause size={14} aria-hidden="true" />
                      <span>Pause Auto-Drive</span>
                    </>
                  ) : (
                    <>
                      <Navigation size={14} aria-hidden="true" />
                      <span>Auto-Drive Tour</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="deck-btn"
                  onClick={() => handleStepStop(1, false)}
                  aria-label="Drive to next highway stop"
                >
                  <span>Next Stop</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>

              <div className="deck-stop-chips" role="group" aria-label="Quick stop bays">
                {HIGHWAY_STOPS.map((stop) => (
                  <button
                    key={`chip-${stop.id}`}
                    type="button"
                    className={`deck-mini-bay ${activeStopId === stop.id ? "active" : ""}`}
                    style={
                      activeStopId === stop.id
                        ? {
                            borderColor: stop.color,
                            background: stop.glowRgba,
                          }
                        : undefined
                    }
                    onClick={() => driveCarToStop(stop.id, { openTheater: true })}
                  >
                    <span>{stop.number}</span>
                    <small>{stop.shortTitle}</small>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="deck-enter-station-btn"
                style={{ background: activeStopObj.color }}
                onClick={() => driveCarToStop(activeStopObj.id, { openTheater: true })}
              >
                <span>Open Stop {activeStopObj.number}</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Station Theater Overlay: Zoomed Chapter Reveal Upon Arrival at Bus Stop */}
      <AnimatePresence>
        {activeTheaterStop && (
          <motion.div
            key={`station-${activeTheaterStop.id}`}
            className="station-theater-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={onCloseTheater}
          >
            <motion.div
              className="station-theater-panel"
              style={{
                "--station-color": activeTheaterStop.color,
                "--station-glow": activeTheaterStop.glowRgba,
              }}
              initial={{ opacity: 0, scale: 0.92, y: 26, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, y: 18, filter: "blur(4px)" }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Bus Stop ${activeTheaterStop.number} - ${activeTheaterStop.shortTitle}`}
            >
              {/* Atmospheric Zone Banner Glow */}
              <div className="station-accent-ribbon" aria-hidden="true" />

              {/* Station Header with Route Stepper */}
              <div className="station-theater-topbar">
                <div className="station-arrival-pill">
                  <span
                    className="highway-status-dot"
                    style={{ background: activeTheaterStop.color }}
                  />
                  <span>
                    ARRIVED · {activeTheaterStop.exitCode} · KM{" "}
                    {String(activeTheaterStop.km).padStart(3, "0")} ·{" "}
                    {activeTheaterStop.shortTitle.toUpperCase()}
                  </span>
                </div>

                <div className="station-route-pills">
                  {HIGHWAY_STOPS.map((stop) => {
                    const isCurrent = stop.id === activeTheaterStop.id;
                    return (
                      <button
                        key={`mini-${stop.id}`}
                        type="button"
                        className={`station-mini-stop ${isCurrent ? "current" : ""}`}
                        style={
                          isCurrent
                            ? {
                                background: stop.color,
                                color: "#08080c",
                                borderColor: stop.color,
                              }
                            : undefined
                        }
                        onClick={() => driveCarToStop(stop.id, { openTheater: true })}
                      >
                        {stop.number} · {stop.shortTitle}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    className="modal-close"
                    onClick={onCloseTheater}
                    aria-label="Return to Highway Roadmap"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Zoomed-In Section Content */}
              <div className="station-theater-body">
                {renderStopContent(activeTheaterStop.id)}
              </div>

              {/* Footer Drive-To Controls */}
              <div className="station-theater-footer">
                <button
                  type="button"
                  className="station-map-return-btn"
                  onClick={onCloseTheater}
                >
                  ← Back to Highway Map
                </button>

                <div className="station-footer-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => handleStepStop(-1, true)}
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    <span>Prev Stop</span>
                  </button>

                  {(() => {
                    const idx = HIGHWAY_STOPS.findIndex(
                      (stop) => stop.id === activeTheaterStop.id
                    );
                    const nextStop = HIGHWAY_STOPS[(idx + 1) % HIGHWAY_STOPS.length];
                    return (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() =>
                          driveCarToStop(nextStop.id, { openTheater: true })
                        }
                      >
                        <span>
                          Drive to Stop {nextStop.number}: {nextStop.shortTitle}
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    );
                  })()}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
