import * as THREE from "three";

export interface HighwayPbrMaps {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates coupled Albedo, Roughness, and Bump maps for a realistic multi-lane
 * asphalt highway with polished tire-wear wheel tracks, micro aggregate grain,
 * crack joints, shoulder yellow/white markings, and center broken dividers.
 */
export function createHighwayPbrMaps(repeatLength = 68): HighwayPbrMaps {
  const S = 512;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = S;
  albedoCanvas.height = S;
  const aCtx = albedoCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = S;
  roughCanvas.height = S;
  const rCtx = roughCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = S;
  bumpCanvas.height = S;
  const bCtx = bumpCanvas.getContext("2d")!;

  // Base weathered natural slate-grey highway asphalt
  aCtx.fillStyle = "#484f5b";
  aCtx.fillRect(0, 0, S, S);

  rCtx.fillStyle = "#c0c0c0"; // ~0.75 roughness
  rCtx.fillRect(0, 0, S, S);

  bCtx.fillStyle = "#787878";
  bCtx.fillRect(0, 0, S, S);

  // Mineral aggregate speckle grain across all 3 PBR channels
  for (let i = 0; i < 8500; i++) {
    const x = (i * 73 + (i % 19) * 11) % S;
    const y = (i * 137 + (i % 23) * 7) % S;
    const sz = i % 5 === 0 ? 2 : 1;

    const shade = i % 3 === 0 ? 94 : i % 3 === 1 ? 62 : 78;
    aCtx.fillStyle = `rgb(${shade},${shade + 3},${shade + 7})`;
    aCtx.fillRect(x, y, sz, sz);

    const bShade = i % 2 === 0 ? 156 : 92;
    bCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
    bCtx.fillRect(x, y, sz, sz);
  }

  // Polished darker wheel tracks (lower roughness so warm sunset sky reflects cleanly!)
  const tracks = [88, 168, 304, 384];
  tracks.forEach((tx) => {
    const grad = aCtx.createLinearGradient(tx, 0, tx + 42, 0);
    grad.addColorStop(0, "rgba(18,20,25,0)");
    grad.addColorStop(0.5, "rgba(16,18,22,0.42)");
    grad.addColorStop(1, "rgba(18,20,25,0)");
    aCtx.fillStyle = grad;
    aCtx.fillRect(tx, 0, 42, S);

    const rGrad = rCtx.createLinearGradient(tx, 0, tx + 42, 0);
    rGrad.addColorStop(0, "rgba(105,105,105,0)");
    rGrad.addColorStop(0.5, "rgba(95,95,95,0.75)");
    rGrad.addColorStop(1, "rgba(105,105,105,0)");
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(tx, 0, 42, S);
  });

  // Subtle asphalt thermal seam crack lines
  aCtx.strokeStyle = "rgba(15,17,21,0.45)";
  aCtx.lineWidth = 1.5;
  aCtx.beginPath();
  aCtx.moveTo(0, 148);
  aCtx.lineTo(180, 154);
  aCtx.lineTo(512, 144);
  aCtx.moveTo(0, 392);
  aCtx.lineTo(310, 386);
  aCtx.lineTo(512, 396);
  aCtx.stroke();

  // Solid Outer Highway Edge Shoulder Lines (slightly weathered off-white)
  aCtx.fillStyle = "#e6e4dd";
  aCtx.fillRect(16, 0, 9, S);
  aCtx.fillRect(S - 25, 0, 9, S);

  // Indian National Highway style yellow edge cautionary pin-stripes
  aCtx.fillStyle = "#d99f1c";
  aCtx.fillRect(30, 0, 5, S);
  aCtx.fillRect(S - 35, 0, 5, S);

  // Center Broken Lane Dividers (2 crisp weathered dashes)
  aCtx.fillStyle = "#eceae3";
  aCtx.fillRect(251, 20, 10, 185);
  aCtx.fillRect(251, 276, 10, 185);

  const setup = (c: HTMLCanvasElement, isColor: boolean) => {
    const tx = new THREE.CanvasTexture(c);
    tx.wrapS = THREE.RepeatWrapping;
    tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(1, repeatLength);
    tx.anisotropy = 8;
    if (isColor) tx.colorSpace = THREE.SRGBColorSpace;
    tx.needsUpdate = true;
    return tx;
  };

  const map = setup(albedoCanvas, true);
  const roughnessMap = setup(roughCanvas, false);
  const bumpMap = setup(bumpCanvas, false);

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function createCurtainWallGlassTexture(
  title: string,
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#1c222b";
  ctx.fillRect(0, 0, 512, 512);

  // Architectural glass floor plates reflecting golden-hour warmth
  for (let row = 2; row < 12; row++) {
    for (let col = 0; col < 8; col++) {
      const lit = (row * 7 + col * 5) % 4 === 0;
      const g = ctx.createLinearGradient(0, row * 40, 0, row * 40 + 30);
      if (lit) {
        g.addColorStop(0, "#f59e0b");
        g.addColorStop(1, "#78350f");
      } else {
        g.addColorStop(0, "#475569");
        g.addColorStop(1, "#1e293b");
      }
      ctx.fillStyle = g;
      ctx.fillRect(14 + col * 62, 16 + row * 40, 48, 28);
    }
  }

  // Facade fascia strip
  ctx.fillStyle = "#11161d";
  ctx.fillRect(12, 18, 488, 56);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 18, 488, 56);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 28px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 256, 56);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createConcreteFacadeTexture(baseHex = "#c7bfb4"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 59) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)";
    ctx.fillRect(x, y, 3, 3);
  }

  // Subtle slab panel joints
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 2;
  for (let y = 64; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Indian National Highway Overhead Green Directional Signage (NH-28)
 */
export function createHighwaySignTexture(
  stopNum: string,
  label: string,
  subtitle: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  // Authentic reflective dark highway green
  ctx.fillStyle = "#064e3b";
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 996, 228);

  // Subtle highway shield header
  ctx.fillStyle = "#047857";
  ctx.fillRect(24, 24, 976, 52);

  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 24px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`CAREER DESTINATION   ·   STOP ${stopNum} AHEAD`, 512, 60);

  ctx.fillStyle = "#ffffff";
  ctx.font = label.length > 18 ? "800 42px Inter, sans-serif" : "800 52px Inter, sans-serif";
  ctx.fillText(label, 512, 150);

  ctx.fillStyle = "#d1fae5";
  ctx.font = "600 24px Inter, sans-serif";
  ctx.fillText(subtitle.slice(0, 62), 512, 206);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
