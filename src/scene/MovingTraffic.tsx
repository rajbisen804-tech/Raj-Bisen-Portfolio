import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TRACK_LENGTH, sampleTrackAt } from "./trackCurve";

interface TrafficVehicleSpec {
  sInit: number;
  laneOffset: number;
  speed: number;
  bodyColor: string;
}

const TRAFFIC_ROSTER: TrafficVehicleSpec[] = [
  { sInit: 95, laneOffset: -3.2, speed: -17.5, bodyColor: "#cbd5e1" },
  { sInit: 265, laneOffset: -3.2, speed: -19.0, bodyColor: "#334155" },
  { sInit: 465, laneOffset: -3.2, speed: -16.0, bodyColor: "#e2e8f0" },
  { sInit: 685, laneOffset: -3.2, speed: -18.2, bodyColor: "#475569" },
  { sInit: 185, laneOffset: 3.1, speed: 13.0, bodyColor: "#94a3b8" },
  { sInit: 545, laneOffset: 3.1, speed: 14.2, bodyColor: "#1e293b" },
];

export default function MovingTraffic() {
  const groupRefs = useRef<Array<THREE.Group | null>>([]);
  const progressRefs = useRef<number[]>(TRAFFIC_ROSTER.map((v) => v.sInit));

  const { sedanBodyGeo, cabinGeo } = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-2.05, 0.28);
    sh.splineThru([
      new THREE.Vector2(-2.14, 0.64),
      new THREE.Vector2(-1.68, 0.92),
      new THREE.Vector2(-0.68, 1.3),
      new THREE.Vector2(0.32, 1.32),
      new THREE.Vector2(0.86, 0.9),
      new THREE.Vector2(2.02, 0.72),
      new THREE.Vector2(2.16, 0.44),
      new THREE.Vector2(2.08, 0.26),
    ]);
    sh.closePath();

    const bGeo = new THREE.ExtrudeGeometry(sh, {
      depth: 1.76,
      curveSegments: 16,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.07,
    });
    bGeo.translate(0, 0, -1.76 / 2);
    bGeo.rotateY(-Math.PI / 2);

    const cShape = new THREE.Shape();
    cShape.moveTo(-1.58, 0.9);
    cShape.splineThru([
      new THREE.Vector2(-0.66, 1.32),
      new THREE.Vector2(0.28, 1.33),
      new THREE.Vector2(0.84, 0.9),
    ]);
    cShape.closePath();
    const cGeo = new THREE.ExtrudeGeometry(cShape, {
      depth: 1.5,
      curveSegments: 14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.04,
    });
    cGeo.translate(0, 0, -1.5 / 2);
    cGeo.rotateY(-Math.PI / 2);

    return { sedanBodyGeo: bGeo, cabinGeo: cGeo };
  }, []);

  useEffect(() => {
    return () => {
      sedanBodyGeo.dispose();
      cabinGeo.dispose();
    };
  }, [sedanBodyGeo, cabinGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);

    for (let i = 0; i < TRAFFIC_ROSTER.length; i++) {
      const spec = TRAFFIC_ROSTER[i];
      const nextS =
        (((progressRefs.current[i] + spec.speed * dt) % TRACK_LENGTH) +
          TRACK_LENGTH) %
        TRACK_LENGTH;
      progressRefs.current[i] = nextS;

      const meshGrp = groupRefs.current[i];
      if (!meshGrp) continue;

      const samp = sampleTrackAt(nextS, spec.laneOffset);
      meshGrp.position.copy(samp.position);
      meshGrp.rotation.y = samp.headingY + (spec.speed < 0 ? Math.PI : 0);
    }
  });

  return (
    <group>
      {TRAFFIC_ROSTER.map((v, idx) => (
        <group
          key={idx}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
        >
          <mesh geometry={sedanBodyGeo} castShadow>
            <meshPhysicalMaterial
              color={v.bodyColor}
              metalness={0.62}
              roughness={0.18}
              clearcoat={0.9}
            />
          </mesh>

          <mesh geometry={cabinGeo}>
            <meshPhysicalMaterial color="#0b111c" roughness={0.08} metalness={0.4} clearcoat={1} />
          </mesh>

          {[
            [-0.9, 0.35, 1.32],
            [0.9, 0.35, 1.32],
            [-0.9, 0.35, -1.32],
            [0.9, 0.35, -1.32],
          ].map(([wx, wy, wz], wIdx) => (
            <mesh key={wIdx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.35, 0.35, 0.24, 16]} />
              <meshStandardMaterial color="#14161a" roughness={0.85} />
            </mesh>
          ))}

          {/* Headlights (+Z front) & Taillights (-Z rear) */}
          <mesh position={[-0.68, 0.58, 2.18]}>
            <boxGeometry args={[0.3, 0.09, 0.06]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
          <mesh position={[0.68, 0.58, 2.18]}>
            <boxGeometry args={[0.3, 0.09, 0.06]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
          <mesh position={[0, 0.72, -2.18]}>
            <boxGeometry args={[1.6, 0.06, 0.06]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
