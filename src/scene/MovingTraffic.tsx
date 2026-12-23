import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TRACK_LENGTH, sampleTrackAt } from "./trackCurve";

interface TrafficVehicleSpec {
  sInit: number;
  laneOffset: number;
  speed: number; // +forward along track or -oncoming
  bodyColor: string;
  isVan: boolean;
}

const TRAFFIC_ROSTER: TrafficVehicleSpec[] = [
  { sInit: 80, laneOffset: -3.1, speed: -17.5, bodyColor: "#d4d8df", isVan: false },
  { sInit: 245, laneOffset: -3.1, speed: -19.0, bodyColor: "#334155", isVan: false },
  { sInit: 430, laneOffset: -3.2, speed: -15.0, bodyColor: "#cbd5e1", isVan: true },
  { sInit: 640, laneOffset: -3.1, speed: -18.2, bodyColor: "#7c2d12", isVan: false },
  { sInit: 165, laneOffset: 3.0, speed: 12.5, bodyColor: "#e2e8f0", isVan: false },
  { sInit: 520, laneOffset: 3.0, speed: 13.8, bodyColor: "#475569", isVan: true },
];

export default function MovingTraffic() {
  const groupRefs = useRef<Array<THREE.Group | null>>([]);
  const progressRefs = useRef<number[]>(TRAFFIC_ROSTER.map((v) => v.sInit));

  const sedanBodyGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-2.0, 0.34);
    sh.lineTo(-2.05, 0.86);
    sh.lineTo(-1.35, 1.32);
    sh.lineTo(0.4, 1.34);
    sh.lineTo(0.92, 0.92);
    sh.lineTo(2.05, 0.78);
    sh.lineTo(2.02, 0.34);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {
      depth: 1.78,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.06,
    });
    g.translate(0, 0, -1.78 / 2);
    g.rotateY(-Math.PI / 2);
    return g;
  }, []);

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
      // Oncoming vehicles face opposite direction (+Math.PI)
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
          {v.isVan ? (
            <group>
              <mesh position={[0, 1.28, -0.2]} castShadow>
                <boxGeometry args={[2.0, 1.65, 4.6]} />
                <meshStandardMaterial color={v.bodyColor} roughness={0.42} metalness={0.35} />
              </mesh>
              <mesh position={[0, 1.05, 2.3]} castShadow>
                <boxGeometry args={[1.92, 1.1, 1.1]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.3} />
              </mesh>
            </group>
          ) : (
            <mesh geometry={sedanBodyGeo} castShadow>
              <meshPhysicalMaterial
                color={v.bodyColor}
                metalness={0.55}
                roughness={0.22}
                clearcoat={0.85}
              />
            </mesh>
          )}

          {/* Windows Band */}
          <mesh position={[0, 1.12, -0.25]}>
            <boxGeometry args={[1.82, 0.36, 1.8]} />
            <meshStandardMaterial color="#182230" roughness={0.12} metalness={0.6} />
          </mesh>

          {/* Wheels */}
          {[
            [-0.9, 0.36, 1.3],
            [0.9, 0.36, 1.3],
            [-0.9, 0.36, -1.3],
            [0.9, 0.36, -1.3],
          ].map(([wx, wy, wz], wIdx) => (
            <mesh key={wIdx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.36, 0.36, 0.25, 14]} />
              <meshStandardMaterial color="#14161a" roughness={0.85} />
            </mesh>
          ))}

          {/* Headlights (+Z front of vehicle) & Taillights (-Z rear) */}
          <mesh position={[-0.64, 0.65, 2.12]}>
            <boxGeometry args={[0.3, 0.14, 0.06]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[0.64, 0.65, 2.12]}>
            <boxGeometry args={[0.3, 0.14, 0.06]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[-0.64, 0.68, -2.08]}>
            <boxGeometry args={[0.32, 0.12, 0.06]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0.64, 0.68, -2.08]}>
            <boxGeometry args={[0.32, 0.12, 0.06]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
