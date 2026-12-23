import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import {
  CHECKPOINTS,
  PROJECTS_CITY_BUILDINGS,
  ROAD_WIDTH,
} from "./routeCheckpoints";

function makeBillboardTexture({ topLabel, title, accent }) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 220;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0a0a14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = accent;
  ctx.fillRect(10, 10, canvas.width - 20, 44);

  ctx.fillStyle = "#09090d";
  ctx.font = "800 24px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(topLabel, canvas.width / 2, 41);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 48px Anton, Impact, sans-serif";
  ctx.fillText(title.toUpperCase(), canvas.width / 2, 148);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBuildingTexture(building) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0c0c14";
  ctx.fillRect(0, 0, 256, 512);

  // Illuminated architectural window grid
  for (let row = 4; row < 20; row++) {
    for (let col = 0; col < 5; col++) {
      const lit = (row * 7 + col * 3) % 5 !== 0;
      ctx.fillStyle = lit ? building.color : "#171726";
      ctx.globalAlpha = lit ? 0.55 : 0.9;
      ctx.fillRect(24 + col * 44, 14 + row * 23, 28, 12);
    }
  }
  ctx.globalAlpha = 1;

  // Facade header banner
  ctx.fillStyle = "#08080f";
  ctx.fillRect(10, 16, 236, 76);
  ctx.strokeStyle = building.color;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 16, 236, 76);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 26px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(building.title, 128, 49);

  ctx.fillStyle = building.color;
  ctx.font = "600 15px Inter, sans-serif";
  ctx.fillText(building.subtitle, 128, 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function DrivingWorld3D({
  telemetryRef,
  activeZoneAccent,
  activeSkyHex,
  activeFogHex,
  exploreMode,
  onSelectProjectBuilding,
  onWebGLUnavailable,
}) {
  const hostRef = useRef(null);
  const targetColorsRef = useRef({
    sky: new THREE.Color(activeSkyHex || "#120c26"),
    fog: new THREE.Color(activeFogHex || "#1b1238"),
    accent: new THREE.Color(activeZoneAccent || "#a78bfa"),
  });
  const cameraRigRef = useRef({ fov: 64, pitchOffset: 0 });

  useEffect(() => {
    targetColorsRef.current.sky.set(activeSkyHex || "#120c26");
    targetColorsRef.current.fog.set(activeFogHex || "#1b1238");
    targetColorsRef.current.accent.set(activeZoneAccent || "#a78bfa");
  }, [activeZoneAccent, activeSkyHex, activeFogHex]);

  // GSAP camera zoom-in during Explore Destination
  useEffect(() => {
    const tween = gsap.to(cameraRigRef.current, {
      fov: exploreMode ? 43 : 64,
      pitchOffset: exploreMode ? 0.08 : 0,
      duration: 0.45,
      ease: "power3.out",
    });
    return () => tween.kill();
  }, [exploreMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) {
        onWebGLUnavailable?.();
        return undefined;
      }

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLUnavailable?.();
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const handleContextLost = (e) => {
      e.preventDefault();
      onWebGLUnavailable?.();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const scene = new THREE.Scene();
    const initSky = new THREE.Color(activeSkyHex || "#120c26");
    const initFog = new THREE.Color(activeFogHex || "#1b1238");
    scene.background = initSky;
    scene.fog = new THREE.FogExp2(initFog.getHex(), 0.0082);

    const camera = new THREE.PerspectiveCamera(
      64,
      window.innerWidth / window.innerHeight,
      0.1,
      460
    );
    camera.position.set(0, 1.52, 0);

    // Ambient, Hemisphere & Moon/Horizon Directional Light
    const hemiLight = new THREE.HemisphereLight(0xa78bfa, 0x0b0b12, 0.88);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfef3c7, 0.85);
    dirLight.position.set(22, 48, 30);
    scene.add(dirLight);

    // Car Front Headlights illuminating road ahead
    const headLeft = new THREE.SpotLight(0xfffbeb, 68, 125, Math.PI / 5.2, 0.52, 1.25);
    const headRight = new THREE.SpotLight(0xfffbeb, 68, 125, Math.PI / 5.2, 0.52, 1.25);
    const headTargetLeft = new THREE.Object3D();
    const headTargetRight = new THREE.Object3D();
    scene.add(headLeft, headRight, headTargetLeft, headTargetRight);
    headLeft.target = headTargetLeft;
    headRight.target = headTargetRight;

    // Continuous Ground + Moving Highway Asphalt Deck (follows camera Z snapped)
    const disposableTextures = [];
    const disposableGeos = [];
    const disposableMats = [];

    const trackGeo = (g) => {
      disposableGeos.push(g);
      return g;
    };
    const trackMat = (m) => {
      disposableMats.push(m);
      return m;
    };

    const terrainGeo = trackGeo(new THREE.PlaneGeometry(360, 420));
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x08080e,
        roughness: 0.96,
        metalness: 0.05,
      })
    );
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrain);

    const roadGeo = trackGeo(new THREE.PlaneGeometry(ROAD_WIDTH, 420));
    roadGeo.rotateX(-Math.PI / 2);
    const roadMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x161622,
        roughness: 0.72,
        metalness: 0.14,
      })
    );
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.position.y = 0.02;
    scene.add(roadMesh);

    // Shoulder Guardrails & Side Neon Trim
    const edgeStripGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.08, 420));
    const edgeStripMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xe5af28 })
    );
    const leftEdge = new THREE.Mesh(edgeStripGeo, edgeStripMat);
    leftEdge.position.set(-ROAD_WIDTH / 2 + 0.45, 0.05, 0);
    const rightEdge = new THREE.Mesh(edgeStripGeo, edgeStripMat);
    rightEdge.position.set(ROAD_WIDTH / 2 - 0.45, 0.05, 0);
    scene.add(leftEdge, rightEdge);

    // Pooled Center Lane Dashes
    const DASH_COUNT = 26;
    const DASH_STRIDE = 14;
    const dashGeo = trackGeo(new THREE.PlaneGeometry(0.24, 5.8));
    dashGeo.rotateX(-Math.PI / 2);
    const dashMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.84 })
    );
    const dashes = [];
    for (let i = 0; i < DASH_COUNT; i++) {
      const m = new THREE.Mesh(dashGeo, dashMat);
      m.position.y = 0.04;
      scene.add(m);
      dashes.push(m);
    }

    // Pooled Roadside Streetlights (Left & Right)
    const LAMP_COUNT = 16;
    const LAMP_STRIDE = 22;
    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 6));
    const poleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 }));
    const bulbGeo = trackGeo(new THREE.BoxGeometry(1.1, 0.18, 0.36));
    const bulbMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    const lampPairs = [];
    for (let i = 0; i < LAMP_COUNT; i++) {
      const grp = new THREE.Group();
      const lPole = new THREE.Mesh(poleGeo, poleMat);
      lPole.position.set(-ROAD_WIDTH / 2 - 1.2, 3.1, 0);
      const lBulb = new THREE.Mesh(bulbGeo, bulbMat);
      lBulb.position.set(-ROAD_WIDTH / 2 - 0.45, 6.1, 0);

      const rPole = new THREE.Mesh(poleGeo, poleMat);
      rPole.position.set(ROAD_WIDTH / 2 + 1.2, 3.1, 0);
      const rBulb = new THREE.Mesh(bulbGeo, bulbMat);
      rBulb.position.set(ROAD_WIDTH / 2 + 0.45, 6.1, 0);

      grp.add(lPole, lBulb, rPole, rBulb);
      scene.add(grp);
      lampPairs.push(grp);
    }

    // Pooled Stylized Trees along highway flanks
    const TREE_COUNT = 26;
    const TREE_STRIDE = 14;
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 5));
    const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2d1f18 }));
    const crownGeo = trackGeo(new THREE.ConeGeometry(1.85, 5.4, 6));
    const crownMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x132a23, roughness: 0.85 })
    );
    const trees = [];
    for (let i = 0; i < TREE_COUNT; i++) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.1;
      const crown = new THREE.Mesh(crownGeo, crownMat);
      crown.position.y = 4.4;
      tree.add(trunk, crown);
      const side = i % 2 === 0 ? -1 : 1;
      const spread = ROAD_WIDTH / 2 + 4.8 + ((i * 7) % 14);
      tree.position.set(side * spread, 0, 0);
      const sc = 0.82 + (i % 4) * 0.22;
      tree.scale.setScalar(sc);
      scene.add(tree);
      trees.push(tree);
    }

    // Horizon Mountains & Floating Dynamic Clouds (follow camera distance far ahead)
    const horizonGroup = new THREE.Group();
    const mtnGeo = trackGeo(new THREE.ConeGeometry(34, 48, 5));
    const mtnMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x11111c,
        roughness: 0.92,
        flatShading: true,
      })
    );
    for (let i = 0; i < 14; i++) {
      const peak = new THREE.Mesh(mtnGeo, mtnMat);
      const side = i % 2 === 0 ? -1 : 1;
      peak.position.set(side * (42 + (i % 5) * 24), 16 + (i % 3) * 6, -150 - i * 16);
      peak.scale.set(1.2 + (i % 3) * 0.35, 0.8 + (i % 4) * 0.25, 1);
      horizonGroup.add(peak);
    }

    const cloudGeo = trackGeo(new THREE.BoxGeometry(22, 3.4, 9));
    const cloudMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0x2a2444, transparent: true, opacity: 0.42 })
    );
    const clouds = [];
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Mesh(cloudGeo, cloudMat);
      c.position.set((i - 3.5) * 26, 26 + (i % 3) * 6, -165 - (i % 4) * 32);
      horizonGroup.add(c);
      clouds.push(c);
    }
    scene.add(horizonGroup);

    // Night Starfield + Speed Dust Tunnel
    const STAR_COUNT = isMobile ? 160 : 320;
    const starPos = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 240;
      starPos[i * 3 + 1] = 3.5 + Math.random() * 58;
      starPos[i * 3 + 2] = -Math.random() * 240;
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.45,
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
      })
    );
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Build all 10 Checkpoint Arch Gantries along the Highway
    const gantryPostGeo = trackGeo(new THREE.BoxGeometry(0.45, 7.6, 0.45));
    const gantryCrossGeo = trackGeo(new THREE.BoxGeometry(ROAD_WIDTH + 2.6, 0.38, 0.5));
    const signGeo = trackGeo(new THREE.PlaneGeometry(10.6, 3.05));
    const bayPadGeo = trackGeo(new THREE.PlaneGeometry(ROAD_WIDTH - 1.2, 5.2));
    bayPadGeo.rotateX(-Math.PI / 2);

    CHECKPOINTS.forEach((cp) => {
      const grp = new THREE.Group();
      grp.position.set(0, 0, -cp.z);

      const neonMat = trackMat(new THREE.MeshBasicMaterial({ color: cp.accent }));
      const leftPost = new THREE.Mesh(gantryPostGeo, neonMat);
      leftPost.position.set(-ROAD_WIDTH / 2 - 1.1, 3.8, 0);
      const rightPost = new THREE.Mesh(gantryPostGeo, neonMat);
      rightPost.position.set(ROAD_WIDTH / 2 + 1.1, 3.8, 0);
      const cross = new THREE.Mesh(gantryCrossGeo, neonMat);
      cross.position.set(0, 7.45, 0);

      const tex = makeBillboardTexture({
        topLabel: `${cp.gantryTag} · STOP ${cp.stopNum}`,
        title: cp.label,
        accent: cp.accent,
      });
      disposableTextures.push(tex);
      const signMat = trackMat(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      const signBoard = new THREE.Mesh(signGeo, signMat);
      signBoard.position.set(0, 6.2, 0.35);

      const bayMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: cp.accent,
          transparent: true,
          opacity: 0.16,
        })
      );
      const bayPad = new THREE.Mesh(bayPadGeo, bayMat);
      bayPad.position.set(0, 0.03, 0);

      grp.add(leftPost, rightPost, cross, signBoard, bayPad);
      scene.add(grp);
    });

    // Build STOP 04: 3D Projects City Roadside Skyscrapers
    const clickableBuildings = [];
    PROJECTS_CITY_BUILDINGS.forEach((b) => {
      const w = b.featured ? 9.5 : 7.8;
      const d = b.featured ? 9.5 : 7.8;
      const bGeo = trackGeo(new THREE.BoxGeometry(w, b.height, d));
      const tex = makeBuildingTexture(b);
      disposableTextures.push(tex);

      const sideMat = trackMat(new THREE.MeshBasicMaterial({ map: tex }));
      const roofMat = trackMat(new THREE.MeshBasicMaterial({ color: b.color }));
      const darkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0b0b12 }));

      const mesh = new THREE.Mesh(bGeo, [
        sideMat,
        sideMat,
        roofMat,
        darkMat,
        sideMat,
        sideMat,
      ]);
      mesh.position.set(
        b.side * (ROAD_WIDTH / 2 + 8.5),
        b.height / 2,
        -b.offsetZ
      );
      mesh.userData = { projectId: b.id };
      scene.add(mesh);
      clickableBuildings.push(mesh);
    });

    // Click handler for 3D Project Buildings
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const handlePointerDown = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableBuildings, false);
      if (hits.length > 0 && hits[0].object.userData?.projectId) {
        onSelectProjectBuilding?.(hits[0].object.userData.projectId);
      }
    };
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // Master 60fps World Synchronization Loop
    let rafId;
    const renderFrame = (time) => {
      const t = telemetryRef.current;
      const dist = t.distance;
      const camX = t.laneX;
      const camZ = -dist;
      const speedNorm = Math.min(1, t.speedKmh / 140);

      // Update camera position, cockpit roll, speed FOV punch, and subtle road bounce
      const roadBounce = t.speedKmh > 2 ? Math.sin(time * 0.022) * 0.018 * speedNorm : 0;
      camera.position.set(camX, 1.52 + roadBounce, camZ);
      camera.fov = cameraRigRef.current.fov + speedNorm * 6.5;
      camera.updateProjectionMatrix();

      camera.lookAt(
        camX * 0.72,
        1.28 + cameraRigRef.current.pitchOffset,
        camZ - 64
      );
      camera.rotation.z = -t.steerAngle * 0.032;

      // Smoothly transition sky, fog, and road edge accent colors
      scene.background.lerp(targetColorsRef.current.sky, 0.045);
      scene.fog.color.lerp(targetColorsRef.current.fog, 0.045);
      edgeStripMat.color.lerp(targetColorsRef.current.accent, 0.05);
      hemiLight.color.lerp(targetColorsRef.current.accent, 0.04);

      // Keep continuous asphalt, terrain, horizon mountains & clouds sliding with car
      terrain.position.z = camZ - 140;
      roadMesh.position.z = camZ - 140;
      leftEdge.position.z = camZ - 140;
      rightEdge.position.z = camZ - 140;
      horizonGroup.position.z = camZ;

      clouds.forEach((cloud, i) => {
        cloud.position.x += Math.sin(time * 0.0004 + i) * 0.008;
      });

      // Headlights track car bumper forward
      headLeft.position.set(camX - 0.7, 0.9, camZ - 0.8);
      headTargetLeft.position.set(camX - 1.2, 0.02, camZ - 42);
      headRight.position.set(camX + 0.7, 0.9, camZ - 0.8);
      headTargetRight.position.set(camX + 1.2, 0.02, camZ - 42);

      // Recycle lane dashes, lamps, trees, and star/speed particles infinitely ahead of camera
      const baseDash = Math.floor(dist / DASH_STRIDE) * DASH_STRIDE;
      for (let i = 0; i < DASH_COUNT; i++) {
        dashes[i].position.z = -(baseDash + i * DASH_STRIDE);
      }

      const baseLamp = Math.floor(dist / LAMP_STRIDE) * LAMP_STRIDE;
      for (let i = 0; i < LAMP_COUNT; i++) {
        lampPairs[i].position.z = -(baseLamp + i * LAMP_STRIDE);
      }

      const baseTree = Math.floor(dist / TREE_STRIDE) * TREE_STRIDE;
      for (let i = 0; i < TREE_COUNT; i++) {
        trees[i].position.z = -(baseTree + i * TREE_STRIDE);
      }

      // Wrap star/dust particle tunnel cleanly around camZ
      const posAttr = starGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < STAR_COUNT; i++) {
        let pz = arr[i * 3 + 2];
        if (pz > camZ + 8) {
          pz = camZ - 220 - Math.random() * 20;
          arr[i * 3 + 2] = pz;
        } else if (pz < camZ - 245) {
          pz = camZ - 12;
          arr[i * 3 + 2] = pz;
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      disposableTextures.forEach((tx) => tx.dispose());
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [onSelectProjectBuilding, onWebGLUnavailable, telemetryRef]);

  return <div ref={hostRef} className="world-canvas-layer" />;
}
