import React from "react";
import { HIGHWAY_STOPS, HIGHWAY_VIEWBOX, MAIN_ROAD_PATH } from "./highwayConfig";

const SKY_STARS = [
  { x: 92, y: 42, r: 1.4, o: 0.75 },
  { x: 185, y: 78, r: 1.1, o: 0.5 },
  { x: 248, y: 34, r: 1.7, o: 0.85 },
  { x: 374, y: 62, r: 1.2, o: 0.58 },
  { x: 465, y: 28, r: 1.5, o: 0.7 },
  { x: 548, y: 88, r: 1.0, o: 0.45 },
  { x: 632, y: 46, r: 1.8, o: 0.9 },
  { x: 742, y: 32, r: 1.2, o: 0.65 },
  { x: 868, y: 72, r: 1.3, o: 0.55 },
  { x: 952, y: 38, r: 1.6, o: 0.82 },
  { x: 1044, y: 64, r: 1.1, o: 0.5 },
  { x: 1132, y: 26, r: 1.7, o: 0.8 },
  { x: 1228, y: 58, r: 1.3, o: 0.65 },
  { x: 1276, y: 95, r: 1.1, o: 0.45 },
];

export default function HighwayScenery({
  activeZone,
  routeProgress,
  lamps,
  chevrons,
  mileposts,
  stopGeometry,
  activeStopId,
  visitedIds,
  pathRef,
}) {
  const skyTop = activeZone?.skyTop || "#100c20";
  const skyHorizon = activeZone?.skyHorizon || "#251a48";
  const accentColor = activeZone?.color || "#e5af28";

  return (
    <>
      <defs>
        <linearGradient id="highwaySkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="56%" stopColor={skyHorizon} stopOpacity="0.92" />
          <stop offset="100%" stopColor="#09090d" />
        </linearGradient>

        <radialGradient id="horizonSunGlow" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.24" />
          <stop offset="55%" stopColor={accentColor} stopOpacity="0.06" />
          <stop offset="100%" stopColor="#09090d" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="highwayRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="30%" stopColor="#14b8a6" />
          <stop offset="58%" stopColor="#e07a5f" />
          <stop offset="80%" stopColor="#e5af28" />
          <stop offset="100%" stopColor="#fb7185" />
        </linearGradient>

        <linearGradient id="lampBeamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="carBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#fde68a" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>

        <filter id="softRoadGlow" x="-15%" y="-25%" width="130%" height="150%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Atmospheric Twilight Sky & Zone Horizon Glow */}
      <rect
        x="0"
        y="0"
        width={HIGHWAY_VIEWBOX.width}
        height={HIGHWAY_VIEWBOX.height}
        fill="url(#highwaySkyGrad)"
      />
      <ellipse cx="660" cy="245" rx="590" ry="200" fill="url(#horizonSunGlow)" />

      {/* Subtle Starfield */}
      <g aria-hidden="true">
        {SKY_STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#ffffff" opacity={s.o} />
        ))}
      </g>

      {/* Distant Parallax Ridge + Zone Landmarks (AI Spire, Agri Windmills, Innovation Arch, Data Monoliths) */}
      <g aria-hidden="true" opacity="0.58">
        <path
          d="M 0 218 L 115 178 L 220 205 L 330 158 L 455 202 L 580 162 L 705 196 L 835 148 L 960 194 L 1095 162 L 1220 188 L 1320 168 L 1320 315 L 0 315 Z"
          fill="#0b0b12"
        />
        <path
          d="M 0 250 Q 210 215 415 245 T 825 232 T 1320 248 L 1320 340 L 0 340 Z"
          fill="#0e0e16"
          opacity="0.88"
        />

        {/* Zone 01 Landmark: Neural Signal Relay Spire */}
        <g transform="translate(215, 132)" opacity="0.5">
          <line x1="0" y1="0" x2="0" y2="56" stroke="#8b5cf6" strokeWidth="1.5" />
          <circle cx="0" cy="-2" r="3" fill="#c4b5fd" />
          <circle cx="0" cy="-2" r="8" fill="none" stroke="#8b5cf6" strokeOpacity="0.4" />
        </g>

        {/* Zone 02 Landmark: Precision Agri Turbine & Weather Radar */}
        <g transform="translate(530, 146)" opacity="0.42">
          <line x1="0" y1="0" x2="0" y2="52" stroke="#14b8a6" strokeWidth="1.6" />
          <path d="M 0 0 L -15 -10 M 0 0 L 14 -9 M 0 0 L 1 17" stroke="#5eead4" strokeWidth="1.5" />
        </g>

        {/* Zone 03 Landmark: Skyline Pillars */}
        <g transform="translate(755, 128)" opacity="0.38" fill="#1b1318" stroke="#e07a5f" strokeOpacity="0.4">
          <rect x="0" y="18" width="16" height="44" rx="2" />
          <rect x="22" y="4" width="20" height="58" rx="2" />
          <rect x="48" y="22" width="14" height="40" rx="2" />
        </g>

        {/* Zone 04 Landmark: Server Monolith Rack */}
        <g transform="translate(1035, 135)" opacity="0.42" stroke="#e5af28" strokeOpacity="0.45">
          <rect x="0" y="10" width="14" height="48" fill="#12100b" />
          <line x1="4" y1="20" x2="10" y2="20" />
          <line x1="4" y1="28" x2="10" y2="28" />
          <rect x="20" y="18" width="12" height="40" fill="#12100b" />
        </g>
      </g>

      {/* Highway Exit Gantry Arch at KM 000 Origin */}
      <g transform="translate(46, 266)" aria-hidden="true">
        <line x1="6" y1="22" x2="6" y2="112" stroke="#64748b" strokeWidth="3.5" />
        <line x1="126" y1="22" x2="126" y2="112" stroke="#64748b" strokeWidth="3.5" />
        <line x1="2" y1="24" x2="130" y2="24" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        <rect x="18" y="4" width="96" height="28" rx="5" fill="#064e3b" stroke="#34d399" strokeWidth="1.2" />
        <text
          x="66"
          y="16.5"
          textAnchor="middle"
          fill="#ecfdf5"
          fontSize="7.5"
          fontWeight="800"
          letterSpacing="1.1"
        >
          ROUTE I-28 · KM 000
        </text>
        <text
          x="66"
          y="26.5"
          textAnchor="middle"
          fill="#a7f3d0"
          fontSize="6.5"
          fontWeight="700"
          letterSpacing="0.8"
        >
          EXPEDITION START
        </text>
      </g>

      {/* Road Surface Construction: Embankment -> Guardrails -> Asphalt -> Lane Dashes -> Active Trail */}
      <path
        d={MAIN_ROAD_PATH}
        fill="none"
        stroke="rgba(255, 255, 255, 0.08)"
        strokeWidth="66"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={MAIN_ROAD_PATH}
        fill="none"
        stroke="#08080e"
        strokeWidth="56"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={MAIN_ROAD_PATH}
        fill="none"
        stroke="#151521"
        strokeWidth="44"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Shoulder Edge Reflector Lines */}
      <path
        d={MAIN_ROAD_PATH}
        fill="none"
        stroke="rgba(255, 255, 255, 0.16)"
        strokeWidth="42"
        strokeLinecap="round"
        strokeDasharray="1 30"
      />

      {/* Master Path Reference used for Exact Normal/Tangent Sampling */}
      <path
        ref={pathRef}
        d={MAIN_ROAD_PATH}
        fill="none"
        stroke="rgba(255, 255, 255, 0.24)"
        strokeWidth="2.4"
        strokeDasharray="16 14"
        strokeLinecap="round"
      />

      {/* Illuminated Multi-Zone Progress Beam Behind the Car */}
      <path
        d={MAIN_ROAD_PATH}
        fill="none"
        stroke="url(#highwayRouteGrad)"
        strokeWidth="4.5"
        strokeLinecap="round"
        filter="url(#softRoadGlow)"
        pathLength="1"
        strokeDasharray={`${Math.max(0.03, routeProgress)} 1`}
      />

      {/* Directional Asphalt Chevrons along curves */}
      <g aria-hidden="true">
        {chevrons.map((c, idx) => (
          <g
            key={idx}
            transform={`translate(${c.x.toFixed(1)}, ${c.y.toFixed(1)}) rotate(${c.angleDeg.toFixed(1)})`}
            opacity="0.34"
          >
            <path d="M -5 -6 L 3 0 L -5 6" fill="none" stroke="#f8fafc" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 2 -6 L 10 0 L 2 6" fill="none" stroke="#f8fafc" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* Bus-Stop Pull-Over Concrete Aprons + Glowing Station Bays */}
      {HIGHWAY_STOPS.map((stop) => {
        const geo = stopGeometry[stop.id];
        if (!geo) return null;
        const isActive = activeStopId === stop.id;
        const isVisited = visitedIds.includes(stop.id);
        const bayShiftY = stop.labelSide === "top" ? -34 : 34;

        return (
          <g key={`bay-${stop.id}`}>
            {/* Curved Bus-Bay Asphalt Flare */}
            <g transform={`translate(${geo.roadX.toFixed(1)}, ${geo.roadY.toFixed(1)}) rotate(${geo.angleDeg.toFixed(1)})`}>
              <rect
                x="-30"
                y={bayShiftY > 0 ? 12 : -30}
                width="60"
                height="18"
                rx="8"
                fill="#1b1a29"
                stroke={isActive ? stop.color : "rgba(255,255,255,0.22)"}
                strokeWidth={isActive ? "1.6" : "1"}
                opacity="0.92"
              />
              <line
                x1="-20"
                y1={bayShiftY > 0 ? 22 : -22}
                x2="20"
                y2={bayShiftY > 0 ? 22 : -22}
                stroke={stop.color}
                strokeWidth="2"
                strokeDasharray="6 4"
                opacity={isActive ? 0.95 : 0.45}
              />
            </g>

            {/* Glowing Station Curb Anchor Ring */}
            {isActive && (
              <circle
                cx={geo.roadX}
                cy={geo.roadY}
                r="24"
                fill="none"
                stroke={stop.color}
                strokeWidth="1.8"
                strokeOpacity="0.48"
              />
            )}
            <circle
              cx={geo.roadX}
              cy={geo.roadY}
              r={isActive ? "10" : "7.5"}
              fill="#0b0b12"
              stroke={stop.color}
              strokeWidth={isActive ? "3.2" : isVisited ? "2.4" : "1.8"}
            />
            <circle
              cx={geo.roadX}
              cy={geo.roadY}
              r={isActive ? "4" : "2.5"}
              fill={isActive || isVisited ? "#ffffff" : stop.color}
            />
          </g>
        );
      })}

      {/* Sodium / LED Highway Streetlight Poles Casting Warm Cones */}
      <g aria-hidden="true">
        {lamps.map((lamp, idx) => (
          <g key={`lamp-${idx}`} transform={`translate(${lamp.x.toFixed(1)}, ${lamp.y.toFixed(1)})`}>
            {/* Translucent light beam onto road */}
            <polygon points="-3,-42 22,10 -22,10" fill="url(#lampBeamGrad)" />
            {/* Steel curved mast */}
            <path d="M 0 0 L 0 -44 Q 0 -50 7 -50 L 14 -50" fill="none" stroke="#64748b" strokeWidth="1.8" />
            {/* LED luminaire */}
            <ellipse cx="13" cy="-49" rx="4.5" ry="2" fill="#fef08a" />
          </g>
        ))}
      </g>

      {/* Highway Distance Milepost Signs */}
      <g aria-hidden="true">
        {mileposts.map((m, idx) => (
          <g key={`mile-${idx}`} transform={`translate(${m.x.toFixed(1)}, ${m.y.toFixed(1)})`}>
            <line x1="0" y1="0" x2="0" y2="-16" stroke="#475569" strokeWidth="1.5" />
            <rect
              x="-24"
              y="-34"
              width="48"
              height="18"
              rx="4"
              fill="#0f172a"
              stroke="rgba(148, 163, 184, 0.45)"
              strokeWidth="0.9"
            />
            <text
              x="0"
              y="-22.5"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="7"
              fontWeight="700"
              letterSpacing="0.8"
            >
              {m.km}
            </text>
          </g>
        ))}
      </g>
    </>
  );
}
