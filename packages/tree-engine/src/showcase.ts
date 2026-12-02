import * as THREE from "three";
import { createRoseGeometry, sampleRoseParticle } from "./rose";
import { fillCastleGeometry } from "./castleGeometry";
import { createSeededRng } from "./geometry";
import { PARTICLE_FRAGMENT_GLSL } from "./materials";
import {
  getShowcaseSceneMeta,
  SHOWCASE_SCENES,
  ShowcaseSceneId,
  TreeThemePreset,
} from "./presets";
import { TWO_PI } from "./timeline";
import { createOrbitDial, createStationEdges, createStationSkin, STATION_DEPLOY_GLSL, STATION_PITCH, STATION_RADII } from "./orbit";

export type ShowcaseVisualMode =
  | "hidden"
  | "preview"
  | "expanding"
  | "playing"
  | "collecting";

export interface ShowcaseRenderParams {
  mode: ShowcaseVisualMode;
  sceneId: ShowcaseSceneId;
  /** Local playback time in seconds within [0, durationSeconds] */
  localSeconds: number;
  /** 0..1 progress during preview -> full stage expansion */
  expandProgress: number;
  /** 0..1 progress during auto-shrink badge collection */
  collectProgress: number;
  /** Normalized viewport target [ndcX, ndcY] in [-1, 1] for badge slot landing */
  collectTargetNdc?: readonly [number, number];
  /** Ambient loop phase for 10s tree emblems */
  ambientPhase: number;
  /** Unwrapped elapsed seconds for continuous preview motion without 10s wrap jump */
  previewSeconds?: number;
  /** Reduced-motion preference dampens rapid camera/tunnel sweeps */
  reducedMotion?: boolean;
}

export interface ShowcaseUpdateResult {
  /** Extra stage dim factor [0, 1] for Aurora sky (e.g. Heart dark-to-light intro) */
  auroraStageDim: number;
  /** Extra aurora vibrancy boost [0, 1] */
  auroraBoost: number;
  /** Foreground center snow thinning [0, 1] */
  snowCenterClear: number;
}

export interface ShowcaseController {
  group: THREE.Group;
  emblemsGroup: THREE.Group;
  update: (params: ShowcaseRenderParams, camera: THREE.PerspectiveCamera) => ShowcaseUpdateResult;
  setCollectedScenes: (collectedIds: ReadonlySet<ShowcaseSceneId>) => void;
  setPixelRatioAndScale: (dpr: number, scaleFactor: number) => void;
  setPreset: (preset: TreeThemePreset) => void;
  rebuildCapacity: (maxPoints: number) => void;
  getFilledSceneId: () => ShowcaseSceneId | null;
  dispose: () => void;
}

const STAGE_CENTER_Y = 2.62;

// Width and front depth cover each rotating subject, in local scene units.
// The broad sea under the heart has its own scale so its shoreline stays in frame.
const STAGE_FRAMING: Record<ShowcaseSceneId, { scale: number; halfWidth: number; frontDepth: number }> = {
  orbit:    { scale: 1.58, halfWidth: 2.66, frontDepth: 1.55 },
  rose:     { scale: 1.85, halfWidth: 1.70, frontDepth: 2.15 },
  castle:   { scale: 1.82, halfWidth: 1.86, frontDepth: 1.65 },
  umbrella: { scale: 1.55, halfWidth: 2.90, frontDepth: 2.60 },
  heart:    { scale: 1.85, halfWidth: 2.10, frontDepth: 1.65 },
};

const COLLECT_GLSL = `
  vec3 collectPosition(vec3 p, float progress, vec3 target) {
    float c = smoothstep(0.0, 1.0, progress);
    return mix(p * (1.0 - 0.55 * c), target, c) + vec3(0.0, 0.95, 0.45) * (4.0 * c * (1.0 - c));
  }
`;

function createShowcasePointMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uStationBuild: { value: 7 },
      uOrbitBeam: { value: 0 },
      uSceneIndex: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScaleFactor: { value: 1.0 },
      uOpacity: { value: 1.0 },
      uBokehBlur: { value: 0.0 },
      uDiagonalReveal: { value: 1.0 },
      uAscentCloud: { value: 0.0 },
      uHeartbeat: { value: 0.0 },
      uSeaScale: { value: 1.0 },
      uCollect: { value: 0.0 },
      uCollectTargetLocal: { value: new THREE.Vector3(0, -1.6, 0) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uOrbitBeam;
      ${STATION_DEPLOY_GLSL}
      uniform float uSceneIndex;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uOpacity;
      uniform float uBokehBlur;
      uniform float uDiagonalReveal;
      uniform float uAscentCloud;
      uniform float uHeartbeat;
      uniform float uSeaScale;
      uniform float uCollect;
      uniform vec3 uCollectTargetLocal;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aRole;
      attribute vec3 aAux;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      ${COLLECT_GLSL}

      void main() {
        if (aSize <= 0.01 || uOpacity <= 0.001) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          vColor = vec3(0.0);
          vBokeh = 0.0;
          return;
        }

        vec3 p = position;
        float alpha = 1.0;
        float bokeh = 0.14;
        float extraSize = 1.0;

        // Scene 0: an assembling orbital station and a timed ion stream.
        if (uSceneIndex < 0.5) {
          if (aRole > 1.5) {
            float streamT = fract(aPhase + uTime * (0.30 + aAux.x * 0.20));
            p.x = -2.18 + streamT * 4.72;
            float coneR = (0.035 + streamT * 0.44) * aAux.y;
            float angle = aAux.z + uTime * 1.8;
            p.yz = vec2(sin(angle), cos(angle)) * coneR;
            alpha = uOrbitBeam * sin(streamT * 3.14159265) * 0.65;
          } else {
            float assembled;
            p = deployStation(p, aAux.x, assembled);
            alpha = assembled * (0.86 + 0.14 * sin(uTime * 1.6 + aPhase * 6.28318));
          }
        }
        // Scene 1: Eternal Particle Rose — gentle petal breath & rim sparkle
        else if (uSceneIndex < 1.5) {
          float shimmer = 0.85 + 0.15 * sin(uTime * 2.6 + aPhase * 6.28318);
          p.y += sin(uTime * 1.5 + aPhase * 6.28318) * 0.015;
          alpha = shimmer;
          bokeh = aRole > 2.5 ? 0.55 : 0.12;
        }
        // Scene 2: Stardust Digital Castle — rack-focus bokeh blur at opening
        else if (uSceneIndex < 2.5) {
          if (uBokehBlur > 0.001) {
            p += aAux * uBokehBlur * 0.68;
            bokeh = mix(0.14, 0.95, uBokehBlur);
            extraSize = mix(1.0, 2.95, uBokehBlur);
            alpha = mix(0.95, 0.58, uBokehBlur);
          } else {
            alpha = 0.86 + 0.14 * sin(uTime * 2.4 + aPhase * 6.28318);
          }
        }
        // Scene 3: Floating Dream Umbrella — diagonal wipe, swaying pearl chains, falling petals & rising S-cloud
        else if (uSceneIndex < 3.5) {
          float diagCoord = (p.x * 0.24 + p.y * 0.22 + 0.65);
          float wipe = smoothstep(diagCoord - 0.18, diagCoord + 0.12, uDiagonalReveal);
          alpha *= wipe;

          if (aRole > 1.5 && aRole < 2.5) {
            // Swaying pearl chains under canopy rim
            float chainDepth = aAux.x;
            p.x += sin(uTime * 2.1 + aPhase * 6.28318) * 0.09 * chainDepth;
            p.z += cos(uTime * 1.7 + aPhase * 6.28318) * 0.07 * chainDepth;
          } else if (aRole > 2.5 && aRole < 3.5) {
            // Falling sakura blossom petals
            float fall = fract(aPhase + uTime * 0.14);
            p.y = 2.1 - fall * 4.2;
            p.x = aAux.x + sin(uTime * 1.4 + aPhase * 12.0) * 0.36;
            p.z = aAux.z + cos(uTime * 1.1 + aPhase * 9.0) * 0.32;
            alpha *= sin(fall * 3.14159265) * aAux.y;
            bokeh = 0.42;
          } else if (aRole > 3.5) {
            // Trailing S-curve ascent cloud ribbon (visible in second half)
            alpha *= uAscentCloud;
            p.x += sin(uTime * 1.8 + p.y * 1.7) * 0.12;
            bokeh = 0.48;
          }
        }
        // Scene 4: Flowing Particle Heart — volumetric pulse, cascading side veils & sea-of-light waves
        else {
          if (aRole < 0.5) {
            // 3D volumetric heart shell + interior beat
            p *= (1.0 + uHeartbeat * 0.065);
            alpha = 0.88 + 0.12 * sin(uTime * 3.2 + aPhase * 6.28318);
          } else if (aRole < 1.5) {
            // Cascading gossamer side light veils
            float flow = fract(aPhase + uTime * 0.22);
            p.y = aAux.y - flow * 2.15;
            p.x = aAux.x + sin(flow * 5.2 + uTime * 1.6 + aAux.z) * 0.22;
            p.z = sin(flow * 4.0 + aAux.z) * 0.35;
            alpha = sin(flow * 3.14159265) * 0.82;
            bokeh = 0.32;
          } else {
            // Bottom undulating sea-of-light wave carpet & rising bokeh
            p.xz *= uSeaScale;
            float wave1 = sin(p.x * 1.35 + uTime * 1.85 + p.z * 0.8) * 0.20;
            float wave2 = cos(p.z * 1.55 - uTime * 1.35 + p.x * 0.6) * 0.14;
            p.y = -1.78 + wave1 + wave2 + aAux.y;
            alpha = (0.62 + 0.38 * sin(p.x * 1.35 + uTime * 1.85)) * aAux.x;
            bokeh = aRole > 2.5 ? 0.78 : 0.24;
          }
        }

        // Auto-shrink collect arc toward exact target badge slot
        if (uCollect > 0.001) {
          float c = smoothstep(0.0, 1.0, clamp(uCollect, 0.0, 1.0));
          p = collectPosition(p, uCollect, uCollectTargetLocal);
          extraSize *= mix(1.0, 0.42, c);
        }

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        vColor = aColor;
        vAlpha = alpha * uOpacity;
        vBokeh = bokeh;

        float pointSize = aSize * extraSize * uPixelRatio * uScaleFactor * (13.6 / max(1.6, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 52.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: PARTICLE_FRAGMENT_GLSL,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}


export function createShowcaseController(
  parentScene: THREE.Scene,
  initialMaxPoints: number,
  initialPreset: TreeThemePreset,
  seed: number,
  initialDpr: number
): ShowcaseController {
  let maxPoints = Math.max(1200, initialMaxPoints);
  let activeFilledScene: ShowcaseSceneId | null = null;
  let currentPreset = initialPreset;

  const group = new THREE.Group();
  group.position.set(0, STAGE_CENTER_Y, 0);
  group.visible = false;
  parentScene.add(group);

  const stageMat = createShowcasePointMaterial(initialDpr);
  let stageGeo = new THREE.BufferGeometry();
  let stagePoints = new THREE.Points(stageGeo, stageMat);
  stagePoints.frustumCulled = false;
  group.add(stagePoints);

  function allocatePointBuffers(count: number): void {
    stageGeo.dispose();
    stageGeo = new THREE.BufferGeometry();
    stageGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    );
    stageGeo.setAttribute(
      "aColor",
      new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    );
    stageGeo.setAttribute(
      "aSize",
      new THREE.BufferAttribute(new Float32Array(count), 1)
    );
    stageGeo.setAttribute(
      "aPhase",
      new THREE.BufferAttribute(new Float32Array(count), 1)
    );
    stageGeo.setAttribute(
      "aRole",
      new THREE.BufferAttribute(new Float32Array(count), 1)
    );
    stageGeo.setAttribute(
      "aAux",
      new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    );
    stagePoints.geometry = stageGeo;
    activeFilledScene = null;
  }
  allocatePointBuffers(maxPoints);

  const orbitRig = new THREE.Group();
  orbitRig.visible = false;
  group.add(orbitRig);
  const disposableAuxGeos: THREE.BufferGeometry[] = [];

  const orbitLineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const orbitRingGroups = [
    { radius: 1.46, ticks: 32, tilt: 0.87, roll: -0.26, color: "#6da2be" },
    { radius: 1.95, ticks: 48, tilt: -0.67, roll: 0.42, color: "#ad947b" },
    { radius: 2.45, ticks: 64, tilt: 0.18, roll: 0.31, color: "#65bfd1" },
  ].map(({ radius, ticks, tilt, roll, color }) => {
    const ringGeo = createOrbitDial(radius, ticks, new THREE.Color(color));
    disposableAuxGeos.push(ringGeo);
    const ring = new THREE.LineSegments(ringGeo, orbitLineMat);
    ring.rotation.set(tilt, 0, roll);
    orbitRig.add(ring);
    return ring;
  });

  const stationEdges = createStationEdges();
  disposableAuxGeos.push(stationEdges);
  const stationLineMat = new THREE.ShaderMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uStationBuild: stageMat.uniforms["uStationBuild"]!, uCollect: stageMat.uniforms["uCollect"]! },
    vertexShader: /* glsl */ `
      ${STATION_DEPLOY_GLSL}
      uniform float uCollect;
      attribute float aSection;
      varying vec3 vTint;
      varying float vAlpha;
      void main() {
        float assembled;
        vec3 p = deployStation(position, aSection, assembled);
        vTint = color;
        vAlpha = assembled * (1.0 - smoothstep(0.0, 0.55, uCollect)) * 0.87;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vTint;
      varying float vAlpha;
      void main() { gl_FragColor = vec4(vTint, vAlpha); }
    `,
  });
  orbitRig.add(new THREE.LineSegments(stationEdges, stationLineMat));
  const stationSkin = createStationSkin();
  disposableAuxGeos.push(stationSkin);
  const skinMat = new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    uniforms: stationLineMat.uniforms,
    vertexShader: /* glsl */ `
      ${STATION_DEPLOY_GLSL}
      uniform float uCollect;
      attribute float aSection;
      varying vec3 vTint;
      varying vec3 vNormal;
      varying vec3 vEye;
      varying float vAlpha;
      void main() {
        float assembled;
        vec3 p = deployStation(position, aSection, assembled);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vTint = color;
        vNormal = normalize(normalMatrix * normal);
        vEye = -mv.xyz;
        vAlpha = assembled * (1.0 - smoothstep(0.0, 0.50, uCollect)) * 0.96;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vTint;
      varying vec3 vNormal;
      varying vec3 vEye;
      varying float vAlpha;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 light = normalize(vec3(-0.48, 0.76, 0.68));
        float diffuse = 0.22 + 0.78 * max(0.0, dot(n, light));
        float highlight = pow(max(0.0, dot(n, normalize(light + normalize(vEye)))), 28.0);
        gl_FragColor = vec4(vTint * diffuse + vec3(0.23,0.28,0.30) * highlight, vAlpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const stationHull = new THREE.Mesh(stationSkin, skinMat);
  stationHull.renderOrder = -1;
  orbitRig.add(stationHull);

  const beamConeGeo = new THREE.ConeGeometry(0.92, 4.8, 32, 1, true);
  beamConeGeo.rotateZ(Math.PI * 0.5);
  beamConeGeo.translate(0.15, 0, 0);
  disposableAuxGeos.push(beamConeGeo);
  const beamConeMat = new THREE.ShaderMaterial({
    uniforms: {
      uBeamIntensity: stageMat.uniforms["uOrbitBeam"]!,
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uBeamIntensity;
      varying vec2 vUv;
      void main() {
        if (uBeamIntensity <= 0.002) discard;
        float axial = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
        vec3 col = mix(vec3(0.42, 0.92, 1.0), vec3(0.95, 0.99, 1.0), 1.0 - vUv.y);
        float a = axial * 0.42 * uBeamIntensity;
        gl_FragColor = vec4(col * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const orbitBeamMesh = new THREE.Mesh(beamConeGeo, beamConeMat);
  orbitRig.add(orbitBeamMesh);

  // --- Scene 1 auxiliary: pure-white luminous wireframe bounding box for Eternal Rose ---
  const boxGeo = new THREE.BoxGeometry(2.38, 3.55, 2.38);
  const edgesGeo = new THREE.EdgesGeometry(boxGeo);
  boxGeo.dispose();
  disposableAuxGeos.push(edgesGeo);
  const roseBoxMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
  });
  const roseShowcaseBox = new THREE.LineSegments(edgesGeo, roseBoxMat);
  roseShowcaseBox.visible = false;
  group.add(roseShowcaseBox);

  const surfaceMat = new THREE.ShaderMaterial({
    uniforms: {
      uBokehBlur: stageMat.uniforms["uBokehBlur"]!,
      uCollect: stageMat.uniforms["uCollect"]!,
      uCollectTargetLocal: stageMat.uniforms["uCollectTargetLocal"]!,
    },
    vertexColors: true,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    vertexShader: `
      uniform float uCollect;
      uniform vec3 uCollectTargetLocal;
      varying vec3 vColor;
      ${COLLECT_GLSL}
      void main() {
        vColor = color;
        vec3 p = collectPosition(position, uCollect, uCollectTargetLocal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float uBokehBlur;
      varying vec3 vColor;
      void main() {
        // Let the particle bokeh resolve into solid facets during the castle's focus pull.
        if (uBokehBlur > 0.001 && fract(dot(gl_FragCoord.xy, vec2(0.754878, 0.569841))) < uBokehBlur) discard;
        gl_FragColor = vec4(vColor, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  let rosePetals: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined;
  let castleShell: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined;

  // --- Scene 2 auxiliary: spiraling shooting-star comet & stardust ribbon around Castle spire ---
  const COMET_TRAIL_COUNT = 160;
  const cometPositions = new Float32Array(COMET_TRAIL_COUNT * 3);
  const cometGeo = new THREE.BufferGeometry();
  cometGeo.setAttribute("position", new THREE.BufferAttribute(cometPositions, 3));
  disposableAuxGeos.push(cometGeo);
  cometGeo.setAttribute("aTail", new THREE.Float32BufferAttribute(
    Array.from({ length: COMET_TRAIL_COUNT }, (_, i) => i / (COMET_TRAIL_COUNT - 1)), 1));
  const cometMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uDpr: stageMat.uniforms["uPixelRatio"]! },
    vertexShader: `
      attribute float aTail;
      uniform float uDpr;
      varying float vTail;
      void main() {
        vTail = aTail;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uDpr * (2.0 + 3.0 * (1.0 - aTail) + 7.0 * exp(-aTail * 70.0));
      }`,
    fragmentShader: `
      varying float vTail;
      uniform float uOpacity;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float glow = 1.0 - smoothstep(0.0, 1.0, r);
        gl_FragColor = vec4(mix(vec3(0.94, 0.99, 1.0), vec3(0.24, 0.62, 1.0), vTail),
          glow * glow * (1.0 - vTail) * uOpacity);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const castleCometPoints = new THREE.Points(cometGeo, cometMat);
  castleCometPoints.frustumCulled = false;
  castleCometPoints.visible = false;
  group.add(castleCometPoints);

  // --- Scene 3 auxiliary: 8 luminous pink-gold spirit koi orbiting the Umbrella ---
  const KOI_COUNT = 8;
  const POINTS_PER_KOI = 46;
  const koiTotalPts = KOI_COUNT * POINTS_PER_KOI;
  const koiBaseLocal = new Float32Array(POINTS_PER_KOI * 3);
  const koiRng = createSeededRng(seed ^ 0x88aa4422);
  for (let p = 0; p < POINTS_PER_KOI; p++) {
    const t = p / (POINTS_PER_KOI - 1); // 0 = nose, 1 = forked纱尾
    const bodyWidth =
      t < 0.55
        ? Math.sin((t / 0.55) * Math.PI) * 0.11
        : (0.04 + (t - 0.55) * 0.34) * (p % 2 === 0 ? 1 : -1);
    const bodyHeight = t < 0.55 ? (1 - t) * 0.065 : (t - 0.55) * 0.16;
    koiBaseLocal[p * 3] = -t * 0.62;
    koiBaseLocal[p * 3 + 1] = (koiRng() - 0.5) * bodyHeight * 2;
    koiBaseLocal[p * 3 + 2] = bodyWidth * (0.65 + 0.35 * koiRng());
  }

  const koiPositions = new Float32Array(koiTotalPts * 3);
  const koiColors = new Float32Array(koiTotalPts * 3);
  const koiHeadCol = new THREE.Color("#FFD79A");
  const koiBodyCol = new THREE.Color("#FF8EC2");
  const koiTailCol = new THREE.Color("#FFF0F8");
  const tmpCol = new THREE.Color();
  for (let k = 0; k < KOI_COUNT; k++) {
    for (let p = 0; p < POINTS_PER_KOI; p++) {
      const idx = k * POINTS_PER_KOI + p;
      const t = p / (POINTS_PER_KOI - 1);
      if (t < 0.25) tmpCol.copy(koiHeadCol).lerp(koiBodyCol, t / 0.25);
      else tmpCol.copy(koiBodyCol).lerp(koiTailCol, (t - 0.25) / 0.75);
      koiColors[idx * 3] = tmpCol.r;
      koiColors[idx * 3 + 1] = tmpCol.g;
      koiColors[idx * 3 + 2] = tmpCol.b;
    }
  }
  const koiGeo = new THREE.BufferGeometry();
  koiGeo.setAttribute("position", new THREE.BufferAttribute(koiPositions, 3));
  koiGeo.setAttribute("color", new THREE.BufferAttribute(koiColors, 3));
  disposableAuxGeos.push(koiGeo);
  const koiMat = new THREE.PointsMaterial({
    size: 0.115,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const umbrellaKoiPoints = new THREE.Points(koiGeo, koiMat);
  umbrellaKoiPoints.frustumCulled = false;
  umbrellaKoiPoints.visible = false;
  group.add(umbrellaKoiPoints);

  // --- 5/5 Collected Starlight Emblems orbiting Tree ---
  const emblemsGroup = new THREE.Group();
  emblemsGroup.position.set(0, 3.1, 0);
  emblemsGroup.visible = false;
  parentScene.add(emblemsGroup);

  const emblemMeshes = new Map<ShowcaseSceneId, THREE.Mesh>();
  const emblemMatList: THREE.Material[] = [];
  const octGeo = new THREE.OctahedronGeometry(0.11, 0);
  disposableAuxGeos.push(octGeo);
  SHOWCASE_SCENES.forEach((meta, idx) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(meta.accentHex),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    emblemMatList.push(mat);
    const mesh = new THREE.Mesh(octGeo, mat);
    const angle = (idx / SHOWCASE_SCENES.length) * TWO_PI;
    mesh.position.set(
      Math.cos(angle) * 2.15,
      Math.sin(idx * 1.4) * 0.35,
      Math.sin(angle) * 2.15
    );
    mesh.visible = false;
    emblemMeshes.set(meta.id, mesh);
    emblemsGroup.add(mesh);
  });

  function fillSceneParticles(sceneId: ShowcaseSceneId): void {
    if (activeFilledScene === sceneId) return;
    activeFilledScene = sceneId;

    const posAttr = stageGeo.getAttribute("position") as THREE.BufferAttribute;
    const colAttr = stageGeo.getAttribute("aColor") as THREE.BufferAttribute;
    const sizeAttr = stageGeo.getAttribute("aSize") as THREE.BufferAttribute;
    const phaseAttr = stageGeo.getAttribute("aPhase") as THREE.BufferAttribute;
    const roleAttr = stageGeo.getAttribute("aRole") as THREE.BufferAttribute;
    const auxAttr = stageGeo.getAttribute("aAux") as THREE.BufferAttribute;

    const pos = posAttr.array as Float32Array;
    const col = colAttr.array as Float32Array;
    const siz = sizeAttr.array as Float32Array;
    const pha = phaseAttr.array as Float32Array;
    const rol = roleAttr.array as Float32Array;
    const aux = auxAttr.array as Float32Array;

    pos.fill(0);
    siz.fill(0);
    rol.fill(0);
    aux.fill(0);

    const rng = createSeededRng(
      seed ^ (SHOWCASE_SCENES.findIndex((s) => s.id === sceneId) + 1) * 0x45d9f3b
    );
    const cTmp = new THREE.Color();

    if (sceneId === "orbit") {
      const hull = new THREE.Color("#b9d4db");
      const thermalFoil = new THREE.Color("#e8b884");
      const cells = new THREE.Color("#398bf2");
      const ice = new THREE.Color("#99edff");
      const hullCount = Math.floor(maxPoints * 0.51);
      const wingEnd = Math.floor(maxPoints * 0.85);
      for (let i = 0; i < maxPoints; i++) {
        pha[i] = rng();
        if (i < hullCount) {
          const section = i % STATION_RADII.length;
          const center = (section - 3) * STATION_PITCH;
          const radius = STATION_RADII[section]!;
          const angle = rng() * TWO_PI;
          const x = (rng() * 2 - 1) * 0.268;
          const cap = (section === 0 || section === 6) && rng() < 0.18;
          const r = cap ? Math.sqrt(rng()) * radius * 0.82
            : radius * (1 - 0.18 * THREE.MathUtils.smoothstep(Math.abs(x), 0.215, 0.265));
          pos[i * 3] = center + (cap ? (section === 0 ? -0.266 : 0.266) : x);
          pos[i * 3 + 1] = Math.cos(angle) * r;
          pos[i * 3 + 2] = Math.sin(angle) * r;
          aux[i * 3] = section;
          // Warm insulation on collar bands leaves the cool pressure hull legible.
          const insulation = Math.abs(x) > 0.192 && Math.abs(x) < 0.228;
          const light = 0.20 + 0.66 * Math.max(0, Math.cos(angle - 0.53));
          cTmp.copy(insulation ? thermalFoil : hull).multiplyScalar(light * (0.76 + 0.24 * rng()));
          siz[i] = 2.0 + 1.7 * rng();
        } else if (i < wingEnd) {
          const section = i % 2 === 0 ? 1 : 5;
          const side = i % 4 < 2 ? -1 : 1;
          const half = i % 8 < 4 ? -1 : 1;
          const row = Math.floor(rng() * 7);
          const h = 0.47 + (row + 0.07 + rng() * 0.86) * 1.02 / 7;
          pos[i * 3] = (section - 3) * STATION_PITCH + half * (0.04 + rng() * 0.30);
          pos[i * 3 + 1] = side * h;
          pos[i * 3 + 2] = 0.11 * side * h;
          aux[i * 3] = section;
          cTmp.copy(cells).lerp(ice, row / 18).multiplyScalar(0.45 + 0.50 * rng());
          siz[i] = 1.8 + 1.4 * rng();
        } else {
          rol[i] = 2;
          aux[i * 3] = rng();
          aux[i * 3 + 1] = Math.sqrt(rng());
          aux[i * 3 + 2] = rng() * TWO_PI;
          cTmp.copy(ice);
          siz[i] = 2.2 + 2.4 * rng();
        }
        col[i * 3] = cTmp.r;
        col[i * 3 + 1] = cTmp.g;
        col[i * 3 + 2] = cTmp.b;
      }
    } else if (sceneId === "rose") {
      if (!rosePetals) {
        rosePetals = new THREE.Mesh(createRoseGeometry(), surfaceMat);
        rosePetals.frustumCulled = false;
        group.add(rosePetals);
      }
      const point = new THREE.Vector3();
      for (let i = 0; i < maxPoints; i++) {
        pha[i] = rng();
        siz[i] = sampleRoseParticle(rng, point, cTmp);
        point.toArray(pos, i * 3);
        cTmp.toArray(col, i * 3);
      }
    } else if (sceneId === "castle") {
      const shell = fillCastleGeometry(pos, col, siz, rng, !castleShell);
      if (shell) {
        castleShell = new THREE.Mesh(shell, surfaceMat);
        castleShell.frustumCulled = false;
        group.add(castleShell);
      }
      for (let i = 0; i < maxPoints; i++) {
        pha[i] = rng();
        // Offsets for the rack-focus opening stay independent of the architecture.
        aux[i * 3] = (rng() - 0.5) * 2.8;
        aux[i * 3 + 1] = (rng() - 0.5) * 2.4;
        aux[i * 3 + 2] = (rng() - 0.5) * 2.4;
      }
    } else if (sceneId === "umbrella") {
      // ④ 浮梦花伞: blush-pink 8-rib canopy, lavender cloud trim, inner floral cluster, 8 pearl chains, J-handle, falling petals & ascent S-cloud
      const canopyPink = new THREE.Color("#FF9EC7");
      const cloudRim = new THREE.Color("#F3E8FF");
      const ivoryFlower = new THREE.Color("#FFF7ED");
      const pearlGlow = new THREE.Color("#FEF3C7");

      const canopyBudget = Math.floor(maxPoints * 0.44);
      const rimCloudBudget = Math.floor(maxPoints * 0.18);
      const handleAndFloraBudget = Math.floor(maxPoints * 0.16);
      const chainBudget = Math.floor(maxPoints * 0.10);
      const petalBudget = Math.floor(maxPoints * 0.07);

      for (let i = 0; i < maxPoints; i++) {
        pha[i] = rng();
        if (i < canopyBudget) {
          const u = Math.sqrt(rng());
          const ang = rng() * TWO_PI;
          const ribWave = Math.abs(Math.cos(ang * 4)) * 0.05 * u;
          const r = u * 1.72;
          const domeY = 1.05 - Math.pow(u, 1.55) * 0.62 + ribWave;
          pos[i * 3] = Math.cos(ang) * r;
          pos[i * 3 + 1] = domeY;
          pos[i * 3 + 2] = Math.sin(ang) * r;
          const nearRib = Math.abs(Math.sin(ang * 4)) < 0.09;
          cTmp.copy(nearRib ? cloudRim : canopyPink);
          rol[i] = 0;
          siz[i] = nearRib ? 5.8 : 4.2 + rng() * 3.4;
        } else if (i < canopyBudget + rimCloudBudget) {
          // Fluffy white-lavender cloud puffs along umbrella rim
          const ang = rng() * TWO_PI;
          const puff = 0.12 * Math.sin(ang * 10);
          const r = 1.68 + (rng() - 0.5) * 0.22;
          pos[i * 3] = Math.cos(ang) * r;
          pos[i * 3 + 1] = 0.42 + puff + (rng() - 0.5) * 0.16;
          pos[i * 3 + 2] = Math.sin(ang) * r;
          cTmp.copy(cloudRim);
          rol[i] = 1;
          siz[i] = 7.2 + rng() * 5.2;
        } else if (i < canopyBudget + rimCloudBudget + handleAndFloraBudget) {
          if (i % 2 === 0) {
            // Interior pale-pink & ivory floral bouquet tucked beneath canopy crown
            const r = rng() * 0.68;
            const ang = rng() * TWO_PI;
            pos[i * 3] = Math.cos(ang) * r;
            pos[i * 3 + 1] = 0.72 + (rng() - 0.5) * 0.24;
            pos[i * 3 + 2] = Math.sin(ang) * r;
            cTmp.copy(rng() < 0.55 ? ivoryFlower : canopyPink);
            siz[i] = 5.4 + rng() * 3.8;
          } else {
            // Shaft + J-hook handle wrapped in swirling cloud mist
            const t = rng();
            if (t < 0.82) {
              const sy = 1.02 - (t / 0.82) * 2.45;
              const mistAng = sy * 4.2;
              const mistR = rng() < 0.45 ? 0.025 : 0.14 + rng() * 0.12;
              pos[i * 3] = Math.cos(mistAng) * mistR;
              pos[i * 3 + 1] = sy;
              pos[i * 3 + 2] = Math.sin(mistAng) * mistR;
            } else {
              const hookA = ((t - 0.82) / 0.18) * Math.PI;
              pos[i * 3] = 0.22 - Math.cos(hookA) * 0.22;
              pos[i * 3 + 1] = -1.43 - Math.sin(hookA) * 0.22;
              pos[i * 3 + 2] = (rng() - 0.5) * 0.04;
            }
            cTmp.copy(rng() < 0.5 ? ivoryFlower : cloudRim);
            siz[i] = 4.8 + rng() * 3.6;
          }
          rol[i] = 1;
        } else if (i < canopyBudget + rimCloudBudget + handleAndFloraBudget + chainBudget) {
          // 8 dangling pearl-starlight bead chains
          const chainIdx = i % 8;
          const ang = (chainIdx / 8) * TWO_PI;
          const beadT = ((i >> 3) % 14) / 13;
          pos[i * 3] = Math.cos(ang) * 1.66;
          pos[i * 3 + 1] = 0.40 - beadT * (0.68 + (chainIdx % 2) * 0.26);
          pos[i * 3 + 2] = Math.sin(ang) * 1.66;
          rol[i] = 2;
          aux[i * 3] = beadT;
          pha[i] = chainIdx / 8;
          cTmp.copy(beadT > 0.9 ? pearlGlow : ivoryFlower);
          siz[i] = beadT > 0.9 ? 8.8 : 4.8;
        } else if (
          i <
          canopyBudget + rimCloudBudget + handleAndFloraBudget + chainBudget + petalBudget
        ) {
          // Drifting sakura petals
          rol[i] = 3;
          aux[i * 3] = (rng() - 0.5) * 3.8;
          aux[i * 3 + 1] = 0.78;
          aux[i * 3 + 2] = (rng() - 0.5) * 3.2;
          cTmp.copy(canopyPink);
          siz[i] = 6.5 + rng() * 4.5;
        } else {
          // S-curve ascent cloud ribbon (fades in during 10..15s)
          const u = rng();
          pos[i * 3] = Math.sin(u * Math.PI * 2.2) * 0.65 + (rng() - 0.5) * 0.22;
          pos[i * 3 + 1] = -1.6 + u * 3.4;
          pos[i * 3 + 2] = Math.cos(u * Math.PI * 2.2) * 0.35 + (rng() - 0.5) * 0.22;
          rol[i] = 4;
          aux[i * 3 + 1] = 0.0; // modulated at runtime in update()
          cTmp.copy(cloudRim);
          siz[i] = 6.8 + rng() * 5.0;
        }
        col[i * 3] = cTmp.r;
        col[i * 3 + 1] = cTmp.g;
        col[i * 3 + 2] = cTmp.b;
      }
    } else {
      // ⑤ 心海流光粒子爱心: volumetric 3D diamond-white & silver-pink heart + cascading side veils + bottom sea-of-light waves
      const diamondWhite = new THREE.Color("#FFFFFF");
      const silverPink = new THREE.Color("#FFD1E8");
      const seaIce = new THREE.Color("#E0F2FE");

      const heartBudget = Math.floor(maxPoints * 0.50);
      const veilBudget = Math.floor(maxPoints * 0.18);

      for (let i = 0; i < maxPoints; i++) {
        pha[i] = rng();
        if (i < heartBudget) {
          // Parametric 3D heart shell with volumetric depth layers
          const t = rng() * TWO_PI;
          const shell = 0.58 + 0.42 * Math.pow(rng(), 0.36);
          const hx = (16 * Math.pow(Math.sin(t), 3)) / 13.5;
          const hy =
            (13 * Math.cos(t) -
              5 * Math.cos(2 * t) -
              2 * Math.cos(3 * t) -
              Math.cos(4 * t)) /
            13.5;
          // Depth profile thickest near upper lobes, tapering cleanly at tip & cleft
          const profileThickness =
            0.52 * Math.sin(Math.min(1, Math.max(0, (hy + 1.25) / 2.25)) * Math.PI);
          const zAngle = (rng() - 0.5) * Math.PI;
          pos[i * 3] = hx * shell * 1.12;
          pos[i * 3 + 1] = hy * shell * 1.08 + 0.52;
          pos[i * 3 + 2] = Math.sin(zAngle) * profileThickness * shell;
          rol[i] = 0;
          cTmp.copy(rng() < 0.62 ? diamondWhite : silverPink);
          siz[i] = shell > 0.92 ? 5.6 + rng() * 4.2 : 3.8 + rng() * 3.2;
        } else if (i < heartBudget + veilBudget) {
          // Cascading gossamer light-veil ribbons draping left & right of heart
          const side = i % 2 === 0 ? -1 : 1;
          const ribbonLane = (i % 6) / 5;
          rol[i] = 1;
          aux[i * 3] = side * (0.95 + ribbonLane * 0.85);
          aux[i * 3 + 1] = 1.25 - ribbonLane * 0.25;
          aux[i * 3 + 2] = ribbonLane * 2.4;
          pos[i * 3] = aux[i * 3]!;
          pos[i * 3 + 1] = 0.4;
          pos[i * 3 + 2] = 0;
          cTmp.copy(rng() < 0.5 ? diamondWhite : silverPink);
          siz[i] = 4.5 + rng() * 3.8;
        } else {
          // Foreground sea-of-light undulating particle waves + soft bokeh rays
          const isBokehRay = rng() < 0.08;
          pos[i * 3] = (rng() - 0.5) * 6.8;
          pos[i * 3 + 1] = -1.78;
          pos[i * 3 + 2] = (rng() - 0.5) * 4.8 + 0.4;
          rol[i] = isBokehRay ? 3 : 2;
          const radialFade =
            1 - Math.min(1, Math.hypot(pos[i * 3]! / 3.6, pos[i * 3 + 2]! / 2.8));
          aux[i * 3] = 0.35 + 0.65 * radialFade;
          aux[i * 3 + 1] = isBokehRay ? 0.35 + rng() * 0.95 : (rng() - 0.5) * 0.06;
          cTmp.copy(isBokehRay ? silverPink : rng() < 0.55 ? diamondWhite : seaIce);
          siz[i] = isBokehRay ? 14 + rng() * 9 : 4.2 + rng() * 3.5;
        }
        col[i * 3] = cTmp.r;
        col[i * 3 + 1] = cTmp.g;
        col[i * 3 + 2] = cTmp.b;
      }
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;
    phaseAttr.needsUpdate = true;
    roleAttr.needsUpdate = true;
    auxAttr.needsUpdate = true;
  }

  const invMatrix = new THREE.Matrix4();
  const ndcVec = new THREE.Vector3();
  const rayDir = new THREE.Vector3();
  const worldCollectPos = new THREE.Vector3();

  function update(
    params: ShowcaseRenderParams,
    camera: THREE.PerspectiveCamera
  ): ShowcaseUpdateResult {
    // Animate 5/5 collected tree emblems subtly
    if (emblemsGroup.visible) {
      emblemsGroup.rotation.y = params.ambientPhase * 0.85;
    }

    if (params.mode === "hidden") {
      group.visible = false;
      return { auroraStageDim: 0, auroraBoost: 0, snowCenterClear: 0 };
    }

    group.visible = true;
    fillSceneParticles(params.sceneId);
    const meta = getShowcaseSceneMeta(params.sceneId);
    const isPreview = params.mode === "preview";
    const t = isPreview
      ? (params.previewSeconds ?? (params.ambientPhase / TWO_PI) * meta.durationSeconds) %
        meta.durationSeconds
      : Math.min(meta.durationSeconds, Math.max(0, params.localSeconds));

    // Reset transforms before per-scene pose
    group.position.set(0, STAGE_CENTER_Y, 0);
    group.rotation.set(0, 0, 0);

    const frame = STAGE_FRAMING[params.sceneId];
    const viewSlope = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.aspect;
    const distance = camera.position.distanceTo(group.position);
    // Solve scale * width <= (distance - scale * frontDepth) * viewSlope * margin.
    const safeSlope = viewSlope * 0.90;
    const playScale = Math.min(frame.scale, distance * safeSlope / (frame.halfWidth + frame.frontDepth * safeSlope));
    const previewScale = playScale * 0.48;
    const progress = isPreview ? 0 : params.mode === "expanding" ? params.expandProgress : 1;
    group.scale.setScalar(THREE.MathUtils.lerp(previewScale, playScale, progress));
    // Frame the heart independently of the wide band of water beneath it.
    stageMat.uniforms["uSeaScale"]!.value = Math.min(1, distance * safeSlope / (3.65 + 3.05 * safeSlope) / playScale);

    stageMat.uniforms["uTime"]!.value = t;
    stageMat.uniforms["uSceneIndex"]!.value = meta.index;
    stageMat.uniforms["uOpacity"]!.value = isPreview ? 0.86 : 1.0;
    stageMat.uniforms["uBokehBlur"]!.value = 0;
    stageMat.uniforms["uDiagonalReveal"]!.value = 1;
    stageMat.uniforms["uAscentCloud"]!.value = 0;
    stageMat.uniforms["uHeartbeat"]!.value = 0;

    orbitRig.visible = false;
    roseShowcaseBox.visible = false;
    if (rosePetals) rosePetals.visible = params.sceneId === "rose";
    if (castleShell) castleShell.visible = params.sceneId === "castle";
    castleCometPoints.visible = false;
    umbrellaKoiPoints.visible = false;

    let auroraStageDim = 0;
    let auroraBoost = isPreview ? 0.12 : 0.28;
    const snowCenterClear = isPreview ? 0.35 : 1.0;

    if (params.sceneId === "orbit") {
      orbitRig.visible = true;
      const assemblyStart = 0.72;
      const fullStation = STATION_RADII.length;
      stageMat.uniforms["uStationBuild"]!.value = isPreview || params.reducedMotion
        ? fullStation
        : params.mode === "expanding"
          ? THREE.MathUtils.lerp(fullStation, assemblyStart, params.expandProgress)
          : Math.min(fullStation, assemblyStart + t * 1.58);
      orbitLineMat.opacity = 0.84 * (1 - THREE.MathUtils.smoothstep(params.collectProgress, 0, 0.58));
      orbitRingGroups.forEach((rg, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        rg.rotation.y = t * dir * (0.16 + idx * 0.045);
      });
      if (isPreview || params.reducedMotion) {
        group.rotation.set(0.28, t * 0.35, -0.18);
        beamConeMat.uniforms["uBeamIntensity"]!.value = 0.35;
      } else {
        // 0..3s angled spire -> 3..5s pivot -> 5..8s wormhole -> 8.5..10.6s left focal beam -> 11..12s reset
        const toTunnel = THREE.MathUtils.smoothstep(t, 2.6, 5.0);
        const resetTurn = THREE.MathUtils.smoothstep(t, 10.8, 12.0);
        const tunnelWeight = toTunnel * (1 - resetTurn);
        group.rotation.z = THREE.MathUtils.lerp(0.62, 0.0, tunnelWeight);
        group.rotation.y = THREE.MathUtils.lerp(0.45, 0.08, tunnelWeight) + Math.sin(t * 0.5) * 0.08;
        group.rotation.x = THREE.MathUtils.lerp(0.24, 0.06, tunnelWeight);

        const beamOn =
          THREE.MathUtils.smoothstep(t, 8.2, 9.0) *
          (1 - THREE.MathUtils.smoothstep(t, 10.4, 11.3));
        beamConeMat.uniforms["uBeamIntensity"]!.value = beamOn;
        auroraBoost += beamOn * 0.35;
      }
    } else if (params.sceneId === "rose") {
      roseShowcaseBox.visible = true;
      roseBoxMat.opacity = isPreview ? 0.28 : 0.42;
      // Exact 1 full revolution over 9s: 2*PI * t / 9
      group.rotation.y = (TWO_PI * t) / 9.0;
      group.rotation.x = 0.08;
    } else if (params.sceneId === "castle") {
      if (!isPreview) {
        const blur = 1 - THREE.MathUtils.smoothstep(t, 0.15, 2.05);
        stageMat.uniforms["uBokehBlur"]!.value = params.reducedMotion ? blur * 0.3 : blur;

        // 4.8..12.2s spiraling white-blue shooting star around main spire
        if (t >= 4.6 && t <= 12.5) {
          castleCometPoints.visible = true;
          const uHead = Math.min(1, (t - 4.6) / 7.2);
          const posAttr = cometGeo.getAttribute("position") as THREE.BufferAttribute;
          for (let k = 0; k < COMET_TRAIL_COUNT; k++) {
            const u = Math.max(0, uHead - (k / COMET_TRAIL_COUNT) * 0.28);
            const spiralAng = u * TWO_PI * 2.85 - Math.PI * 0.5;
            const r = (1 - u * 0.78) * 1.45 + 0.16;
            const y = -1.25 + u * 3.25;
            posAttr.setXYZ(k, Math.cos(spiralAng) * r, y, Math.sin(spiralAng) * r);
          }
          posAttr.needsUpdate = true;
          cometGeo.setDrawRange(0, Math.min(COMET_TRAIL_COUNT, Math.ceil(uHead * COMET_TRAIL_COUNT / 0.28)));
          cometMat.uniforms["uOpacity"]!.value =
            THREE.MathUtils.smoothstep(t, 4.6, 5.2) *
            (1 - THREE.MathUtils.smoothstep(t, 11.8, 12.5)) *
            0.95;
        }
      } else {
        group.rotation.y = Math.sin(t * 0.45) * 0.32;
      }
    } else if (params.sceneId === "umbrella") {
      umbrellaKoiPoints.visible = true;
      const wipe = isPreview ? 1 : THREE.MathUtils.smoothstep(t, 0.0, 1.85);
      stageMat.uniforms["uDiagonalReveal"]!.value = wipe;

      // Update 8 swimming pink-gold spirit koi around canopy
      const koiPosAttr = koiGeo.getAttribute("position") as THREE.BufferAttribute;
      const koiFadeIn = isPreview ? 0.75 : THREE.MathUtils.smoothstep(t, 1.2, 3.2);
      const ascentProgress =
        isPreview || params.reducedMotion
          ? 0
          : THREE.MathUtils.smoothstep(t, 10.0, 13.6);
      koiMat.opacity = koiFadeIn * (1 - ascentProgress * 0.65);

      for (let k = 0; k < KOI_COUNT; k++) {
        const orbitR = 1.85 + (k % 3) * 0.34;
        const speed = (k % 2 === 0 ? 1 : -1) * (0.62 + (k % 3) * 0.11);
        const theta = t * speed + (k / KOI_COUNT) * TWO_PI;
        const fishY = 0.38 + Math.sin(t * 1.2 + k * 1.1) * 0.52 + ascentProgress * 2.1;
        const cx = Math.cos(theta) * orbitR;
        const cz = Math.sin(theta) * orbitR;
        const tangentAngle = theta + (speed > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
        const cosH = Math.cos(tangentAngle);
        const sinH = Math.sin(tangentAngle);

        for (let p = 0; p < POINTS_PER_KOI; p++) {
          const idx = k * POINTS_PER_KOI + p;
          const lx = koiBaseLocal[p * 3]!;
          const ly = koiBaseLocal[p * 3 + 1]!;
          const tailSway = Math.sin(t * 6.5 - p * 0.22 + k) * (p / POINTS_PER_KOI) * 0.09;
          const lz = koiBaseLocal[p * 3 + 2]! + tailSway;
          koiPosAttr.setXYZ(
            idx,
            cx + lx * cosH - lz * sinH,
            fishY + ly,
            cz + lx * sinH + lz * cosH
          );
        }
      }
      koiPosAttr.needsUpdate = true;

      // Continuous base turntable angle + smooth ascent tilt & trailing S-cloud in 10..13.5s
      group.rotation.y = t * 0.22;
      if (!isPreview && !params.reducedMotion && t > 9.6) {
        const lift = THREE.MathUtils.smoothstep(t, 10.0, 13.5);
        group.position.y = STAGE_CENTER_Y + lift * 2.35;
        group.rotation.z = -lift * 0.24;
        group.rotation.x = lift * 0.18;
        stageMat.uniforms["uAscentCloud"]!.value =
          THREE.MathUtils.smoothstep(t, 9.8, 11.4) * 0.88;
      }
    } else if (params.sceneId === "heart") {
      const fadeIn = isPreview ? 1 : THREE.MathUtils.smoothstep(t, 0.05, 1.9);
      stageMat.uniforms["uOpacity"]!.value = isPreview ? 0.88 : fadeIn;
      // Double-beat subtle pulse
      const beatPhase = (t * 1.15) % 1;
      const beat =
        Math.exp(-Math.pow((beatPhase - 0.14) * 12, 2)) +
        0.6 * Math.exp(-Math.pow((beatPhase - 0.32) * 14, 2));
      stageMat.uniforms["uHeartbeat"]!.value = params.reducedMotion ? beat * 0.3 : beat;
      group.rotation.y = Math.sin(t * 0.42) * 0.22;
      if (!isPreview) {
        auroraStageDim = (1 - THREE.MathUtils.smoothstep(t, 0.3, 2.2)) * 0.72;
      }
    }

    // Handle auto-shrink collect toward actual screen badge slot coordinates
    if (params.mode === "collecting" && params.collectProgress > 0) {
      const cp = Math.min(1, Math.max(0, params.collectProgress));
      stageMat.uniforms["uCollect"]!.value = cp;
      group.updateMatrixWorld(true);

      const [ndcX, ndcY] = params.collectTargetNdc ?? [0, -0.78];
      ndcVec.set(ndcX, ndcY, 0.5).unproject(camera);
      rayDir.copy(ndcVec).sub(camera.position).normalize();
      const distToStagePlane = camera.position.distanceTo(group.position);
      worldCollectPos
        .copy(camera.position)
        .addScaledVector(rayDir, distToStagePlane);

      invMatrix.copy(group.matrixWorld).invert();
      worldCollectPos.applyMatrix4(invMatrix);
      stageMat.uniforms["uCollectTargetLocal"]!.value.copy(worldCollectPos);

      // Fade auxiliary meshes smoothly during shrink
      const auxFade = 1 - Math.min(1, cp * 1.6);
      orbitRig.visible = orbitRig.visible && auxFade > 0.05;
      roseShowcaseBox.visible = roseShowcaseBox.visible && auxFade > 0.05;
      roseBoxMat.opacity *= auxFade;
      castleCometPoints.visible = false;
      koiMat.opacity *= auxFade;
    } else {
      stageMat.uniforms["uCollect"]!.value = 0;
    }

    return { auroraStageDim, auroraBoost, snowCenterClear };
  }

  return {
    group,
    emblemsGroup,
    update,
    setCollectedScenes: (collectedIds: ReadonlySet<ShowcaseSceneId>) => {
      emblemsGroup.visible = collectedIds.size > 0;
      const allFive = collectedIds.size >= SHOWCASE_SCENES.length;
      emblemMeshes.forEach((mesh, id) => {
        mesh.visible = collectedIds.has(id);
        mesh.scale.setScalar(allFive ? 1.28 : 0.95);
      });
    },
    setPixelRatioAndScale: (dpr: number, scaleFactor: number) => {
      stageMat.uniforms["uPixelRatio"]!.value = dpr;
      stageMat.uniforms["uScaleFactor"]!.value = scaleFactor;
    },
    setPreset: (preset: TreeThemePreset) => {
      currentPreset = preset;
      void currentPreset;
    },
    rebuildCapacity: (nextMaxPoints: number) => {
      const clamped = Math.max(1200, nextMaxPoints);
      if (clamped === maxPoints) return;
      maxPoints = clamped;
      allocatePointBuffers(maxPoints);
    },
    getFilledSceneId: () => activeFilledScene,
    dispose: () => {
      parentScene.remove(group);
      parentScene.remove(emblemsGroup);
      stageGeo.dispose();
      stageMat.dispose();
      disposableAuxGeos.forEach((g) => g.dispose());
      orbitLineMat.dispose();
      stationLineMat.dispose();
      skinMat.dispose();
      beamConeMat.dispose();
      roseBoxMat.dispose();
      rosePetals?.geometry.dispose();
      castleShell?.geometry.dispose();
      surfaceMat.dispose();
      cometMat.dispose();
      koiMat.dispose();
      emblemMatList.forEach((m) => m.dispose());
    },
  };
}
