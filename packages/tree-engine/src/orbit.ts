import * as THREE from "three";
import { TWO_PI } from "./timeline";

export const STATION_RADII = [0.24, 0.32, 0.25, 0.42, 0.25, 0.32, 0.24] as const;
export const STATION_PITCH = 0.57;

// The hull points and engraved edges share this pose during assembly.
export const STATION_DEPLOY_GLSL = `
  uniform float uStationBuild;
  vec3 deployStation(vec3 p, float section, out float built) {
    built = smoothstep(section, section + 0.85, uStationBuild);
    float center = (section - 3.0) * ${STATION_PITCH};
    p.x -= center;
    p *= mix(0.68, 1.0, built);
    p.x += center - (1.0 - built) * 0.23;
    return p;
  }
`;

type Point = readonly [number, number, number];
const titanium = new THREE.Color("#b1d8e8");
const silver = new THREE.Color("#eff5ed");
const solar = new THREE.Color("#69b3d4");
const brass = new THREE.Color("#e3b17b");

export function createStationEdges(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const sections: number[] = [];
  STATION_RADII.forEach((radius, section) => {
    const center = (section - 3) * STATION_PITCH;
    function line(a: Point, b: Point, color: THREE.Color) {
      positions.push(center + a[0], a[1], a[2], center + b[0], b[1], b[2]);
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
      sections.push(section, section);
    }
    const radial = (x: number, r: number, a: number): Point => [x, r * Math.cos(a), r * Math.sin(a)];
    // Stepped pressure collars, recessed docking necks and longitudinal hull seams.
    for (const x of [-0.265, -0.215, 0.215, 0.265]) {
      const rim = Math.abs(x) > 0.24 ? radius * 0.82 : radius * 1.04;
      for (let j = 0; j < 36; j++) {
        const a = j * TWO_PI / 36;
        line(radial(x, rim, a), radial(x, rim, (j + 1) * TWO_PI / 36), Math.abs(x) > 0.24 ? brass : silver);
      }
    }
    for (let j = 0; j < 8; j++) {
      const a = j * TWO_PI / 8;
      line(radial(-0.215, radius, a), radial(0.215, radius, a), titanium);
    }
    if (section === 1 || section === 5) {
      for (const side of [-1, 1]) {
        const panel = (x: number, h: number): Point => [x, side * h, 0.11 * side * h];
        line(panel(0, radius), panel(0, 1.49), brass);
        // Two separate photovoltaic blankets either side of each deployment mast.
        for (const half of [-1, 1]) {
          const inside = half * 0.032, outside = half * 0.35;
          line(panel(inside, 0.47), panel(inside, 1.49), titanium);
          line(panel(outside, 0.47), panel(outside, 1.49), titanium);
          for (let row = 0; row <= 7; row++) {
            const h = 0.47 + row * 1.02 / 7;
            line(panel(inside, h), panel(outside, h), row === 0 || row === 7 ? silver : solar);
          }
        }
      }
    }
    if (section === 3) {
      line([0, radius, 0], [0, 0.71, 0], brass);
      // A small concave dish with an open rim and a suspended feed horn.
      const dish = (a: number): Point => [Math.cos(a) * 0.33, 0.83 + Math.sin(a) * 0.15, Math.sin(a) * 0.29];
      for (let j = 0; j < 36; j++) {
        const a = j * TWO_PI / 36;
        line(dish(a), dish((j + 1) * TWO_PI / 36), silver);
        if (j % 6 === 0) line([0, 0.71, 0], dish(a), solar);
        if (j % 12 === 0) line(dish(a), [0, 1.01, -0.10], brass);
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute("aSection", new THREE.Float32BufferAttribute(sections, 1));
  return geo;
}

// Thin continuous skins sit beneath the illuminated seams, so the structure
// retains solid shading even at the lowest particle budget.
export function createStationSkin(): THREE.BufferGeometry {
  const positions: number[] = [], normals: number[] = [], colors: number[] = [], sections: number[] = [];
  const hull = new THREE.Color("#91aabd"), foil = new THREE.Color("#ab896b");
  const darkGlass = new THREE.Color("#18536c"), panel = new THREE.Color("#2456a2");
  STATION_RADII.forEach((radius, section) => {
    const center = (section - 3) * STATION_PITCH;
    function vertex(p: Point, n: Point, color: THREE.Color) {
      positions.push(center + p[0], p[1], p[2]);
      normals.push(...n);
      colors.push(color.r, color.g, color.b);
      sections.push(section);
    }
    const radial = (x: number, r: number, a: number): Point => [x, r * Math.cos(a), r * Math.sin(a)];
    const profile = [[-0.272, 0.77], [-0.218, 0.99], [-0.19, 0.99], [0.19, 0.99], [0.218, 0.99], [0.272, 0.77]] as const;
    for (let j = 0; j < 32; j++) {
      const a = j * TWO_PI / 32, b = (j + 1) * TWO_PI / 32;
      for (let k = 0; k < profile.length - 1; k++) {
        const [x0, r0] = profile[k]!, [x1, r1] = profile[k + 1]!;
        const slope = radius * (r0 - r1) / (x1 - x0);
        const na: Point = [slope, Math.cos(a), Math.sin(a)], nb: Point = [slope, Math.cos(b), Math.sin(b)];
        const p = radial(x0, r0 * radius, a), q = radial(x0, r0 * radius, b);
        const r = radial(x1, r1 * radius, b), s = radial(x1, r1 * radius, a);
        const color = k === 1 || k === 3 ? foil : hull;
        vertex(p, na, color); vertex(q, nb, color); vertex(r, nb, color);
        vertex(p, na, color); vertex(r, nb, color); vertex(s, na, color);
      }
      for (const end of [-1, 1]) {
        const x = 0.272 * end, n: Point = [end, 0, 0];
        vertex([x, 0, 0], n, darkGlass);
        vertex(radial(x, radius * 0.77, end * a), n, darkGlass);
        vertex(radial(x, radius * 0.77, end * b), n, darkGlass);
      }
      // Small dark observation ports inset between the longitudinal seams.
      if (j % 8 === 1 || j % 8 === 2) {
        const r = radius * 1.003, n: Point = [0, Math.cos((a + b) / 2), Math.sin((a + b) / 2)];
        for (const x of [-0.14, 0.025]) {
          const p = radial(x, r, a), q = radial(x, r, b);
          const u = radial(x + 0.103, r, b), v = radial(x + 0.103, r, a);
          for (const point of [p, q, u, p, u, v]) vertex(point, n, darkGlass);
        }
      }
    }
    if (section === 1 || section === 5) {
      for (const side of [-1, 1]) for (const half of [-1, 1]) {
        const plate = (x: number, h: number): Point => [half * x, side * h, side * h * 0.11 - 0.003];
        const p = plate(0.032, 0.47), q = plate(0.35, 0.47), r = plate(0.35, 1.49), s = plate(0.032, 1.49);
        const n: Point = [0, -0.11, 1];
        for (const point of [p, q, r, p, r, s]) vertex(point, n, panel);
        for (const point of [p, r, q, p, s, r]) vertex(point, n, panel);
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute("aSection", new THREE.Float32BufferAttribute(sections, 1));
  return geo;
}

export function createOrbitDial(radius: number, count: number, rim: THREE.Color): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  function stroke(a: number, r: number, b: number, s: number, color: THREE.Color) {
    positions.push(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(b) * s, 0, Math.sin(b) * s);
    colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
  }
  const steps = count * 3;
  for (let j = 0; j < steps; j++) {
    const a = j * TWO_PI / steps, b = (j + 1) * TWO_PI / steps;
    stroke(a, radius, b, radius, rim);
    // Engraved arcs break at the cardinal indices.
    if (j % (steps / 4) < steps / 5) stroke(a, radius - 0.055, b, radius - 0.055, rim);
  }
  for (let j = 0; j < count; j++) {
    const a = j * TWO_PI / count;
    const isMajor = j % 4 === 0;
    stroke(a, radius, a, radius + (isMajor ? 0.095 : 0.045), isMajor ? silver : rim);
    if (j % (count / 4) === 0) {
      stroke(a - 0.024, radius + 0.105, a, radius + 0.175, brass);
      stroke(a, radius + 0.175, a + 0.024, radius + 0.105, brass);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geo;
}
