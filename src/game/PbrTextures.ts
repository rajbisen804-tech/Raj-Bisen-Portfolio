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
 * Large Commercial Indian Highway Hoarding Billboard (1280x512, 2.5:1 ratio)
 * High contrast, crisp readable from 140m+ down the highway.
 */
export function createHighwaySignTexture(
  stopNum: string,
  label: string,
  subtitle: string,
  accent = "#f59e0b",
  stopId = ""
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  // Rich Slate-Navy Highway Hoarding Gradient
  const bg = ctx.createLinearGradient(0, 0, 1280, 512);
  bg.addColorStop(0, "#0b1222");
  bg.addColorStop(0.55, "#151d36");
  bg.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 512);

  // Subtle decorative horizontal speed stripe
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  ctx.fillRect(0, 390, 1280, 122);

  // Crisp metallic billboard perimeter frame
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 1256, 488);

  // Top Header Bar
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(22, 22, 1236, 70);
  ctx.fillStyle = accent;
  ctx.fillRect(22, 88, 1236, 5);

  // Top Left Highway Pill Badge
  ctx.fillStyle = accent;
  ctx.fillRect(42, 34, 215, 44);
  ctx.fillStyle = "#080a0f";
  ctx.font = "900 23px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`STOP ${stopNum} / 08`, 149, 64);

  // Header Right Label
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 23px Inter, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("CAREER DESTINATION  ·  PULL OVER TO EXPLORE", 282, 64);

  // Main Headline (auto multi-line wrap for readability from afar)
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  const words = label.split(" ");
  let line1 = "";
  let line2 = "";
  words.forEach((w) => {
    if ((line1 + " " + w).trim().length <= 16) {
      line1 = (line1 + " " + w).trim();
    } else {
      line2 = (line2 + " " + w).trim();
    }
  });

  if (line2) {
    ctx.font = "900 66px Inter, sans-serif";
    ctx.fillText(line1, 48, 198);
    ctx.fillText(line2, 48, 272);
  } else {
    ctx.font = "900 84px Inter, sans-serif";
    ctx.fillText(line1, 48, 232);
  }

  // Subtitle Copy
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 27px Inter, sans-serif";
  const sub1 = subtitle.slice(0, 44);
  const sub2 = subtitle.length > 44 ? subtitle.slice(44, 88) : "";
  ctx.fillText(sub1, 48, line2 ? 334 : 308);
  if (sub2) ctx.fillText(sub2, 48, line2 ? 372 : 346);

  // Bottom High-Visibility Action Strip
  ctx.fillStyle = accent;
  ctx.fillRect(48, 412, 770, 56);
  ctx.fillStyle = "#080a0f";
  ctx.font = "900 24px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("BRAKE / STOP BESIDE BOARD  ·  CLICK OR PRESS ENTER", 433, 448);

  // Right Feature Visual Panel (matching split hoarding composition)
  const cardGrad = ctx.createLinearGradient(860, 114, 1236, 468);
  cardGrad.addColorStop(0, "rgba(255,255,255,0.09)");
  cardGrad.addColorStop(1, "rgba(15,23,42,0.85)");
  ctx.fillStyle = cardGrad;
  ctx.fillRect(860, 114, 376, 354);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(860, 114, 376, 354);

  ctx.textAlign = "center";
  if (stopId === "about") {
    ctx.fillStyle = accent;
    ctx.font = "900 72px Inter, sans-serif";
    ctx.fillText("RB", 1048, 224);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 30px Inter, sans-serif";
    ctx.fillText("HI, I'M RAJ BISEN.", 1048, 294);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 20px Inter, sans-serif";
    ctx.fillText("AI/ML & FULL-STACK", 1048, 338);
    ctx.fillText("B.TECH AIML · BHOPAL", 1048, 370);

    ctx.fillStyle = accent;
    ctx.font = "800 20px Inter, sans-serif";
    ctx.fillText("START ABOUT ME →", 1048, 430);
  } else {
    ctx.fillStyle = accent;
    ctx.font = "900 120px Inter, sans-serif";
    ctx.fillText(stopNum, 1048, 268);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 24px Inter, sans-serif";
    ctx.fillText("WAYPOINT MILESTONE", 1048, 344);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 20px Inter, sans-serif";
    ctx.fillText("EXPLORE FULL SECTION →", 1048, 396);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * SAGAR GROUP · SISTec-R Bhopal Iconic Terracotta Campus Wall & Stairwell Band
 */
export function createSistecFacadeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  // Terracotta Brick-Orange Primary Wall
  ctx.fillStyle = "#c25338";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle Stucco Grain
  for (let i = 0; i < 2200; i++) {
    const x = (i * 67) % 512;
    const y = (i * 113) % 512;
    ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.04)";
    ctx.fillRect(x, y, 3, 3);
  }

  // Left Light-Grey Vertical Stairwell Core & 3 Window Cuts
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(0, 0, 96, 512);
  ctx.fillStyle = "#1e293b";
  [92, 224, 356].forEach((wy) => {
    ctx.fillRect(26, wy, 52, 42);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 3;
    ctx.strokeRect(26, wy, 52, 42);
  });

  // Prominent White Institutional Lettering near Roofline
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.font = "800 28px Inter, sans-serif";
  ctx.fillText("SAGAR GROUP", 304, 118);

  ctx.font = "900 72px Inter, sans-serif";
  ctx.fillText("SISTec-R", 304, 198);

  // Thin crisp ground floor window / AC unit accents
  ctx.fillStyle = "#3b1e16";
  ctx.fillRect(256, 444, 38, 28);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(260, 448, 30, 20);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Wide Overhead Campus Skywalk Portal Banner ("SAGAR GROUP · SISTec-R CAMPUS, BHOPAL")
 */
export function createCampusPortalTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#c25338";
  ctx.fillRect(0, 0, 1024, 160);

  ctx.fillStyle = "#111827";
  ctx.fillRect(14, 14, 996, 132);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 988, 124);

  ctx.fillStyle = "#fde68a";
  ctx.font = "800 24px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SAGAR GROUP OF INSTITUTIONS · BHOPAL", 512, 60);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 44px Inter, sans-serif";
  ctx.fillText("WELCOME TO SISTec-R CAMPUS", 512, 118);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
