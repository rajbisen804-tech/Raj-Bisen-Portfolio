import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDriveStore } from "../store/useDriveStore";

interface SculptedRoadsterProps {
  carGroupRef: React.RefObject<THREE.Group | null>;
  inCockpit: boolean;
  speedKmh: number;
  rawSpeed: number;
  steerAngle: number;
  gear: string;
  rpmNorm: number;
  activeStopText: string;
  leftBlink: boolean;
  rightBlink: boolean;
}

/**
 * 20-Inch Sports Sedan Multi-Spoke Forged Alloy + Curved Radial Tire Profile (LatheGeometry)
 */
function SportsWheel({
  position,
  steerY = 0,
  spinRef,
  tireGeo,
}: {
  position: [number, number, number];
  steerY?: number;
  spinRef: React.MutableRefObject<number>;
  tireGeo: THREE.LatheGeometry;
}) {
  const spinGrp = useRef<THREE.Group>(null);
  useFrame(() => {
    if (spinGrp.current) {
      spinGrp.current.rotation.x = spinRef.current;
    }
  });

  const spokes = [0, 1, 2, 3, 4];

  return (
    <group position={position} rotation={[0, steerY, 0]}>
      <group ref={spinGrp}>
        {/* Curved Shoulder Low-Profile Radial Tire (R = 0.37) */}
        <mesh geometry={tireGeo} rotation={[0, 0, Math.PI / 2]} castShadow>
          <meshStandardMaterial color="#15181f" roughness={0.82} metalness={0.08} />
        </mesh>

        {/* Brushed Gunmetal Alloy Rim Barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.265, 0.265, 0.26, 26]} />
          <meshStandardMaterial color="#1e2430" metalness={0.86} roughness={0.22} />
        </mesh>

        {/* Split-10 Machined Silver Spokes */}
        {spokes.map((idx) => (
          <React.Fragment key={idx}>
            <mesh rotation={[(idx * Math.PI * 2) / 5 + 0.14, 0, 0]}>
              <boxGeometry args={[0.272, 0.46, 0.028]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh rotation={[(idx * Math.PI * 2) / 5 - 0.14, 0, 0]}>
              <boxGeometry args={[0.272, 0.46, 0.028]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Vented Brake Rotor + Performance Red Caliper Accent */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.19, 0.19, 0.2, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.34} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, 0.285, 16]} />
          <meshStandardMaterial color="#dc2626" metalness={0.55} roughness={0.28} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Modern Pearl Glacier White Sports Sedan (+Z forward nose)
 * Aerodynamic fastback proportions (4.8m x 1.94m), curved haunch fenders,
 * smoked panoramic roof greenhouse, matrix LED headlamps, full-width rear LED lightbar,
 * radial LatheGeometry wheels with red calipers, natural pitch/roll suspension physics,
 * and toggleable luxury RHD Cockpit interior.
 */
export default function SculptedRoadster({
  carGroupRef,
  inCockpit,
  speedKmh,
  rawSpeed,
  steerAngle,
  gear,
  rpmNorm,
  activeStopText,
  leftBlink,
  rightBlink,
}: SculptedRoadsterProps) {
  const atmosphere = useDriveStore((s) => s.atmosphere);
  const isNight = atmosphere === "night";

  const chassisRef = useRef<THREE.Group>(null);
  const wheelSpinRef = useRef(0);
  const prevSpeedRef = useRef(rawSpeed);
  const pitchRef = useRef(0);
  const rollRef = useRef(0);
  const steerWheelRef = useRef<THREE.Group>(null);
  const lastPaintRef = useRef(0);

  // Curved Sports Sedan Coachwork + Radial Tire Lathe Profile
  const { bodyGeo, hoodGeo, cabinGeo, fenderGeo, tireGeo } = useMemo(() => {
    const profilePts = [
      new THREE.Vector2(-2.22, 0.24),
      new THREE.Vector2(-2.36, 0.46),
      new THREE.Vector2(-2.28, 0.88),
      new THREE.Vector2(-1.74, 0.96),
      new THREE.Vector2(-0.74, 1.32),
      new THREE.Vector2(0.32, 1.34),
      new THREE.Vector2(0.86, 0.92),
      new THREE.Vector2(2.04, 0.74),
      new THREE.Vector2(2.4, 0.5),
      new THREE.Vector2(2.42, 0.24),
      new THREE.Vector2(1.94, 0.19),
      new THREE.Vector2(-1.94, 0.19),
    ];

    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(profilePts[0].x, profilePts[0].y);
    bodyShape.splineThru(profilePts.slice(1));
    bodyShape.closePath();

    const bGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.82,
      curveSegments: 28,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.09,
    });
    bGeo.translate(0, 0, -1.82 / 2);
    bGeo.rotateY(-Math.PI / 2);

    // Tapered Smoked Panoramic Glasshouse
    const cShape = new THREE.Shape();
    cShape.moveTo(-1.66, 0.9);
    cShape.splineThru([
      new THREE.Vector2(-0.72, 1.34),
      new THREE.Vector2(0.3, 1.35),
      new THREE.Vector2(0.85, 0.9),
    ]);
    cShape.closePath();

    const cGeo = new THREE.ExtrudeGeometry(cShape, {
      depth: 1.54,
      curveSegments: 24,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.055,
    });
    cGeo.translate(0, 0, -1.54 / 2);
    cGeo.rotateY(-Math.PI / 2);

    // Separate Sculpted Front Hood for RHD Cockpit View
    const hShape = new THREE.Shape();
    hShape.moveTo(0.68, 0.34);
    hShape.splineThru([
      new THREE.Vector2(0.84, 0.9),
      new THREE.Vector2(2.02, 0.73),
      new THREE.Vector2(2.38, 0.5),
      new THREE.Vector2(2.36, 0.34),
    ]);
    hShape.closePath();

    const hGeo = new THREE.ExtrudeGeometry(hShape, {
      depth: 1.78,
      curveSegments: 24,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.06,
    });
    hGeo.translate(0, 0, -1.78 / 2);
    hGeo.rotateY(-Math.PI / 2);

    // Sculpted Fender Haunch Accent
    const fShape = new THREE.Shape();
    fShape.absarc(0, 0, 0.48, 0, Math.PI, false);
    const fGeo = new THREE.ExtrudeGeometry(fShape, {
      depth: 0.14,
      curveSegments: 20,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.025,
      bevelThickness: 0.025,
    });
    fGeo.translate(0, 0, -0.07);
    fGeo.rotateY(Math.PI / 2);

    // Curved Radial Tyre Lathe Profile
    const lathePts = [
      new THREE.Vector2(0.24, -0.135),
      new THREE.Vector2(0.32, -0.135),
      new THREE.Vector2(0.365, -0.105),
      new THREE.Vector2(0.37, 0.0),
      new THREE.Vector2(0.365, 0.105),
      new THREE.Vector2(0.32, 0.135),
      new THREE.Vector2(0.24, 0.135),
    ];
    const tGeo = new THREE.LatheGeometry(lathePts, 32);

    return { bodyGeo: bGeo, hoodGeo: hGeo, cabinGeo: cGeo, fenderGeo: fGeo, tireGeo: tGeo };
  }, []);

  const { gaugeCanvas, gaugeTex, navCanvas, navTex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 180;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;

    const nc = document.createElement("canvas");
    nc.width = 384;
    nc.height = 192;
    const nt = new THREE.CanvasTexture(nc);
    nt.colorSpace = THREE.SRGBColorSpace;

    return { gaugeCanvas: c, gaugeTex: t, navCanvas: nc, navTex: nt };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      hoodGeo.dispose();
      cabinGeo.dispose();
      fenderGeo.dispose();
      tireGeo.dispose();
      gaugeTex.dispose();
      navTex.dispose();
    };
  }, [bodyGeo, hoodGeo, cabinGeo, fenderGeo, tireGeo, gaugeTex, navTex]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    wheelSpinRef.current += (rawSpeed * dt) / 0.37;

    // Natural Suspension Pitch (Squat on Accel, Nose-Dive on Brake) & Cornering Roll
    const accel = (rawSpeed - prevSpeedRef.current) / Math.max(0.008, dt);
    prevSpeedRef.current = rawSpeed;

    const targetPitch = Math.max(-0.026, Math.min(0.024, -accel * 0.00055));
    const speedFactor = Math.min(1, Math.abs(rawSpeed) / 14);
    const targetRoll = steerAngle * 0.032 * speedFactor;

    pitchRef.current += (targetPitch - pitchRef.current) * Math.min(1, dt * 8);
    rollRef.current += (targetRoll - rollRef.current) * Math.min(1, dt * 7);

    if (chassisRef.current) {
      const roadMicroHeave =
        Math.abs(rawSpeed) > 0.5
          ? Math.sin(state.clock.elapsedTime * 11) * 0.004 * speedFactor
          : 0;
      chassisRef.current.rotation.x = pitchRef.current;
      chassisRef.current.rotation.z = rollRef.current;
      chassisRef.current.position.y = roadMicroHeave;
    }

    if (steerWheelRef.current) {
      steerWheelRef.current.rotation.z = -steerAngle * 1.15;
    }

    if (!inCockpit) return;
    const now = performance.now();
    if (now - lastPaintRef.current < 65) return;
    lastPaintRef.current = now;

    // 1. Virtual Cockpit Cluster
    const ctx = gaugeCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#080b12";
      ctx.fillRect(0, 0, 512, 180);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 504, 172);

      const drawGauge = (cx: number, pct: number, label: string, val: string, col: string) => {
        ctx.beginPath();
        ctx.arc(cx, 94, 58, Math.PI * 0.78, Math.PI * 2.22);
        ctx.strokeStyle = "#1c2230";
        ctx.lineWidth = 8;
        ctx.stroke();

        const end = Math.PI * 0.78 + Math.max(0.04, Math.min(1, pct)) * (Math.PI * 1.44);
        ctx.beginPath();
        ctx.arc(cx, 94, 58, Math.PI * 0.78, end);
        ctx.strokeStyle = col;
        ctx.lineWidth = 8;
        ctx.stroke();

        const nx = cx + Math.cos(end) * 44;
        const ny = 94 + Math.sin(end) * 44;
        ctx.beginPath();
        ctx.moveTo(cx, 94);
        ctx.lineTo(nx, ny);
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 25px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(val, cx, 118);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 11px Inter, sans-serif";
        ctx.fillText(label, cx, 66);
      };

      drawGauge(124, rpmNorm, "RPM x1K", (rpmNorm * 8).toFixed(1), "#38bdf8");
      drawGauge(388, speedKmh / 160, "KM/H", String(Math.round(speedKmh)), "#f59e0b");

      ctx.fillStyle = "#c084fc";
      ctx.font = "800 36px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(gear, 256, 94);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 10px Inter, sans-serif";
      ctx.fillText("GT SEDAN", 256, 122);

      gaugeTex.needsUpdate = true;
    }

    // 2. Center Telemetry Screen
    const nCtx = navCanvas.getContext("2d");
    if (nCtx) {
      nCtx.fillStyle = "#090c14";
      nCtx.fillRect(0, 0, 384, 192);
      nCtx.strokeStyle = "#a855f7";
      nCtx.lineWidth = 3;
      nCtx.strokeRect(4, 4, 376, 184);

      nCtx.fillStyle = "#c084fc";
      nCtx.font = "700 15px Inter, sans-serif";
      nCtx.fillText("CAREER TELEMETRY // NH", 20, 34);

      nCtx.fillStyle = "#ffffff";
      nCtx.font = "700 25px Inter, sans-serif";
      nCtx.fillText(activeStopText, 20, 88);

      nCtx.fillStyle = "#94a3b8";
      nCtx.font = "600 15px Inter, sans-serif";
      nCtx.fillText("RAJ BISEN · CAREER JOURNEY", 20, 144);
      navTex.needsUpdate = true;
    }
  });

  const frontSteerRad = steerAngle * 0.34;

  return (
    <group ref={carGroupRef}>
      <group ref={chassisRef}>
        {!inCockpit ? (
          <group>
            {/* Pearl Ceramic White Sculpted Sports Sedan Coachwork */}
            <mesh geometry={bodyGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                color="#f1f5f9"
                metalness={0.34}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.04}
                envMapIntensity={1.5}
              />
            </mesh>

            {/* Muscular Wide Front & Rear Fender Haunches */}
            {[
              [-0.86, 0.42, 1.4],
              [0.86, 0.42, 1.4],
              [-0.86, 0.42, -1.4],
              [0.86, 0.42, -1.4],
            ].map(([fx, fy, fz], fi) => (
              <mesh
                key={`haunch-${fi}`}
                geometry={fenderGeo}
                position={[fx, fy, fz]}
                castShadow
              >
                <meshPhysicalMaterial
                  color="#f1f5f9"
                  metalness={0.34}
                  roughness={0.12}
                  clearcoat={1}
                />
              </mesh>
            ))}

            {/* Smoked Panoramic Glass Roof & Cabin */}
            <mesh geometry={cabinGeo} castShadow>
              <meshPhysicalMaterial
                color="#0b111c"
                metalness={0.28}
                roughness={0.05}
                clearcoat={1}
                envMapIntensity={1.4}
              />
            </mesh>

            {/* Carbon Front Aero Splitter, Side Skirts & Rear Diffuser + Quad Exhausts */}
            <mesh position={[0, 0.2, 2.42]}>
              <boxGeometry args={[1.9, 0.055, 0.18]} />
              <meshStandardMaterial color="#11151d" roughness={0.42} metalness={0.45} />
            </mesh>
            <mesh position={[-0.95, 0.22, 0]}>
              <boxGeometry args={[0.07, 0.07, 2.24]} />
              <meshStandardMaterial color="#11151d" roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[0.95, 0.22, 0]}>
              <boxGeometry args={[0.07, 0.07, 2.24]} />
              <meshStandardMaterial color="#11151d" roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.24, -2.38]}>
              <boxGeometry args={[1.76, 0.14, 0.16]} />
              <meshStandardMaterial color="#11151d" roughness={0.48} metalness={0.4} />
            </mesh>
            {[-0.64, -0.52, 0.52, 0.64].map((ex, ei) => (
              <mesh key={`ex-${ei}`} position={[ex, 0.24, -2.47]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.08, 12]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
              </mesh>
            ))}

            {/* Subtle Body-Color Rear Lip Spoiler */}
            <mesh position={[0, 0.99, -2.2]} castShadow>
              <boxGeometry args={[1.64, 0.04, 0.18]} />
              <meshPhysicalMaterial color="#11151d" roughness={0.35} metalness={0.55} />
            </mesh>

            {/* Recessed Front Sports Intake Grille (+Z) */}
            <mesh position={[0, 0.42, 2.45]}>
              <boxGeometry args={[1.18, 0.24, 0.05]} />
              <meshStandardMaterial color="#0b0e14" roughness={0.75} metalness={0.25} />
            </mesh>

            {/* Detailed Matrix LED Headlamps with L-DRL Signatures (+Z) */}
            {[-0.72, 0.72].map((hx, idx) => (
              <group key={`hl-${idx}`} position={[hx, 0.58, 2.4]}>
                <mesh>
                  <boxGeometry args={[0.38, 0.1, 0.08]} />
                  <meshStandardMaterial color="#0b0f17" roughness={0.25} metalness={0.5} />
                </mesh>
                <mesh position={[0, -0.028, 0.042]}>
                  <boxGeometry args={[0.35, 0.022, 0.02]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh position={[-0.08, 0.01, 0.04]}>
                  <sphereGeometry args={[0.032, 10, 10]} />
                  <meshBasicMaterial color="#fef9c3" />
                </mesh>
                <mesh position={[0.08, 0.01, 0.04]}>
                  <sphereGeometry args={[0.032, 10, 10]} />
                  <meshBasicMaterial color="#fef9c3" />
                </mesh>
              </group>
            ))}

            {/* Sculpted Full-Width LED Rear Lightbar + Sequential Blinkers (-Z) */}
            <mesh position={[0, 0.76, -2.4]}>
              <boxGeometry args={[1.76, 0.055, 0.06]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
            <mesh position={[-0.78, 0.76, -2.39]}>
              <boxGeometry args={[0.26, 0.09, 0.08]} />
              <meshBasicMaterial color={rightBlink ? "#f59e0b" : "#dc2626"} />
            </mesh>
            <mesh position={[0.78, 0.76, -2.39]}>
              <boxGeometry args={[0.26, 0.09, 0.08]} />
              <meshBasicMaterial color={leftBlink ? "#f59e0b" : "#dc2626"} />
            </mesh>

            {/* Aerodynamic Pearl White Side Mirrors */}
            <mesh position={[-1.04, 1.0, 0.56]}>
              <boxGeometry args={[0.22, 0.09, 0.12]} />
              <meshPhysicalMaterial color="#f1f5f9" metalness={0.34} roughness={0.14} clearcoat={1} />
            </mesh>
            <mesh position={[1.04, 1.0, 0.56]}>
              <boxGeometry args={[0.22, 0.09, 0.12]} />
              <meshPhysicalMaterial color="#f1f5f9" metalness={0.34} roughness={0.14} clearcoat={1} />
            </mesh>
          </group>
        ) : (
          /* LUXURY RHD SPORTS SEDAN COCKPIT (-0.38 X Driver) */
          <group>
            <pointLight
              position={[0, 1.25, 0.25]}
              color={isNight ? "#bae6fd" : "#fff7ed"}
              intensity={isNight ? 1.8 : 2.1}
              distance={4.5}
            />

            {/* Low Sculpted Pearl White Hood visible through Windshield */}
            <mesh geometry={hoodGeo}>
              <meshPhysicalMaterial
                color="#f1f5f9"
                metalness={0.34}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.04}
                envMapIntensity={1.5}
              />
            </mesh>

            {/* Soft-Touch Sculpted Dashboard & Subtle Ambient Accent Line */}
            <mesh position={[0, 0.78, 0.68]}>
              <boxGeometry args={[1.82, 0.24, 0.5]} />
              <meshStandardMaterial color="#141822" roughness={0.68} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.89, 0.44]}>
              <boxGeometry args={[1.76, 0.015, 0.024]} />
              <meshBasicMaterial color="#a855f7" />
            </mesh>

            {/* Binnacle Hood & Center Console Spine */}
            <mesh position={[-0.38, 0.91, 0.58]}>
              <boxGeometry args={[0.56, 0.19, 0.26]} />
              <meshStandardMaterial color="#0e121a" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.58, 0.14]}>
              <boxGeometry args={[0.26, 0.24, 1.05]} />
              <meshStandardMaterial color="#10141d" roughness={0.75} />
            </mesh>

            {/* Live 12.3" Virtual Cockpit & 10" Telemetry Screen */}
            <mesh position={[-0.38, 0.88, 0.45]} rotation={[0.08, Math.PI, 0]}>
              <planeGeometry args={[0.5, 0.16]} />
              <meshBasicMaterial map={gaugeTex} />
            </mesh>
            <mesh position={[0.08, 0.86, 0.47]} rotation={[0.1, Math.PI - 0.14, 0]}>
              <planeGeometry args={[0.36, 0.17]} />
              <meshBasicMaterial map={navTex} />
            </mesh>

            {/* Flat-Bottom GT Sport Steering Wheel + Alloy Shift Paddles */}
            <group
              ref={steerWheelRef}
              position={[-0.38, 0.84, 0.28]}
              rotation={[-0.24, 0, 0]}
            >
              <mesh>
                <torusGeometry args={[0.16, 0.022, 14, 36]} />
                <meshStandardMaterial color="#171b24" roughness={0.42} metalness={0.22} />
              </mesh>
              <mesh position={[0, 0.16, 0]}>
                <boxGeometry args={[0.022, 0.044, 0.048]} />
                <meshBasicMaterial color="#a855f7" />
              </mesh>
              <mesh>
                <boxGeometry args={[0.29, 0.036, 0.018]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
              </mesh>
              <mesh position={[0, -0.072, 0]}>
                <boxGeometry args={[0.038, 0.14, 0.018]} />
                <meshStandardMaterial color="#64748b" metalness={0.82} />
              </mesh>
              <mesh position={[-0.1, 0.02, 0.025]}>
                <boxGeometry args={[0.035, 0.08, 0.01]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
              </mesh>
              <mesh position={[0.1, 0.02, 0.025]}>
                <boxGeometry args={[0.035, 0.08, 0.01]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.052, 0.052, 0.03, 18]} />
                <meshStandardMaterial color="#0d1016" />
              </mesh>
            </group>

            {/* Swept A-Pillars & Mirrors */}
            <mesh position={[-0.86, 1.18, 0.56]} rotation={[-0.56, 0, -0.14]}>
              <boxGeometry args={[0.06, 0.82, 0.07]} />
              <meshStandardMaterial color="#0e121a" />
            </mesh>
            <mesh position={[0.86, 1.18, 0.56]} rotation={[-0.56, 0, 0.14]}>
              <boxGeometry args={[0.06, 0.82, 0.07]} />
              <meshStandardMaterial color="#0e121a" />
            </mesh>
            <mesh position={[0, 1.44, 0.24]}>
              <boxGeometry args={[1.64, 0.06, 0.18]} />
              <meshStandardMaterial color="#0c1018" />
            </mesh>
            <group position={[-1.04, 1.0, 0.56]}>
              <mesh>
                <boxGeometry args={[0.22, 0.09, 0.1]} />
                <meshPhysicalMaterial color="#f1f5f9" metalness={0.34} roughness={0.14} />
              </mesh>
              <mesh position={[0, 0, -0.055]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.18, 0.07]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
              </mesh>
              <mesh position={[-0.07, 0, 0.055]}>
                <boxGeometry args={[0.07, 0.022, 0.02]} />
                <meshBasicMaterial color={rightBlink ? "#f59e0b" : "#451a03"} />
              </mesh>
            </group>
            <group position={[1.04, 1.0, 0.56]}>
              <mesh>
                <boxGeometry args={[0.22, 0.09, 0.1]} />
                <meshPhysicalMaterial color="#f1f5f9" metalness={0.34} roughness={0.14} />
              </mesh>
              <mesh position={[0, 0, -0.055]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.18, 0.07]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
              </mesh>
              <mesh position={[0.07, 0, 0.055]}>
                <boxGeometry args={[0.07, 0.022, 0.02]} />
                <meshBasicMaterial color={leftBlink ? "#f59e0b" : "#451a03"} />
              </mesh>
            </group>
          </group>
        )}

        {/* Active Headlight Beam Throw & Volumetric Cones */}
        <pointLight
          position={[0, 0.9, 4.4]}
          color="#fff9e2"
          intensity={isNight ? 11.5 : 1.1}
          distance={isNight ? 62 : 16}
          decay={1.25}
        />
        {[-0.7, 0.7].map((hx, idx) => (
          <mesh
            key={`beam-${idx}`}
            position={[hx, 0.65, 6.2]}
            rotation={[-Math.PI / 2 - 0.03, 0, 0]}
          >
            <coneGeometry args={[1.3, 8.6, 18, 1, true]} />
            <meshBasicMaterial
              color="#fef9c3"
              transparent
              opacity={isNight ? 0.085 : 0.016}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Four 20-Inch Sports Wheels Planted Cleanly on Road Surface (y = 0.37) */}
      <SportsWheel
        position={[-0.92, 0.37, 1.4]}
        steerY={frontSteerRad}
        spinRef={wheelSpinRef}
        tireGeo={tireGeo}
      />
      <SportsWheel
        position={[0.92, 0.37, 1.4]}
        steerY={frontSteerRad}
        spinRef={wheelSpinRef}
        tireGeo={tireGeo}
      />
      <SportsWheel position={[-0.92, 0.37, -1.4]} spinRef={wheelSpinRef} tireGeo={tireGeo} />
      <SportsWheel position={[0.92, 0.37, -1.4]} spinRef={wheelSpinRef} tireGeo={tireGeo} />
    </group>
  );
}
