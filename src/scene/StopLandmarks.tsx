import React, { useEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  createConcreteFacadeTexture,
  createCurtainWallGlassTexture,
  createHighwaySignTexture,
} from "../game/PbrTextures";
import { STOP_PLACEMENTS } from "./trackCurve";
import { useDriveStore } from "../store/useDriveStore";

export default function StopLandmarks() {
  const driveToStopIndex = useDriveStore((s) => s.driveToStopIndex);
  const visitedStops = useDriveStore((s) => s.visitedStops);
  const quality = useDriveStore((s) => s.quality);
  const atmosphere = useDriveStore((s) => s.atmosphere);
  const allowShadows = quality !== "low";
  const isNight = atmosphere === "night";

  const concreteTex = useMemo(() => createConcreteFacadeTexture("#beb6aa"), []);
  const sandstoneTex = useMemo(() => createConcreteFacadeTexture("#b68f6d"), []);

  const assetPack = useMemo(
    () =>
      STOP_PLACEMENTS.map((sp) => ({
        sp,
        signTex: createHighwaySignTexture(sp.stopNum, sp.label, sp.subtitle),
        glassTex: createCurtainWallGlassTexture(sp.label, sp.accent),
      })),
    []
  );

  useEffect(() => {
    return () => {
      concreteTex.dispose();
      sandstoneTex.dispose();
      assetPack.forEach((a) => {
        a.signTex.dispose();
        a.glassTex.dispose();
      });
    };
  }, [concreteTex, sandstoneTex, assetPack]);

  return (
    <group>
      {assetPack.map(({ sp, signTex, glassTex }, idx) => {
        const isVisited = visitedStops.includes(sp.stopId);

        const renderRealisticBuilding = () => {
          switch (sp.stopId) {
            case "about":
              // Low-Rise Warm Travertine Welcome Pavilion
              return (
                <group>
                  <mesh position={[0, 0.18, 0]} receiveShadow>
                    <boxGeometry args={[9.4, 0.36, 6.2]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 2.0, -0.4]} castShadow={allowShadows} receiveShadow>
                    <boxGeometry args={[7.4, 3.4, 4.2]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.84} />
                  </mesh>
                  <mesh position={[0, 3.85, 0.1]} castShadow={allowShadows}>
                    <boxGeometry args={[8.4, 0.32, 5.4]} />
                    <meshStandardMaterial color="#333942" roughness={0.58} metalness={0.35} />
                  </mesh>
                  <mesh position={[0, 1.9, 1.75]}>
                    <boxGeometry args={[4.4, 2.3, 0.1]} />
                    <meshStandardMaterial
                      map={glassTex}
                      metalness={0.5}
                      roughness={0.2}
                      emissiveMap={glassTex}
                      emissive="#fef3c7"
                      emissiveIntensity={isNight ? 0.5 : 0.1}
                    />
                  </mesh>
                </group>
              );

            case "education":
              // SISTec-R Warm Sandstone Campus Arch Pavilion
              return (
                <group>
                  <mesh position={[0, 0.18, 0]} receiveShadow>
                    <boxGeometry args={[9.6, 0.36, 6.4]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.9} />
                  </mesh>
                  <mesh position={[-2.6, 2.5, -0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[2.8, 4.6, 3.8]} />
                    <meshStandardMaterial map={sandstoneTex} roughness={0.85} />
                  </mesh>
                  <mesh position={[2.6, 2.5, -0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[2.8, 4.6, 3.8]} />
                    <meshStandardMaterial map={sandstoneTex} roughness={0.85} />
                  </mesh>
                  <mesh position={[0, 4.6, -0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[8.8, 0.9, 4.0]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.8} />
                  </mesh>
                </group>
              );

            case "skills":
              // Steel-Canopy Wayside Engineering Pavilion
              return (
                <group>
                  <mesh position={[0, 0.16, 0]} receiveShadow>
                    <boxGeometry args={[9.8, 0.32, 6.2]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.86} />
                  </mesh>
                  <mesh position={[0, 2.0, -0.6]} castShadow={allowShadows}>
                    <boxGeometry args={[7.4, 3.6, 3.4]} />
                    <meshStandardMaterial
                      map={sandstoneTex}
                      roughness={0.78}
                    />
                  </mesh>
                  <mesh position={[0, 4.0, 0.3]} castShadow={allowShadows}>
                    <boxGeometry args={[9.6, 0.42, 5.4]} />
                    <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.35} />
                  </mesh>
                  <mesh position={[-3.6, 2.0, 2.3]}>
                    <cylinderGeometry args={[0.16, 0.2, 3.8, 12]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.82} />
                  </mesh>
                  <mesh position={[3.6, 2.0, 2.3]}>
                    <cylinderGeometry args={[0.16, 0.2, 3.8, 12]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.82} />
                  </mesh>
                </group>
              );

            case "internships":
            case "projects":
              // Sunlit Architectural Timber & Stone Innovation Wing (no giant dark-blue wall!)
              return (
                <group>
                  <mesh position={[0, 0.18, 0]} receiveShadow>
                    <boxGeometry args={[10.2, 0.36, 6.4]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[-1.4, 2.6, -0.4]} castShadow={allowShadows}>
                    <boxGeometry args={[5.8, 4.8, 4.0]} />
                    <meshStandardMaterial map={sandstoneTex} roughness={0.8} />
                  </mesh>
                  <mesh position={[-1.4, 2.6, 1.65]}>
                    <boxGeometry args={[4.4, 3.4, 0.1]} />
                    <meshStandardMaterial
                      map={glassTex}
                      roughness={0.2}
                      metalness={0.55}
                      emissiveMap={glassTex}
                      emissive="#fef3c7"
                      emissiveIntensity={isNight ? 0.55 : 0.12}
                    />
                  </mesh>
                  <mesh position={[2.9, 2.1, -0.1]} castShadow={allowShadows}>
                    <boxGeometry args={[3.2, 3.8, 3.8]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.82} />
                  </mesh>
                </group>
              );

            case "certifications":
            case "achievements":
              // Architectural Concrete & Warm Glass Gallery Hall
              return (
                <group>
                  <mesh position={[0, 0.18, 0]} receiveShadow>
                    <boxGeometry args={[9.4, 0.36, 6.2]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 2.4, -0.4]} castShadow={allowShadows}>
                    <boxGeometry args={[7.8, 4.4, 4.0]} />
                    <meshStandardMaterial map={sandstoneTex} roughness={0.84} />
                  </mesh>
                  <mesh position={[0, 2.3, 1.65]}>
                    <boxGeometry args={[5.0, 2.8, 0.1]} />
                    <meshStandardMaterial
                      map={glassTex}
                      roughness={0.22}
                      metalness={0.55}
                      emissiveMap={glassTex}
                      emissive="#fef3c7"
                      emissiveIntensity={isNight ? 0.45 : 0.08}
                    />
                  </mesh>
                </group>
              );

            case "contact":
              // Highway Overlook Lounge Pavilion + Slim Comms Mast
              return (
                <group>
                  <mesh position={[0, 0.18, 0]} receiveShadow>
                    <boxGeometry args={[9.6, 0.36, 6.2]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 2.3, -0.4]} castShadow={allowShadows}>
                    <boxGeometry args={[7.4, 4.2, 4.0]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.82} />
                  </mesh>
                  <mesh position={[0, 2.3, 1.64]}>
                    <boxGeometry args={[4.8, 2.6, 0.1]} />
                    <meshStandardMaterial
                      map={glassTex}
                      roughness={0.2}
                      metalness={0.55}
                      emissiveMap={glassTex}
                      emissive="#fef3c7"
                      emissiveIntensity={isNight ? 0.5 : 0.1}
                    />
                  </mesh>
                  <mesh position={[2.8, 5.8, -0.4]}>
                    <cylinderGeometry args={[0.08, 0.16, 3.2, 8]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.85} />
                  </mesh>
                  <mesh position={[2.8, 7.5, -0.4]}>
                    <sphereGeometry args={[0.2, 10, 10]} />
                    <meshBasicMaterial color="#a855f7" />
                  </mesh>
                </group>
              );
          }
        };

        return (
          <group
            key={sp.stopId}
            position={[sp.point.position.x, 0, sp.point.position.z]}
            rotation={[0, sp.point.headingY - Math.PI / 2, 0]}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              driveToStopIndex(idx);
            }}
          >
            {/* Pull-off Paved Forecourt safely 15m+ clear of highway centerline */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 4.4]} receiveShadow>
              <planeGeometry args={[12.5, 7.4]} />
              <meshStandardMaterial color="#515763" roughness={0.86} />
            </mesh>

            {renderRealisticBuilding()}

            {/* Roadside NH Directional Totem Sign cleanly outside road shoulder */}
            <group position={[0, 0, 12.2]} rotation={[0, -Math.PI / 2, 0]}>
              <mesh position={[0, 2.5, 0]} castShadow={allowShadows}>
                <cylinderGeometry args={[0.12, 0.16, 5.0, 10]} />
                <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.32} />
              </mesh>
              <mesh position={[0, 4.4, 0.16]}>
                <boxGeometry args={[6.4, 1.7, 0.14]} />
                <meshStandardMaterial color="#1e293b" metalness={0.5} />
              </mesh>
              <mesh position={[0, 4.4, 0.24]}>
                <planeGeometry args={[6.15, 1.54]} />
                <meshBasicMaterial map={signTex} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 5.32, 0.22]}>
                <boxGeometry args={[5.8, 0.08, 0.12]} />
                <meshBasicMaterial color={isNight ? "#fef08a" : "#e2e8f0"} />
              </mesh>
              <mesh position={[0, 5.65, 0.18]}>
                <sphereGeometry args={[0.2, 12, 12]} />
                <meshBasicMaterial color={isVisited ? "#22c55e" : sp.accent} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
