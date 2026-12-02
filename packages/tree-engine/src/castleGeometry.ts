import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from "three";

const ivory = new Color("#DCEBFB");
const stone = new Color("#96ABCC");
const shadow = new Color("#617BA5");
const blueSlate = new Color("#5088C4");
const lavenderSlate = new Color("#827DAF");
const ice = new Color("#AAE6FF");
const gold = new Color("#FFC67A");
const brass = new Color("#C58C58");
const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

/**
 * Allocate the existing point budget by surface area and trim length. Fine
 * architectural lines get evenly spaced samples even on the lowest quality tier.
 */
export function fillCastleGeometry(
  positions: Float32Array, colors: Float32Array, sizes: Float32Array,
  rng: () => number, buildShell: boolean,
): BufferGeometry | undefined {
  const features: {
    a: Vector3; b: Vector3; c?: Vector3; color: Color; end: number;
  }[] = [];
  let total = 0;
  const ab = new Vector3();
  const ac = new Vector3();
  function triangle(a: Vector3, b: Vector3, c: Vector3, color: Color) {
    const area = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() / 2;
    if (area < 1e-8) return;
    total += area;
    features.push({ a, b, c, color, end: total });
  }
  function quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, color: Color) {
    triangle(a, b, c, color);
    triangle(a, c, d, color);
  }
  function line(a: Vector3, b: Vector3, color: Color, density = 0.10) {
    total += a.distanceTo(b) * density;
    features.push({ a, b, color, end: total });
  }

  function tower(x: number, z: number, base: number, eave: number, radius: number, roof: number) {
    const step = Math.PI / 4;
    // One octagonal face looks straight towards the gate and the camera.
    const corner = (side: number, y: number, r: number) => {
      const a = (side - 0.5) * step;
      return v(x + Math.sin(a) * r, y, z + Math.cos(a) * r);
    };
    for (let side = 0; side < 8; side++) {
      const next = side + 1;
      const angle = side * step;
      const facing = Math.cos(angle);
      const wallColor = facing > 0.5 ? stone : shadow;
      const roofColor = side % 3 === 2 ? lavenderSlate : blueSlate;
      quad(corner(side, base, radius), corner(next, base, radius),
        corner(next, eave, radius), corner(side, eave, radius), wallColor);

      // Flared eaves, a change of roof pitch, and a slender upper spire.
      const roofBands = [[0, 1.27], [0.19, 0.84], [0.58, 0.33], [1, 0]] as const;
      for (let band = 1; band < roofBands.length; band++) {
        const [h0, r0] = roofBands[band - 1]!;
        const [h1, r1] = roofBands[band]!;
        const a = corner(side, eave + h0 * roof, r0 * radius);
        const b = corner(next, a.y, r0 * radius);
        const d = corner(side, eave + h1 * roof, r1 * radius);
        quad(a, b, corner(next, d.y, r1 * radius), d, roofColor);
        line(a, d, ice, 0.09);
        if (band < 3) line(a, b, band === 1 ? ivory : blueSlate, 0.12);
      }
      for (const y of [eave - 0.065, base + (eave - base) * 0.25]) {
        line(corner(side, y, radius * 1.03), corner(next, y, radius * 1.03), ivory);
      }
      if (facing < 0.5) continue;

      // Amber lancet windows sit on three adjacent facets. The vertical
      // mullion and pale stone surround survive the slow preview rotation.
      const sill = base + (eave - base) * 0.43;
      const h = (eave - base) * 0.38;
      const w = radius * 0.21;
      const surface = radius * Math.cos(step / 2) + 0.008;
      const windowPoint = (horizontal: number, vertical: number) => v(
        x + surface * Math.sin(angle) + horizontal * Math.cos(angle),
        sill + vertical,
        z + surface * facing - horizontal * Math.sin(angle),
      );
      const outline = [windowPoint(-w, 0), windowPoint(w, 0), windowPoint(w, h * 0.65),
        windowPoint(0, h), windowPoint(-w, h * 0.65)];
      for (let j = 0; j < outline.length; j++) {
        const a = outline[j]!, b = outline[(j + 1) % outline.length]!;
        triangle(windowPoint(0, h * 0.42), a, b, brass);
        line(a, b, gold, 0.13);
      }
      line(windowPoint(0, 0), windowPoint(0, h * 0.92), gold, 0.08);
    }
    const tip = eave + roof;
    line(v(x, tip - 0.035, z), v(x, tip + 0.115, z), gold, 0.19);
  }

  tower(0, -0.32, -0.42, 0.61, 0.44, 1.08);
  for (const sign of [-1, 1]) {
    tower(sign * 0.49, -0.67, -0.52, 0.35, 0.16, 0.55);
    tower(sign * 0.86, -0.06, -1.27, 0.09, 0.30, 0.78);
    tower(sign * 1.38, 0.33, -1.32, -0.35, 0.235, 0.59);
  }

  // Lower curtain wings step forward to a gatehouse with a true open arch.
  const floor = -1.34;
  function facade(left: number, right: number, low: number, high: number, z: number, tint: Color) {
    quad(v(left, low, z), v(right, low, z), v(right, high, z), v(left, high, z), tint);
  }
  function battlements(left: number, right: number, y: number, z: number, count: number) {
    const width = (right - left) / count;
    line(v(left, y - 0.05, z), v(right, y - 0.05, z), ivory, 0.13);
    for (let i = 0; i < count; i++) {
      const x = left + (i + 0.18) * width;
      const end = x + 0.56 * width;
      facade(x, end, y, y + 0.095, z, stone);
      line(v(x, y + 0.095, z), v(end, y + 0.095, z), ivory, 0.14);
    }
  }
  // The upper towers rise through the roof of a continuous inner keep.
  const innerFront = 0.025;
  facade(-0.67, 0.67, floor, -0.25, innerFront, shadow);
  for (const side of [-1, 1]) {
    const x = side * 0.67;
    quad(v(x, floor, innerFront), v(x, floor, -0.82), v(x, -0.25, -0.82), v(x, -0.25, innerFront), stone);
    quad(v(x, -0.25, innerFront), v(x, -0.25, -0.82),
      v(side * 0.44, -0.11, -0.82), v(side * 0.44, -0.11, innerFront), blueSlate);
    for (const offset of [0.25, 0.48]) {
      const cx = side * offset;
      facade(cx - 0.033, cx + 0.033, -0.64, -0.40, innerFront + 0.006, brass);
      triangle(v(cx - 0.033, -0.40, innerFront + 0.006), v(cx + 0.033, -0.40, innerFront + 0.006),
        v(cx, -0.34, innerFront + 0.006), gold);
    }
  }
  quad(v(-0.44, -0.11, innerFront), v(0.44, -0.11, innerFront),
    v(0.44, -0.11, -0.82), v(-0.44, -0.11, -0.82), blueSlate);
  line(v(-0.67, -0.25, innerFront), v(0.67, -0.25, innerFront), ivory);
  for (const side of [-1, 1]) {
    const x1 = Math.min(side * 1.40, side * 0.46);
    const x2 = Math.max(side * 1.40, side * 0.46);
    facade(x1, x2, floor, -0.65, 0.36, stone);
    quad(v(x1, -0.65, 0.36), v(x2, -0.65, 0.36),
      v(x2, -0.65, 0.03), v(x1, -0.65, 0.03), shadow);
    battlements(x1, x2, -0.65, 0.36, 5);
    for (let row = 0; row < 3; row++) {
      const y = floor + row * 0.16 + 0.09;
      line(v(x1, y, 0.37), v(x2, y, 0.37), shadow, 0.055);
      for (let x = x1 + 0.12 + (row % 2) * 0.13; x < x2; x += 0.26) {
        line(v(x, y, 0.37), v(x, y + 0.15, 0.37), shadow, 0.05);
      }
    }
  }
  const gateZ = 0.64, gateTop = -0.35, spring = -0.98, halfArch = 0.285;
  quad(v(-0.47, gateTop, gateZ), v(0.47, gateTop, gateZ),
    v(0.47, gateTop, innerFront), v(-0.47, gateTop, innerFront), stone);
  quad(v(-halfArch, floor, gateZ), v(halfArch, floor, gateZ),
    v(halfArch, floor, innerFront), v(-halfArch, floor, innerFront), shadow);
  facade(-0.47, -halfArch, floor, gateTop, gateZ, stone);
  facade(halfArch, 0.47, floor, gateTop, gateZ, stone);
  const archPoint = (t: number, r: number) => {
    const x = Math.sin(t) * r;
    // Two circular arcs meet at the central Gothic cusp.
    const rise = Math.sqrt(Math.max(0, 4 * r * r - (r + Math.abs(x)) ** 2));
    return v(x, spring + rise * 0.80, gateZ);
  };
  for (let k = 0; k < 16; k++) {
    const t0 = -Math.PI / 2 + Math.PI * k / 16, t1 = t0 + Math.PI / 16;
    const a = archPoint(t0, halfArch), b = archPoint(t1, halfArch);
    quad(a, b, v(b.x, gateTop, gateZ), v(a.x, gateTop, gateZ), stone);
    quad(a, b, v(b.x, b.y, gateZ - 0.16), v(a.x, a.y, gateZ - 0.16), shadow);
    line(a, b, gold, 0.23);
    line(archPoint(t0, halfArch + 0.044), archPoint(t1, halfArch + 0.044), ivory, 0.15);
  }
  for (const side of [-1, 1]) {
    for (const [offset, color] of [[halfArch, gold], [halfArch + 0.044, ivory]] as const) {
      line(v(side * offset, floor, gateZ), v(side * offset, spring, gateZ), color, 0.16);
    }
  }
  battlements(-0.47, 0.47, gateTop, gateZ, 5);
  for (let step = 0; step < 3; step++) {
    const w = 0.36 + step * 0.09, y = floor - step * 0.055, z = gateZ + step * 0.12;
    quad(v(-w, y, z), v(w, y, z), v(w, y, z + 0.12), v(-w, y, z + 0.12), shadow);
    facade(-w, w, y - 0.055, y, z + 0.12, stone);
    line(v(-w, y, z + 0.12), v(w, y, z + 0.12), ivory);
  }

  let index = 0, start = 0;
  const point = new Vector3();
  for (let i = 0; i < sizes.length; i++) {
    const sample = (i + rng()) * total / sizes.length;
    while (sample >= features[index]!.end) {
      start = features[index]!.end;
      index++;
    }
    const { a, b, c, color, end } = features[index]!;
    if (c) {
      const u = Math.sqrt(rng());
      point.copy(b).lerp(c, rng()).lerp(a, 1 - u);
    } else {
      point.lerpVectors(a, b, (sample - start) / (end - start));
    }
    point.toArray(positions, i * 3);
    color.toArray(colors, i * 3);
    sizes[i] = (c ? 2.9 : 3.8) + rng() * 1.4;
  }
  if (!buildShell) return;
  const vertices: number[] = [];
  const tints: number[] = [];
  const light = v(-0.48, 0.70, 0.52).normalize();
  for (const { a, b, c, color } of features) {
    if (!c) continue;
    const normal = ab.subVectors(b, a).cross(ac.subVectors(c, a)).normalize();
    const shade = 0.22 + 0.36 * Math.max(0, normal.dot(light));
    for (const p of [a, b, c]) {
      vertices.push(p.x, p.y, p.z);
      tints.push(color.r * shade, color.g * shade, color.b * shade);
    }
  }
  const shell = new BufferGeometry();
  shell.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  shell.setAttribute("color", new Float32BufferAttribute(tints, 3));
  return shell;
}
