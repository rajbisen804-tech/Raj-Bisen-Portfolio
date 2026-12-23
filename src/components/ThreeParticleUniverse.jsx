import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";
import { buildAllFormations } from "../webgl/particleFormations";

const VERTEX_SHADER = `
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute vec3 aColorA;
  attribute vec3 aColorB;
  attribute float aSizeA;
  attribute float aSizeB;
  attribute float aSeed;

  uniform float uMorph;
  uniform float uTime;
  uniform float uCameraZ;
  uniform float uOffsetX;
  uniform float uAspect;
  uniform vec2 uPointer;
  uniform float uPointerSpeed;
  uniform float uPixelRatio;
  uniform float uPulse;
  uniform float uWarp;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    float t = smoothstep(0.0, 1.0, uMorph);
    vec3 pos = mix(aPosA, aPosB, t);

    // Mid-transition swirl vortex + navigation zoom-warp portal
    float swirlAmt = sin(t * 3.14159265) + uPulse * 0.48;
    float angle = swirlAmt * (1.7 + aSeed * 1.3);
    float cs = cos(angle);
    float sn = sin(angle);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
    pos += normalize(pos + vec3(0.0001)) * swirlAmt * 0.28;

    float motionScale = 1.0 - uReducedMotion;

    // Camera zoom-through radial starfield expansion on cover exit & chapter warp
    float warpAmt = uWarp * motionScale;
    pos.xy *= 1.0 + warpAmt * (0.45 + aSeed * 0.55);
    pos.z += warpAmt * (1.15 + aSeed * 1.35);

    // Continuous smooth floating shimmer
    float drift = uTime * 0.72 + aSeed * 6.28318;
    pos.x += sin(drift) * 0.028 * motionScale;
    pos.y += cos(drift * 0.85) * 0.028 * motionScale;
    pos.z += sin(drift * 1.15) * 0.022 * motionScale;

    // Gentle continuous rotation + smooth mouse tilt
    float rotY = uTime * 0.14 * motionScale + uPointer.x * 0.34;
    float rotX = -uPointer.y * 0.2;
    float cy = cos(rotY);
    float sy = sin(rotY);
    pos.xz = mat2(cy, -sy, sy, cy) * pos.xz;

    float cx = cos(rotX);
    float sx = sin(rotX);
    pos.yz = mat2(cx, -sx, sx, cx) * pos.yz;

    // Mouse attraction (outer ring) & repulsion (inner core) in view space
    vec3 pointerWorld = vec3(uPointer.x * 1.9, uPointer.y * 1.4, 0.25);
    vec3 toCursor = pos - pointerWorld;
    float dist = length(toCursor);
    vec3 dir = normalize(toCursor + vec3(0.0001, 0.0002, 0.0001));
    float repulse = 1.0 - smoothstep(0.0, 0.72, dist);
    float attract = smoothstep(0.32, 0.85, dist) * (1.0 - smoothstep(0.85, 1.7, dist));
    pos += dir * repulse * (0.24 + uPointerSpeed * 0.28) * motionScale;
    pos -= dir * attract * 0.11 * motionScale;

    pos.x += uOffsetX;

    float zView = uCameraZ - pos.z;
    float invZ = 1.0 / max(0.45, zView);
    vec2 projected = vec2(pos.x / max(0.6, uAspect), pos.y) * 2.15 * invZ;

    gl_Position = vec4(projected, clamp((zView - 1.0) / 10.0, -0.99, 0.99), 1.0);

    float baseSize = mix(aSizeA, aSizeB, t);
    gl_PointSize = clamp(baseSize * (4.6 * invZ) * uPixelRatio, 1.3, 18.0);

    // Subtle dynamic color shimmer across studio gold, royal purple, and ocean teal
    vec3 baseCol = mix(aColorA, aColorB, t);
    vec3 shiftCol = vec3(0.78 + 0.22 * sin(uTime + aSeed * 5.0), 0.58 + 0.22 * cos(uTime + aSeed * 3.0), 0.85);
    vColor = mix(baseCol, shiftCol, 0.16 * motionScale);
    vAlpha = clamp(0.58 + invZ * 1.35, 0.35, 1.0);
    vSeed = aSeed;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform float uTime;
  uniform float uReducedMotion;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Bright pinpoint core + radiant inner bloom + soft outer halo
    float core = smoothstep(0.2, 0.0, d);
    float innerBloom = exp(-d * 7.5);
    float outerHalo = exp(-d * 3.2) * 0.28;
    float shimmer = uReducedMotion > 0.5 ? 1.0 : 0.84 + 0.16 * sin(uTime * 2.4 + vSeed * 20.0);

    float lum = (core * 1.65 + innerBloom * 0.9 + outerHalo) * shimmer;
    vec3 finalCol = vColor * lum;
    float alpha = clamp(core + innerBloom * 0.8 + outerHalo, 0.0, 1.0) * vAlpha;
    gl_FragColor = vec4(finalCol, alpha);
  }
`;

function hasWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function ThreeParticleUniverse({
  formation = "brain",
  offsetX = 0,
  transitionPulse = 0,
  coverZoomRef = null,
}) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [supported, setSupported] = useState(true);

  const stateRef = useRef({
    formation,
    offsetX,
    transitionPulse,
    coverZoomRef,
    reducedMotion,
  });
  useEffect(() => {
    stateRef.current = {
      formation,
      offsetX,
      transitionPulse,
      coverZoomRef,
      reducedMotion: Boolean(reducedMotion),
    };
  }, [formation, offsetX, transitionPulse, coverZoomRef, reducedMotion]);

  useEffect(() => {
    if (!hasWebGL()) {
      setSupported(false);
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setSupported(false);
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 6500 : 16000;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.z = 3.5;

    const formations = buildAllFormations(count);
    const initial = formations[stateRef.current.formation] || formations.brain;

    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seeds[i] = ((i * 2654435761) >>> 0) / 4294967296;
    }

    const geometry = new THREE.BufferGeometry();
    const attrPosA = new THREE.BufferAttribute(new Float32Array(initial.positions), 3);
    const attrPosB = new THREE.BufferAttribute(new Float32Array(initial.positions), 3);
    const attrColA = new THREE.BufferAttribute(new Float32Array(initial.colors), 3);
    const attrColB = new THREE.BufferAttribute(new Float32Array(initial.colors), 3);
    const attrSizeA = new THREE.BufferAttribute(new Float32Array(initial.sizes), 1);
    const attrSizeB = new THREE.BufferAttribute(new Float32Array(initial.sizes), 1);

    geometry.setAttribute("position", attrPosA);
    geometry.setAttribute("aPosA", attrPosA);
    geometry.setAttribute("aPosB", attrPosB);
    geometry.setAttribute("aColorA", attrColA);
    geometry.setAttribute("aColorB", attrColB);
    geometry.setAttribute("aSizeA", attrSizeA);
    geometry.setAttribute("aSizeB", attrSizeB);
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uMorph: { value: 1 },
      uTime: { value: 0 },
      uCameraZ: { value: 3.35 },
      uOffsetX: { value: stateRef.current.offsetX },
      uAspect: { value: window.innerWidth / Math.max(1, window.innerHeight) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerSpeed: { value: 0 },
      uPixelRatio: { value: dpr },
      uPulse: { value: 0 },
      uWarp: { value: 0 },
      uReducedMotion: { value: stateRef.current.reducedMotion ? 1 : 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    // Secondary luminous particle trail lines for flowing motion depth
    const trailCount = isMobile ? 280 : 620;
    const trailPositions = new Float32Array(trailCount * 6);
    const trailColors = new Float32Array(trailCount * 6);
    for (let i = 0; i < trailCount; i++) {
      const idx = Math.floor((i / trailCount) * count);
      const p3 = idx * 3;
      const t6 = i * 6;
      const x = initial.positions[p3];
      const y = initial.positions[p3 + 1];
      const z = initial.positions[p3 + 2];
      trailPositions[t6] = x;
      trailPositions[t6 + 1] = y;
      trailPositions[t6 + 2] = z;
      trailPositions[t6 + 3] = x + 0.04;
      trailPositions[t6 + 4] = y + 0.04;
      trailPositions[t6 + 5] = z;

      trailColors[t6] = 0.95;
      trailColors[t6 + 1] = 0.72;
      trailColors[t6 + 2] = 0.2;
      trailColors[t6 + 3] = 0.58;
      trailColors[t6 + 4] = 0.38;
      trailColors[t6 + 5] = 0.96;
    }
    const trailGeo = new THREE.BufferGeometry();
    const trailPosAttr = new THREE.BufferAttribute(trailPositions, 3);
    trailGeo.setAttribute("position", trailPosAttr);
    trailGeo.setAttribute("color", new THREE.BufferAttribute(trailColors, 3));

    const trailMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trailLines = new THREE.LineSegments(trailGeo, trailMat);
    trailLines.frustumCulled = false;
    scene.add(trailLines);

    let activeB = stateRef.current.formation;
    let morphProgress = 1;
    let lastPulseToken = stateRef.current.transitionPulse;
    let pulseAmt = 0;
    let simTime = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const pointer = new THREE.Vector2(0, 0);
    const targetPointer = new THREE.Vector2(0, 0);
    const prevPointer = new THREE.Vector2(0, 0);
    let pointerSpeed = 0;

    const onPointerMove = (e) => {
      targetPointer.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uAspect.value = w / h;
      uniforms.uPixelRatio.value = nextDpr;
    };
    window.addEventListener("resize", onResize);

    const swapTarget = (nextKey) => {
      const nextData = formations[nextKey] || formations.brain;
      if (morphProgress > 0.55) {
        attrPosA.array.set(attrPosB.array);
        attrColA.array.set(attrColB.array);
        attrSizeA.array.set(attrSizeB.array);
        attrPosA.needsUpdate = true;
        attrColA.needsUpdate = true;
        attrSizeA.needsUpdate = true;
      }
      attrPosB.array.set(nextData.positions);
      attrColB.array.set(nextData.colors);
      attrSizeB.array.set(nextData.sizes);
      attrPosB.needsUpdate = true;
      attrColB.needsUpdate = true;
      attrSizeB.needsUpdate = true;
      activeB = nextKey;
      morphProgress = 0;
    };

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const {
        formation: desiredKey,
        offsetX: desiredOffset,
        transitionPulse: pulseToken,
        reducedMotion: isReduced,
      } = stateRef.current;

      uniforms.uReducedMotion.value = isReduced ? 1 : 0;

      if (!isReduced) {
        simTime += dt;
      }

      if (desiredKey !== activeB) {
        swapTarget(desiredKey);
      }

      if (pulseToken !== lastPulseToken) {
        lastPulseToken = pulseToken;
        pulseAmt = 1.0;
      }
      pulseAmt = Math.max(0, pulseAmt - dt * 1.9);

      if (morphProgress < 1) {
        morphProgress = Math.min(1, morphProgress + dt * (isReduced ? 4.0 : 1.05));
      }

      pointer.lerp(targetPointer, Math.min(1, dt * 6));
      const moveDelta = pointer.distanceTo(prevPointer);
      prevPointer.copy(pointer);
      pointerSpeed = THREE.MathUtils.lerp(pointerSpeed, Math.min(1.5, moveDelta * 20), 0.16);

      const isNarrow = window.innerWidth < 960;
      const targetOff = isNarrow ? 0 : desiredOffset;
      uniforms.uOffsetX.value = THREE.MathUtils.lerp(uniforms.uOffsetX.value, targetOff, 0.08);

      const coverProg = stateRef.current.coverZoomRef
        ? stateRef.current.coverZoomRef.current || 0
        : 0;
      const coverWarp = Math.sin(Math.min(1, Math.max(0, coverProg)) * Math.PI);
      const totalWarp = isReduced ? 0 : Math.min(1.25, coverWarp * 0.9 + pulseAmt * 0.85);

      const pullBack =
        Math.sin(morphProgress * Math.PI) * 0.65 -
        pulseAmt * 0.55 -
        coverWarp * 0.95;
      const baseCam = isNarrow ? 3.85 : 3.25;
      uniforms.uCameraZ.value = THREE.MathUtils.lerp(
        uniforms.uCameraZ.value,
        baseCam + pullBack,
        0.12
      );

      uniforms.uMorph.value = morphProgress;
      uniforms.uTime.value = simTime;
      uniforms.uPointer.value.copy(pointer);
      uniforms.uPointerSpeed.value = pointerSpeed;
      uniforms.uPulse.value = pulseAmt;
      uniforms.uWarp.value = THREE.MathUtils.lerp(
        uniforms.uWarp.value,
        totalWarp,
        0.14
      );

      // Update subtle 3D trail segments tracking flowing star currents
      if (!isReduced) {
        const arr = trailPosAttr.array;
        const t = morphProgress;
        for (let i = 0; i < trailCount; i++) {
          const idx = Math.floor((i / trailCount) * count);
          const p3 = idx * 3;
          const t6 = i * 6;
          const hx =
            (attrPosA.array[p3] + (attrPosB.array[p3] - attrPosA.array[p3]) * t) * 0.55 +
            uniforms.uOffsetX.value * 0.45;
          const hy =
            (attrPosA.array[p3 + 1] + (attrPosB.array[p3 + 1] - attrPosA.array[p3 + 1]) * t) *
              0.55 +
            Math.sin(simTime * 0.9 + i) * 0.05;
          const hz =
            (attrPosA.array[p3 + 2] + (attrPosB.array[p3 + 2] - attrPosA.array[p3 + 2]) * t) * 0.55;

          arr[t6 + 3] = arr[t6];
          arr[t6 + 4] = arr[t6 + 1];
          arr[t6 + 5] = arr[t6 + 2];
          arr[t6] = hx;
          arr[t6 + 1] = hy;
          arr[t6 + 2] = hz;
        }
        trailPosAttr.needsUpdate = true;
        trailLines.rotation.y = simTime * 0.14 + pointer.x * 0.3;
        trailLines.rotation.x = -pointer.y * 0.18;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (!supported) {
    return <div className="particle-fallback" aria-hidden="true" />;
  }

  return (
    <canvas
      ref={canvasRef}
      className="ambient-particles-canvas"
      aria-hidden="true"
    />
  );
}
