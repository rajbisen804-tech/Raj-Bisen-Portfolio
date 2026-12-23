import React from "react";

/**
 * Hero-grade SVG GT Sports Cruiser positioned along the highway spline.
 * Renders dynamic headlights, braking tail-light flare, underglow, and arrival pulse.
 */
export default function CruiserVehicle({
  pose,
  accentColor = "#e5af28",
  isDriving = false,
  isBraking = false,
  justArrived = false,
}) {
  return (
    <g transform={`translate(${pose.x.toFixed(1)}, ${pose.y.toFixed(1)}) rotate(${pose.angle.toFixed(1)})`}>
      {/* Expanding Bay Arrival Pulse */}
      {justArrived && (
        <circle
          cx="0"
          cy="0"
          r="34"
          fill="none"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeOpacity="0.65"
        />
      )}

      {/* Underglow matched to active road zone */}
      <ellipse
        cx="0"
        cy="0"
        rx={isDriving ? 34 : 26}
        ry="15"
        fill={accentColor}
        opacity={isDriving ? 0.34 : 0.22}
      />

      {/* Speed slipstream streaks while cruising */}
      {isDriving && (
        <g opacity="0.72" stroke={accentColor} strokeLinecap="round">
          <line x1="-30" y1="-9" x2="-54" y2="-9" strokeWidth="1.5" />
          <line x1="-34" y1="0" x2="-64" y2="0" strokeWidth="2" />
          <line x1="-30" y1="9" x2="-50" y2="9" strokeWidth="1.5" />
        </g>
      )}

      {/* Volumetric Dual Headlight Cones */}
      <polygon
        points="26,-9 148,-36 148,36 26,9"
        fill="url(#carBeamGrad)"
        opacity={isDriving ? 0.96 : 0.72}
      />

      {/* Braking Red Tail-Light Bloom */}
      <ellipse
        cx="-30"
        cy="-7"
        rx={isBraking ? 11 : 4}
        ry={isBraking ? 6 : 2.5}
        fill="#ff2e4d"
        opacity={isBraking ? 0.85 : 0.45}
      />
      <ellipse
        cx="-30"
        cy="7"
        rx={isBraking ? 11 : 4}
        ry={isBraking ? 6 : 2.5}
        fill="#ff2e4d"
        opacity={isBraking ? 0.85 : 0.45}
      />

      {/* Ground Contact Shadow */}
      <rect x="-29" y="-14.5" width="58" height="29" rx="11" fill="rgba(0,0,0,0.68)" />

      {/* Four Tire Arches */}
      <rect x="-21" y="-14" width="12" height="4" rx="1.5" fill="#09090d" />
      <rect x="9" y="-14" width="12" height="4" rx="1.5" fill="#09090d" />
      <rect x="-21" y="10" width="12" height="4" rx="1.5" fill="#09090d" />
      <rect x="9" y="10" width="12" height="4" rx="1.5" fill="#09090d" />

      {/* Aerodynamic Coupe Chassis */}
      <rect
        x="-26"
        y="-12"
        width="53"
        height="24"
        rx="8.5"
        fill="#f8fafc"
        stroke={accentColor}
        strokeWidth="1.9"
      />

      {/* Hood Accent Stripe */}
      <line x1="7" y1="0" x2="24" y2="0" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" />

      {/* Side Mirrors */}
      <rect x="4" y="-14.5" width="4.5" height="3" rx="1" fill="#e2e8f0" />
      <rect x="4" y="11.5" width="4.5" height="3" rx="1" fill="#e2e8f0" />

      {/* Panoramic Tinted Glass Canopy */}
      <rect x="-15" y="-8.5" width="24" height="17" rx="5.5" fill="#0f172a" />
      <polygon points="4,-7 12,-5.5 12,5.5 4,7" fill="#38bdf8" opacity="0.45" />
      <polygon points="-13,-7 -7,-7 -7,7 -13,7" fill="#1e293b" />

      {/* Front LED Headlights & Tail Bar */}
      <circle cx="24" cy="-7" r="2.3" fill="#fef08a" />
      <circle cx="24" cy="7" r="2.3" fill="#fef08a" />
      <rect
        x="-26.5"
        y="-8.5"
        width="2.6"
        height="17"
        rx="1"
        fill={isBraking ? "#ff4d6d" : "#f43f5e"}
      />
    </g>
  );
}

/**
 * Matching sleek vector GT Cruiser for mobile vertical route progression.
 */
export function MiniCruiserSvg({ color = "#e5af28" }) {
  return (
    <svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true">
      <rect x="1" y="2" width="22" height="12" rx="4.5" fill="#f8fafc" stroke={color} strokeWidth="1.4" />
      <rect x="6" y="4" width="10" height="8" rx="2.5" fill="#0f172a" />
      <circle cx="21" cy="5" r="1.4" fill="#fde68a" />
      <circle cx="21" cy="11" r="1.4" fill="#fde68a" />
      <rect x="1" y="4" width="1.8" height="8" rx="0.8" fill="#fb7185" />
    </svg>
  );
}
