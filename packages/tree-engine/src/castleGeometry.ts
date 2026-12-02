import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  ShaderMaterial,
  DoubleSide,
  Vector3
} from "three";

type Paint = { tint: Color; finish: number };
const paint = (tint: string, finish: number): Paint => ({ tint: new Color(tint), finish });
const silver = paint("#D5CCE5", 0);
const lilac = paint("#ACB4DA", 0);
const crystal = paint("#A8BFFF", 1);
const slate = paint("#7B8DC9", 1);
const rim = paint("#EEF1FF", 2);
const recess = paint("#222738", 3);
const base = paint("#505878", 4);
const glass = paint("#6F92C8", 1);
const vertex = (x: number, y: number, z: number) => new Vector3(x, y, z);
export const castleBuildingPointCount = (count: number) => Math.floor(count * 0.64);

export function createCastleMaterial(uniforms: ShaderMaterial["uniforms"], collectGLSL: string) {
  return new ShaderMaterial({
    side: DoubleSide,
    vertexColors: true,
    uniforms,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    vertexShader: `
      uniform float uCollect;
      uniform vec3 uCollectTargetLocal;
      attribute float aFinish;
      varying vec3 vLocal, vNormal, vView, vTint;
      varying float vFinish;
      ${collectGLSL}
      void main() {
        vLocal = position;
        vFinish = aFinish;
        vTint = color;
        vNormal = normalize(normalMatrix * normal);
        vec3 collected = collectPosition(position, uCollect, uCollectTargetLocal);
        vec4 mv = modelViewMatrix * vec4(collected, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uBokehBlur;
      varying vec3 vLocal, vNormal, vView, vTint;
      varying float vFinish;
      void main() {
        float grain = fract(dot(gl_FragCoord.xy, vec2(0.754878, 0.569841)));
        if (grain < uBokehBlur) discard;
        vec3 normal = normalize(vNormal);
        vec3 view = normalize(vView);
        if (dot(normal, view) < 0.0) normal = -normal;
        vec3 reflected = reflect(-view, normal);
        float y = vLocal.y;
        float upper = smoothstep(-1.48, 0.86, y);
        float angle = atan(reflected.x, reflected.z);
        // A cut crystal returns the tall window lights in narrow vertical
        // strips. Intersecting cuts split a few of the highlights into color.
        float flute = sin(vLocal.x * 16.0 + vLocal.z * 12.0 + 0.28 * sin(y * 4.3));
        float facet = angle + 0.21 * flute + 0.16 * sin(3.4 * y + 5.6 * vLocal.x);
        float strip = pow(0.5 + 0.5 * cos(3.0 * facet + reflected.y * 1.4), 8.0);
        float fine = pow(0.5 + 0.5 * cos(10.0 * facet - reflected.y * 1.8 + y * 0.95), 22.0);
        float edge = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 2.7);
        float sky = 0.5 + 0.5 * reflected.y;
        vec3 body = vTint * (0.12 + 0.26 * sky + 0.62 * strip) * mix(0.24, 1.12, upper);
        vec3 prism = 0.5 + 0.5 * cos(vec3(0.05, 2.1, 4.3) + 9.0 * facet + 3.6 * y);
        float enamel = 1.0 - smoothstep(0.01, 1.0, abs(vFinish - 1.0));
        float caustic = pow(0.5 + 0.5 * cos(4.6 * facet + y * 3.1 - 1.3 * reflected.y), 7.0);
        float flare = pow(max(0.0, cos(13.0 * facet + y * 2.5)), 20.0);
        body += (0.13 + 0.58 * enamel) * prism * caustic * (0.36 + 0.64 * sky);
        body += vec3(0.77, 0.82, 1.0) * (fine * 0.72 + edge * 0.38 + flare * 0.27) * (0.34 + 0.66 * upper);
        if (vFinish > 1.5 && vFinish < 2.5) {
          body = vTint * (0.36 + 0.71 * sky + 0.63 * strip) * mix(0.6, 1.0, upper);
        } else if (vFinish > 3.5) {
          body = vTint * (0.4 + 0.45 * sky) + prism * flare * 0.32;
        } else if (vFinish > 2.5) {
          body = vTint * (0.13 + 0.42 * sky + 0.55 * strip);
        }
        // In the ground shadow the towers and curtain wall disappear at
        // different heights, leaving a handful of bright reflected edges.
        float ground = smoothstep(-1.65, -0.55, y + 0.18 * sin(3.8 * vLocal.x + 3.1 * vLocal.z));
        if (grain > 0.20 + 2.8 * ground) discard;
        gl_FragColor = vec4(body * mix(0.02, 1.0, ground), 1.0);
        #include <colorspace_fragment>
      }`
  });
}

export function fillCastleGeometry(
  positions: Float32Array,
  colors: Float32Array,
  sizes: Float32Array,
  rng: () => number,
  buildShell: boolean
): BufferGeometry | undefined {
  const features: { a: Vector3; b: Vector3; c?: Vector3; material: Paint; end: number }[] = [];
  const vertices: number[] = [],
    tints: number[] = [],
    finishes: number[] = [];
  const ab = vertex(0, 0, 0),
    ac = vertex(0, 0, 0);
  let total = 0;
  function triangle(a: Vector3, b: Vector3, c: Vector3, material: Paint) {
    const area = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() * 0.5;
    if (area < 1e-7) return;
    total += area * 0.36;
    features.push({ a, b, c, material, end: total });
    if (buildShell)
      for (const p of [a, b, c]) {
        vertices.push(p.x, p.y, p.z);
        tints.push(material.tint.r, material.tint.g, material.tint.b);
        finishes.push(material.finish);
      }
  }
  function quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, material: Paint) {
    triangle(a, b, c, material);
    triangle(a, c, d, material);
  }
  function line(a: Vector3, b: Vector3, material: Paint, density = 0.085) {
    const length = a.distanceTo(b);
    if (length < 1e-7) return;
    total += length * density;
    features.push({ a, b, material, end: total });
  }
  function masonryBlock(
    x: number,
    z: number,
    halfWidth: number,
    halfDepth: number,
    bottom: number,
    top: number,
    material: Paint
  ) {
    const a = vertex(x - halfWidth, bottom, z + halfDepth),
      b = vertex(x + halfWidth, bottom, z + halfDepth),
      c = vertex(x + halfWidth, bottom, z - halfDepth),
      e = vertex(x - halfWidth, bottom, z - halfDepth);
    const up = (p: Vector3) => vertex(p.x, top, p.z);
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, e],
      [e, a]
    ] as const)
      quad(p, q, up(q), up(p), material);
    quad(up(a), up(b), up(c), up(e), material);
  }

  // Profiles are revolved as independent glazed courses: plinth, shaft,
  // projecting corbel table, parapet, lantern and a long needle finial.
  type Course = [height: number, radius: number, material: Paint];
  function revolveCourses(x: number, z: number, courses: Course[], sides: number) {
    const point = (i: number, y: number, r: number) => {
      const a = ((i - 0.5) * Math.PI * 2) / sides;
      return vertex(x + r * Math.sin(a), y, z + r * Math.cos(a));
    };
    for (let k = 1; k < courses.length; k++) {
      const [y0, r0] = courses[k - 1]!,
        [y1, r1, material] = courses[k]!;
      for (let i = 0; i < sides; i++) {
        const a = point(i, y0, r0),
          b = point(i + 1, y0, r0),
          c = point(i + 1, y1, r1),
          d = point(i, y1, r1);
        quad(a, b, c, d, material);
        if (material === rim) line(d, c, rim, 0.08);
        if (r0 > r1 * 1.12 && (i % 2 === 0 || sides <= 6)) line(a, d, crystal, 0.055);
      }
    }
  }
  function lancetWindow(
    cx: number,
    z: number,
    y: number,
    halfWidth: number,
    h: number,
    material = glass
  ) {
    const p = (u: number, t: number, raise = 0) => vertex(cx + u, y + t, z + raise);
    const outline = [
      p(-halfWidth, 0),
      p(halfWidth, 0),
      p(halfWidth, h * 0.62),
      p(halfWidth * 0.66, h * 0.83),
      p(0, h),
      p(-halfWidth * 0.66, h * 0.83),
      p(-halfWidth, h * 0.62)
    ];
    const jamb = (a: Vector3) => vertex(cx + (a.x - cx) * 1.18, y + (a.y - y) * 1.06, z + 0.005);
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i]!,
        b = outline[(i + 1) % outline.length]!;
      triangle(p(0, h * 0.45), a, b, material);
      quad(a, b, jamb(b), jamb(a), lilac);
      line(jamb(a), jamb(b), rim, 0.1);
    }
    line(p(0, 0, 0.002), p(0, h * 0.84, 0.002), lilac, 0.08);
    const rib = Math.max(0.002, halfWidth * 0.051);
    quad(
      p(-rib, 0, 0.006),
      p(rib, 0, 0.006),
      p(rib, h * 0.8, 0.006),
      p(-rib, h * 0.8, 0.006),
      silver
    );
    quad(
      p(-halfWidth, h * 0.49, 0.006),
      p(halfWidth, h * 0.49, 0.006),
      p(halfWidth, h * 0.49 + rib * 1.5, 0.006),
      p(-halfWidth, h * 0.49 + rib * 1.5, 0.006),
      lilac
    );
  }
  function turret(
    x: number,
    z: number,
    bottom: number,
    eave: number,
    radius: number,
    roofHeight: number,
    light: boolean
  ) {
    const shaft = light ? silver : lilac,
      roof = light ? crystal : slate;
    revolveCourses(
      x,
      z,
      [
        [bottom, radius * 0.9, shaft],
        [bottom + 0.09, radius, base],
        [eave - 0.18, radius, shaft],
        [eave - 0.11, radius * 1.28, lilac],
        [eave - 0.085, radius * 1.31, rim],
        [eave - 0.025, radius * 1.21, silver],
        [eave, radius * 1.3, rim],
        [eave + 0.065 * roofHeight, radius * 1.25, roof],
        [eave + 0.29 * roofHeight, radius * 0.77, roof],
        [eave + 0.72 * roofHeight, radius * 0.27, crystal],
        [eave + 0.82 * roofHeight, radius * 0.26, rim],
        [eave + 0.9 * roofHeight, radius * 0.105, silver],
        [eave + roofHeight, radius * 0.03, rim],
        [eave + roofHeight * 1.09, 0, rim]
      ],
      12
    );
    if (radius > 0.1) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          xx = x + Math.sin(a) * radius * 0.96,
          zz = z + Math.cos(a) * radius * 0.96;
        const end = eave - 0.16,
          start = bottom + 0.04;
        const rr = radius * 0.065;
        revolveCourses(
          xx,
          zz,
          [
            [start, rr * 1.6, silver],
            [start + 0.05, rr, rim],
            [end, rr, lilac],
            [end + 0.045, rr * 1.7, rim]
          ],
          4
        );
      }
      lancetWindow(
        x,
        z + radius * 1.015,
        eave - 0.48 * roofHeight - 0.09,
        radius * 0.18,
        Math.min(0.35, roofHeight * 0.4),
        recess
      );
    }
  }
  function gabledHall(
    x: number,
    z: number,
    halfWidth: number,
    halfDepth: number,
    baseY: number,
    eave: number,
    peak: number,
    roof: Paint
  ) {
    masonryBlock(x, z, halfWidth, halfDepth, baseY, eave, silver);
    const p = (u: number, y: number, dz: number) => vertex(x + u, y, z + dz);
    const front = halfDepth + 0.013,
      back = -halfDepth - 0.013;
    for (const side of [-1, 1]) {
      const l = p(side * halfWidth * 1.09, eave - 0.015, front),
        r = p(side * halfWidth * 1.09, eave - 0.015, back);
      const high = p(0, peak, front),
        highRear = p(0, peak, back);
      quad(l, r, highRear, high, roof);
      line(l, high, rim, 0.12);
      line(l, r, crystal, 0.09);
      for (let row = 1; row <= 4; row++)
        line(l.clone().lerp(high, row / 5), r.clone().lerp(highRear, row / 5), roof, 0.045);
    }
    triangle(
      p(-halfWidth, eave, front + 0.002),
      p(halfWidth, eave, front + 0.002),
      p(0, peak, front + 0.002),
      slate
    );
    triangle(
      p(-halfWidth * 0.79, eave + 0.024, front + 0.008),
      p(halfWidth * 0.79, eave + 0.024, front + 0.008),
      p(0, eave + (peak - eave) * 0.81, front + 0.008),
      base
    );
    lancetWindow(
      x,
      z + front + 0.005,
      eave + 0.018,
      halfWidth * 0.22,
      (peak - eave) * 0.65,
      recess
    );
    line(p(0, peak, front), p(0, peak, back), rim, 0.15);
    masonryBlock(x, z, halfWidth * 1.035, halfDepth * 1.03, eave - 0.07, eave - 0.035, rim);
  }
  // Low foreground curtain and pointed gate frame the much taller, offset keep.
  masonryBlock(-0.08, -0.08, 1.5, 0.43, -1.72, -0.7, base);
  for (const sign of [-1, 1]) {
    masonryBlock(sign * 1.02, 0.48, 0.65, 0.125, -1.68, -0.67, base);
    masonryBlock(sign * 1.02, 0.48, 0.66, 0.14, -0.7, -0.64, lilac);
    for (let i = 0; i < 11; i++)
      masonryBlock(sign * (0.42 + i * 0.12), 0.54, 0.028, 0.062, -0.65, -0.56, lilac);
    for (let i = 0; i < 4; i++) {
      const x = sign * (0.48 + i * 0.25);
      lancetWindow(x, 0.607, -1.65, 0.087, 0.69, recess);
      masonryBlock(x + sign * 0.122, 0.6, 0.019, 0.045, -1.65, -0.69, base);
    }
  }
  gabledHall(-0.41, -0.12, 0.51, 0.5, -1.5, 0.22, 1.0, slate);
  gabledHall(0.02, 0.49, 0.28, 0.34, -1.62, -0.51, 0.07, slate);
  lancetWindow(0.02, 0.841, -1.54, 0.173, 0.91, recess);
  gabledHall(0.69, -0.27, 0.33, 0.36, -1.44, -0.24, 0.27, crystal);
  // Main watchtower has two lantern galleries separated by a long fluted neck.
  revolveCourses(
    0.29,
    -0.13,
    [
      [-1.51, 0.32, base],
      [-0.62, 0.31, lilac],
      [0.25, 0.29, silver],
      [0.31, 0.345, rim],
      [0.4, 0.34, lilac],
      [0.44, 0.35, rim],
      [0.51, 0.225, silver],
      [0.62, 0.18, lilac],
      [1.19, 0.151, silver],
      [1.26, 0.223, lilac],
      [1.29, 0.244, rim],
      [1.32, 0.19, silver],
      [1.44, 0.166, lilac],
      [1.49, 0.179, rim],
      [1.64, 0.075, crystal],
      [1.73, 0.057, rim],
      [2.02, 0.02, silver],
      [2.15, 0.012, rim],
      [2.25, 0, rim]
    ],
    16
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      dx = Math.sin(a),
      dz = Math.cos(a);
    revolveCourses(
      0.29 + 0.164 * dx,
      -0.13 + 0.164 * dz,
      [
        [0.53, 0.024, lilac],
        [0.6, 0.018, rim],
        [1.2, 0.016, silver],
        [1.28, 0.039, rim]
      ],
      5
    );
    revolveCourses(
      0.29 + 0.156 * dx,
      -0.13 + 0.156 * dz,
      [
        [1.42, 0.029, silver],
        [1.47, 0.031, rim],
        [1.58, 0.013, crystal],
        [1.68, 0, rim]
      ],
      5
    );
  }
  turret(-1.07, 0.19, -1.5, 0.38, 0.17, 0.58, true);
  turret(-1.57, 0.56, -1.64, -0.61, 0.175, 0.39, false);
  turret(1.53, 0.55, -1.68, -0.53, 0.186, 0.52, false);
  turret(0.94, -0.05, -1.48, -0.03, 0.133, 0.58, true);
  turret(0.52, -0.48, -0.43, 0.7, 0.12, 0.43, true);
  turret(-0.81, -0.45, -0.66, 0.47, 0.12, 0.52, false);
  turret(-0.12, -0.48, 0.17, 0.68, 0.083, 0.41, true);
  turret(0.74, 0.42, -1.36, -0.27, 0.092, 0.36, true);
  for (const sign of [-1, 1]) {
    for (const z of [-0.56, 0.22]) turret(-0.41 + sign * 0.47, z, -0.52, 0.19, 0.046, 0.24, true);
    turret(0.02 + sign * 0.285, 0.77, -1.39, -0.47, 0.054, 0.22, true);
  }
  // Slender buttresses accent the long front facade rather than filling it with dots.
  for (let i = 0; i < 5; i++) lancetWindow(-0.79 + i * 0.16, 0.388, -0.59, 0.046, 0.62, recess);
  for (let i = 0; i < 5; i++) lancetWindow(-0.82 + i * 0.17, 0.389, 0.07, 0.048, 0.105, recess);
  const point = vertex(0, 0, 0);
  let index = 0,
    start = 0;
  const buildingCount = castleBuildingPointCount(sizes.length);
  for (let i = 0; i < buildingCount; i++) {
    const sample = ((i + rng()) * total) / buildingCount;
    while (sample >= features[index]!.end) {
      start = features[index]!.end;
      index++;
    }
    const { a, b, c, material, end } = features[index]!;
    if (c)
      point
        .copy(b)
        .lerp(c, rng())
        .lerp(a, 1 - Math.sqrt(rng()));
    else point.lerpVectors(a, b, (sample - start) / (end - start));
    point.toArray(positions, i * 3);
    const light = (c ? 0.28 : 0.79) * (0.65 + 0.35 * rng());
    colors[i * 3] = material.tint.r * light;
    colors[i * 3 + 1] = material.tint.g * light;
    colors[i * 3 + 2] = material.tint.b * light;
    sizes[i] = (c ? 1.25 : 2.3) + rng() * 1.5;
  }
  // The Milky Way sweeps over the lower gate and behind the high lantern.
  for (let i = buildingCount; i < sizes.length; i++) {
    const t = rng(),
      spread = rng() + rng() + rng() - 1.5;
    const z = 1.39 - t * 2.83 + (rng() - 0.5) * 0.78;
    point.set(
      -1.2 + t * 2.96 + spread * (0.17 + 0.35 * t),
      -1.63 + 4.38 * t + (rng() - 0.5) * 0.31,
      z
    );
    point.toArray(positions, i * 3);
    const val = 0.34 + 0.66 * rng();
    colors[i * 3] = val * 0.86;
    colors[i * 3 + 1] = val * 0.83;
    colors[i * 3 + 2] = val;
    sizes[i] = 2.7 + Math.pow(rng(), 2.1) * 9.4;
  }
  if (!buildShell) return;
  const shell = new BufferGeometry();
  shell.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  shell.setAttribute("color", new Float32BufferAttribute(tints, 3));
  shell.setAttribute("aFinish", new Float32BufferAttribute(finishes, 1));
  shell.computeVertexNormals();
  return shell;
}
