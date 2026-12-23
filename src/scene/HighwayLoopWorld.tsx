import React, { useEffect, useMemo, useRef } from "react";
import { Environment, Lightformer, Sky, Stars } from "@react-three/drei";
import * as THREE from "three";
import { createHighwayPbrMaps } from "../game/PbrTextures";
import {
  TRACK_LENGTH,
  distanceToRoadXZ,
  sampleTrackAt,
} from "./trackCurve";
import { useDriveStore } from "../store/useDriveStore";

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function buildUvRibbonGeometry(
  offsetLeft: number,
  offsetRight: number,
  y: number,
  segments = 560
) {
  const positions: number[] = [];
  const uvs: number[] = [];

  for (let i = 0; i < segments; i++) {
    const u0 = i / segments;
    const u1 = (i + 1) / segments;
    const a = u0 * TRACK_LENGTH;
    const b = u1 * TRACK_LENGTH;

    const pAL = sampleTrackAt(a, offsetLeft).position;
    const pAR = sampleTrackAt(a, offsetRight).position;
    const pBL = sampleTrackAt(b, offsetLeft).position;
    const pBR = sampleTrackAt(b, offsetRight).position;

    positions.push(
      pAL.x, y, pAL.z,
      pAR.x, y, pAR.z,
      pBL.x, y, pBL.z,
      pBL.x, y, pBL.z,
      pAR.x, y, pAR.z,
      pBR.x, y, pBR.z
    );

    uvs.push(
      0, u0,
      1, u0,
      0, u1,
      0, u1,
      1, u0,
      1, u1
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

export default function HighwayLoopWorld() {
  const quality = useDriveStore((s) => s.quality);
  const atmosphere = useDriveStore((s) => s.atmosphere);
  const isHigh = quality === "high";
  const allowShadows = quality !== "low";
  const isNight = atmosphere === "night";

  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyBottomRef = useRef<THREE.InstancedMesh>(null);
  const canopyTopRef = useRef<THREE.InstancedMesh>(null);
  const bushRef = useRef<THREE.InstancedMesh>(null);
  const studRef = useRef<THREE.InstancedMesh>(null);
  const skylineRef = useRef<THREE.InstancedMesh>(null);

  const highwayMaps = useMemo(() => createHighwayPbrMaps(72), []);

  const {
    roadGeo,
    shoulderGeo,
    leftRailGeo,
    rightRailGeo,
    terrainGeo,
    lamps,
    trees,
    bushes,
    studs,
    skyline,
    startGate,
  } = useMemo(() => {
    const rGeo = buildUvRibbonGeometry(-6.4, 6.4, 0.02, 560);
    const shGeo = buildUvRibbonGeometry(-8.2, 8.2, 0.004, 380);
    const lrGeo = buildUvRibbonGeometry(-7.35, -7.1, 0.56, 360);
    const rrGeo = buildUvRibbonGeometry(7.1, 7.35, 0.56, 360);

    // Sculpted Multi-Octave Realistic Indian Valley & Distant Mountain Terrain
    const tGeo = new THREE.PlaneGeometry(1150, 1150, 92, 92);
    tGeo.rotateX(-Math.PI / 2);
    const pos = tGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cSavannah = new THREE.Color("#7b8856");
    const cOlive = new THREE.Color("#566942");
    const cRock = new THREE.Color("#7c6a5b");
    const cRidge = new THREE.Color("#636778");
    const tmpCol = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const roadDist = distanceToRoadXZ(vx, vz);
      const mask = smoothstep(14, 62, roadDist);
      const outerBoost = smoothstep(155, 390, Math.hypot(vx, vz - 30));

      const hillWave =
        Math.sin(vx * 0.017) * Math.cos(vz * 0.015) * 14 +
        Math.sin(vx * 0.041 + vz * 0.036) * 5.2 +
        Math.cos(vx * 0.08 - vz * 0.07) * 1.9;
      const ridgeWave =
        (Math.abs(Math.sin(vx * 0.009 + vz * 0.007)) * 48 +
          Math.sin(vx * 0.024) * 11) *
        outerBoost;

      const h = Math.max(-0.15, (hillWave + ridgeWave + 5) * mask) - 0.1;
      pos.setY(i, h);

      if (h > 22) {
        tmpCol.copy(cRock).lerp(cRidge, Math.min(1, (h - 22) / 28));
      } else if (h > 6) {
        tmpCol.copy(cOlive).lerp(cRock, (h - 6) / 16);
      } else {
        const patch = (Math.sin(vx * 0.09) * Math.cos(vz * 0.09) + 1) * 0.5;
        tmpCol.copy(cSavannah).lerp(cOlive, patch);
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    tGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    tGeo.computeVertexNormals();

    // Lamps
    const lampList: Array<{ x: number; z: number; ry: number }> = [];
    for (let s = 12; s < TRACK_LENGTH; s += 32) {
      const samp = sampleTrackAt(s, -7.8);
      lampList.push({ x: samp.position.x, z: samp.position.z, ry: samp.headingY });
    }

    // Road Cat's-Eye Reflective Studs along center & edges
    const studList: Array<{ x: number; z: number }> = [];
    for (let s = 0; s < TRACK_LENGTH; s += 11) {
      const c = sampleTrackAt(s, 0).position;
      studList.push({ x: c.x, z: c.z });
    }

    // Organic Natural Trees & Roadside Scrub Bushes (Instanced!)
    let seed = 109;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const treeData: Array<{ x: number; z: number; s: number; rot: number; tint: string }> = [];
    const foliagePalette = ["#4d6738", "#5b7642", "#40582f", "#687b44", "#546b40"];
    for (let i = 0; i < 340; i++) {
      const s = rand() * TRACK_LENGTH;
      const side = rand() < 0.5 ? -1 : 1;
      const off = 16.5 + rand() * 58;
      const p = sampleTrackAt(s, side * off).position;
      if (distanceToRoadXZ(p.x, p.z) < 15.0) continue;
      treeData.push({
        x: p.x,
        z: p.z,
        s: 0.8 + rand() * 0.72,
        rot: rand() * Math.PI * 2,
        tint: foliagePalette[i % foliagePalette.length],
      });
    }

    const bushData: Array<{ x: number; z: number; s: number; tint: string }> = [];
    for (let i = 0; i < 460; i++) {
      const s = rand() * TRACK_LENGTH;
      const side = rand() < 0.5 ? -1 : 1;
      const off = 10.6 + rand() * 14;
      const p = sampleTrackAt(s, side * off).position;
      if (distanceToRoadXZ(p.x, p.z) < 10.2) continue;
      bushData.push({
        x: p.x,
        z: p.z,
        s: 0.5 + rand() * 0.7,
        tint: foliagePalette[(i + 2) % foliagePalette.length],
      });
    }

    // Distant Horizon City Skyline Towers strictly far outside the expressway loop
    const skylineData: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];
    for (let i = 0; i < 46; i++) {
      const ang = (i / 46) * Math.PI * 2;
      const dist = 325 + (i % 4) * 34;
      const sx = Math.cos(ang) * dist;
      const sz = Math.sin(ang) * dist + 25;
      if (distanceToRoadXZ(sx, sz) < 85) continue;
      skylineData.push({
        x: sx,
        z: sz,
        w: 11 + (i % 5) * 4.5,
        h: 26 + ((i * 11) % 54),
        d: 11 + (i % 3) * 4,
      });
    }

    const startSamp = sampleTrackAt(6, 0);

    return {
      roadGeo: rGeo,
      shoulderGeo: shGeo,
      leftRailGeo: lrGeo,
      rightRailGeo: rrGeo,
      terrainGeo: tGeo,
      lamps: lampList,
      trees: treeData,
      bushes: bushData,
      studs: studList,
      skyline: skylineData,
      startGate: startSamp,
    };
  }, []);

  // Populate InstancedMesh Matrices & Organic Color Variations
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    const activeTreeCount =
      quality === "low" ? Math.min(120, trees.length) : quality === "medium" ? Math.min(220, trees.length) : trees.length;
    const activeBushCount =
      quality === "low" ? Math.min(160, bushes.length) : quality === "medium" ? Math.min(340, bushes.length) : bushes.length;

    if (treeTrunkRef.current && canopyBottomRef.current && canopyTopRef.current) {
      treeTrunkRef.current.count = activeTreeCount;
      canopyBottomRef.current.count = activeTreeCount;
      canopyTopRef.current.count = activeTreeCount;

      for (let i = 0; i < activeTreeCount; i++) {
        const t = trees[i];
        dummy.position.set(t.x, 1.55 * t.s, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.updateMatrix();
        treeTrunkRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 3.65 * t.s, t.z);
        dummy.scale.set(t.s * 1.15, t.s * 0.85, t.s * 1.05);
        dummy.updateMatrix();
        canopyBottomRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x + 0.45 * t.s, 4.55 * t.s, t.z - 0.35 * t.s);
        dummy.scale.set(t.s * 0.85, t.s * 0.72, t.s * 0.85);
        dummy.updateMatrix();
        canopyTopRef.current.setMatrixAt(i, dummy.matrix);

        col.set(t.tint);
        canopyBottomRef.current.setColorAt(i, col);
        canopyTopRef.current.setColorAt(i, col.clone().offsetHSL(0.01, 0, 0.04));
      }
      treeTrunkRef.current.instanceMatrix.needsUpdate = true;
      canopyBottomRef.current.instanceMatrix.needsUpdate = true;
      canopyTopRef.current.instanceMatrix.needsUpdate = true;
      if (canopyBottomRef.current.instanceColor) canopyBottomRef.current.instanceColor.needsUpdate = true;
      if (canopyTopRef.current.instanceColor) canopyTopRef.current.instanceColor.needsUpdate = true;
    }

    if (bushRef.current) {
      bushRef.current.count = activeBushCount;
      for (let i = 0; i < activeBushCount; i++) {
        const b = bushes[i];
        dummy.position.set(b.x, 0.32 * b.s, b.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(b.s * 1.2, b.s * 0.58, b.s);
        dummy.updateMatrix();
        bushRef.current.setMatrixAt(i, dummy.matrix);
        col.set(b.tint);
        bushRef.current.setColorAt(i, col);
      }
      bushRef.current.instanceMatrix.needsUpdate = true;
      if (bushRef.current.instanceColor) bushRef.current.instanceColor.needsUpdate = true;
    }

    if (studRef.current) {
      studRef.current.count = studs.length;
      for (let i = 0; i < studs.length; i++) {
        dummy.position.set(studs[i].x, 0.045, studs[i].z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        studRef.current.setMatrixAt(i, dummy.matrix);
      }
      studRef.current.instanceMatrix.needsUpdate = true;
    }

    if (skylineRef.current) {
      skylineRef.current.count = skyline.length;
      for (let i = 0; i < skyline.length; i++) {
        const b = skyline[i];
        dummy.position.set(b.x, b.h * 0.5 - 2, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        skylineRef.current.setMatrixAt(i, dummy.matrix);
      }
      skylineRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [quality, trees, bushes, studs, skyline]);

  useEffect(() => {
    return () => {
      highwayMaps.dispose();
      roadGeo.dispose();
      shoulderGeo.dispose();
      leftRailGeo.dispose();
      rightRailGeo.dispose();
      terrainGeo.dispose();
    };
  }, [highwayMaps, roadGeo, shoulderGeo, leftRailGeo, rightRailGeo, terrainGeo]);

  return (
    <group>
      {/* Crisp Bright Daylight vs Illuminated Moonlit Night Atmosphere */}
      <color attach="background" args={[isNight ? "#1b2847" : "#a8d0eb"]} />
      <fog
        attach="fog"
        args={[isNight ? "#223256" : "#c7dff0", isNight ? 88 : 96, isNight ? 340 : 410]}
      />

      {!isNight ? (
        <Sky
          distance={450000}
          sunPosition={[120, 68, -140]}
          inclination={0.44}
          azimuth={0.22}
          turbidity={3.0}
          rayleigh={1.1}
          mieCoefficient={0.004}
          mieDirectionalG={0.82}
        />
      ) : (
        <group>
          <Stars
            radius={190}
            depth={50}
            count={isHigh ? 2400 : 1100}
            factor={3.6}
            saturation={0.25}
            fade
          />
          {/* Glowing Full Moon illuminating Night Highway */}
          <mesh position={[118, 74, -175]}>
            <sphereGeometry args={[7.5, 24, 24]} />
            <meshBasicMaterial color="#e0f2fe" />
          </mesh>
        </group>
      )}

      {/* Procedural Daylight / Moonlit HDRI IBL Reflections (Zero external .hdr fetch!) */}
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={isNight ? 2.1 : 3.2}
          color={isNight ? "#bae6fd" : "#fff7ed"}
          scale={[50, 16, 1]}
          position={[40, 22, -50]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={isNight ? 1.5 : 2.2}
          color={isNight ? "#7dd3fc" : "#ffffff"}
          scale={24}
          position={[0, 38, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 1.3 : 1.9}
          color={isNight ? "#60a5fa" : "#dbeafe"}
          scale={[60, 16, 1]}
          position={[-40, 20, 40]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Sun / Bright Moonlight + Balanced Ambient & Bounce Lighting */}
      <ambientLight intensity={isNight ? 0.62 : 0.72} color={isNight ? "#cbd5e1" : "#fffcf5"} />
      <hemisphereLight
        args={[
          isNight ? "#7dd3fc" : "#dbeafe",
          isNight ? "#263147" : "#626d4f",
          isNight ? 0.95 : 1.15,
        ]}
      />
      <directionalLight
        position={[115, 66, -125]}
        intensity={isNight ? 1.35 : 2.65}
        color={isNight ? "#bfdbfe" : "#fff4e0"}
        castShadow={allowShadows}
        shadow-mapSize-width={isHigh ? 2048 : 1024}
        shadow-mapSize-height={isHigh ? 2048 : 1024}
        shadow-camera-left={-220}
        shadow-camera-right={220}
        shadow-camera-top={220}
        shadow-camera-bottom={-220}
        shadow-camera-near={15}
        shadow-camera-far={340}
        shadow-bias={-0.0005}
      />

      {/* Sculpted Displaced Valley Hills & Distant Mountains */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Highway Aggregate Soil Verge & Photorealistic PBR Asphalt Road */}
      <mesh geometry={shoulderGeo} receiveShadow>
        <meshStandardMaterial color="#6e6659" roughness={0.92} />
      </mesh>
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial
          map={highwayMaps.map}
          roughnessMap={highwayMaps.roughnessMap}
          bumpMap={highwayMaps.bumpMap}
          bumpScale={0.05}
          metalness={0.12}
          envMapIntensity={1.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Distant Horizon City Skyline Towers */}
      <instancedMesh ref={skylineRef} args={[undefined, undefined, skyline.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={isNight ? "#334155" : "#475569"}
          roughness={0.45}
          metalness={0.5}
          emissive={isNight ? "#475569" : "#1e293b"}
          emissiveIntensity={isNight ? 0.55 : 0.12}
        />
      </instancedMesh>

      {/* Galvanized Steel Armco Highway Guardrails */}
      <mesh geometry={leftRailGeo}>
        <meshStandardMaterial color="#a3aebf" metalness={0.78} roughness={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rightRailGeo}>
        <meshStandardMaterial color="#a3aebf" metalness={0.78} roughness={0.28} side={THREE.DoubleSide} />
      </mesh>

      {/* Reflective Center Road Cat's-Eye Studs */}
      <instancedMesh ref={studRef} args={[undefined, undefined, studs.length]}>
        <boxGeometry args={[0.16, 0.04, 0.16]} />
        <meshBasicMaterial color="#fde047" />
      </instancedMesh>

      {/* Roadside Origin Mileposts cleanly outside guardrails (highway completely clear ahead!) */}
      <group
        position={[startGate.position.x, 0, startGate.position.z]}
        rotation={[0, startGate.headingY, 0]}
      >
        <mesh position={[-9.8, 1.4, 0]} castShadow={allowShadows}>
          <cylinderGeometry args={[0.14, 0.18, 2.8, 10]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[-9.8, 2.8, 0]}>
          <sphereGeometry args={[0.24, 12, 10]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
        <mesh position={[9.8, 1.4, 0]} castShadow={allowShadows}>
          <cylinderGeometry args={[0.14, 0.18, 2.8, 10]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[9.8, 2.8, 0]}>
          <sphereGeometry args={[0.24, 12, 10]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
      </group>

      {/* Highway Sodium Streetlight Masts */}
      {lamps.map((l, i) => (
        <group key={`lamp-${i}`} position={[l.x, 0, l.z]} rotation={[0, l.ry, 0]}>
          <mesh position={[0, 3.6, 0]} castShadow={allowShadows}>
            <cylinderGeometry args={[0.09, 0.14, 7.2, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.78} roughness={0.35} />
          </mesh>
          <mesh position={[0.75, 7.1, 0]}>
            <boxGeometry args={[1.6, 0.14, 0.36]} />
            <meshStandardMaterial color="#475569" metalness={0.7} />
          </mesh>
          <mesh position={[1.15, 7.0, 0]}>
            <boxGeometry args={[0.72, 0.08, 0.28]} />
            <meshBasicMaterial color={isNight ? "#fef08a" : "#ffcf87"} />
          </mesh>
          {isNight && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.03, 0]}>
              <circleGeometry args={[3.6, 16]} />
              <meshBasicMaterial color="#fde68a" transparent opacity={0.07} depthWrite={false} />
            </mesh>
          )}
        </group>
      ))}

      {/* Smooth Organic Deciduous Roadside Trees & Ground Shrubs */}
      <instancedMesh
        ref={treeTrunkRef}
        args={[undefined, undefined, trees.length]}
        castShadow={allowShadows}
      >
        <cylinderGeometry args={[0.16, 0.3, 3.2, 10]} />
        <meshStandardMaterial color="#423326" roughness={0.94} />
      </instancedMesh>
      <instancedMesh
        ref={canopyBottomRef}
        args={[undefined, undefined, trees.length]}
        castShadow={allowShadows}
      >
        <sphereGeometry args={[1.95, 14, 10]} />
        <meshStandardMaterial roughness={0.86} metalness={0.04} />
      </instancedMesh>
      <instancedMesh
        ref={canopyTopRef}
        args={[undefined, undefined, trees.length]}
        castShadow={allowShadows}
      >
        <sphereGeometry args={[1.5, 14, 10]} />
        <meshStandardMaterial roughness={0.84} metalness={0.04} />
      </instancedMesh>
      <instancedMesh
        ref={bushRef}
        args={[undefined, undefined, bushes.length]}
      >
        <sphereGeometry args={[0.85, 10, 8]} />
        <meshStandardMaterial roughness={0.92} />
      </instancedMesh>
    </group>
  );
}
