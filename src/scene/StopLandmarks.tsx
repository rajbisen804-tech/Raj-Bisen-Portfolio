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
              // Highway Welcome Villa & Portrait Pavilion
              return (
                <group>
                  <mesh position={[0, 0.2, 0.4]} receiveShadow>
                    <boxGeometry args={[9.4, 0.4, 7.6]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 2.3, -0.4]} castShadow={allowShadows} receiveShadow>
                    <boxGeometry args={[7.4, 4.0, 5.2]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.85} />
                  </mesh>
                  <mesh position={[0, 4.45, 0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[8.2, 0.35, 6.6]} />
                    <meshStandardMaterial color="#272c35" roughness={0.6} metalness={0.4} />
                  </mesh>
                  <mesh position={[-2.4, 2.2, 2.24]}>
                    <boxGeometry args={[1.6, 2.6, 0.14]} />
                    <meshStandardMaterial color="#182230" metalness={0.7} roughness={0.18} />
                  </mesh>
                  <mesh position={[1.8, 2.3, 2.24]}>
                    <boxGeometry args={[1.8, 2.2, 0.12]} />
                    <meshStandardMaterial map={glassTex} metalness={0.65} roughness={0.2} />
                  </mesh>
                </group>
              );

            case "education":
              // SISTec-R Sandstone Academic Wing & Gatehouse
              return (
                <group>
                  <mesh position={[0, 0.2, 0]} receiveShadow>
                    <boxGeometry args={[10.2, 0.4, 7.8]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.9} />
                  </mesh>
                  <mesh position={[-2.8, 3.0, -0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[3.4, 5.8, 4.6]} />
                    <meshStandardMaterial map={sandstoneTex} roughness={0.85} />
                  </mesh>
                  <mesh position={[2.8, 3.0, -0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[3.4, 5.8, 4.6]} />
                    <meshStandardMaterial map={sandstoneTex} roughness={0.85} />
                  </mesh>
                  <mesh position={[0, 5.4, -0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[9.4, 1.3, 4.8]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.8} />
                  </mesh>
                  <mesh position={[0, 2.5, 2.1]}>
                    <boxGeometry args={[2.2, 3.4, 0.2]} />
                    <meshStandardMaterial map={glassTex} roughness={0.22} metalness={0.6} />
                  </mesh>
                </group>
              );

            case "skills":
              // Modern Steel-Span Highway Tech & Auto Service Canopy
              return (
                <group>
                  <mesh position={[0, 0.16, 0]} receiveShadow>
                    <boxGeometry args={[10.4, 0.32, 7.8]} />
                    <meshStandardMaterial color="#383d46" roughness={0.86} />
                  </mesh>
                  <mesh position={[0, 2.4, -1.2]} castShadow={allowShadows}>
                    <boxGeometry args={[8.4, 4.6, 4.2]} />
                    <meshStandardMaterial map={glassTex} roughness={0.3} metalness={0.5} />
                  </mesh>
                  <mesh position={[0, 4.8, 0.8]} castShadow={allowShadows}>
                    <boxGeometry args={[10.6, 0.55, 6.8]} />
                    <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
                  </mesh>
                  <mesh position={[-4.2, 2.4, 3.4]}>
                    <cylinderGeometry args={[0.18, 0.22, 4.6, 10]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.82} />
                  </mesh>
                  <mesh position={[4.2, 2.4, 3.4]}>
                    <cylinderGeometry args={[0.18, 0.22, 4.6, 10]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.82} />
                  </mesh>
                </group>
              );

            case "internships":
            case "projects":
              // Curtain-Wall Commercial Glass Showroom / Tech Park Plaza
              return (
                <group>
                  <mesh position={[0, 0.2, 0]} receiveShadow>
                    <boxGeometry args={[11.2, 0.4, 8.2]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh
                    position={[-1.4, sp.stopId === "projects" ? 6.2 : 4.8, -0.4]}
                    castShadow={allowShadows}
                  >
                    <boxGeometry
                      args={[6.4, sp.stopId === "projects" ? 12.2 : 9.4, 5.4]}
                    />
                    <meshStandardMaterial
                      map={glassTex}
                      roughness={0.18}
                      metalness={0.72}
                      emissiveMap={glassTex}
                      emissive="#ffffff"
                      emissiveIntensity={isNight ? 0.55 : 0.08}
                    />
                  </mesh>
                  <mesh position={[3.2, 3.2, 0.2]} castShadow={allowShadows}>
                    <boxGeometry args={[3.8, 6.2, 4.6]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.8} />
                  </mesh>
                  <mesh position={[0, 1.8, 2.4]}>
                    <boxGeometry args={[7.2, 0.28, 1.6]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.7} />
                  </mesh>
                </group>
              );

            case "certifications":
            case "achievements":
              // Architectural Concrete & Glass Institutional Hall
              return (
                <group>
                  <mesh position={[0, 0.2, 0]} receiveShadow>
                    <boxGeometry args={[9.8, 0.4, 7.6]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 3.4, -0.3]} castShadow={allowShadows}>
                    <boxGeometry args={[8.2, 6.6, 5.0]} />
                    <meshStandardMaterial map={sandstoneTex} roughness={0.84} />
                  </mesh>
                  <mesh position={[0, 3.4, 2.24]}>
                    <boxGeometry args={[5.4, 4.8, 0.14]} />
                    <meshStandardMaterial map={glassTex} roughness={0.22} metalness={0.65} />
                  </mesh>
                </group>
              );

            case "contact":
              // Highway Terminus Overlook Tower & Modern Comms Wing
              return (
                <group>
                  <mesh position={[0, 0.2, 0]} receiveShadow>
                    <boxGeometry args={[10.4, 0.4, 7.8]} />
                    <meshStandardMaterial map={concreteTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 3.6, -0.4]} castShadow={allowShadows}>
                    <boxGeometry args={[7.8, 7.0, 5.2]} />
                    <meshStandardMaterial map={glassTex} roughness={0.22} metalness={0.65} />
                  </mesh>
                  {/* Rooftop Comms Mast */}
                  <mesh position={[2.2, 8.8, -0.4]}>
                    <cylinderGeometry args={[0.1, 0.22, 4.2, 8]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.85} />
                  </mesh>
                  <mesh position={[2.2, 10.9, -0.4]}>
                    <sphereGeometry args={[0.24, 10, 10]} />
                    <meshBasicMaterial color="#fb7185" />
                  </mesh>
                </group>
              );
          }
        };

        return (
          <group
            key={sp.stopId}
            position={[sp.point.position.x, 0, sp.point.position.z]}
            rotation={[0, sp.point.headingY + Math.PI / 2, 0]}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              driveToStopIndex(idx);
            }}
          >
            {/* Paved Expressway Pull-Off Concrete/Asphalt Pad */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 3.8]} receiveShadow>
              <planeGeometry args={[12.5, 7.6]} />
              <meshStandardMaterial color="#343840" roughness={0.85} />
            </mesh>

            {renderRealisticBuilding()}

            {/* Overhead NH-28 Green Highway Directional Sign facing oncoming road */}
            <group position={[0, 0, 5.2]} rotation={[0, -Math.PI / 2, 0]}>
              <mesh position={[0, 3.2, 0]} castShadow={allowShadows}>
                <cylinderGeometry args={[0.14, 0.18, 6.4, 8]} />
                <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.32} />
              </mesh>
              <mesh position={[0, 5.8, 0.16]}>
                <boxGeometry args={[8.4, 2.2, 0.16]} />
                <meshStandardMaterial color="#1e293b" metalness={0.5} />
              </mesh>
              <mesh position={[0, 5.8, 0.25]}>
                <planeGeometry args={[8.1, 2.02]} />
                <meshBasicMaterial map={signTex} side={THREE.DoubleSide} />
              </mesh>
              {/* Destination Signboard Warm Illumination Strip */}
              <mesh position={[0, 6.95, 0.28]}>
                <boxGeometry args={[7.4, 0.09, 0.14]} />
                <meshBasicMaterial color={isNight ? "#fef08a" : "#e2e8f0"} />
              </mesh>
              {/* Subtle glowing beacon light indicating unvisited / visited status */}
              <mesh position={[0, 7.1, 0.18]}>
                <sphereGeometry args={[0.24, 12, 12]} />
                <meshBasicMaterial color={isVisited ? "#22c55e" : sp.accent} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
