import * as THREE from "three";
import { TreeThemePreset } from "./presets";
import { TWO_PI } from "./timeline";

export const TREE_DIMENSIONS = {
  baseRadius: 2.0,
  treeHeight: 5.6,
  baseY: 0.14,
  ribbonTurns: 4.75,
  starOuterRadius: 0.44,
  starInnerRadius: 0.175,
  darkGapInnerFactor: 1.0,
  darkGapOuterFactor: 1.16,
  primaryRingFactors: [1.3, 1.58, 1.88] as const,
  outerTailMaxFactor: 4.35,
} as const;

export function getStarCenterY(): number {
  return TREE_DIMENSIONS.baseY + TREE_DIMENSIONS.treeHeight + 0.08;
}

/** Deterministic Mulberry32 PRNG */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleGaussian(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(TWO_PI * u2);
}

/**
 * Conical envelope radius at normalized height u in [0, 1].
 */
export function coneRadiusAt(u: number): number {
  const clamped = Math.min(1, Math.max(0, u));
  if (clamped >= 1) return 0;
  const baseProfile = Math.pow(1 - clamped, 1.06);
  const subtleTierWave =
    1 + 0.022 * (1 - clamped) * Math.sin(TWO_PI * TREE_DIMENSIONS.ribbonTurns * clamped);
  return TREE_DIMENSIONS.baseRadius * baseProfile * subtleTierWave;
}

export interface SpiralPointSample {
  u: number;
  theta: number;
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
}

export function evaluateRibbonCenterline(
  u: number,
  thetaOffset = 0
): SpiralPointSample {
  const clamped = Math.min(1, Math.max(0, u));
  const theta = TWO_PI * TREE_DIMENSIONS.ribbonTurns * clamped + thetaOffset;
  const radius = 1.02 * coneRadiusAt(clamped);
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const apexConvergence = clamped > 0.92 ? (clamped - 0.92) / 0.08 : 0;
  const y =
    TREE_DIMENSIONS.baseY +
    TREE_DIMENSIONS.treeHeight * clamped +
    0.08 * apexConvergence;

  return {
    u: clamped,
    theta,
    x: radius * cosT,
    y,
    z: radius * sinT,
    nx: cosT,
    nz: sinT,
  };
}

export function buildEqualArcLengthUTable(steps = 1024): Float32Array {
  const cumulative = new Float32Array(steps + 1);
  let prev = evaluateRibbonCenterline(0);
  let total = 0;

  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const curr = evaluateRibbonCenterline(u);
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const dz = curr.z - prev.z;
    total += Math.hypot(dx, dy, dz);
    cumulative[i] = total;
    prev = curr;
  }

  const uByArc = new Float32Array(steps + 1);
  let cursor = 0;
  for (let i = 0; i <= steps; i++) {
    const targetArc = (i / steps) * total;
    while (cursor < steps && (cumulative[cursor + 1] ?? total) < targetArc) {
      cursor++;
    }
    const s0 = cumulative[cursor] ?? 0;
    const s1 = cumulative[cursor + 1] ?? total;
    const frac = s1 > s0 ? (targetArc - s0) / (s1 - s0) : 0;
    uByArc[i] = Math.min(1, (cursor + frac) / steps);
  }
  uByArc[steps] = 1;
  return uByArc;
}

export function computeProgressiveMask(
  orderU: number,
  progress: number,
  rangeStart: number,
  rangeEnd: number,
  featherWidth = 0.045
): number {
  const p = Math.min(1, Math.max(0, progress));
  if (p >= 1) return 1;
  if (p <= 0) return 0;
  const u = Math.min(1, Math.max(0, orderU));
  const span = Math.max(1e-4, rangeEnd - rangeStart - featherWidth);
  const t0 = rangeStart + span * u;
  const t1 = t0 + featherWidth;
  const x = Math.min(1, Math.max(0, (p - t0) / Math.max(1e-5, t1 - t0)));
  return x * x * (3 - 2 * x);
}

/**
 * Evaluates the exact reversible 6-bouquet scatter trajectory:
 * P_i(s) = (1 - u_i) * T_i + u_i * B_i + 4 * u_i * (1 - u_i) * A_i
 * where u_i = smoothstep(delay_i, 1, s), guaranteeing P_i(0) === T_i identically.
 */
export function evaluateScatterPosition(
  anchor: readonly [number, number, number],
  target: readonly [number, number, number],
  arc: readonly [number, number, number],
  delay: number,
  scatterProgress: number,
  horizontalScale = 1
): [number, number, number] {
  const s = Math.min(1, Math.max(0, scatterProgress));
  if (s <= 0) {
    return [anchor[0], anchor[1], anchor[2]];
  }
  const d = Math.min(0.45, Math.max(0, delay));
  const raw = Math.min(1, Math.max(0, (s - d) / Math.max(1e-5, 1 - d)));
  const u = raw * raw * (3 - 2 * raw);
  const parabola = 4 * u * (1 - u);

  const bx = target[0] * horizontalScale;
  const by = target[1];
  const bz = target[2] * horizontalScale;

  return [
    (1 - u) * anchor[0] + u * bx + parabola * arc[0] * horizontalScale,
    (1 - u) * anchor[1] + u * by + parabola * arc[1],
    (1 - u) * anchor[2] + u * bz + parabola * arc[2] * horizontalScale,
  ];
}

function attachPetalScatterAttributes(
  geometry: THREE.BufferGeometry,
  positions: Float32Array,
  orderHints: Float32Array,
  seed: number,
  isGroundLayer = false
): void {
  const count = positions.length / 3;
  const rng = createSeededRng(seed);
  const targets = new Float32Array(count * 3);
  const arcs = new Float32Array(count * 3);
  const delays = new Float32Array(count);

  const bouquetCount = 6;
  for (let i = 0; i < count; i++) {
    const ax = positions[i * 3] ?? 0;
    const ay = positions[i * 3 + 1] ?? 0;
    const az = positions[i * 3 + 2] ?? 0;
    const h = orderHints[i] ?? 0.5;

    const baseAngle = Math.atan2(az, ax);
    const petalIndex = i % bouquetCount;
    const petalCenterAngle = (petalIndex / bouquetCount) * TWO_PI + 0.24;
    const mixedAngle =
      baseAngle * 0.35 +
      petalCenterAngle * 0.65 +
      (rng() - 0.5) * 0.55;

    // Leave central stage (radius < 3.0) open so the 5 showcase scenes stay crisp
    const ringRadius = isGroundLayer
      ? 3.8 + rng() * 3.8
      : 3.3 + rng() * 3.9;
    const targetY = isGroundLayer
      ? 0.35 + rng() * 4.8
      : 0.9 + h * 3.6 + (rng() - 0.35) * 2.1;

    targets[i * 3] = Math.cos(mixedAngle) * ringRadius;
    targets[i * 3 + 1] = targetY;
    targets[i * 3 + 2] = Math.sin(mixedAngle) * ringRadius * 0.88;

    const tangentAngle = mixedAngle + Math.PI * 0.5;
    const tangentMag = 0.55 + rng() * 0.95;
    const upwardLift = isGroundLayer
      ? 1.15 + rng() * 1.45
      : 1.35 + (1 - h * 0.35) * 1.3 + rng() * 0.85;

    arcs[i * 3] = Math.cos(tangentAngle) * tangentMag;
    arcs[i * 3 + 1] = upwardLift;
    arcs[i * 3 + 2] = Math.sin(tangentAngle) * tangentMag;

    // Crown lifts slightly earlier than lower skirt for natural blossom unfurling
    const crownFirst = isGroundLayer ? 0.12 + h * 0.12 : (1 - h) * 0.16;
    delays[i] = Math.min(0.28, Math.max(0, crownFirst + (petalIndex % 3) * 0.03 + rng() * 0.05));
  }

  geometry.setAttribute("aScatterTarget", new THREE.BufferAttribute(targets, 3));
  geometry.setAttribute("aScatterArc", new THREE.BufferAttribute(arcs, 3));
  geometry.setAttribute("aScatterDelay", new THREE.BufferAttribute(delays, 1));
}

export function generateFoliageGeometry(
  count: number,
  preset: TreeThemePreset,
  seed: number
): THREE.BufferGeometry {
  const rng = createSeededRng(seed ^ 0x1a2b3c4d);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const freqs = new Float32Array(count);
  const bokeh = new Float32Array(count);
  const heightU = new Float32Array(count);
  const normalsXZ = new Float32Array(count * 2);

  const c0 = new THREE.Color(preset.foliagePalette[0]);
  const c1 = new THREE.Color(preset.foliagePalette[1]);
  const c2 = new THREE.Color(preset.foliagePalette[2]);
  const temp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const isSurface = i % 3 !== 0;
    const uRand = (i + rng()) / count;
    const u = isSurface
      ? 1 - Math.sqrt(1 - uRand)
      : 1 - Math.cbrt(1 - uRand);

    const rMax = coneRadiusAt(u);
    const r = isSurface
      ? rMax * (0.86 + 0.16 * rng())
      : rMax * Math.sqrt(rng()) * 0.85;

    const theta = rng() * TWO_PI;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    positions[i * 3] = r * cosT;
    positions[i * 3 + 1] =
      TREE_DIMENSIONS.baseY + TREE_DIMENSIONS.treeHeight * u;
    positions[i * 3 + 2] = r * sinT;

    heightU[i] = u;
    normalsXZ[i * 2] = cosT;
    normalsXZ[i * 2 + 1] = sinT;

    const pick = rng();
    if (pick < 0.45) {
      temp.copy(c0);
    } else if (pick < 0.8) {
      temp.copy(c1);
    } else {
      temp.copy(c2);
    }
    temp.offsetHSL((rng() - 0.5) * 0.02, 0, (rng() - 0.5) * 0.08);
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;

    const isBokehOrb = rng() < 0.018;
    bokeh[i] = isBokehOrb ? 1 : 0;
    sizes[i] = isBokehOrb ? 15 + rng() * 11 : 4.2 + rng() * 4.8;
    phases[i] = rng() * TWO_PI;
    freqs[i] = 1 + Math.floor(rng() * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aFreq", new THREE.BufferAttribute(freqs, 1));
  geometry.setAttribute("aBokeh", new THREE.BufferAttribute(bokeh, 1));
  geometry.setAttribute("aHeightU", new THREE.BufferAttribute(heightU, 1));
  geometry.setAttribute("aNormalXZ", new THREE.BufferAttribute(normalsXZ, 2));
  attachPetalScatterAttributes(geometry, positions, heightU, seed ^ 0x31415926, false);
  return geometry;
}

export function generateRibbonGeometry(
  count: number,
  preset: TreeThemePreset,
  seed: number
): THREE.BufferGeometry {
  const rng = createSeededRng(seed ^ 0x5f3759df);
  const uTable = buildEqualArcLengthUTable(1024);
  const tableMaxIdx = uTable.length - 1;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const freqs = new Float32Array(count);
  const uValues = new Float32Array(count);
  const arcValues = new Float32Array(count);
  const normalsXZ = new Float32Array(count * 2);

  const coreColor = new THREE.Color(preset.ribbonCoreHex);
  const haloColor = new THREE.Color(preset.ribbonHaloHex);
  const temp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const sNorm = i === count - 1 ? 1 : (i + rng()) / count;
    const rawIdx = sNorm * tableMaxIdx;
    const idx0 = Math.min(tableMaxIdx, Math.floor(rawIdx));
    const idx1 = Math.min(tableMaxIdx, idx0 + 1);
    const frac = rawIdx - idx0;
    const u =
      i === count - 1
        ? 1
        : (uTable[idx0] ?? 0) * (1 - frac) + (uTable[idx1] ?? 1) * frac;

    const center = evaluateRibbonCenterline(u, 0.35);
    const taper = Math.pow(1 - u, 0.92);
    const radialSpread = sampleGaussian(rng) * 0.048 * TREE_DIMENSIONS.baseRadius * taper;
    const verticalSpread = sampleGaussian(rng) * 0.055 * TREE_DIMENSIONS.baseRadius * taper;

    positions[i * 3] = center.x + center.nx * radialSpread;
    positions[i * 3 + 1] = center.y + verticalSpread;
    positions[i * 3 + 2] = center.z + center.nz * radialSpread;

    normalsXZ[i * 2] = center.nx;
    normalsXZ[i * 2 + 1] = center.nz;
    uValues[i] = u;
    arcValues[i] = sNorm;

    const edgeDist = Math.min(
      1,
      Math.hypot(radialSpread, verticalSpread) /
        Math.max(1e-4, 0.09 * TREE_DIMENSIONS.baseRadius * Math.max(0.08, taper))
    );
    temp.copy(coreColor).lerp(haloColor, edgeDist * 0.72);
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;

    const isSparkle = rng() < 0.05;
    sizes[i] = isSparkle ? 13 + rng() * 7 : 5.4 + (1 - edgeDist) * 4.4 + rng() * 2.2;
    phases[i] = rng() * TWO_PI;
    freqs[i] = 1 + Math.floor(rng() * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aFreq", new THREE.BufferAttribute(freqs, 1));
  geometry.setAttribute("aRibbonU", new THREE.BufferAttribute(uValues, 1));
  geometry.setAttribute("aRibbonArc", new THREE.BufferAttribute(arcValues, 1));
  geometry.setAttribute("aNormalXZ", new THREE.BufferAttribute(normalsXZ, 2));
  attachPetalScatterAttributes(geometry, positions, uValues, seed ^ 0x27182818, false);
  return geometry;
}

export function generateVortexGeometry(
  count: number,
  preset: TreeThemePreset,
  seed: number
): THREE.BufferGeometry {
  const rng = createSeededRng(seed ^ 0x9e3779b9);
  const R = TREE_DIMENSIONS.baseRadius;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const freqs = new Float32Array(count);
  const ringOrder = new Float32Array(count);

  const c0 = new THREE.Color(preset.vortexPalette[0]);
  const c1 = new THREE.Color(preset.vortexPalette[1]);
  const c2 = new THREE.Color(preset.vortexPalette[2]);
  const temp = new THREE.Color();

  const ringCenters = TREE_DIMENSIONS.primaryRingFactors;
  const ringWidths = [0.068, 0.082, 0.105] as const;
  const minRFactor = TREE_DIMENSIONS.darkGapOuterFactor;
  const maxRFactor = TREE_DIMENSIONS.outerTailMaxFactor;

  for (let i = 0; i < count; i++) {
    const bucket = i % 10;
    let rFactor: number;

    if (bucket < 2) {
      rFactor = ringCenters[0] + sampleGaussian(rng) * ringWidths[0];
    } else if (bucket < 4) {
      rFactor = ringCenters[1] + sampleGaussian(rng) * ringWidths[1];
    } else if (bucket < 6) {
      rFactor = ringCenters[2] + sampleGaussian(rng) * ringWidths[2];
    } else {
      const expSample = -Math.log(1 - rng() * 0.94) / 2.25;
      rFactor = 1.92 + expSample * 2.4;
      rFactor += 0.045 * Math.sin(rFactor * 9.5);
    }

    if (rFactor < minRFactor) {
      rFactor = minRFactor + Math.abs(rFactor - minRFactor) * 0.65;
    }
    rFactor = Math.min(maxRFactor, rFactor);

    const r = rFactor * R;
    ringOrder[i] = Math.min(
      1,
      Math.max(0, (rFactor - minRFactor) / (maxRFactor - minRFactor))
    );

    let theta = rng() * TWO_PI;
    const spiralPhase = 2 * (theta + 1.25 * rFactor);
    theta += 0.14 * Math.sin(spiralPhase);

    const distanceFade = Math.max(0.22, 1 - (rFactor - 1.2) / 3.6);
    const yJitter = sampleGaussian(rng) * 0.024 * R * (0.6 + 0.4 * distanceFade);

    positions[i * 3] = r * Math.cos(theta);
    positions[i * 3 + 1] = yJitter;
    positions[i * 3 + 2] = r * Math.sin(theta);

    const colorPick = rng();
    if (colorPick < 0.52) {
      temp.copy(c0);
    } else if (colorPick < 0.83) {
      temp.copy(c1);
    } else {
      temp.copy(c2);
    }
    temp.multiplyScalar(0.72 + 0.35 * distanceFade);
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;

    const isHighlight = rng() < 0.03;
    sizes[i] =
      (isHighlight ? 10.5 + rng() * 5.5 : 3.8 + rng() * 4.2) *
      (0.68 + 0.32 * distanceFade);
    phases[i] = rng() * TWO_PI;
    freqs[i] = 1 + Math.floor(rng() * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aFreq", new THREE.BufferAttribute(freqs, 1));
  geometry.setAttribute("aRingOrder", new THREE.BufferAttribute(ringOrder, 1));
  attachPetalScatterAttributes(geometry, positions, ringOrder, seed ^ 0x16180339, true);
  return geometry;
}

/**
 * Generates quiet twinkling far-field stars (separated from foreground crystal snow).
 */
export function generateStarfieldGeometry(
  starfieldCount: number,
  preset: TreeThemePreset,
  seed: number
): THREE.BufferGeometry {
  const rng = createSeededRng(seed ^ 0x51a7f1e1);
  const positions = new Float32Array(starfieldCount * 3);
  const colors = new Float32Array(starfieldCount * 3);
  const sizes = new Float32Array(starfieldCount);
  const phases = new Float32Array(starfieldCount);

  const c0 = new THREE.Color(preset.snowPalette[0]);
  const c1 = new THREE.Color(preset.snowPalette[1]);
  const temp = new THREE.Color();

  for (let i = 0; i < starfieldCount; i++) {
    positions[i * 3] = (rng() - 0.5) * 32;
    positions[i * 3 + 1] = -2.2 + rng() * 15.5;
    positions[i * 3 + 2] = -5.5 - rng() * 15.0;
    sizes[i] = 2.2 + rng() * 3.4;
    phases[i] = rng() * TWO_PI;

    temp.copy(rng() < 0.72 ? c0 : c1);
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  return geometry;
}

/**
 * Generates instanced camera-facing quad geometry for hexagonal dendritic crystal snowflakes.
 */
export function generateCrystalSnowflakeGeometry(
  snowCount: number,
  preset: TreeThemePreset,
  seed: number
): THREE.InstancedBufferGeometry {
  const rng = createSeededRng(seed ^ 0x27d4eb2d);
  const baseQuad = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = baseQuad.index;
  geometry.setAttribute("position", baseQuad.getAttribute("position")!);
  geometry.setAttribute("uv", baseQuad.getAttribute("uv")!);
  geometry.instanceCount = snowCount;

  const origins = new Float32Array(snowCount * 3);
  // [fallSeed, swayAmp, worldSize, spinSpeed]
  const params = new Float32Array(snowCount * 4);
  const phases = new Float32Array(snowCount);
  const colors = new Float32Array(snowCount * 3);

  const c0 = new THREE.Color(preset.snowPalette[0]);
  const c1 = new THREE.Color(preset.snowPalette[1]);
  const icyWhite = new THREE.Color("#F8FDFF");
  const temp = new THREE.Color();

  for (let i = 0; i < snowCount; i++) {
    const isNearFlake = i < Math.ceil(snowCount * 0.34);
    origins[i * 3] = (rng() - 0.5) * (isNearFlake ? 13.5 : 19.5);
    origins[i * 3 + 1] = rng();
    origins[i * 3 + 2] = isNearFlake
      ? 1.5 + rng() * 5.8
      : -4.5 + rng() * 7.5;

    const fallSeed = origins[i * 3 + 1] ?? 0;
    const swayAmp = 0.16 + rng() * 0.36;
    const worldSize = isNearFlake
      ? 0.24 + rng() * 0.16
      : 0.13 + rng() * 0.12;
    const spinDir = rng() < 0.5 ? -1 : 1;
    // Integer harmonic of 10s loop phase so renderAt(0) === renderAt(10) identically
    const spinHarmonic = spinDir * (1 + Math.floor(rng() * 2));

    params[i * 4] = fallSeed;
    params[i * 4 + 1] = swayAmp;
    params[i * 4 + 2] = worldSize;
    params[i * 4 + 3] = spinHarmonic;

    phases[i] = rng() * TWO_PI;
    temp.copy(rng() < 0.65 ? icyWhite : rng() < 0.5 ? c0 : c1);
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geometry.setAttribute(
    "aSnowOrigin",
    new THREE.InstancedBufferAttribute(origins, 3)
  );
  geometry.setAttribute(
    "aSnowParams",
    new THREE.InstancedBufferAttribute(params, 4)
  );
  geometry.setAttribute(
    "aSnowPhase",
    new THREE.InstancedBufferAttribute(phases, 1)
  );
  geometry.setAttribute(
    "aSnowColor",
    new THREE.InstancedBufferAttribute(colors, 3)
  );
  baseQuad.dispose();
  return geometry;
}

export function generateSnowAndStarsGeometry(
  snowCount: number,
  starfieldCount: number,
  preset: TreeThemePreset,
  seed: number
): THREE.BufferGeometry {
  const rng = createSeededRng(seed ^ 0x27d4eb2d);
  const total = snowCount + starfieldCount;

  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const sizes = new Float32Array(total);
  const phases = new Float32Array(total);
  const fallProgress = new Float32Array(total);
  const swayAmp = new Float32Array(total);

  const c0 = new THREE.Color(preset.snowPalette[0]);
  const c1 = new THREE.Color(preset.snowPalette[1]);
  const temp = new THREE.Color();

  for (let i = 0; i < total; i++) {
    const isSnow = i < snowCount;
    if (isSnow) {
      positions[i * 3] = (rng() - 0.5) * 18;
      positions[i * 3 + 1] = rng();
      positions[i * 3 + 2] = (rng() - 0.5) * 14;
      fallProgress[i] = positions[i * 3 + 1] ?? 0;
      swayAmp[i] = 0.14 + rng() * 0.34;
      sizes[i] = 6.5 + rng() * 8.5;
    } else {
      positions[i * 3] = (rng() - 0.5) * 28;
      positions[i * 3 + 1] = -2.5 + rng() * 14.5;
      positions[i * 3 + 2] = -4 - rng() * 14;
      fallProgress[i] = -1;
      swayAmp[i] = 0;
      sizes[i] = 2.4 + rng() * 3.8;
    }

    temp.copy(rng() < 0.68 ? c0 : c1);
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
    phases[i] = rng() * TWO_PI;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aFallSeed", new THREE.BufferAttribute(fallProgress, 1));
  geometry.setAttribute("aSwayAmp", new THREE.BufferAttribute(swayAmp, 1));
  return geometry;
}

export function createFivePointStarShape(
  outerRadius = TREE_DIMENSIONS.starOuterRadius,
  innerRadius = TREE_DIMENSIONS.starInnerRadius
): THREE.Shape {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = Math.PI / 2 + (i * Math.PI) / points;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();
  return shape;
}

export interface CameraFraming {
  fovDeg: number;
  pitchRad: number;
  polarRad: number;
  distance: number;
  targetY: number;
}

export function computeCameraFraming(
  widthCssPx: number,
  heightCssPx: number,
  fovDeg = 38
): CameraFraming {
  const safeW = Math.max(240, widthCssPx);
  const safeH = Math.max(240, heightCssPx);
  const aspect = safeW / safeH;

  const pitchRad = THREE.MathUtils.degToRad(27);
  const polarRad = Math.PI / 2 - pitchRad;
  const vFovHalf = THREE.MathUtils.degToRad(fovDeg * 0.5);
  const hFovHalf = Math.atan(Math.tan(vFovHalf) * aspect);

  const starTopY = getStarCenterY() + TREE_DIMENSIONS.starOuterRadius * 1.45;
  const targetY = aspect < 0.78 ? 2.35 : 2.25;

  const neededHalfHeight = (starTopY - targetY) / 0.66;
  const distVertical = neededHalfHeight / Math.tan(vFovHalf);

  const coreHorizontalRadius = TREE_DIMENSIONS.baseRadius * 1.72;
  const distHorizontal = (coreHorizontalRadius / 0.86) / Math.tan(hFovHalf);

  const distance = Math.max(distVertical, distHorizontal, 12.8);

  return {
    fovDeg,
    pitchRad,
    polarRad,
    distance,
    targetY,
  };
}
