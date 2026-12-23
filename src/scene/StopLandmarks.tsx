import React, { useEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  createCampusPortalTexture,
  createConcreteFacadeTexture,
  createCurtainWallGlassTexture,
  createHighwaySignTexture,
  createSistecFacadeTexture,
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
  const sistecTex = useMemo(() => createSistecFacadeTexture(), []);
  const campusPortalTex = useMemo(() => createCampusPortalTexture(), []);

  const assetPack = useMemo(
    () =>
      STOP_PLACEMENTS.map((sp) => ({
        sp,
        signTex: createHighwaySignTexture(
          sp.stopNum,
          sp.label,
          sp.subtitle,
          sp.accent,
          sp.stopId
        ),
        glassTex: createCurtainWallGlassTexture(sp.label, sp.accent),
      })),
    []
  );

  useEffect(() => {
    return () => {
      concreteTex.dispose();
      sandstoneTex.dispose();
      sistecTex.dispose();
      campusPortalTex.dispose();
      assetPack.forEach((a) => {
        a.signTex.dispose();
        a.glassTex.dispose();
      });
    };
  }, [concreteTex, sandstoneTex, sistecTex, campusPortalTex, assetPack]);

  return (
    <group>
      {assetPack.map(({ sp, signTex, glassTex }, idx) => {
        const isVisited = visitedStops.includes(sp.stopId);

        const renderRealisticBuilding = () => {
          switch (sp.stopId) {
            case "about":
              // Grand Twin-Side Career Welcome Campus & Pavilion
              return (
                <group>
                  {/* Left Grand Welcome Pavilion (18m wide x 7.5m tall) */}
                  <group position={[-2.5, 0, -2.5]}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 5.2]} receiveShadow>
                      <planeGeometry args={[24, 10]} />
                      <meshStandardMaterial color="#587e34" roughness={0.94} />
                    </mesh>
                    <mesh position={[0, 0.25, 0]} receiveShadow>
                      <boxGeometry args={[18.5, 0.5, 11.5]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.88} />
                    </mesh>
                    <mesh position={[0, 3.8, -0.6]} castShadow={allowShadows} receiveShadow>
                      <boxGeometry args={[15.6, 7.0, 8.2]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.84} />
                    </mesh>
                    <mesh position={[0, 7.55, 0.2]} castShadow={allowShadows}>
                      <boxGeometry args={[17.8, 0.65, 10.6]} />
                      <meshStandardMaterial color="#272e3a" roughness={0.55} metalness={0.35} />
                    </mesh>
                    <mesh position={[0, 3.8, 3.55]}>
                      <boxGeometry args={[10.5, 5.2, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        metalness={0.5}
                        roughness={0.2}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.55 : 0.12}
                      />
                    </mesh>
                  </group>

                  {/* Right Matching Roadside Welcome Park & Monument Hall across highway (z = +47) */}
                  <group position={[-2.0, 0, 47.0]} rotation={[0, Math.PI, 0]}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 4.8]} receiveShadow>
                      <planeGeometry args={[20, 9]} />
                      <meshStandardMaterial color="#587e34" roughness={0.94} />
                    </mesh>
                    <mesh position={[0, 3.2, -1.0]} castShadow={allowShadows}>
                      <boxGeometry args={[13.5, 6.2, 7.0]} />
                      <meshStandardMaterial map={sandstoneTex} roughness={0.84} />
                    </mesh>
                    <mesh position={[0, 3.2, 2.55]}>
                      <boxGeometry args={[8.5, 4.2, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.22}
                        metalness={0.55}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.5 : 0.1}
                      />
                    </mesh>
                  </group>
                </group>
              );

            case "education":
              // MONUMENTAL SISTec-R BHOPAL UNIVERSITY CAMPUS STRADDLING BOTH SIDES OF THE HIGHWAY!
              // Left: Giant Two-Wing Terracotta/Ochre Campus + Lawn + Goalpost
              // Right: Sister Terracotta/Ochre R&D Engineering Wing + Campus Quad
              // Overhead (y=9m..11m): High-Clearance Glass & Terracotta Campus Skywalk Portal!
              return (
                <group>
                  {/* ================= LEFT CAMPUS BLOCK (28m wide x 10.5m+ tall) ================= */}
                  <group position={[-4.5, 0, -4.0]}>
                    {/* Vast Manicured SISTec-R Campus Lawn & Compound Boundary Wall */}
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 8.2]} receiveShadow>
                      <planeGeometry args={[34, 15]} />
                      <meshStandardMaterial color="#58812d" roughness={0.94} />
                    </mesh>
                    {/* Low Terracotta & Cream Compound Perimeter Pillars beside Highway Verge (z_local = +14.6 from stop) */}
                    {[-14, -9, -4, 5, 10, 14].map((wx, wi) => (
                      <group key={`lwall-${wi}`} position={[wx, 0, 18.2]}>
                        <mesh position={[0, 0.85, 0]} castShadow={allowShadows}>
                          <boxGeometry args={[0.75, 1.7, 0.55]} />
                          <meshStandardMaterial color="#c25338" roughness={0.85} />
                        </mesh>
                        <mesh position={[0, 1.78, 0]}>
                          <boxGeometry args={[0.92, 0.16, 0.72]} />
                          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
                        </mesh>
                      </group>
                    ))}
                    <mesh position={[-9.0, 0.55, 18.2]}>
                      <boxGeometry args={[10.2, 1.1, 0.28]} />
                      <meshStandardMaterial color="#d8b26b" roughness={0.88} />
                    </mesh>
                    <mesh position={[9.5, 0.55, 18.2]}>
                      <boxGeometry args={[9.2, 1.1, 0.28]} />
                      <meshStandardMaterial color="#d8b26b" roughness={0.88} />
                    </mesh>

                    {/* LEFT WING — Massive 3-Story Terracotta & Ochre Academic Wing */}
                    <group position={[-8.6, 0, 1.8]}>
                      <mesh position={[-2.6, 5.2, 0]} castShadow={allowShadows} receiveShadow>
                        <boxGeometry args={[5.2, 10.4, 11.4]} />
                        <meshStandardMaterial color="#c25338" roughness={0.86} />
                      </mesh>
                      <mesh position={[2.4, 5.2, 0]} castShadow={allowShadows} receiveShadow>
                        <boxGeometry args={[4.8, 10.4, 11.4]} />
                        <meshStandardMaterial color="#d8b26b" roughness={0.86} />
                      </mesh>
                      {/* Iconic White-Framed Recessed Gallery Cutouts */}
                      {[8.1, 5.5, 2.9].map((wy, wi) => (
                        <group key={`win-${wi}`} position={[-0.8, wy, 5.74]}>
                          <mesh>
                            <boxGeometry args={[2.9, 1.35, 0.08]} />
                            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
                          </mesh>
                          <mesh position={[0, 0, 0.03]}>
                            <boxGeometry args={[2.5, 1.0, 0.08]} />
                            <meshStandardMaterial color="#1e2430" roughness={0.75} />
                          </mesh>
                        </group>
                      ))}
                      {/* Ochre Wing Horizontal Corridor Louvers */}
                      {[8.4, 5.8].map((vy, vi) => (
                        <mesh key={`vent-${vi}`} position={[2.9, vy, 5.74]}>
                          <boxGeometry args={[1.9, 0.54, 0.06]} />
                          <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
                        </mesh>
                      ))}
                      <mesh position={[4.84, 7.2, 0]}>
                        <boxGeometry args={[0.08, 0.9, 8.6]} />
                        <meshStandardMaterial color="#334155" roughness={0.35} />
                      </mesh>
                    </group>

                    {/* CENTRAL RECESSED COURTYARD LINKING WING */}
                    <mesh position={[-0.4, 4.9, -5.4]} castShadow={allowShadows} receiveShadow>
                      <boxGeometry args={[7.4, 9.8, 5.2]} />
                      <meshStandardMaterial color="#dfc082" roughness={0.88} />
                    </mesh>

                    {/* RIGHT WING — Massive Hero "SAGAR GROUP · SISTec-R" Terracotta Building */}
                    <group position={[7.4, 0, -0.6]}>
                      <mesh position={[0, 5.1, 0]} castShadow={allowShadows} receiveShadow>
                        <boxGeometry args={[9.6, 10.2, 8.8]} />
                        <meshStandardMaterial color="#c25338" roughness={0.86} />
                      </mesh>
                      <mesh position={[0, 5.1, 4.44]}>
                        <planeGeometry args={[9.6, 10.2]} />
                        <meshStandardMaterial
                          map={sistecTex}
                          roughness={0.82}
                          emissiveMap={sistecTex}
                          emissive="#ffffff"
                          emissiveIntensity={isNight ? 0.42 : 0.06}
                        />
                      </mesh>
                      {/* Iconic Rooftop Lattice Telecom Tower & Flagpole */}
                      <mesh position={[-0.8, 12.6, -0.4]}>
                        <cylinderGeometry args={[0.07, 0.24, 5.0, 8]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.32} />
                      </mesh>
                      <mesh position={[3.8, 11.4, 3.6]}>
                        <cylinderGeometry args={[0.04, 0.05, 2.2, 6]} />
                        <meshStandardMaterial color="#e2e8f0" metalness={0.75} />
                      </mesh>
                    </group>

                    {/* Iconic White Campus Football Goalpost on Front Lawn */}
                    <group position={[-0.2, 0, 10.4]}>
                      <mesh position={[-2.2, 1.0, 0]}>
                        <cylinderGeometry args={[0.06, 0.06, 2.0, 8]} />
                        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                      </mesh>
                      <mesh position={[2.2, 1.0, 0]}>
                        <cylinderGeometry args={[0.06, 0.06, 2.0, 8]} />
                        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                      </mesh>
                      <mesh position={[0, 1.98, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.06, 0.06, 4.45, 8]} />
                        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                      </mesh>
                    </group>

                    {/* Scaled Campus Shade Trees & Palms Framing the Grounds */}
                    {[
                      [-14.2, 2.8, 8.8, 1.7],
                      [-3.4, 3.0, 4.8, 1.5],
                      [0.2, 3.2, 4.0, 1.6],
                      [13.4, 2.8, 5.4, 1.7],
                    ].map(([tx, th, tz, sc], ti) => (
                      <group key={`ct-${ti}`} position={[tx, 0, tz]} scale={sc}>
                        <mesh position={[0, th * 0.5, 0]} castShadow={allowShadows}>
                          <cylinderGeometry args={[0.1, 0.16, th, 8]} />
                          <meshStandardMaterial color="#4a3828" roughness={0.94} />
                        </mesh>
                        <mesh position={[0, th + 0.6, 0]} castShadow={allowShadows}>
                          <sphereGeometry args={[0.98, 12, 10]} />
                          <meshStandardMaterial color={ti % 2 === 0 ? "#4d6d36" : "#5c7e41"} roughness={0.86} />
                        </mesh>
                      </group>
                    ))}
                  </group>

                  {/* ================= RIGHT CAMPUS ANNEX ACROSS THE ROAD (z_local = +49) ================= */}
                  {/* Creates true sensation of driving straight through the middle of SISTec-R Campus! */}
                  <group position={[-4.5, 0, 50.0]} rotation={[0, Math.PI, 0]}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 8.0]} receiveShadow>
                      <planeGeometry args={[32, 14]} />
                      <meshStandardMaterial color="#58812d" roughness={0.94} />
                    </mesh>
                    {/* Right Campus Compound Wall along opposite shoulder (z_local 50 - 17 = 33 -> +9.5m off road!) */}
                    {[-11, -5, 5, 11].map((wx, wi) => (
                      <mesh key={`rwall-${wi}`} position={[wx, 0.85, 17.2]} castShadow={allowShadows}>
                        <boxGeometry args={[0.75, 1.7, 0.55]} />
                        <meshStandardMaterial color="#c25338" roughness={0.85} />
                      </mesh>
                    ))}
                    <mesh position={[-8.0, 0.55, 17.2]}>
                      <boxGeometry args={[6.4, 1.1, 0.28]} />
                      <meshStandardMaterial color="#d8b26b" roughness={0.88} />
                    </mesh>
                    <mesh position={[8.0, 0.55, 17.2]}>
                      <boxGeometry args={[6.4, 1.1, 0.28]} />
                      <meshStandardMaterial color="#d8b26b" roughness={0.88} />
                    </mesh>

                    {/* Twin Terracotta & Ochre R&D / Engineering Center Facing the Highway */}
                    <mesh position={[-5.2, 4.9, 0]} castShadow={allowShadows} receiveShadow>
                      <boxGeometry args={[10.5, 9.8, 9.4]} />
                      <meshStandardMaterial color="#c25338" roughness={0.86} />
                    </mesh>
                    <mesh position={[5.6, 4.9, 0]} castShadow={allowShadows} receiveShadow>
                      <boxGeometry args={[11.2, 9.8, 9.4]} />
                      <meshStandardMaterial color="#d8b26b" roughness={0.86} />
                    </mesh>
                    <mesh position={[0, 4.9, 4.74]}>
                      <boxGeometry args={[16.5, 6.8, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.25}
                        metalness={0.5}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.5 : 0.1}
                      />
                    </mesh>

                    {[
                      [-12.8, 2.7, 7.2, 1.65],
                      [12.8, 2.7, 7.2, 1.65],
                    ].map(([tx, th, tz, sc], ti) => (
                      <group key={`rt-${ti}`} position={[tx, 0, tz]} scale={sc}>
                        <mesh position={[0, th * 0.5, 0]} castShadow={allowShadows}>
                          <cylinderGeometry args={[0.1, 0.16, th, 8]} />
                          <meshStandardMaterial color="#4a3828" roughness={0.94} />
                        </mesh>
                        <mesh position={[0, th + 0.6, 0]} castShadow={allowShadows}>
                          <sphereGeometry args={[0.98, 12, 10]} />
                          <meshStandardMaterial color="#4d6d36" roughness={0.86} />
                        </mesh>
                      </group>
                    ))}
                  </group>

                  {/* ================= HIGH-CLEARANCE CAMPUS GATEWAY & OVERHEAD SKYWALK ================= */}
                  {/* Straddles both road verges cleanly (z = +13.2 & +33.8, height clearance = 9.0m!) */}
                  <group position={[-4.5, 0, 23.5]}>
                    {/* Left & Right Monumental Terracotta Campus Pylons completely outside shoulders (±10.3m) */}
                    <mesh position={[0, 5.2, -10.3]} castShadow={allowShadows}>
                      <boxGeometry args={[1.6, 10.4, 1.6]} />
                      <meshStandardMaterial color="#c25338" roughness={0.82} />
                    </mesh>
                    <mesh position={[0, 5.2, 10.3]} castShadow={allowShadows}>
                      <boxGeometry args={[1.6, 10.4, 1.6]} />
                      <meshStandardMaterial color="#c25338" roughness={0.82} />
                    </mesh>

                    {/* Elevated Covered Campus Skywalk Bridge High Above Traffic (y = 9.0m..10.9m) */}
                    <mesh position={[0, 9.9, 0]} castShadow={allowShadows}>
                      <boxGeometry args={[2.1, 1.9, 22.2]} />
                      <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
                    </mesh>
                    {/* Crisp Facing Signage ("WELCOME TO SISTec-R CAMPUS") toward oncoming traffic */}
                    <mesh position={[-1.08, 9.95, 0]} rotation={[0, -Math.PI / 2, 0]}>
                      <planeGeometry args={[19.2, 1.75]} />
                      <meshBasicMaterial map={campusPortalTex} side={THREE.DoubleSide} />
                    </mesh>
                    <mesh position={[1.08, 9.95, 0]} rotation={[0, Math.PI / 2, 0]}>
                      <planeGeometry args={[19.2, 1.75]} />
                      <meshBasicMaterial map={campusPortalTex} side={THREE.DoubleSide} />
                    </mesh>
                  </group>
                </group>
              );

            case "skills":
              // Monumental Engineering & AI Twin-Side Highway Corridor
              return (
                <group>
                  <group position={[-2.0, 0, -2.5]}>
                    <mesh position={[0, 0.25, 0]} receiveShadow>
                      <boxGeometry args={[19.5, 0.5, 11.0]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.86} />
                    </mesh>
                    <mesh position={[0, 4.2, -0.8]} castShadow={allowShadows}>
                      <boxGeometry args={[15.5, 7.6, 6.8]} />
                      <meshStandardMaterial map={sandstoneTex} roughness={0.78} />
                    </mesh>
                    <mesh position={[0, 8.2, 0.8]} castShadow={allowShadows}>
                      <boxGeometry args={[19.0, 0.8, 9.6]} />
                      <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.35} />
                    </mesh>
                    <mesh position={[-7.2, 4.1, 4.2]}>
                      <cylinderGeometry args={[0.28, 0.34, 8.0, 12]} />
                      <meshStandardMaterial color="#94a3b8" metalness={0.82} />
                    </mesh>
                    <mesh position={[7.2, 4.1, 4.2]}>
                      <cylinderGeometry args={[0.28, 0.34, 8.0, 12]} />
                      <meshStandardMaterial color="#94a3b8" metalness={0.82} />
                    </mesh>
                  </group>

                  <group position={[-2.0, 0, 48.0]} rotation={[0, Math.PI, 0]}>
                    <mesh position={[0, 3.8, -0.8]} castShadow={allowShadows}>
                      <boxGeometry args={[15.0, 7.2, 6.4]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.82} />
                    </mesh>
                    <mesh position={[0, 3.8, 2.5]}>
                      <boxGeometry args={[10.8, 4.8, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.22}
                        metalness={0.55}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.55 : 0.12}
                      />
                    </mesh>
                  </group>
                </group>
              );

            case "internships":
            case "projects":
              // Grand Twin-Side Innovation Campus & Flagship Towers
              return (
                <group>
                  <group position={[-2.5, 0, -3.0]}>
                    <mesh position={[0, 0.25, 0]} receiveShadow>
                      <boxGeometry args={[21.0, 0.5, 11.8]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.88} />
                    </mesh>
                    <mesh position={[-2.5, 5.4, -0.8]} castShadow={allowShadows}>
                      <boxGeometry args={[11.8, 10.4, 7.6]} />
                      <meshStandardMaterial map={sandstoneTex} roughness={0.8} />
                    </mesh>
                    <mesh position={[-2.5, 5.4, 3.06]}>
                      <boxGeometry args={[9.4, 7.6, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.2}
                        metalness={0.55}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.58 : 0.12}
                      />
                    </mesh>
                    <mesh position={[6.0, 4.0, -0.2]} castShadow={allowShadows}>
                      <boxGeometry args={[6.4, 7.6, 7.0]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.82} />
                    </mesh>
                  </group>

                  <group position={[-2.0, 0, 48.0]} rotation={[0, Math.PI, 0]}>
                    <mesh position={[0, 4.5, -0.6]} castShadow={allowShadows}>
                      <boxGeometry args={[16.5, 8.8, 7.2]} />
                      <meshStandardMaterial map={sandstoneTex} roughness={0.82} />
                    </mesh>
                    <mesh position={[0, 4.5, 3.06]}>
                      <boxGeometry args={[12.5, 6.2, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.2}
                        metalness={0.55}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.55 : 0.12}
                      />
                    </mesh>
                  </group>
                </group>
              );

            case "certifications":
            case "achievements":
              // Monumental Twin-Side Academic Gallery & Honors Plaza
              return (
                <group>
                  <group position={[-2.0, 0, -2.8]}>
                    <mesh position={[0, 0.25, 0]} receiveShadow>
                      <boxGeometry args={[19.2, 0.5, 11.4]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.88} />
                    </mesh>
                    <mesh position={[0, 4.6, -0.6]} castShadow={allowShadows}>
                      <boxGeometry args={[15.8, 8.8, 7.6]} />
                      <meshStandardMaterial map={sandstoneTex} roughness={0.84} />
                    </mesh>
                    <mesh position={[0, 4.6, 3.26]}>
                      <boxGeometry args={[11.2, 6.2, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.22}
                        metalness={0.55}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.5 : 0.1}
                      />
                    </mesh>
                  </group>

                  <group position={[-2.0, 0, 48.0]} rotation={[0, Math.PI, 0]}>
                    <mesh position={[0, 4.0, -0.6]} castShadow={allowShadows}>
                      <boxGeometry args={[14.5, 7.8, 6.8]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.84} />
                    </mesh>
                    <mesh position={[0, 4.0, 2.86]}>
                      <boxGeometry args={[10.0, 5.2, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.22}
                        metalness={0.55}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.5 : 0.1}
                      />
                    </mesh>
                  </group>
                </group>
              );

            case "contact":
              // Grand Twin-Side Career Terminus Overlook Complex + Twin Towers
              return (
                <group>
                  <group position={[-2.0, 0, -2.8]}>
                    <mesh position={[0, 0.25, 0]} receiveShadow>
                      <boxGeometry args={[19.6, 0.5, 11.4]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.88} />
                    </mesh>
                    <mesh position={[0, 4.6, -0.6]} castShadow={allowShadows}>
                      <boxGeometry args={[15.2, 8.8, 7.6]} />
                      <meshStandardMaterial map={concreteTex} roughness={0.82} />
                    </mesh>
                    <mesh position={[0, 4.6, 3.26]}>
                      <boxGeometry args={[10.8, 5.8, 0.14]} />
                      <meshStandardMaterial
                        map={glassTex}
                        roughness={0.2}
                        metalness={0.55}
                        emissiveMap={glassTex}
                        emissive="#fef3c7"
                        emissiveIntensity={isNight ? 0.55 : 0.12}
                      />
                    </mesh>
                    <mesh position={[5.6, 11.0, -0.4]}>
                      <cylinderGeometry args={[0.12, 0.26, 4.8, 8]} />
                      <meshStandardMaterial color="#94a3b8" metalness={0.85} />
                    </mesh>
                    <mesh position={[5.6, 13.5, -0.4]}>
                      <sphereGeometry args={[0.3, 10, 10]} />
                      <meshBasicMaterial color="#a855f7" />
                    </mesh>
                  </group>

                  <group position={[-2.0, 0, 48.0]} rotation={[0, Math.PI, 0]}>
                    <mesh position={[0, 4.0, -0.6]} castShadow={allowShadows}>
                      <boxGeometry args={[14.0, 7.8, 6.8]} />
                      <meshStandardMaterial map={sandstoneTex} roughness={0.82} />
                    </mesh>
                  </group>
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
            {/* Pull-off Paved Forecourt safely clear of highway centerline */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 4.4]} receiveShadow>
              <planeGeometry args={[15.0, 8.0]} />
              <meshStandardMaterial color="#515763" roughness={0.86} />
            </mesh>

            {renderRealisticBuilding()}

            {/* Giant Roadside Steel-Truss Highway Billboard in Grass (clear ahead of campus plaza!) */}
            <group
              position={[sp.stopId === "education" ? 16.5 : 10.5, 0, 10.4]}
              rotation={[0, -Math.PI / 2 + 0.3, 0]}
            >
              {/* 4 Concrete Footing Pads + Steel Truss Upright Pillars */}
              {[-5.1, -1.7, 1.7, 5.1].map((px, pi) => (
                <group key={`leg-${pi}`} position={[px, 0, -0.05]}>
                  <mesh position={[0, 0.08, 0]} receiveShadow>
                    <boxGeometry args={[0.58, 0.16, 0.72]} />
                    <meshStandardMaterial color="#64748b" roughness={0.85} />
                  </mesh>
                  <mesh position={[-0.12, 1.45, -0.1]} castShadow={allowShadows}>
                    <boxGeometry args={[0.1, 2.8, 0.1]} />
                    <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.38} />
                  </mesh>
                  <mesh position={[0.12, 1.45, 0.1]} castShadow={allowShadows}>
                    <boxGeometry args={[0.1, 2.8, 0.1]} />
                    <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.38} />
                  </mesh>
                </group>
              ))}

              {/* Horizontal Steel Lattice Truss Braces */}
              <mesh position={[0, 1.25, -0.05]}>
                <boxGeometry args={[10.8, 0.1, 0.24]} />
                <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.35} />
              </mesh>
              <mesh position={[0, 2.55, -0.05]}>
                <boxGeometry args={[12.8, 0.14, 0.28]} />
                <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.35} />
              </mesh>

              {/* Giant Metallic Billboard Housing (14m x 5.8m) */}
              <mesh position={[0, 5.5, 0]} castShadow={allowShadows}>
                <boxGeometry args={[14.0, 5.8, 0.34]} />
                <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.35} />
              </mesh>

              {/* Crisp High-Contrast Hoarding Canvas Facing Oncoming Highway */}
              <mesh position={[0, 5.5, 0.19]}>
                <planeGeometry args={[13.65, 5.46]} />
                <meshBasicMaterial map={signTex} side={THREE.DoubleSide} />
              </mesh>

              {/* Billboard Floodlight Bracket Arms & Lamps */}
              {[-4.2, -1.4, 1.4, 4.2].map((lx, li) => (
                <group key={`fl-${li}`} position={[lx, 8.48, 0.48]}>
                  <mesh position={[0, 0, -0.22]}>
                    <boxGeometry args={[0.08, 0.08, 0.56]} />
                    <meshStandardMaterial color="#64748b" metalness={0.8} />
                  </mesh>
                  <mesh position={[0, -0.05, 0.06]}>
                    <boxGeometry args={[0.38, 0.1, 0.22]} />
                    <meshBasicMaterial color={isNight ? "#fef08a" : "#e2e8f0"} />
                  </mesh>
                </group>
              ))}

              {/* Visited Status Beacon on Top Center */}
              <mesh position={[0, 8.78, 0.18]}>
                <sphereGeometry args={[0.28, 14, 12]} />
                <meshBasicMaterial color={isVisited ? "#22c55e" : sp.accent} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
