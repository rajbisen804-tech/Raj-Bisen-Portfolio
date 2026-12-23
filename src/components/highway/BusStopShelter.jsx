import React from "react";
import { Check, ChevronRight } from "lucide-react";
import { HIGHWAY_VIEWBOX } from "./highwayConfig";

/**
 * Designer Futuristic Glass Bus-Stop Shelter & Station Sign anchored to each highway bend.
 */
export default function BusStopShelter({
  stop,
  point,
  isActive,
  isVisited,
  onSelect,
  onFocusPreview,
}) {
  const Icon = stop.Icon;
  const leftPct = (point.roadX / HIGHWAY_VIEWBOX.width) * 100;
  const topPct = (point.roadY / HIGHWAY_VIEWBOX.height) * 100;

  return (
    <button
      type="button"
      className={`highway-stop-sign ${stop.labelSide} edge-${stop.alignEdge || "center"} ${
        isActive ? "active" : ""
      } ${isVisited ? "visited" : ""}`}
      style={{
        left: `${leftPct}%`,
        top: `${topPct}%`,
        "--stop-accent": stop.color,
        "--stop-glow": stop.glowRgba,
      }}
      onClick={() => onSelect(stop.id)}
      onMouseEnter={() => onFocusPreview?.(stop.id)}
      aria-label={`Drive to Stop ${stop.number}: ${stop.shortTitle}`}
    >
      {/* Illuminated Connector Mast to Curb Apron */}
      <span className="stop-stem" aria-hidden="true">
        <span className="stop-stem-pulse" />
      </span>

      {/* Architectural Bus-Stop Canopy Emblem + Frosted Destination Card */}
      <div className="bus-shelter-assembly">
        {/* Mini Cantilever Glass Bus-Stop Canopy Roof */}
        <div className="shelter-canopy" aria-hidden="true">
          <span className="shelter-canopy-roof" />
          <span className="shelter-beacon-code">
            {stop.exitCode} · KM {String(stop.km).padStart(3, "0")}
          </span>
        </div>

        {/* Interactive Station Card */}
        <div className="stop-card-pill">
          <span
            className="stop-icon-badge"
            style={{
              background: isActive ? stop.color : "rgba(255,255,255,0.08)",
              color: isActive ? "#08080c" : stop.color,
              boxShadow: isActive ? `0 0 18px ${stop.glowRgba}` : "none",
            }}
          >
            {isVisited && !isActive ? (
              <Check size={13} strokeWidth={2.6} />
            ) : (
              <Icon size={13} strokeWidth={2.2} />
            )}
          </span>

          <div className="stop-card-text">
            <div className="stop-meta-line">
              <span className="stop-num-tag">STOP {stop.number}</span>
              <span
                className={`stop-status-tag ${isActive ? "parked" : isVisited ? "done" : ""}`}
              >
                {isActive ? "PARKED" : isVisited ? "VISITED" : "OPEN"}
              </span>
            </div>

            <strong className="stop-title-row">
              <span>{stop.shortTitle}</span>
              <ChevronRight size={13} className="stop-chevron" aria-hidden="true" />
            </strong>

            <span className="stop-action-hint">{stop.subtitle}</span>

            {/* Highlight Chips (visible on active or hover!) */}
            <div className="stop-chips-row">
              {stop.highlights.map((chip) => (
                <span key={chip} className="stop-chip">
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
