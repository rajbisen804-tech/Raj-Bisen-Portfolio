import React, { useRef } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Megaphone, RotateCcw } from "lucide-react";
import { simAudio } from "../../game/SimAudio";
import { useDriveStore, type ControlsInput } from "../../store/useDriveStore";

export default function SimulatorControls() {
  const wheelRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);

  const controls = useDriveStore((s) => s.controls);
  const telemetry = useDriveStore((s) => s.telemetry);
  const indicators = useDriveStore((s) => s.indicators);
  const hornActive = useDriveStore((s) => s.hornActive);
  const soundMuted = useDriveStore((s) => s.soundMuted);

  const beginDrive = useDriveStore((s) => s.beginDrive);
  const setControl = useDriveStore((s) => s.setControl);
  const setAnalogSteer = useDriveStore((s) => s.setAnalogSteer);
  const toggleIndicator = useDriveStore((s) => s.toggleIndicator);
  const setHornActive = useDriveStore((s) => s.setHornActive);
  const toggleSoundMuted = useDriveStore((s) => s.toggleSoundMuted);

  const bindBtn = (key: keyof ControlsInput) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      beginDrive();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setControl(key, true);
    },
    onPointerUp: () => setControl(key, false),
    onPointerLeave: () => setControl(key, false),
    onPointerCancel: () => setControl(key, false),
  });

  const handleWheelDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    beginDrive();
    draggingRef.current = true;
    startXRef.current = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateSteer(e);
  };

  const updateSteer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !wheelRef.current) return;
    const rect = wheelRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const val =
      dist > 16
        ? Math.max(-1, Math.min(1, ((Math.atan2(dx, -dy) * 180) / Math.PI) / 95))
        : Math.max(-1, Math.min(1, (e.clientX - startXRef.current) / 65));
    setAnalogSteer(val);
  };

  const handleWheelUp = () => {
    draggingRef.current = false;
    setAnalogSteer(null);
  };

  const handleHornDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (soundMuted) {
      toggleSoundMuted();
      simAudio.setEnabled(true);
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setHornActive(true);
    simAudio.setHorn(true);
  };

  const handleHornUp = () => {
    setHornActive(false);
    simAudio.setHorn(false);
  };

  return (
    <div className="sim-bottom-pads" aria-label="Simulator steering and pedals">
      <div className="sim-wheel-cluster">
        <div
          ref={wheelRef}
          className="sim-wheel-disc"
          style={{ transform: `rotate(${(telemetry.steerAngle * 112).toFixed(1)}deg)` }}
          onPointerDown={handleWheelDown}
          onPointerMove={updateSteer}
          onPointerUp={handleWheelUp}
          onPointerCancel={handleWheelUp}
          role="slider"
          aria-label="Drag steering wheel"
          aria-valuemin={-100}
          aria-valuemax={100}
          aria-valuenow={Math.round(telemetry.steerAngle * 100)}
        >
          <svg viewBox="0 0 180 180" aria-hidden="true">
            <circle cx="90" cy="90" r="76" fill="none" stroke="#11151d" strokeWidth="22" />
            <circle cx="90" cy="90" r="86" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" />
            <circle cx="90" cy="90" r="65" fill="none" stroke="rgba(245,158,11,0.5)" strokeWidth="2" />
            <rect x="85" y="4" width="10" height="20" rx="3" fill="#f59e0b" />
            <path d="M 22 86 L 68 90 L 112 90 L 158 86" stroke="#475569" strokeWidth="15" strokeLinecap="round" />
            <path d="M 90 92 L 90 162" stroke="#334155" strokeWidth="17" strokeLinecap="round" />
            <circle cx="90" cy="90" r="28" fill="#0d1017" stroke="#f59e0b" strokeWidth="2.4" />
            <text x="90" y="96" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="800">
              THAR
            </text>
          </svg>
        </div>

        <div className="sim-signal-rack">
          <button
            type="button"
            className={`glass-sq-btn ${indicators === "left" || indicators === "hazard" ? "amber" : ""}`}
            onClick={() => toggleIndicator("left")}
            aria-label="Left Turn Signal"
          >
            <ArrowLeft size={14} />
          </button>
          <button
            type="button"
            className={`glass-sq-btn ${indicators === "hazard" ? "amber" : ""}`}
            onClick={() => toggleIndicator("hazard")}
            aria-label="Hazard Lights"
          >
            <AlertTriangle size={14} />
          </button>
          <button
            type="button"
            className={`glass-sq-btn ${indicators === "right" || indicators === "hazard" ? "amber" : ""}`}
            onClick={() => toggleIndicator("right")}
            aria-label="Right Turn Signal"
          >
            <ArrowRight size={14} />
          </button>
          <button
            type="button"
            className={`glass-sq-btn ${hornActive ? "amber" : ""}`}
            onPointerDown={handleHornDown}
            onPointerUp={handleHornUp}
            onPointerCancel={handleHornUp}
            onLostPointerCapture={handleHornUp}
            aria-label="Horn (H)"
          >
            <Megaphone size={14} />
          </button>
        </div>
      </div>

      <div className="sim-pedal-rack">
        <button
          type="button"
          className={`metal-pedal ${controls.reverse ? "pressed rev" : ""}`}
          aria-label="Reverse (R)"
          {...bindBtn("reverse")}
        >
          <RotateCcw size={14} />
          <span>REVERSE</span>
        </button>

        <button
          type="button"
          className={`metal-pedal ${controls.down ? "pressed brake" : ""}`}
          aria-label="Brake (Space / S)"
          {...bindBtn("down")}
        >
          <strong>BRAKE</strong>
          <small>SPACE</small>
        </button>

        <button
          type="button"
          className={`metal-pedal tall ${controls.up ? "pressed gas" : ""}`}
          aria-label="Accelerate (W / Up Arrow)"
          {...bindBtn("up")}
        >
          <strong>ACCELERATE</strong>
          <small>W / ↑</small>
        </button>
      </div>
    </div>
  );
}
