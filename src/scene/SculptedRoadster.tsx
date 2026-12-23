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
 * 18-inch Mahindra Thar 4x4 All-Terrain Wheel with Deep Tread & 5-Spoke Machined Alloy
 */
function TharAllTerrainWheel({
  position,
  steerY = 0,
  spinRef,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  steerY?: number;
  spinRef?: React.MutableRefObject<number>;
  rotation?: [number, number, number];
}) {
  const spinGrp = useRef<THREE.Group>(null);
  useFrame(() => {
    if (spinGrp.current && spinRef) {
      spinGrp.current.rotation.x = spinRef.current;
    }
  });

  const spokes = [0, 1, 2, 3, 4];
  const lugs = [0, 1, 2, 3, 4];

  return (
    <group position={position} rotation={[rotation[0], rotation[1] + steerY, rotation[2]]}>
      <group ref={spinGrp}>
        {/* Deep-Tread All-Terrain Off-Road Tire (Radius 0.48) */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.34, 30]} />
          <meshStandardMaterial color="#15171d" roughness={0.88} metalness={0.06} />
        </mesh>
        {/* Rugged Tire Shoulder Blocks */}
        <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.14, 0, 0]}>
          <torusGeometry args={[0.43, 0.045, 8, 28]} />
          <meshStandardMaterial color="#1c1f26" roughness={0.9} metalness={0.05} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.14, 0, 0]}>
          <torusGeometry args={[0.43, 0.045, 8, 28]} />
          <meshStandardMaterial color="#1c1f26" roughness={0.9} metalness={0.05} />
        </mesh>
        {/* Gunmetal Alloy Inner Dish */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.31, 0.31, 0.345, 24]} />
          <meshStandardMaterial color="#232832" metalness={0.82} roughness={0.26} />
        </mesh>
        {/* 5-Spoke Machined Silver Thar Alloy */}
        {spokes.map((idx) => (
          <mesh key={idx} rotation={[(idx * Math.PI * 2) / 5, 0, 0]}>
            <boxGeometry args={[0.355, 0.56, 0.065]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
        {/* Dual-Sided Center Hub Cap + Red/Amber 4x4 Ring */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.365, 16]} />
          <meshStandardMaterial color="#181b22" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 0.372, 16]} />
          <meshStandardMaterial color="#dc2626" metalness={0.55} roughness={0.32} />
        </mesh>
        {lugs.map((idx) => (
          <mesh
            key={`lug-${idx}`}
            position={[
              0,
              Math.cos((idx * Math.PI * 2) / 5) * 0.075,
              Math.sin((idx * Math.PI * 2) / 5) * 0.075,
            ]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.011, 0.011, 0.37, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Pearl Glacier White Mahindra Thar 4x4 (+Z forward nose)
 * Iconic boxy off-roader silhouette with 7-slot grille, round halo LED headlights,
 * flared matte charcoal fenders, hardtop roof contrast, tailgate full-size spare wheel,
 * high-clearance all-terrain tires, and authentic RHD Thar 4x4 command cockpit.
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
  const wheelSpinRef = useRef(0);
  const steerWheelRef = useRef<THREE.Group>(null);
  const lastPaintRef = useRef(0);

  // Sculpted Muscular 3-Door Mahindra Thar Tub & Bonnet Profiles (+X_2d -> +Z nose)
  const { lowerBodyGeo, hoodGeo } = useMemo(() => {
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-1.92, 0.48);
    bodyShape.lineTo(1.92, 0.48);
    bodyShape.lineTo(1.94, 1.18);
    bodyShape.quadraticCurveTo(1.88, 1.28, 1.65, 1.3);
    bodyShape.lineTo(0.66, 1.34);
    bodyShape.lineTo(-1.86, 1.32);
    bodyShape.quadraticCurveTo(-1.94, 1.28, -1.94, 1.14);
    bodyShape.closePath();

    const bGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.68,
      curveSegments: 16,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.055,
    });
    bGeo.translate(0, 0, -1.68 / 2);
    bGeo.rotateY(-Math.PI / 2);

    // Muscular Chamfered Thar Clamshell Bonnet for Exterior & Cockpit Hood View
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(0.62, 0.62);
    hoodShape.lineTo(1.92, 0.62);
    hoodShape.lineTo(1.94, 1.18);
    hoodShape.quadraticCurveTo(1.88, 1.29, 1.62, 1.31);
    hoodShape.lineTo(0.62, 1.35);
    hoodShape.closePath();

    const hGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 1.62,
      curveSegments: 14,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.05,
    });
    hGeo.translate(0, 0, -1.62 / 2);
    hGeo.rotateY(-Math.PI / 2);

    return { lowerBodyGeo: bGeo, hoodGeo: hGeo };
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
      lowerBodyGeo.dispose();
      hoodGeo.dispose();
      gaugeTex.dispose();
      navTex.dispose();
    };
  }, [lowerBodyGeo, hoodGeo, gaugeTex, navTex]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    wheelSpinRef.current += (rawSpeed * dt) / 0.48;
    if (steerWheelRef.current) {
      steerWheelRef.current.rotation.z = -steerAngle * 1.15;
    }

    if (!inCockpit) return;
    const now = performance.now();
    if (now - lastPaintRef.current < 65) return;
    lastPaintRef.current = now;

    // 1. Twin-Pod Analog + Digital MID Off-Road Cluster
    const ctx = gaugeCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#080b12";
      ctx.fillRect(0, 0, 512, 180);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 504, 172);

      const drawPod = (cx: number, pct: number, label: string, val: string, col: string) => {
        ctx.beginPath();
        ctx.arc(cx, 94, 58, Math.PI * 0.78, Math.PI * 2.22);
        ctx.strokeStyle = "#1d2433";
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
        ctx.strokeStyle = "#ef4444";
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

      drawPod(124, rpmNorm, "RPM x1K", (rpmNorm * 7).toFixed(1), "#38bdf8");
      drawPod(388, speedKmh / 160, "KM/H", String(Math.round(speedKmh)), "#f59e0b");

      ctx.fillStyle = "#f59e0b";
      ctx.font = "800 36px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(gear, 256, 94);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.fillText("THAR 4X4", 256, 122);

      gaugeTex.needsUpdate = true;
    }

    // 2. Center Adventure 7" Infotainment Touch Display
    const nCtx = navCanvas.getContext("2d");
    if (nCtx) {
      nCtx.fillStyle = "#090d14";
      nCtx.fillRect(0, 0, 384, 192);
      nCtx.strokeStyle = "#f59e0b";
      nCtx.lineWidth = 3;
      nCtx.strokeRect(4, 4, 376, 184);

      nCtx.fillStyle = "#f59e0b";
      nCtx.font = "700 15px Inter, sans-serif";
      nCtx.fillText("4X4-H ADVENTURE // NH-28", 20, 34);

      nCtx.fillStyle = "#ffffff";
      nCtx.font = "700 26px Inter, sans-serif";
      nCtx.fillText(activeStopText, 20, 88);

      nCtx.fillStyle = "#94a3b8";
      nCtx.font = "600 15px Inter, sans-serif";
      nCtx.fillText("RAJ BISEN · CAREER JOURNEY", 20, 144);
      navTex.needsUpdate = true;
    }
  });

  const frontSteerRad = steerAngle * 0.34;
  const grilleSlots = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <group ref={carGroupRef}>
      {!inCockpit ? (
        <group>
          {/* Main Pearl Glacier White Sculpted Thar Lower Tub & Bonnet */}
          <mesh geometry={lowerBodyGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#f3f5f9"
              metalness={0.28}
              roughness={0.13}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={1.4}
            />
          </mesh>

          {/* Muscular Raised Bonnet Power-Dome (White Pearl) */}
          <mesh position={[0, 1.37, 1.28]} castShadow>
            <boxGeometry args={[1.04, 0.07, 1.08]} />
            <meshPhysicalMaterial
              color="#f3f5f9"
              metalness={0.28}
              roughness={0.13}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={1.4}
            />
          </mesh>

          {/* External Black Hood Latches on Front Clamshell Corners */}
          <mesh position={[-0.86, 1.25, 1.72]}>
            <boxGeometry args={[0.05, 0.14, 0.06]} />
            <meshStandardMaterial color="#14171d" roughness={0.65} />
          </mesh>
          <mesh position={[0.86, 1.25, 1.72]}>
            <boxGeometry args={[0.05, 0.14, 0.06]} />
            <meshStandardMaterial color="#14171d" roughness={0.65} />
          </mesh>

          {/* Hardtop Upper Cabin Structure + Pearl White A/B Pillars & Matte Charcoal Hardtop */}
          {/* White Windshield Frame & A-Pillars */}
          <mesh position={[-0.78, 1.62, 0.58]} rotation={[-0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.12, 0.64, 0.12]} />
            <meshPhysicalMaterial color="#f3f5f9" metalness={0.28} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh position={[0.78, 1.62, 0.58]} rotation={[-0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.12, 0.64, 0.12]} />
            <meshPhysicalMaterial color="#f3f5f9" metalness={0.28} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh position={[0, 1.9, 0.5]} castShadow>
            <boxGeometry args={[1.68, 0.1, 0.14]} />
            <meshPhysicalMaterial color="#f3f5f9" metalness={0.28} roughness={0.14} clearcoat={1} />
          </mesh>

          {/* Front Smoked Windshield Glass */}
          <mesh position={[0, 1.6, 0.59]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[1.44, 0.54, 0.03]} />
            <meshPhysicalMaterial color="#0b1018" metalness={0.25} roughness={0.05} clearcoat={1} />
          </mesh>

          {/* Twin Matte-Black Contrast Hardtop Box + Roof Caps */}
          <mesh position={[0, 1.6, -0.74]} castShadow>
            <boxGeometry args={[1.66, 0.56, 2.38]} />
            <meshStandardMaterial color="#191d25" roughness={0.76} metalness={0.12} />
          </mesh>
          <mesh position={[0, 1.91, -0.72]} castShadow>
            <boxGeometry args={[1.7, 0.08, 2.48]} />
            <meshStandardMaterial color="#151820" roughness={0.72} metalness={0.15} />
          </mesh>

          {/* Pearl White Door Frames / B-Pillar Accent + Smoked Door Windows */}
          <mesh position={[-0.84, 1.6, -0.18]}>
            <boxGeometry args={[0.04, 0.56, 0.14]} />
            <meshPhysicalMaterial color="#f3f5f9" metalness={0.28} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh position={[0.84, 1.6, -0.18]}>
            <boxGeometry args={[0.04, 0.56, 0.14]} />
            <meshPhysicalMaterial color="#f3f5f9" metalness={0.28} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh position={[-0.84, 1.6, 0.18]}>
            <boxGeometry args={[0.03, 0.44, 0.58]} />
            <meshPhysicalMaterial color="#0a0f18" metalness={0.25} roughness={0.05} clearcoat={1} />
          </mesh>
          <mesh position={[0.84, 1.6, 0.18]}>
            <boxGeometry args={[0.03, 0.44, 0.58]} />
            <meshPhysicalMaterial color="#0a0f18" metalness={0.25} roughness={0.05} clearcoat={1} />
          </mesh>
          {/* Rear Quarter Side Smoked Windows */}
          <mesh position={[-0.84, 1.6, -1.04]}>
            <boxGeometry args={[0.03, 0.42, 1.24]} />
            <meshPhysicalMaterial color="#0a0f18" metalness={0.25} roughness={0.05} clearcoat={1} />
          </mesh>
          <mesh position={[0.84, 1.6, -1.04]}>
            <boxGeometry args={[0.03, 0.42, 1.24]} />
            <meshPhysicalMaterial color="#0a0f18" metalness={0.25} roughness={0.05} clearcoat={1} />
          </mesh>

          {/* Iconic 7-Slot Front Grille & Dual Round Halo LED Headlights (+Z) */}
          <mesh position={[0, 1.0, 1.96]}>
            <boxGeometry args={[1.64, 0.48, 0.08]} />
            <meshStandardMaterial color="#181b22" roughness={0.68} metalness={0.18} />
          </mesh>
          {grilleSlots.map((slotIdx) => (
            <mesh key={slotIdx} position={[slotIdx * 0.125, 1.0, 2.002]}>
              <boxGeometry args={[0.068, 0.34, 0.03]} />
              <meshStandardMaterial color="#080a0f" roughness={0.9} metalness={0.08} />
            </mesh>
          ))}
          {[-0.64, 0.64].map((hx, idx) => (
            <group key={`lamp-${idx}`} position={[hx, 1.0, 1.99]}>
              <mesh>
                <boxGeometry args={[0.26, 0.26, 0.05]} />
                <meshStandardMaterial color="#11141b" roughness={0.5} metalness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0.028]}>
                <torusGeometry args={[0.095, 0.013, 12, 26]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.062, 0.062, 0.02, 20]} />
                <meshBasicMaterial color="#fef9c3" />
              </mesh>
            </group>
          ))}

          {/* Heavy-Duty Matte Black Front & Rear Bumpers + Silver Skid Accent */}
          <mesh position={[0, 0.46, 2.06]} castShadow>
            <boxGeometry args={[2.04, 0.24, 0.34]} />
            <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.14} />
          </mesh>
          <mesh position={[0, 0.38, 2.13]}>
            <boxGeometry args={[1.08, 0.16, 0.24]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.3} />
          </mesh>
          {/* Front Bumper Fog Lamps */}
          <mesh position={[-0.78, 0.48, 2.235]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.02, 16]} />
            <meshBasicMaterial color="#fde68a" />
          </mesh>
          <mesh position={[0.78, 0.48, 2.235]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.02, 16]} />
            <meshBasicMaterial color="#fde68a" />
          </mesh>

          <mesh position={[0, 0.46, -2.02]} castShadow>
            <boxGeometry args={[2.04, 0.24, 0.3]} />
            <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.14} />
          </mesh>

          {/* Chassis Underbody Sump Frame */}
          <mesh position={[0, 0.38, 0.02]}>
            <boxGeometry args={[1.46, 0.14, 3.64]} />
            <meshStandardMaterial color="#0b0d12" roughness={0.9} />
          </mesh>

          {/* Signature Trapezoidal Flared Matte Black Fender Flares */}
          {[-0.96, 0.96].map((fx, fi) => (
            <React.Fragment key={`fender-${fi}`}>
              {/* Front Flare + Side Blinker */}
              <mesh position={[fx, 1.04, 1.38]} castShadow>
                <boxGeometry args={[0.32, 0.09, 0.94]} />
                <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.12} />
              </mesh>
              <mesh position={[fx, 0.84, 1.83]} rotation={[0.52, 0, 0]}>
                <boxGeometry args={[0.31, 0.36, 0.08]} />
                <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.12} />
              </mesh>
              <mesh position={[fx, 0.84, 0.93]} rotation={[-0.52, 0, 0]}>
                <boxGeometry args={[0.31, 0.36, 0.08]} />
                <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.12} />
              </mesh>
              <mesh position={[fx + (fx < 0 ? -0.15 : 0.15), 1.04, 1.15]}>
                <boxGeometry args={[0.04, 0.04, 0.1]} />
                <meshBasicMaterial
                  color={(fx < 0 ? rightBlink : leftBlink) ? "#f59e0b" : "#92400e"}
                />
              </mesh>

              {/* Rear Flare */}
              <mesh position={[fx, 1.04, -1.32]} castShadow>
                <boxGeometry args={[0.32, 0.09, 0.94]} />
                <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.12} />
              </mesh>
              <mesh position={[fx, 0.84, -0.87]} rotation={[0.52, 0, 0]}>
                <boxGeometry args={[0.31, 0.36, 0.08]} />
                <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.12} />
              </mesh>
              <mesh position={[fx, 0.84, -1.77]} rotation={[-0.52, 0, 0]}>
                <boxGeometry args={[0.31, 0.36, 0.08]} />
                <meshStandardMaterial color="#171a21" roughness={0.78} metalness={0.12} />
              </mesh>

              {/* Side Running Board Footstep */}
              <mesh position={[fx * 0.98, 0.42, 0.03]}>
                <boxGeometry args={[0.24, 0.06, 1.66]} />
                <meshStandardMaterial color="#171a21" roughness={0.8} metalness={0.2} />
              </mesh>
            </React.Fragment>
          ))}

          {/* Rugged Exterior Hinges, Door Handles & Wing Mirrors */}
          <mesh position={[-1.0, 1.38, 0.44]}>
            <boxGeometry args={[0.24, 0.16, 0.12]} />
            <meshPhysicalMaterial color="#191d25" roughness={0.5} metalness={0.2} />
          </mesh>
          <mesh position={[1.0, 1.38, 0.44]}>
            <boxGeometry args={[0.24, 0.16, 0.12]} />
            <meshPhysicalMaterial color="#191d25" roughness={0.5} metalness={0.2} />
          </mesh>

          {/* Rectangular Rear LED Tail Lamps (-Z) */}
          <mesh position={[-0.78, 0.92, -1.98]}>
            <boxGeometry args={[0.18, 0.3, 0.07]} />
            <meshBasicMaterial color={rightBlink ? "#f59e0b" : "#ef4444"} />
          </mesh>
          <mesh position={[0.78, 0.92, -1.98]}>
            <boxGeometry args={[0.18, 0.3, 0.07]} />
            <meshBasicMaterial color={leftBlink ? "#f59e0b" : "#ef4444"} />
          </mesh>

          {/* Iconic Full-Size Tailgate-Mounted Spare Tire + Carrier */}
          <mesh position={[0, 1.12, -1.98]}>
            <boxGeometry args={[0.26, 0.26, 0.18]} />
            <meshStandardMaterial color="#14171d" roughness={0.75} />
          </mesh>
          <TharAllTerrainWheel
            position={[0, 1.12, -2.18]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </group>
      ) : (
        /* RIGHT-HAND DRIVE MAHINDRA THAR 4X4 COMMAND COCKPIT (-0.40 X Driver) */
        <group>
          {/* Soft Cabin Dome Fill Light so Dashboard, Grab Handle & Hood stay crisp */}
          <pointLight
            position={[0, 1.56, 0.24]}
            color={isNight ? "#bae6fd" : "#fff7ed"}
            intensity={isNight ? 1.8 : 2.2}
            distance={4.8}
          />
          {/* Pearl White Sculpted Thar Clamshell Bonnet visible ahead through Windshield */}
          <mesh geometry={hoodGeo} castShadow>
            <meshPhysicalMaterial
              color="#f3f5f9"
              metalness={0.28}
              roughness={0.13}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={1.4}
            />
          </mesh>
          <mesh position={[0, 1.37, 1.28]}>
            <boxGeometry args={[1.04, 0.07, 1.08]} />
            <meshPhysicalMaterial
              color="#f3f5f9"
              metalness={0.28}
              roughness={0.13}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={1.4}
            />
          </mesh>
          {/* Front Fender Tops & Corner Hood Latches visible from Driver Seat */}
          <mesh position={[-0.95, 1.04, 1.38]}>
            <boxGeometry args={[0.32, 0.09, 0.94]} />
            <meshStandardMaterial color="#171a21" roughness={0.78} />
          </mesh>
          <mesh position={[0.95, 1.04, 1.38]}>
            <boxGeometry args={[0.32, 0.09, 0.94]} />
            <meshStandardMaterial color="#171a21" roughness={0.78} />
          </mesh>
          <mesh position={[-0.86, 1.26, 1.72]}>
            <boxGeometry args={[0.05, 0.14, 0.06]} />
            <meshStandardMaterial color="#14171d" roughness={0.65} />
          </mesh>
          <mesh position={[0.86, 1.26, 1.72]}>
            <boxGeometry args={[0.05, 0.14, 0.06]} />
            <meshStandardMaterial color="#14171d" roughness={0.65} />
          </mesh>
          {/* Twin Windshield Wipers resting on Cowl */}
          <mesh position={[-0.3, 1.38, 0.68]} rotation={[0.05, 0, -0.06]}>
            <boxGeometry args={[0.52, 0.018, 0.022]} />
            <meshStandardMaterial color="#0b0d12" roughness={0.6} />
          </mesh>
          <mesh position={[0.32, 1.38, 0.68]} rotation={[0.05, 0, -0.06]}>
            <boxGeometry args={[0.52, 0.018, 0.022]} />
            <meshStandardMaterial color="#0b0d12" roughness={0.6} />
          </mesh>

          {/* Rugged Dark Off-Road Dashboard + Passenger "THAR" Grab Bar (+0.42 X) */}
          <mesh position={[0, 1.04, 0.54]}>
            <boxGeometry args={[1.68, 0.34, 0.44]} />
            <meshStandardMaterial color="#12151d" roughness={0.75} metalness={0.14} />
          </mesh>
          <mesh position={[0.42, 1.13, 0.3]}>
            <boxGeometry args={[0.38, 0.045, 0.045]} />
            <meshStandardMaterial color="#272c38" metalness={0.45} roughness={0.4} />
          </mesh>
          {/* Circular AC Vents */}
          {[-0.68, -0.14, 0.28, 0.68].map((vx, i) => (
            <mesh key={`vent-${i}`} position={[vx, 1.11, 0.32]}>
              <torusGeometry args={[0.044, 0.008, 10, 20]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
            </mesh>
          ))}

          {/* Raised Gauge Binnacle Hood (-0.40 X) + Center Transfer/Gear Spine */}
          <mesh position={[-0.4, 1.21, 0.47]}>
            <boxGeometry args={[0.56, 0.21, 0.24]} />
            <meshStandardMaterial color="#0d1017" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.8, 0.16]}>
            <boxGeometry args={[0.28, 0.28, 0.96]} />
            <meshStandardMaterial color="#0e1118" roughness={0.78} />
          </mesh>

          {/* Live Twin-Pod Thar Off-Road Cluster (-0.40 X) */}
          <mesh position={[-0.4, 1.19, 0.34]} rotation={[0.08, Math.PI, 0]}>
            <planeGeometry args={[0.48, 0.16]} />
            <meshBasicMaterial map={gaugeTex} />
          </mesh>

          {/* Center 7" Adventure Touch Infotainment Screen (+0.05 X) */}
          <mesh position={[0.05, 1.14, 0.33]} rotation={[0.08, Math.PI - 0.12, 0]}>
            <planeGeometry args={[0.32, 0.16]} />
            <meshBasicMaterial map={navTex} />
          </mesh>

          {/* Thar Chunky 3-Spoke Steering Wheel (-0.40 X) */}
          <group
            ref={steerWheelRef}
            position={[-0.4, 1.13, 0.19]}
            rotation={[-0.24, 0, 0]}
          >
            <mesh>
              <torusGeometry args={[0.165, 0.024, 14, 36]} />
              <meshStandardMaterial color="#171a22" roughness={0.48} metalness={0.18} />
            </mesh>
            <mesh position={[0, 0.165, 0]}>
              <boxGeometry args={[0.022, 0.044, 0.05]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>
            <mesh>
              <boxGeometry args={[0.3, 0.04, 0.02]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.075, 0]}>
              <boxGeometry args={[0.042, 0.14, 0.02]} />
              <meshStandardMaterial color="#64748b" metalness={0.78} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.054, 0.054, 0.032, 18]} />
              <meshStandardMaterial color="#101319" />
            </mesh>
          </group>

          {/* Upright Pearl White Interior A-Pillars + Black Roof Header */}
          <mesh position={[-0.78, 1.56, 0.54]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.08, 0.72, 0.08]} />
            <meshStandardMaterial color="#13161e" />
          </mesh>
          <mesh position={[0.78, 1.56, 0.54]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.08, 0.72, 0.08]} />
            <meshStandardMaterial color="#13161e" />
          </mesh>
          <mesh position={[0, 1.88, 0.42]}>
            <boxGeometry args={[1.64, 0.09, 0.24]} />
            <meshStandardMaterial color="#0b0e14" />
          </mesh>

          {/* Twin Tall Square Thar ORVM Side Mirrors + Blinkers */}
          <group position={[-0.98, 1.38, 0.44]}>
            <mesh>
              <boxGeometry args={[0.24, 0.16, 0.11]} />
              <meshStandardMaterial color="#191d25" roughness={0.5} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0, -0.058]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.2, 0.12]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
            </mesh>
            <mesh position={[-0.08, 0, 0.06]}>
              <boxGeometry args={[0.06, 0.03, 0.02]} />
              <meshBasicMaterial color={rightBlink ? "#f59e0b" : "#451a03"} />
            </mesh>
          </group>
          <group position={[0.98, 1.38, 0.44]}>
            <mesh>
              <boxGeometry args={[0.24, 0.16, 0.11]} />
              <meshStandardMaterial color="#191d25" roughness={0.5} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0, -0.058]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.2, 0.12]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
            </mesh>
            <mesh position={[0.08, 0, 0.06]}>
              <boxGeometry args={[0.06, 0.03, 0.02]} />
              <meshBasicMaterial color={leftBlink ? "#f59e0b" : "#451a03"} />
            </mesh>
          </group>
        </group>
      )}

      {/* Active Thar 4x4 Headlight Beam Throw & Volumetric Cones */}
      <pointLight
        position={[0, 1.25, 4.6]}
        color="#fff9e2"
        intensity={isNight ? 11.5 : 1.2}
        distance={isNight ? 62 : 16}
        decay={1.25}
      />
      {[-0.64, 0.64].map((hx, idx) => (
        <mesh
          key={`beam-${idx}`}
          position={[hx, 0.92, 6.2]}
          rotation={[-Math.PI / 2 - 0.04, 0, 0]}
        >
          <coneGeometry args={[1.35, 8.6, 18, 1, true]} />
          <meshBasicMaterial
            color="#fef9c3"
            transparent
            opacity={isNight ? 0.085 : 0.018}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Four Chunky 18-Inch All-Terrain Thar 4x4 Wheels (Height y=0.48) */}
      <TharAllTerrainWheel
        position={[-0.96, 0.48, 1.38]}
        steerY={frontSteerRad}
        spinRef={wheelSpinRef}
      />
      <TharAllTerrainWheel
        position={[0.96, 0.48, 1.38]}
        steerY={frontSteerRad}
        spinRef={wheelSpinRef}
      />
      <TharAllTerrainWheel position={[-0.96, 0.48, -1.32]} spinRef={wheelSpinRef} />
      <TharAllTerrainWheel position={[0.96, 0.48, -1.32]} spinRef={wheelSpinRef} />
    </group>
  );
}
