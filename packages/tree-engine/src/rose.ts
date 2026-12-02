import * as THREE from "three";
import { createSeededRng } from "./geometry";

const TAU = Math.PI * 2;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const carmine = new THREE.Color("#702B38");
const coral = new THREE.Color("#D96065");
const apricot = new THREE.Color("#FFC5B3");
const porcelain = new THREE.Color("#FFF0E5");
const olive = new THREE.Color("#594F44");
const parchment = new THREE.Color("#CABDA8");
const ivory = new THREE.Color("#FFF2E7");
const burgundy = new THREE.Color("#743E46");
const stemLight = new THREE.Color("#B27C72");

function roseHead(angle: number, ring: number, y: number, radius: number, tilt: number) {
  const warmth = 0.5 + 0.5 * Math.sin(angle * 6.1 + ring * 4.8);
  return {
    x: ring * Math.cos(angle), z: ring * Math.sin(angle), y, radius, tilt,
    cos: Math.cos(angle), sin: Math.sin(angle), phase: 1.7 * angle,
    petalColor: coral.clone().lerp(apricot, 0.07 + 0.77 * warmth ** 1.7),
    rimLight: 0.40 + 0.36 * warmth,
  };
}

// A high central bloom, five shoulder roses and a lower ring of outward-facing buds.
const heads = [
  roseHead(1.0, 0.12, 1.15, 0.56, 0.36),
  ...Array.from({ length: 5 }, (_, i) => roseHead(
    i * TAU / 5 + 0.46, 0.51, 0.83 + 0.18 * Math.sin(2.1 * i),
    0.57 + 0.09 * Math.cos(i * 2.5), 0.55 + 0.13 * Math.cos(i * 1.7))),
  ...Array.from({ length: 8 }, (_, i) => roseHead(
    i * TAU / 8 + 0.13, 0.83 + 0.10 * Math.cos(i * 2.2), 0.50 + 0.18 * Math.sin(i * 2.4),
    0.53 + 0.10 * Math.sin(1.8 * i), 1.04 + 0.18 * Math.cos(i))),
];

function sampleBloom(rng: () => number, p: THREE.Vector3, color: THREE.Color): number {
  const pick = rng();
  const head = pick < 0.11 ? heads[0]! : pick < 0.56
    ? heads[1 + Math.floor(rng() * 5)]! : heads[6 + Math.floor(rng() * 8)]!;
  const petal = Math.floor(Math.sqrt(rng()) * 21);
  const layer = (petal + 0.5) / 21;
  const edge = rng() < 0.29;
  const t = edge ? 0.94 + 0.06 * rng() : Math.sqrt(rng());
  const side = rng() * 2 - 1;
  const theta = head.phase + petal * goldenAngle + (1-t) * 1.09
    + side * (1.15 - 0.52 * layer) * (0.48 + 0.52 * Math.sin(t * Math.PI * 0.5));
  const lip = t ** 4;
  const r = head.radius * (0.04 + 0.16 * layer + t ** 1.32 * (0.10 + 0.80 * layer)
    + lip * layer * (0.16 - 0.24 * side * side));
  const height = head.radius * (-0.64 + t * (1.18 - layer * 0.37)
    + 0.16 * Math.sin(t * Math.PI) + lip * (0.18 - 0.36 * side * side + 0.08 * Math.sin(5 * side + petal)));
  const u = Math.cos(theta) * r, v = Math.sin(theta) * r;
  const radial = u * Math.cos(head.tilt) + height * Math.sin(head.tilt);
  p.set(head.x + radial * head.cos - v * head.sin,
    head.y + height * Math.cos(head.tilt) - u * Math.sin(head.tilt),
    head.z + radial * head.sin + v * head.cos);
  // A few displaced fibres catch the light just beyond each velvet lip.
  p.y = (p.y - 0.22) * 1.13 + 0.22;
  const dust = rng() < 0.16 ? 0.095 : 0.018;
  p.x += (rng() - rng()) * dust;
  p.y += (rng() - rng()) * dust;
  p.z += (rng() - rng()) * dust;
  // A rolled petal has a lit rim with a burgundy crease just below it.
  const lipGlow = THREE.MathUtils.smoothstep(t, 0.84, 1.0);
  const crease = Math.exp(-(((t - 0.73) / 0.13) ** 2));
  const openFace = THREE.MathUtils.smoothstep(r / head.radius, 0.12, 0.65);
  const facing = 0.5 + 0.5 * Math.cos(theta + head.phase - 0.7);
  const lighting = (0.70 + 0.34 * facing) * (1 - 0.39 * crease);
  const outerVelvet = openFace * facing * (0.09 + 0.50 * head.rimLight);
  color.copy(carmine).lerp(head.petalColor, (0.32 + 0.64 * t) * (0.36 + 0.64 * openFace))
    .lerp(apricot, outerVelvet * (1 - crease))
    .lerp(porcelain, lipGlow * head.rimLight * (0.10 + 0.90 * openFace) * (0.84 + 0.16 * rng()))
    .multiplyScalar(lighting * (0.85 + 0.15 * rng()));
  return 1.13 + rng() * 1.65;
}

function sampleWrap(rng: () => number, p: THREE.Vector3, color: THREE.Color): number {
  // Overlapping, outward curling sheets give the bouquet a wide, scalloped cuff.
  const sheet = Math.floor(rng() * 12);
  const inner = sheet >= 7;
  const side = rng() * 2 - 1;
  const edge = rng() < 0.19;
  const t = edge ? 0.95 + 0.05 * rng() : rng() ** 0.36;
  const theta = (inner ? (sheet - 7) * TAU / 5 + 0.38 : sheet * TAU / 7)
    + side * (inner ? 0.80 : 0.62) + (1 - t) * 0.46;
  const peak = 1 - side * side;
  const pleat = Math.cos(side * Math.PI * 2.7 + 0.42 * sheet);
  const reach = (inner ? 0.99 : 1.12) + 0.10 * Math.sin(sheet * 2.17);
  const radius = 0.16 + t ** 0.92 * reach
    + t ** 2 * (0.14 * peak + 0.11 * pleat) + (rng() - rng()) * 0.075;
  p.set(radius * Math.cos(theta), -0.75 + t * (inner ? 1.13 : 0.84)
    + t ** 2 * (0.12 * peak + 0.13 * pleat + 0.13 * Math.sin(3 * theta + sheet * 1.03)) + (rng() - rng()) * 0.070,
    radius * Math.sin(theta));
  const light = 0.28 + 0.26 * (0.5 + 0.5 * pleat) + t * 0.28;
  color.copy(olive).lerp(parchment, light)
    .lerp(ivory, edge ? 0.85 : 0.63 * t ** 2 * peak).multiplyScalar(0.69 + 0.31 * rng());
  return 1.1 + rng() * 1.4;
}

function sampleTie(rng: () => number, p: THREE.Vector3, color: THREE.Color): number {
  const u = rng();
  const angle = TAU * rng();
  if (u < 0.44) {
    const radius = 0.21 + 0.035 * Math.cos(angle * 4.0) + (rng() - 0.5) * 0.10;
    p.set(Math.cos(angle) * radius, -0.77 + (rng() - 0.5) * 0.19, Math.sin(angle) * radius);
  } else {
    const i = Math.floor(rng() * 8);
    const t = rng();
    const a = i * goldenAngle;
    const loop = i % 3 !== 0;
    const length = loop ? 0.14 + (0.30 + 0.08 * Math.sin(i)) * Math.sin(Math.PI * t) : 0.12 + 0.48 * t;
    const width = (rng() - 0.5) * (loop ? 0.23 : 0.12);
    p.set(Math.cos(a) * length - Math.sin(a) * width,
      -0.77 + (loop ? 0.09 * Math.sin(TAU * t) : 0.13 * Math.sin(Math.PI * t) - 0.26 * t) + 0.50 * width,
      Math.sin(a) * length + Math.cos(a) * width);
  }
  color.copy(parchment).lerp(ivory, 0.51 + 0.48 * rng());
  return 1.2 + rng() * 1.5;
}

export function sampleRoseParticle(rng: () => number, p: THREE.Vector3, color: THREE.Color): number {
  const pick = rng();
  if (pick < 0.70) return sampleBloom(rng, p, color);
  if (pick < 0.935) return sampleWrap(rng, p, color);
  if (pick < 0.969) return sampleTie(rng, p, color);
  const strand = Math.floor(rng() * 15);
  const t = rng();
  const a = strand * goldenAngle + (rng() - 0.5) * 0.73 + t * 0.42;
  const radius = 0.13 + 0.08 * t + 0.052 * Math.sin(strand * 2.7 + t * 2.3) + (rng() - 0.5) * 0.09;
  p.set(Math.cos(a) * radius, -0.75 - t * (0.57 + 0.18 * Math.cos(strand)),
    Math.sin(a) * radius);
  color.copy(burgundy).lerp(stemLight, rng() * 0.59);
  return 1.0 + rng() * 1.5;
}

// Static grain is uploaded only on entering the rose and scales with the active quality tier.
export function createRoseGeometry(count: number, seed: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const p = new THREE.Vector3(), color = new THREE.Color();
  const rng = createSeededRng(seed);
  for (let i = 0; i < count; i++) {
    sizes[i] = sampleRoseParticle(rng, p, color);
    p.toArray(positions, 3 * i);
    color.toArray(colors, 3 * i);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  return geometry;
}
