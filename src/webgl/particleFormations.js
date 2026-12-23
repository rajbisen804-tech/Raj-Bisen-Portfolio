function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

// Vibrant HDR-tuned particle colors synced with the 4-Tone Studio Drop Palette
const C_WHITE = [1.0, 1.0, 1.0];
const C_VIOLET = [0.58, 0.38, 0.96];
const C_BLUE = [0.16, 0.78, 0.78];
const C_CYAN = [0.95, 0.74, 0.2];
const C_MINT = [0.9, 0.44, 0.3];

function createEmptyBuffers(count) {
  return {
    positions: new Float32Array(count * 3),
    colors: new Float32Array(count * 3),
    sizes: new Float32Array(count),
  };
}

function setPt(buf, i, x, y, z, col, size) {
  const i3 = i * 3;
  buf.positions[i3] = x;
  buf.positions[i3 + 1] = y;
  buf.positions[i3 + 2] = z;
  buf.colors[i3] = col[0];
  buf.colors[i3 + 1] = col[1];
  buf.colors[i3 + 2] = col[2];
  buf.sizes[i] = size;
}

/**
 * 1. Digital Brain — Dual sculpted hemispheres with cortical folds & glowing synaptic hubs
 */
function buildDigitalBrain(count) {
  const rng = createRng(1001);
  const buf = createEmptyBuffers(count);

  for (let i = 0; i < count; i++) {
    const mode = rng();
    if (mode < 0.76) {
      const hemi = rng() > 0.5 ? 1 : -1;
      const u = rng() * Math.PI * 2;
      const v = Math.acos(2 * rng() - 1);
      // Cortical gyri folding modulation
      const fold = 1 + 0.085 * Math.sin(u * 7) * Math.sin(v * 6);
      const r = (0.62 + (rng() - 0.5) * 0.06) * fold;

      let x = hemi * 0.24 + Math.sin(v) * Math.cos(u) * r * 0.64;
      const y = Math.cos(v) * r * 0.74 + 0.08;
      const z = Math.sin(v) * Math.sin(u) * r * 0.94;

      // Taper slightly forward & down near frontal/temporal lobes
      x *= 1 - Math.max(0, -y) * 0.14;
      const isFissure = Math.abs(x) < 0.09;
      const col = isFissure
        ? C_WHITE
        : lerp3(C_VIOLET, C_BLUE, 0.5 + 0.5 * Math.sin(u * 2 + v * 3));
      const sz = rng() > 0.92 ? 2.8 : 1.05 + rng() * 0.9;
      setPt(buf, i, x, y, z, col, sz);
    } else if (mode < 0.9) {
      // Brainstem & neural descending filaments
      const t = rng();
      const angle = rng() * Math.PI * 2;
      const rad = 0.06 + (1 - t) * 0.11;
      const x = Math.cos(angle) * rad;
      const y = -0.35 - t * 0.55;
      const z = -0.1 + Math.sin(angle) * rad - t * 0.08;
      const col = lerp3(C_BLUE, C_CYAN, 1 - t);
      setPt(buf, i, x, y, z, col, 1.1 + rng() * 0.8);
    } else {
      // Bright synaptic halo sparkles orbiting the brain
      const a = rng() * Math.PI * 2;
      const r = 0.95 + rng() * 0.75;
      const x = Math.cos(a) * r;
      const y = (rng() - 0.5) * 1.45;
      const z = Math.sin(a) * r * 0.8;
      setPt(buf, i, x, y, z, rng() > 0.5 ? C_WHITE : C_CYAN, 1.5 + rng() * 1.6);
    }
  }
  return buf;
}

/**
 * 2. Neural Network — Multi-layer 3D synaptic node clusters connected by glowing pathways
 */
function buildNeuralNetwork(count) {
  const rng = createRng(2002);
  const buf = createEmptyBuffers(count);

  const nodes = [];
  const nodeRng = createRng(2099);
  const layers = [-1.1, -0.38, 0.38, 1.1];
  for (const lx of layers) {
    const perLayer = lx === -0.38 || lx === 0.38 ? 9 : 6;
    for (let k = 0; k < perLayer; k++) {
      nodes.push([
        lx + (nodeRng() - 0.5) * 0.15,
        (nodeRng() - 0.5) * 1.55,
        (nodeRng() - 0.5) * 1.15,
      ]);
    }
  }

  for (let i = 0; i < count; i++) {
    if (i < count * 0.36) {
      // Dense glowing node spheres
      const n = nodes[Math.floor(rng() * nodes.length)];
      const a = rng() * Math.PI * 2;
      const b = Math.acos(2 * rng() - 1);
      const r = Math.pow(rng(), 0.5) * 0.11;
      const x = n[0] + Math.sin(b) * Math.cos(a) * r;
      const y = n[1] + Math.cos(b) * r;
      const z = n[2] + Math.sin(b) * Math.sin(a) * r;
      const col = r < 0.045 ? C_WHITE : lerp3(C_VIOLET, C_CYAN, rng());
      setPt(buf, i, x, y, z, col, r < 0.05 ? 2.4 : 1.25);
    } else {
      // Synaptic pathway filaments linking nodes
      const aIdx = Math.floor(rng() * nodes.length);
      const bIdx = (aIdx + 1 + Math.floor(rng() * 7)) % nodes.length;
      const nA = nodes[aIdx];
      const nB = nodes[bIdx];
      const t = rng();
      const arc = Math.sin(t * Math.PI) * 0.12;
      const x = nA[0] + (nB[0] - nA[0]) * t + (rng() - 0.5) * 0.015;
      const y = nA[1] + (nB[1] - nA[1]) * t + arc;
      const z = nA[2] + (nB[2] - nA[2]) * t + (rng() - 0.5) * 0.015;
      const col = lerp3(C_BLUE, C_VIOLET, t);
      setPt(buf, i, x, y, z, col, 0.95 + Math.sin(t * Math.PI) * 0.7);
    }
  }
  return buf;
}

/**
 * 3. Galaxy — Sweeping logarithmic multi-arm spiral galaxy with luminous core
 */
function buildGalaxy(count) {
  const rng = createRng(3003);
  const buf = createEmptyBuffers(count);
  const arms = 4;

  for (let i = 0; i < count; i++) {
    const r = Math.pow(rng(), 1.45) * 1.55;
    const armAngle = ((i % arms) / arms) * Math.PI * 2;
    const spin = r * 2.85;
    const scatter = (rng() - 0.5) * (0.35 + r * 0.25);
    const angle = armAngle + spin + scatter;

    const lx = Math.cos(angle) * r;
    const lz = Math.sin(angle) * r;
    const ly = (rng() - 0.5) * (0.28 * Math.exp(-r * 1.6) + 0.06);

    // Tilt galaxy plane dramatically (~30 deg)
    const tx = lx;
    const ty = ly * Math.cos(0.55) - lz * Math.sin(0.55);
    const tz = ly * Math.sin(0.55) + lz * Math.cos(0.55);

    const coreProximity = Math.max(0, 1 - r / 1.45);
    const col =
      coreProximity > 0.72
        ? lerp3(C_CYAN, C_WHITE, (coreProximity - 0.72) / 0.28)
        : lerp3(C_VIOLET, C_BLUE, rng());
    const sz = rng() > 0.92 ? 2.8 : 0.85 + coreProximity * 1.2;
    setPt(buf, i, tx, ty, tz, col, sz);
  }
  return buf;
}

/**
 * 4. DNA Structure — Diagonal twin glowing double-helix ribbons with base-pair rungs
 */
function buildDnaStructure(count) {
  const rng = createRng(4004);
  const buf = createEmptyBuffers(count);
  const tilt = -0.36;

  for (let i = 0; i < count; i++) {
    let lx = 0;
    let ly = 0;
    let lz = 0;
    let col = C_BLUE;
    let sz = 1.1;

    if (rng() < 0.74) {
      const strand = rng() > 0.5 ? 0 : Math.PI;
      const t = -1.35 + rng() * 2.7;
      const theta = t * 3.8 + strand;
      const rad = 0.44 + (rng() - 0.5) * 0.075;
      lx = Math.cos(theta) * rad;
      ly = t + (rng() - 0.5) * 0.03;
      lz = Math.sin(theta) * rad;
      col = strand === 0 ? lerp3(C_BLUE, C_WHITE, 0.45) : lerp3(C_VIOLET, C_CYAN, 0.55);
      sz = rng() > 0.93 ? 2.5 : 1.05 + (lz + 0.5) * 0.55;
    } else {
      const rung = Math.floor(rng() * 22);
      const t = -1.25 + (rung / 21) * 2.5;
      const theta = t * 3.8;
      const u = -1 + rng() * 2;
      lx = Math.cos(theta) * u * 0.43;
      ly = t + (rng() - 0.5) * 0.015;
      lz = Math.sin(theta) * u * 0.43;
      col = lerp3(C_MINT, C_WHITE, Math.abs(u) * 0.7);
      sz = 1.15;
    }

    const x = lx * Math.cos(tilt) - ly * Math.sin(tilt);
    const y = lx * Math.sin(tilt) + ly * Math.cos(tilt);
    setPt(buf, i, x, y, lz, col, sz);
  }
  return buf;
}

/**
 * 5. Abstract Human Profile — Minimalist glowing star silhouette (head & shoulders)
 */
function buildAbstractProfile(count) {
  const rng = createRng(5005);
  const buf = createEmptyBuffers(count);

  const profileX = (y) => {
    if (y > 0.65) return -0.32 + Math.pow((y - 0.65) / 0.35, 2) * 0.3;
    if (y > 0.38) return -0.32 - Math.sin(((0.65 - y) / 0.27) * Math.PI * 0.6) * 0.05;
    if (y > 0.26) return -0.365 + Math.sin(((0.38 - y) / 0.12) * Math.PI) * 0.04;
    if (y > 0.05) return -0.36 - Math.pow((0.26 - y) / 0.21, 1.1) * 0.18;
    if (y > -0.02) return -0.54 + ((0.05 - y) / 0.07) * 0.15;
    if (y > -0.15) return -0.39 - Math.sin(((-0.02 - y) / 0.13) * Math.PI) * 0.055;
    if (y > -0.34) return -0.38 - Math.sin(((-0.15 - y) / 0.19) * Math.PI) * 0.06 + ((-0.15 - y) / 0.19) * 0.06;
    return -0.22 + ((-0.34 - y) / 0.66) * 0.04;
  };

  for (let i = 0; i < count; i++) {
    if (rng() < 0.72) {
      const y = -0.92 + rng() * 1.92;
      const px = profileX(y);
      const depth = Math.pow(rng(), 2.0) * 0.88;
      const x = px + depth * 0.82;
      const z = (rng() > 0.5 ? 1 : -1) * Math.pow(rng(), 0.7) * 0.34 * Math.sqrt(Math.max(0.05, 1 - depth * 0.9));
      const rim = Math.max(0, 1 - depth * 2.6);
      const col = lerp3(C_VIOLET, C_WHITE, 0.25 + rim * 0.75);
      setPt(buf, i, x, y, z, col, rng() > 0.94 ? 2.7 : 0.95 + rim * 0.95);
    } else {
      // Streaming neural light trails behind profile
      const t = rng();
      const y = -0.75 + rng() * 1.65;
      const x = profileX(y) + 0.2 + t * 1.05;
      const z = (rng() - 0.5) * 0.45;
      const col = lerp3(C_BLUE, C_VIOLET, 1 - t);
      setPt(buf, i, x, y + Math.sin(t * 6 + y * 3) * 0.06, z, col, 0.85 + (1 - t) * 0.85);
    }
  }
  return buf;
}

/**
 * 6. Orbital Constellation — Gyroscopic rings for Dincharya productivity theme
 */
function buildOrbitalConstellation(count) {
  const rng = createRng(6006);
  const buf = createEmptyBuffers(count);

  for (let i = 0; i < count; i++) {
    const ring = i % 4;
    const t = rng() * Math.PI * 2;
    const rad = 0.45 + ring * 0.26 + (rng() - 0.5) * 0.035;
    let x = Math.cos(t) * rad;
    let y = Math.sin(t) * rad;
    let z = (rng() - 0.5) * 0.05;

    const ax = ring * 0.58 + 0.35;
    const ay = ring * 0.45 - 0.25;
    const y1 = y * Math.cos(ax) - z * Math.sin(ax);
    const z1 = y * Math.sin(ax) + z * Math.cos(ax);
    const x2 = x * Math.cos(ay) - z1 * Math.sin(ay);
    const z2 = x * Math.sin(ay) + z1 * Math.cos(ay);

    const col = ring % 2 === 0 ? lerp3(C_VIOLET, C_WHITE, rng() * 0.65) : lerp3(C_BLUE, C_CYAN, rng() * 0.75);
    setPt(buf, i, x2, y1, z2, col, rng() > 0.9 ? 2.5 : 1.05);
  }
  return buf;
}

/**
 * 7. Geometric Prism — Wireframe octahedral/cubic architecture for AlphaStore
 */
function buildGeometricPrism(count) {
  const rng = createRng(7007);
  const buf = createEmptyBuffers(count);

  const verts = [
    [-0.7, -0.7, -0.7], [0.7, -0.7, -0.7], [0.7, 0.7, -0.7], [-0.7, 0.7, -0.7],
    [-0.7, -0.7, 0.7], [0.7, -0.7, 0.7], [0.7, 0.7, 0.7], [-0.7, 0.7, 0.7],
  ];
  const edges = [
    [0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],
    [0,6],[1,7],[2,4],[3,5]
  ];

  for (let i = 0; i < count; i++) {
    if (rng() < 0.72) {
      const e = edges[Math.floor(rng() * edges.length)];
      const a = verts[e[0]];
      const b = verts[e[1]];
      const t = rng();
      const x = a[0] + (b[0] - a[0]) * t + (rng() - 0.5) * 0.03;
      const y = a[1] + (b[1] - a[1]) * t + (rng() - 0.5) * 0.03;
      const z = a[2] + (b[2] - a[2]) * t + (rng() - 0.5) * 0.03;
      setPt(buf, i, x, y, z, lerp3(C_BLUE, C_WHITE, rng() * 0.5), 1.25);
    } else {
      // Glowing interior sphere core
      const u = rng() * Math.PI * 2;
      const v = Math.acos(2 * rng() - 1);
      const r = 0.36 + (rng() - 0.5) * 0.04;
      setPt(
        buf,
        i,
        r * Math.sin(v) * Math.cos(u),
        r * Math.cos(v),
        r * Math.sin(v) * Math.sin(u),
        lerp3(C_VIOLET, C_CYAN, rng()),
        1.15
      );
    }
  }
  return buf;
}

export function buildAllFormations(count) {
  return {
    brain: buildDigitalBrain(count),
    neural: buildNeuralNetwork(count),
    galaxy: buildGalaxy(count),
    dna: buildDnaStructure(count),
    profile: buildAbstractProfile(count),
    constellation: buildOrbitalConstellation(count),
    prism: buildGeometricPrism(count),
  };
}
