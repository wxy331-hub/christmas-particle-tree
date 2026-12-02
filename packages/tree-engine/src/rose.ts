import * as THREE from "three";

const heads = [
  { x: 0, y: 0.70, z: -0.08, radius: 0.97, height: 1.0, lean: 0.12, petals: 26 },
  { x: -0.72, y: 0.34, z: 0.26, radius: 0.42, height: 0.67, lean: -0.36, petals: 15 },
  { x: 0.70, y: 0.31, z: 0.30, radius: 0.39, height: 0.61, lean: 0.43, petals: 14 },
] as const;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const wine = new THREE.Color("#650D36");
const crimson = new THREE.Color("#C82651");
const coral = new THREE.Color("#FF7784");
const blush = new THREE.Color("#FFBAC2");
const sage = new THREE.Color("#558C75");
const leafLight = new THREE.Color("#A6C499");
const silk = new THREE.Color("#B28F8A");
const silkEdge = new THREE.Color("#F6D7BA");
const stem = new THREE.Color("#698268");

// The velvet surface and the illuminated free edge use the same petal coordinates.
function petalPoint(head: typeof heads[number], petal: number, t: number, side: number, out: THREE.Vector3): void {
  const layer = (petal + 0.5) / head.petals;
  const lip = t ** 4;
  const side2 = side * side;
  const turn = petal * goldenAngle + (1 - t) * (1.25 - 0.7 * layer);
  const angle = turn + side * (1.18 - 0.51 * layer) * (0.48 + 0.52 * Math.sin(t * Math.PI / 2));
  const radius = 0.025 + 0.16 * layer + (0.065 + 0.76 * layer) * t ** 1.3
    + lip * layer * (0.10 - 0.26 * side2);
  const tip = 0.46 - 0.30 * layer + 0.045 * Math.sin(petal * 1.7);
  const y = THREE.MathUtils.lerp(-0.32 + 0.18 * (1 - layer), tip, t)
    + 0.19 * Math.sin(t * Math.PI) + lip * (0.12 - 0.25 * side2 + 0.035 * Math.cos(side * 7 + petal));
  const localY = y * head.height;
  const localX = Math.cos(angle) * radius * head.radius;
  out.set(head.x + localX + head.lean * localY, head.y + localY - head.lean * localX,
    head.z + Math.sin(angle) * radius * head.radius);
}

const scratch = new THREE.Vector3();
const tint = new THREE.Color();

function leafPoint(leaf: number, t: number, side: number, out: THREE.Vector3): void {
  const angle = leaf * goldenAngle + 0.35;
  const width = 0.19 * Math.sin(t * Math.PI) ** 0.78 * side;
  const length = 0.11 + t * 0.94;
  out.set(Math.cos(angle) * length - Math.sin(angle) * width,
    -0.64 + (leaf % 2) * 0.27 + 0.45 * t + 0.20 * Math.sin(Math.PI * t) - Math.abs(width) * 0.44,
    Math.sin(angle) * length + Math.cos(angle) * width);
}

function stemPoint(head: typeof heads[number], t: number, angle: number, out: THREE.Vector3): void {
  const spread = (1 - t) ** 2 + 0.12 * t;
  const radius = 0.018 - 0.007 * t;
  out.set(head.x * spread + Math.cos(angle) * radius,
    THREE.MathUtils.lerp(head.y - 0.25, -1.52, t),
    head.z * spread + 0.065 * Math.sin(t * Math.PI) + Math.sin(angle) * radius);
}

export function createRoseGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  function grid(rows: number, columns: number, sample: (t: number, side: number) => void) {
    const start = positions.length / 3;
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= columns; col++) {
        sample(row / rows, 2 * col / columns - 1);
        positions.push(scratch.x, scratch.y, scratch.z);
        colors.push(tint.r, tint.g, tint.b);
        if (row < rows && col < columns) {
          const a = start + row * (columns + 1) + col;
          const b = a + columns + 1;
          indices.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
    }
  }
  for (const head of heads) {
    for (let petal = 0; petal < head.petals; petal++) {
      grid(10, 18, (t, side) => {
        petalPoint(head, petal, t, side, scratch);
        tint.copy(wine).lerp(crimson, 0.12 + 0.54 * t)
          .lerp(coral, t ** 3 * (0.57 - 0.34 * side * side))
          .multiplyScalar(0.73 + 0.22 * Math.cos(side * 2 + petal * goldenAngle));
      });
    }
    grid(14, 8, (t, side) => {
      const angle = side * Math.PI;
      stemPoint(head, t, angle, scratch);
      tint.copy(stem).multiplyScalar(0.44 + 0.44 * (0.5 + 0.5 * Math.cos(angle)));
    });
  }
  for (let leaf = 0; leaf < 4; leaf++) {
    grid(18, 8, (t, side) => {
      leafPoint(leaf, t, side, scratch);
      tint.copy(sage).lerp(leafLight, 0.07 + 0.27 * (1 - Math.abs(side)))
        .multiplyScalar(0.49 + 0.19 * side + 0.16 * t);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function sampleRoseParticle(rng: () => number, out: THREE.Vector3, color: THREE.Color): number {
  const pick = rng();
  if (pick < 0.74) {
    const choice = rng();
    const head = choice < 0.75 ? heads[0] : choice < 0.88 ? heads[1] : heads[2];
    // The larger outer petals receive more samples along their longer lips.
    const petal = Math.floor(Math.sqrt(rng()) * head.petals);
    const edge = rng() < 0.58;
    const t = edge ? 0.99 + 0.01 * rng() : Math.sqrt(rng());
    const side = 2 * rng() - 1;
    petalPoint(head, petal, t, side, out);
    color.copy(crimson).lerp(edge ? blush : coral, edge ? 0.30 + 0.38 * rng() : 0.3 * t * t);
    return edge ? 2.0 + rng() * 1.8 : 1.4 + rng() * 1.3;
  }
  if (pick < 0.85) {
    // Two pairs of pointed leaves with a curved midrib and herringbone veins.
    const leaf = Math.floor(rng() * 4);
    const t = rng();
    let side = 2 * rng() - 1;
    const midrib = rng() < 0.18;
    if (midrib) side *= 0.055;
    leafPoint(leaf, t, side, out);
    const vein = Math.abs(Math.sin((t - Math.abs(side) * 0.12) * Math.PI * 6)) < 0.12;
    color.copy(sage).lerp(leafLight, midrib || vein ? 0.85 : 0.16);
    return midrib || vein ? 3.4 + rng() : 2.1 + rng();
  }
  if (pick < 0.93) {
    const t = rng() < 0.36 ? 1 : rng();
    const angle = rng() * 2 * Math.PI;
    const fold = Math.cos(9 * angle);
    const radius = 0.12 + t * (0.68 + 0.09 * fold);
    out.set(Math.cos(angle) * radius, -0.58 + t * (0.64 + 0.12 * fold), Math.sin(angle) * radius);
    color.copy(silk).lerp(silkEdge, t === 1 ? 0.93 : 0.24);
    return 1.8 + rng() * 1.7;
  }
  const head = heads[Math.floor(rng() * heads.length)]!;
  const t = rng();
  stemPoint(head, t, 2 * Math.PI * rng(), out);
  color.copy(stem).lerp(leafLight, 0.35 * rng());
  return 2.1 + rng() * 1.6;
}
