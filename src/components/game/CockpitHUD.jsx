import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Compass,
  FileText,
  HelpCircle,
  MapPin,
  Navigation,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CHECKPOINTS, ROAD_TOTAL_DISTANCE } from "../../game/routeCheckpoints";

function AnalogGauge({ label, valueText, subText, ratio, accent, redlineStart = 0.82 }) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const needleDeg = -126 + clamped * 252;
  const ticks = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <div className="cockpit-gauge" style={{ "--gauge-accent": accent }}>
      <svg viewBox="0 0 120 120" className="gauge-svg" aria-hidden="true">
        {/* Outer Ring Arc */}
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="rgba(8, 8, 14, 0.9)"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="2"
        />
        <path
          d="M 21 91 A 46 46 0 1 1 99 91"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 21 91 A 46 46 0 1 1 99 91"
          fill="none"
          stroke={clamped >= redlineStart ? "#f43f5e" : accent}
          strokeWidth="5"
          strokeLinecap="round"
          pathLength="1"
          strokeDasharray={`${Math.max(0.02, clamped)} 1`}
        />

        {ticks.map((t) => {
          const a = ((-216 + (t / 8) * 252) * Math.PI) / 180;
          const x1 = 60 + Math.cos(a) * 38;
          const y1 = 60 + Math.sin(a) * 38;
          const x2 = 60 + Math.cos(a) * 45;
          const y2 = 60 + Math.sin(a) * 45;
          return (
            <line
              key={t}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={t >= 7 ? "#f43f5e" : "rgba(255,255,255,0.55)"}
              strokeWidth="1.6"
            />
          );
        })}

        {/* Rotating Needle */}
        <g transform={`translate(60, 60) rotate(${needleDeg})`}>
          <polygon points="-2.5,8 0,-42 2.5,8" fill="#ffffff" />
          <polygon points="-1.2,4 0,-42 1.2,4" fill={accent} />
        </g>
        <circle cx="60" cy="60" r="6" fill="#e4e4e7" />
        <circle cx="60" cy="60" r="3" fill="#09090d" />
      </svg>

      <div className="gauge-readout">
        <span className="gauge-label">{label}</span>
        <strong className="gauge-val">{valueText}</strong>
        <small className="gauge-sub">{subText}</small>
      </div>
    </div>
  );
}

export default function CockpitHUD({
  telemetry,
  controlsState,
  activeCheckpoint,
  nextCheckpoint,
  prevCheckpoint,
  arrivedCheckpoint,
  visitedStopIds,
  soundEnabled,
  isFallback2D,
  autoPilotTargetId,
  onToggleSound,
  onControlPress,
  onExploreDestination,
  onCruiseToStop,
  onDismissArrival,
  onOpenResume,
}) {
  const [gpsOpen, setGpsOpen] = useState(false);
  const [controlsHelpOpen, setControlsHelpOpen] = useState(false);

  const kmDriven = (telemetry.distance / 100).toFixed(1);
  const kmTotal = (ROAD_TOTAL_DISTANCE / 100).toFixed(1);
  const steerWheelDeg = telemetry.steerAngle * 46;
  const distToNext = nextCheckpoint
    ? Math.max(0, Math.round(nextCheckpoint.z - telemetry.distance))
    : 0;

  // Bind pointer down/up/leave cleanly so mouse AND multi-touch work reliably
  const bindHold = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      onControlPress(key, true);
    },
    onPointerUp: () => onControlPress(key, false),
    onPointerCancel: () => onControlPress(key, false),
    onLostPointerCapture: () => onControlPress(key, false),
  });

  const accent = activeCheckpoint?.accent || "#a78bfa";

  return (
    <div
      className="cockpit-overlay"
      style={{ "--cockpit-accent": accent }}
      aria-label="First-person car cockpit HUD"
    >
      {/* Subtle Windshield A-Pillars & Glass Glare Framing */}
      <div className="windshield-frame" aria-hidden="true">
        <div className="a-pillar left" />
        <div className="a-pillar right" />
        <div className="windshield-top-tint" />
      </div>

      {/* Top Cockpit Bar: Brand + Sound | Rear-View Mirror | Controls & GPS */}
      <header className="cockpit-topbar">
        <div className="hud-cluster left">
          <div className="brand-pill">
            <span className="brand-monogram">RB</span>
            <div>
              <strong>RAJ&apos;S JOURNEY</strong>
              <small>3D CAREER SIMULATOR</small>
            </div>
          </div>

          <button
            type="button"
            className={`hud-icon-btn ${soundEnabled ? "active" : ""}`}
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Turn sound off" : "Turn sound on"}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>{soundEnabled ? "SOUND ON" : "SOUND OFF"}</span>
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${gpsOpen ? "active" : ""}`}
            onClick={() => setGpsOpen((v) => !v)}
            aria-expanded={gpsOpen}
          >
            <Compass size={15} />
            <span>GPS STOPS ({visitedStopIds.length}/10)</span>
          </button>
        </div>

        {/* Center Automotive Rear-View Mirror showing receding road & previous stop */}
        <div className="rearview-mirror" aria-label="Rear-view mirror">
          <div className="rearview-mirror-glass">
            <div
              className="mirror-road-lines"
              style={{
                animationPlayState: telemetry.speedKmh > 3 ? "running" : "paused",
                animationDuration: `${Math.max(0.18, 1.4 - telemetry.speedKmh * 0.008)}s`,
              }}
            />
            <div className="mirror-hud">
              <span className="mirror-tag">REAR MIRROR</span>
              <strong>
                {prevCheckpoint
                  ? `PAST: STOP ${prevCheckpoint.stopNum} · ${prevCheckpoint.label}`
                  : "ORIGIN HIGHWAY BEHIND"}
              </strong>
            </div>
          </div>
        </div>

        <div className="hud-cluster right">
          <span className="mode-pill">
            {isFallback2D ? "2D SAFE ENGINE" : "WEBGL 3D"}
          </span>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={onOpenResume}
            aria-label="Open Resume Preview"
          >
            <FileText size={15} />
            <span className="hide-sm">RESUME</span>
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${controlsHelpOpen ? "active" : ""}`}
            onClick={() => setControlsHelpOpen((v) => !v)}
            aria-label="Toggle keyboard and touch controls help"
          >
            <HelpCircle size={15} />
            <span className="hide-sm">CONTROLS</span>
          </button>
        </div>
      </header>

      {/* Expandable 10-Stop GPS Route Drawer */}
      <AnimatePresence>
        {gpsOpen && (
          <motion.div
            className="gps-drawer"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.97 }}
            transition={{ duration: 0.22 }}
          >
            <div className="gps-drawer-head">
              <strong>ROUTE I-28 · SELECT CHECKPOINT TO AUTO-DRIVE</strong>
              <button
                type="button"
                className="gps-close"
                onClick={() => setGpsOpen(false)}
              >
                Close
              </button>
            </div>
            <div className="gps-grid">
              {CHECKPOINTS.map((cp) => {
                const isCurrent = activeCheckpoint?.id === cp.id;
                const isVisited = visitedStopIds.includes(cp.id);
                return (
                  <button
                    key={cp.id}
                    type="button"
                    className={`gps-stop-card ${isCurrent ? "current" : ""} ${
                      isVisited ? "visited" : ""
                    }`}
                    style={{ "--stop-c": cp.accent }}
                    onClick={() => {
                      setGpsOpen(false);
                      onCruiseToStop(cp.id);
                    }}
                  >
                    <span className="gps-stop-num">STOP {cp.stopNum}</span>
                    <strong>{cp.label}</strong>
                    <small>{cp.title}</small>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard & Controls Legend Popover */}
      <AnimatePresence>
        {controlsHelpOpen && (
          <motion.div
            className="controls-help-card"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="controls-help-row">
              <span>W / ↑</span>
              <strong>Accelerate Forward</strong>
            </div>
            <div className="controls-help-row">
              <span>S / ↓ / Space</span>
              <strong>Brake &amp; Stop</strong>
            </div>
            <div className="controls-help-row">
              <span>A / D or ← / →</span>
              <strong>Steer Left &amp; Right</strong>
            </div>
            <div className="controls-help-row">
              <span>R</span>
              <strong>Reverse to Previous Stop</strong>
            </div>
            <div className="controls-help-row">
              <span>Enter</span>
              <strong>Explore Current Stop</strong>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Windshield Center Arrival Card when Parked / Stopped at Checkpoint */}
      <AnimatePresence>
        {arrivedCheckpoint && (
          <motion.div
            key={arrivedCheckpoint.id}
            className="windshield-arrival-banner"
            style={{ "--stop-c": arrivedCheckpoint.accent }}
            initial={{ opacity: 0, y: 18, scale: 0.94, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -14, scale: 0.95, filter: "blur(4px)" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="arrival-badge-row">
              <span className="arrival-dot" />
              <span>
                CHECKPOINT {arrivedCheckpoint.stopNum} / 10 · {arrivedCheckpoint.label}
              </span>
            </div>

            <h1 className="arrival-headline">{arrivedCheckpoint.title}</h1>
            <p className="arrival-subline">{arrivedCheckpoint.subtitle}</p>

            {arrivedCheckpoint.id === "projects" && (
              <div className="arrival-city-tip">
                Tip: Look outside your windshield at the 3D Towers or explore full city details below.
              </div>
            )}

            <div className="arrival-actions">
              <button
                type="button"
                className="explore-dest-btn"
                onClick={() => onExploreDestination(arrivedCheckpoint.id)}
              >
                <MapPin size={15} />
                <span>EXPLORE DESTINATION</span>
                <ChevronRight size={15} />
              </button>

              {nextCheckpoint && (
                <button
                  type="button"
                  className="continue-road-btn"
                  onClick={() => onCruiseToStop(nextCheckpoint.id)}
                >
                  <Navigation size={14} />
                  <span>Drive to Stop {nextCheckpoint.stopNum}</span>
                </button>
              )}

              <button
                type="button"
                className="dismiss-arrival-btn"
                onClick={onDismissArrival}
                aria-label="Hide checkpoint popup and drive freely"
              >
                Drive Manually (W / Gas)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Realistic First-Person Dashboard + Steering Wheel + Controls */}
      <footer className="cockpit-dashboard">
        {/* Left: Touch Steer Pad + Reverse Toggle */}
        <div className="dash-controls-left">
          <div className="steer-btn-pair">
            <button
              type="button"
              className={`cockpit-touch-btn ${controlsState.left ? "pressed" : ""}`}
              aria-label="Steer Left"
              {...bindHold("left")}
            >
              <ArrowLeft size={18} />
              <span>LEFT</span>
            </button>

            <button
              type="button"
              className={`cockpit-touch-btn ${controlsState.right ? "pressed" : ""}`}
              aria-label="Steer Right"
              {...bindHold("right")}
            >
              <span>RIGHT</span>
              <ArrowRight size={18} />
            </button>
          </div>

          <button
            type="button"
            className={`cockpit-touch-btn reverse-btn ${controlsState.reverse ? "pressed" : ""}`}
            aria-label="Hold to Reverse to Previous Checkpoint"
            {...bindHold("reverse")}
          >
            <RotateCcw size={15} />
            <span>REV (R)</span>
          </button>
        </div>

        {/* Center: Instrument Binnacle (RPM | GT Steering Wheel + Radar | Speedometer) */}
        <div className="dash-binnacle">
          <AnalogGauge
            label="RPM ×1000"
            valueText={(telemetry.rpmNorm * 8).toFixed(1)}
            subText={`GEAR ${telemetry.gear}`}
            ratio={telemetry.rpmNorm}
            accent={accent}
          />

          <div className="wheel-hub-column">
            {/* Compact Dash Nav Display above Steering Wheel */}
            <div className="dash-infotainment-strip">
              <div className="dash-nav-route">
                <span>
                  {autoPilotTargetId
                    ? `AUTO-DRIVING → STOP ${
                        CHECKPOINTS.find((c) => c.id === autoPilotTargetId)?.stopNum || ""
                      }`
                    : nextCheckpoint
                    ? `NEXT: STOP ${nextCheckpoint.stopNum} · ${nextCheckpoint.label}`
                    : "TERMINUS REACHED · STOP 10"}
                </span>
                <strong>
                  {nextCheckpoint ? `${distToNext}m` : `${kmDriven}/${kmTotal} KM`}
                </strong>
              </div>
              <div className="dash-track-bar">
                <div
                  className="dash-track-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(3, (telemetry.distance / ROAD_TOTAL_DISTANCE) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Interactive Rotating GT Steering Wheel */}
            <div
              className="steering-wheel-wrap"
              style={{
                transform: `rotate(${steerWheelDeg.toFixed(1)}deg)`,
              }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 180 120" className="steering-wheel-svg">
                {/* Outer Leather Rim */}
                <path
                  d="M 22 108 A 74 74 0 1 1 158 108"
                  fill="none"
                  stroke="#181822"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <path
                  d="M 22 108 A 74 74 0 1 1 158 108"
                  fill="none"
                  stroke="rgba(255,255,255,0.13)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                {/* Top 12-o'clock Racing Centering Marker */}
                <rect x="86" y="4" width="8" height="15" rx="2" fill={accent} />

                {/* Brushed Aluminum Inner Spokes */}
                <path
                  d="M 28 74 L 68 78 L 112 78 L 152 74"
                  fill="none"
                  stroke="#3f3f4e"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 90 80 L 90 118"
                  stroke="#272734"
                  strokeWidth="16"
                  strokeLinecap="round"
                />

                {/* Central Hub Airbag + Glowing RB Emblem */}
                <circle cx="90" cy="80" r="24" fill="#101018" stroke={accent} strokeWidth="2" />
                <text
                  x="90"
                  y="85"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="13"
                  fontWeight="800"
                  letterSpacing="1.5"
                >
                  RB
                </text>
              </svg>
            </div>
          </div>

          <AnalogGauge
            label="SPEED"
            valueText={String(Math.round(telemetry.speedKmh)).padStart(3, "0")}
            subText={`KM/H · ${kmDriven} KM`}
            ratio={telemetry.speedKmh / 160}
            accent={accent}
            redlineStart={0.92}
          />
        </div>

        {/* Right: Assisted Next-Stop Pill + Brake & Throttle Pedals */}
        <div className="dash-controls-right">
          {nextCheckpoint && (
            <button
              type="button"
              className="assisted-cruise-btn"
              onClick={() => onCruiseToStop(nextCheckpoint.id)}
              title="Auto-cruise smoothly to next checkpoint"
            >
              <Navigation size={13} />
              <span>NEXT: {nextCheckpoint.stopNum}</span>
            </button>
          )}

          <div className="pedal-cluster">
            <button
              type="button"
              className={`pedal-btn brake ${controlsState.brake ? "pressed" : ""}`}
              aria-label="Brake pedal"
              {...bindHold("brake")}
            >
              <span className="pedal-grooves" aria-hidden="true" />
              <strong>BRAKE</strong>
              <small>S / SPACE</small>
            </button>

            <button
              type="button"
              className={`pedal-btn gas ${controlsState.gas ? "pressed" : ""}`}
              aria-label="Accelerate pedal"
              {...bindHold("gas")}
            >
              <span className="pedal-grooves" aria-hidden="true" />
              <strong>GAS</strong>
              <small>W / ↑</small>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
