import * as THREE from "three";
import { TWO_PI } from "./timeline";

export const STATION_RADII = [0.30, 0.47, 0.28, 0.43, 0.33, 0.49, 0.31] as const;
const pitch = 0.69;
const centerX = (section: number) => (section - 3) * pitch;
const ice = new THREE.Color("#eeedff");
const lilac = new THREE.Color("#abb4ff");
const violet = new THREE.Color("#797ee7");

// Offset, radius and angular phase for the orbital tracks threaded onto the spindle.
const halos = [
  { section: 0, offset: -0.09, radius: 1.43, phase: 0.31 },
  { section: 0, offset: 0.02, radius: 1.18, phase: 1.45 },
  { section: 1, offset: -0.12, radius: 0.86, phase: 2.77 },
  { section: 2, offset: 0.14, radius: 1.35, phase: 0.35 },
  { section: 3, offset: 0.04, radius: 0.73, phase: 2.48 },
  { section: 5, offset: -0.07, radius: 1.13, phase: 1.77 },
  { section: 6, offset: 0.07, radius: 1.57, phase: 0.20 },
  { section: 6, offset: -0.12, radius: 1.29, phase: 2.52 },
] as const;

export const STATION_DEPLOY_GLSL = `
  uniform float uStationBuild;
  vec3 deployStation(vec3 p, float section, out float built) {
    built = smoothstep(section, section + 0.85, uStationBuild);
    float center = (section - 3.0) * ${pitch};
    p.x -= center;
    p *= mix(0.68, 1.0, built);
    p.x += center - (1.0 - built) * 0.23;
    return p;
  }
  vec3 spinHalo(vec3 p, float section, float time) {
    float a = time * (mod(section, 2.0) < 0.5 ? 0.26 : -0.33);
    p.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.yz;
    return p;
  }
`;

function shellRadius(section: number, u: number): number {
  const collar = Math.exp(-(((u - 0.18) * 12) ** 2)) + Math.exp(-(((u - 0.82) * 12) ** 2));
  const ribs = (0.5 + 0.5 * Math.cos(u * TWO_PI * 4)) ** 3;
  const taper = section === 0 ? 0.05 + 0.95 * Math.sin(u * Math.PI / 2)
    : section === 6 ? 0.13 + 0.87 * Math.cos(u * Math.PI / 2) : 1;
  return STATION_RADII[section]! * (0.72 + 0.25 * collar + 0.17 * ribs) * taper;
}

function writeHaloPoint(out: THREE.Vector3, h: typeof halos[number], a: number, offset = 0): void {
  const r = h.radius + offset;
  // A shallow axial ripple gives each swept track a slightly different silhouette.
  out.set(centerX(h.section) + h.offset + r * 0.12 * Math.cos(a + h.phase),
    Math.cos(a) * r, Math.sin(a) * r);
}

export function fillOrbitParticles(pos: Float32Array, colors: Float32Array, size: Float32Array,
  phase: Float32Array, role: Float32Array, aux: Float32Array, rng: () => number): void {
  const p = new THREE.Vector3(), tint = new THREE.Color();
  for (let i = 0; i < size.length; i++) {
    const pick = rng();
    phase[i] = rng();
    if (pick < 0.67) {
      const section = i % 7;
      const coil = rng() < 0.36;
      const u = rng(), a = coil ? TWO_PI * (u * 3.5 + (i % 3) / 3) + (rng() - 0.5) * 0.11 : rng() * TWO_PI;
      const r = shellRadius(section, u) + (rng() - 0.5) * (coil ? 0.012 : 0.047);
      p.set(centerX(section) + (u - 0.5) * pitch, Math.cos(a) * r, Math.sin(a) * r);
      aux[i * 3] = section;
      tint.copy(lilac).lerp(ice, coil ? 0.82 : rng() * 0.55);
      size[i] = coil ? 3.3 + 2.3 * rng() : 5.0 + 2.6 * rng();
    } else if (pick < 0.94) {
      const index = i % halos.length;
      const h = halos[index]!;
      const count = 9 + index % 4, mark = Math.floor(rng() * count);
      const trailing = rng() < 0.62;
      const a = trailing ? symbolAngle(h.phase, mark, count) - rng() ** 1.7 * 0.42 : rng() * TWO_PI;
      const width = 0.016 + (trailing ? 0.060 : 0.036) * rng();
      writeHaloPoint(p, h, a, (rng() - 0.5) * width);
      p.x += (rng() - 0.5) * width;
      role[i] = 1;
      aux[i * 3] = h.section;
      tint.copy(violet).lerp(ice, (trailing ? 0.30 : 0.08) + 0.60 * rng());
      size[i] = 3.0 + 2.6 * rng();
    } else {
      p.set(0, 0, 0);
      role[i] = 2;
      aux[i * 3] = rng();
      aux[i * 3 + 1] = Math.sqrt(rng());
      aux[i * 3 + 2] = rng() * TWO_PI;
      tint.copy(ice);
      size[i] = 3.0 + 2.4 * rng();
    }
    p.toArray(pos, i * 3);
    tint.toArray(colors, i * 3);
  }
}

export function createStationEdges(): THREE.BufferGeometry {
  const positions: number[] = [], colors: number[] = [], sections: number[] = [], spin: number[] = [];
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  function curve(section: number, steps: number, color: THREE.Color, light: number, halo: boolean,
    at: (t: number, out: THREE.Vector3) => void) {
    at(0, p);
    for (let k = 1; k <= steps; k++) {
      at(k / steps, q);
      positions.push(p.x, p.y, p.z, q.x, q.y, q.z);
      for (let j = 0; j < 2; j++) {
        colors.push(color.r * light, color.g * light, color.b * light);
        sections.push(section);
        spin.push(halo ? 1 : 0);
      }
      p.copy(q);
    }
  }
  for (let section = 0; section < STATION_RADII.length; section++) {
    // Closely paired lips, open ribbed sleeves and the fine helical winding inside them.
    for (const u of [0.035, 0.16, 0.20, 0.79, 0.83, 0.965]) {
      const r = shellRadius(section, u);
      curve(section, 72, ice, 0.32, false, (t, out) => {
        out.set(centerX(section) + (u - 0.5) * pitch, Math.cos(t * TWO_PI) * r, Math.sin(t * TWO_PI) * r);
      });
    }
    for (let start = 0; start < 3; start++) {
      curve(section, 155, lilac, 0.40, false, (t, out) => {
        const r = shellRadius(section, t), a = TWO_PI * (t * 3.5 + start / 3);
        out.set(centerX(section) + (t - 0.5) * pitch, Math.cos(a) * r, Math.sin(a) * r);
      });
    }
    // The magnetic field runs parallel to the axis, then fans out past the end collars.
    for (let rail = 0; rail < 10; rail++) {
      curve(section, 24, lilac, rail % 3 ? 0.37 : 0.59, false, (t, out) => {
        const along = (section + t) / 7, a = (rail / 10 + 0.10 * along) * TWO_PI;
        const r = 0.93 + 0.44 * (2 * along - 1) ** 4 + 0.07 * Math.sin(along * TWO_PI + rail * 0.22);
        out.set((along - 0.5) * 4.97, Math.cos(a) * r, Math.sin(a) * r);
      });
    }
  }
  for (const h of halos) {
    curve(h.section, 144, lilac, 0.53, true, (t, out) => writeHaloPoint(out, h, t * TWO_PI));
    curve(h.section, 86, ice, 0.28, true, (t, out) => writeHaloPoint(out, h, h.phase + t * Math.PI * 1.3, -0.025));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute("aSection", new THREE.Float32BufferAttribute(sections, 1));
  geo.setAttribute("aHalo", new THREE.Float32BufferAttribute(spin, 1));
  return geo;
}

function symbolAngle(phase: number, k: number, count: number): number {
  return (k + 0.19 * Math.sin(k)) * TWO_PI / count + phase;
}

export function createOrbitSymbols(): THREE.BufferGeometry {
  const positions: number[] = [], kinds: number[] = [], sections: number[] = [], sizes: number[] = [];
  const p = new THREE.Vector3();
  for (const [index, h] of halos.entries()) {
    const count = 9 + index % 4;
    for (let k = 0; k < count; k++) {
      const kind = (k * 3 + index * 5) % 7;
      writeHaloPoint(p, h, symbolAngle(h.phase, k, count));
      positions.push(p.x, p.y, p.z);
      kinds.push(kind);
      sections.push(h.section);
      sizes.push(kind === 0 ? 20 : kind === 5 ? 25 : 11.5 + 2.0 * (k % 3));
    }
  }
  // A diffraction flare marks the muzzle and the opposed cap, viewed nearly end-on.
  for (const section of [0, 6]) {
    positions.push(centerX(section) + (section === 0 ? -0.5 : 0.5) * pitch, 0, 0);
    kinds.push(5);
    sections.push(section);
    sizes.push(section === 0 ? 60 : 32);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("aKind", new THREE.Float32BufferAttribute(kinds, 1));
  geo.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
  geo.setAttribute("aSection", new THREE.Float32BufferAttribute(sections, 1));
  return geo;
}

// Camera-facing emblems keep their silhouettes while their positions orbit in 3D.
export const ORBIT_SYMBOL_FRAGMENT = `
  varying float vKind;
  varying float vAlpha;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    p.y *= -1.0;
    float angle = atan(p.x, p.y), r = length(p);
    float d;
    if (vKind < 0.5) {
      float a = abs(mod(angle + 0.62832, 1.25664) - 0.62832);
      d = r * (cos(a) + 2.1 * sin(a)) - 0.88;
    } else if (vKind < 1.5) {
      d = abs(max(abs(p.x), abs(p.y)) - 0.61) - 0.105;
    } else if (vKind < 2.5) {
      d = abs(abs(p.x) + abs(p.y) - 0.74) - 0.115;
    } else if (vKind < 3.5) {
      float tri = max(-p.y - 0.46, abs(p.x) * 0.866 + p.y * 0.5 - 0.38);
      d = abs(tri) - 0.085;
    } else if (vKind < 4.5) {
      float note = length((p - vec2(-0.20,-0.32)) * vec2(0.85,1.15)) - 0.28;
      d = min(note, max(abs(p.x - 0.03) - 0.075, abs(p.y - 0.04) - 0.48));
      d = min(d, max(abs(p.x - 0.20) - 0.24, abs(p.y - 0.49 + 0.28 * p.x) - 0.085));
    } else if (vKind < 5.5) {
      d = pow(abs(p.x), 0.58) + pow(abs(p.y), 0.58) - 0.91;
    } else {
      d = abs(r - 0.55) - 0.12;
    }
    float alpha = 1.0 - smoothstep(-0.06, 0.10, d);
    if (vKind < 0.5 || (vKind > 4.5 && vKind < 5.5)) alpha = max(alpha, 0.42 * exp(-5.5 * r * r));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vec3(0.89, 0.9, 1.0), alpha * vAlpha);
  }
`;
