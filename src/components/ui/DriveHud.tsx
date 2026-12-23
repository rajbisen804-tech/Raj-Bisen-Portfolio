import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  ChevronDown,
  ChevronRight,
  FileText,
  List,
  Moon,
  Navigation,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { HIGHWAY_STOPS } from "../../data/portfolio";
import { simAudio } from "../../game/SimAudio";
import { MINIMAP_POINTS, STOP_PLACEMENTS } from "../../scene/trackCurve";
import { useDriveStore, type QualityMode } from "../../store/useDriveStore";

export default function DriveHud({ onOpenResume }: { onOpenResume: () => void }) {
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const started = useDriveStore((s) => s.started);
  const cameraMode = useDriveStore((s) => s.cameraMode);
  const telemetry = useDriveStore((s) => s.telemetry);
  const soundMuted = useDriveStore((s) => s.soundMuted);
  const quality = useDriveStore((s) => s.quality);
  const atmosphere = useDriveStore((s) => s.atmosphere);
  const visitedStops = useDriveStore((s) => s.visitedStops);
  const approachingStopId = useDriveStore((s) => s.approachingStopId);
  const exploreModalStopId = useDriveStore((s) => s.exploreModalStopId);
  const indicators = useDriveStore((s) => s.indicators);

  const driveToStopIndex = useDriveStore((s) => s.driveToStopIndex);
  const cycleCameraMode = useDriveStore((s) => s.cycleCameraMode);
  const toggleSoundMuted = useDriveStore((s) => s.toggleSoundMuted);
  const setQuality = useDriveStore((s) => s.setQuality);
  const toggleAtmosphere = useDriveStore((s) => s.toggleAtmosphere);
  const setAtmosphere = useDriveStore((s) => s.setAtmosphere);
  const openListView = useDriveStore((s) => s.openListView);
  const openExploreModal = useDriveStore((s) => s.openExploreModal);
  const dismissStopNotification = useDriveStore((s) => s.dismissStopNotification);

  const handleToggleSound = () => {
    const next = soundMuted;
    toggleSoundMuted();
    simAudio.setEnabled(next);
  };

  const approachIdx = HIGHWAY_STOPS.findIndex((s) => s.id === approachingStopId);
  const approachingStop = approachIdx >= 0 ? HIGHWAY_STOPS[approachIdx] : null;
  const speedVal = Math.round(telemetry.speedKmh);
  const rpmPct = Math.round(telemetry.rpmNorm * 100);
  const journeyPct = Math.round((visitedStops.length / HIGHWAY_STOPS.length) * 100);

  const carSvgPt = MINIMAP_POINTS.toSvg({
    x: telemetry.worldX,
    y: 0,
    z: telemetry.worldZ,
  } as never);

  const prevVisited =
    visitedStops.length > 0
      ? HIGHWAY_STOPS.find((s) => s.id === visitedStops[visitedStops.length - 1])
      : null;

  return (
    <div className="drive-hud-layer">
      {/* Top Sleek Header: Career Destinations + Mirror + Sunset/Night + Profile Settings */}
      <header className="top-nav-bar">
        <div className="nav-utils-group">
          <button
            type="button"
            className="glass-pill-btn"
            onClick={() => {
              setNavDrawerOpen((v) => !v);
              setSettingsOpen(false);
            }}
          >
            <Navigation size={14} color="#f59e0b" />
            <span>DESTINATIONS ({visitedStops.length}/8)</span>
            <ChevronDown size={13} />
          </button>

          <button
            type="button"
            className="glass-pill-btn"
            onClick={(e) => {
              cycleCameraMode();
              e.currentTarget.blur();
            }}
            title="Switch between Exterior, Cockpit, and Cinematic View (Key: C)"
          >
            <Camera size={14} />
            <span className="hide-sm">CAMERA: {cameraMode.toUpperCase()}</span>
          </button>
        </div>

        {/* Center Automotive Career Journey Telemetry Mirror */}
        <div className="rear-mirror-shell" aria-label="Career Journey Status">
          <div className="rear-mirror-glass">
            <div
              className="rear-mirror-lines"
              style={{
                animationPlayState: speedVal > 2 ? "running" : "paused",
                animationDuration: `${Math.max(0.2, 1.3 - speedVal * 0.007)}s`,
              }}
            />
            <div className="rear-mirror-copy">
              <small>CAREER JOURNEY MODE</small>
              <strong>
                {prevVisited
                  ? `PAST: ${prevVisited.label}`
                  : atmosphere === "night"
                  ? "MOONLIT EXPRESSWAY"
                  : "DAYLIGHT HIGHWAY"}
              </strong>
            </div>
          </div>
        </div>

        <div className="nav-utils-group">
          <button
            type="button"
            className={`glass-pill-btn ${atmosphere === "night" ? "active" : ""}`}
            onClick={toggleAtmosphere}
            title="Switch between Day and Night lighting"
          >
            {atmosphere === "night" ? <Moon size={14} /> : <Sun size={14} color="#f59e0b" />}
            <span className="hide-sm">{atmosphere === "night" ? "NIGHT" : "DAY"}</span>
          </button>

          <button
            type="button"
            className={`glass-pill-btn ${settingsOpen ? "active" : ""}`}
            onClick={() => {
              setSettingsOpen((v) => !v);
              setNavDrawerOpen(false);
            }}
            title="Profile Settings (Quality, Atmosphere, Audio, View)"
          >
            <SlidersHorizontal size={14} color="#38bdf8" />
            <span className="hide-sm">PROFILE SETTINGS</span>
          </button>

          <button type="button" className="glass-pill-btn hide-sm" onClick={onOpenResume}>
            <FileText size={14} />
            <span>RESUME</span>
          </button>

          <button type="button" className="glass-pill-btn" onClick={openListView}>
            <List size={14} />
            <span className="hide-sm">OVERVIEW</span>
          </button>
        </div>
      </header>

      {/* Expandable Career Destinations Navigation Drawer */}
      <AnimatePresence>
        {navDrawerOpen && (
          <motion.div
            className="stops-dropdown-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {HIGHWAY_STOPS.map((stop, idx) => {
              const isVisited = visitedStops.includes(stop.id);
              return (
                <button
                  key={stop.id}
                  type="button"
                  className={`stop-jump-item ${approachingStopId === stop.id ? "active" : ""}`}
                  style={{ "--stop-c": stop.accent }}
                  onClick={() => {
                    setNavDrawerOpen(false);
                    driveToStopIndex(idx);
                  }}
                >
                  <span className="stop-num">{stop.stopNum}</span>
                  <div className="stop-item-text">
                    <strong>{stop.label}</strong>
                    <small>{stop.landmarkType}</small>
                  </div>
                  <span className={`visit-indicator ${isVisited ? "done" : ""}`} />
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Settings Popover */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            className="profile-settings-popover"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <span className="glass-kicker" style={{ marginBottom: 6 }}>
              PROFILE SETTINGS
            </span>

            <div className="settings-row">
              <span>Atmosphere</span>
              <div className="settings-pills">
                <button
                  type="button"
                  className={`settings-opt ${atmosphere === "sunset" ? "active" : ""}`}
                  onClick={() => setAtmosphere("sunset")}
                >
                  Day
                </button>
                <button
                  type="button"
                  className={`settings-opt ${atmosphere === "night" ? "active" : ""}`}
                  onClick={() => setAtmosphere("night")}
                >
                  Night
                </button>
              </div>
            </div>

            <div className="settings-row">
              <span>Graphics</span>
              <div className="settings-pills">
                {(["low", "medium", "high"] as QualityMode[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={`settings-opt ${quality === q ? "active" : ""}`}
                    onClick={() => setQuality(q)}
                  >
                    {q.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-row">
              <span>Audio</span>
              <button type="button" className="settings-opt active" onClick={handleToggleSound}>
                {soundMuted ? (
                  <>
                    <VolumeX size={12} /> Muted
                  </>
                ) : (
                  <>
                    <Volume2 size={12} /> Sound On
                  </>
                )}
              </button>
            </div>

            <div className="settings-row">
              <span>Camera View [C]</span>
              <div className="settings-pills">
                {(["exterior", "cockpit", "cinematic"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`settings-opt ${cameraMode === m ? "active" : ""}`}
                    onClick={() => useDriveStore.setState({ cameraMode: m })}
                  >
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Radar Minimap showing 8 Career Destinations */}
      {started && (
        <aside className="loop-minimap" aria-label="Career Highway GPS Minimap">
          <svg viewBox="0 0 100 100" className="minimap-svg">
            <path
              d={MINIMAP_POINTS.pathD}
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {STOP_PLACEMENTS.map((sp, idx) => {
              const pt = MINIMAP_POINTS.stops[idx];
              const done = visitedStops.includes(sp.stopId);
              return (
                <circle
                  key={sp.stopId}
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  fill={done ? "#22c55e" : sp.accent}
                  stroke="#0b0d12"
                  strokeWidth="1.5"
                  style={{ cursor: "pointer" }}
                  onClick={() => driveToStopIndex(idx)}
                />
              );
            })}
            <circle
              cx={carSvgPt.x}
              cy={carSvgPt.y}
              r="5.5"
              fill="#ffffff"
              stroke="#f59e0b"
              strokeWidth="2"
            />
          </svg>
          <span className="minimap-caption">{visitedStops.length} / 8 VISITED</span>
        </aside>
      )}

      {/* Smooth Animated Destination Arrival Notification + Explore CTA */}
      <AnimatePresence>
        {approachingStop && !exploreModalStopId && (
          <motion.div
            key={approachingStop.id}
            className="arrival-banner"
            style={{ "--stop-c": approachingStop.accent }}
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.28 }}
          >
            <span className="arrival-tag">
              CAREER DESTINATION · STOP {approachingStop.stopNum} ({approachingStop.landmarkType})
            </span>
            <h2>{approachingStop.title}</h2>
            <p>{approachingStop.subtitle}</p>
            <div className="arrival-cta-row">
              <button
                type="button"
                className="glass-btn primary"
                onClick={() => openExploreModal(approachingStop.id)}
              >
                <span>Explore {approachingStop.label}</span>
                <ChevronRight size={15} />
              </button>
              <button
                type="button"
                className="glass-btn"
                onClick={() => dismissStopNotification(approachIdx)}
              >
                Continue Journey
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Center Journey Progress & Telemetry Bar */}
      {started && (
        <div id="speed" className="hud-speed-bar">
          <div className="progress-mini-tag">
            <span>JOURNEY PROGRESS</span>
            <strong>{journeyPct}% ({visitedStops.length}/8)</strong>
          </div>
          <div className="speed-blinker-row">
            <span
              className={`blinker-dot ${
                indicators === "left" || indicators === "hazard" ? "on" : ""
              }`}
            >
              ◀
            </span>
            <span className="speed-val-num">
              <strong>{String(speedVal).padStart(3, "0")}</strong>
              <small>KM/H</small>
            </span>
            <span className="gear-chip">{telemetry.gear}</span>
            <span
              className={`blinker-dot ${
                indicators === "right" || indicators === "hazard" ? "on" : ""
              }`}
            >
              ▶
            </span>
          </div>
          <div className="rpm-strip-track">
            <div
              className="rpm-strip-fill"
              style={{
                width: `${rpmPct}%`,
                background: rpmPct > 84 ? "#ef4444" : "#f59e0b",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
