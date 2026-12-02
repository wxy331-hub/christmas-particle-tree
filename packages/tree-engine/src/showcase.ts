import * as THREE from "three";
import { createRoseGeometry, sampleRoseParticle } from "./rose";
import { castleBuildingPointCount, createCastleMaterial, fillCastleGeometry } from "./castleGeometry";
import { createSeededRng } from "./geometry";
import { PARTICLE_FRAGMENT_GLSL } from "./materials";
import {
  getShowcaseSceneMeta,
  SHOWCASE_SCENES,
  ShowcaseSceneId,
  TreeThemePreset,
} from "./presets";
import { TWO_PI } from "./timeline";
import { createOrbitSymbols, createStationEdges, fillOrbitParticles, ORBIT_SYMBOL_FRAGMENT, STATION_DEPLOY_GLSL, STATION_RADII } from "./orbit";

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

// Each scene's authored cue sheet is sampled in full during the five-second playback.
const CUE_SHEET_SECONDS: Record<ShowcaseSceneId, number> = {
  orbit: 12, rose: 9, castle: 13, umbrella: 15, heart: 15,
};

// Width and front depth cover each rotating subject, in local scene units.
// The broad sea under the heart has its own scale so its shoreline stays in frame.
const STAGE_FRAMING: Record<ShowcaseSceneId, { scale: number; halfWidth: number; frontDepth: number }> = {
  orbit:    { scale: 2.18, halfWidth: 2.66, frontDepth: 1.55 },
  rose:     { scale: 2.02, halfWidth: 1.99, frontDepth: 2.08 },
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
      uCueTime: { value: 0 },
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
      uniform float uCueTime;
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
            p.x = -2.41 - streamT * 1.58;
            float coneR = (0.014 + streamT * 0.16) * aAux.y;
            float angle = aAux.z + uTime * 1.8;
            p.yz = vec2(sin(angle), cos(angle)) * coneR;
            alpha = uOrbitBeam * (1.0 - smoothstep(0.22, 1.0, streamT));
            extraSize = 1.65;
          } else {
            float assembled;
            if (aRole > 0.5) p = spinHalo(p, aAux.x, uTime);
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
          float flash = pow(.5+.5*sin(uTime*2.4+aPhase*43.), 7.0);
          alpha = .46 + .54*flash;
          if (aRole > 0.5) {
            alpha = (1.0-smoothstep(3.5,7.5,uCueTime)*.87)*(.67+.47*flash);
            p.y += .025*sin(uTime*.55+aPhase*16.);
          }
          if (uBokehBlur > .001) {
            p += aAux*uBokehBlur*.52;
            float glint = step(.994,aPhase);
            bokeh = mix(.14,.99,uBokehBlur);
            extraSize = mix(1., 1.+glint*52.,uBokehBlur);
            alpha = mix(alpha, glint*.83, uBokehBlur);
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
        if (uSceneIndex > 1.5 && uSceneIndex < 2.5 && uBokehBlur > .001 && aPhase > .994) {
          vColor = mix(vColor, mix(vec3(.57,.43,.92),vec3(.91,.93,1.),aAux.y+.5),uBokehBlur);
        }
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

  const stationEdges = createStationEdges();
  disposableAuxGeos.push(stationEdges);
  const stationLineMat = new THREE.ShaderMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uStationBuild: stageMat.uniforms["uStationBuild"]!, uCollect: stageMat.uniforms["uCollect"]!, uTime: stageMat.uniforms["uTime"]! },
    vertexShader: /* glsl */ `
      ${STATION_DEPLOY_GLSL}
      uniform float uCollect;
      attribute float aSection;
      attribute float aHalo;
      uniform float uTime;
      varying vec3 vTint;
      varying float vAlpha;
      void main() {
        float assembled;
        vec3 p = aHalo > 0.5 ? spinHalo(position, aSection, uTime) : position;
        p = deployStation(p, aSection, assembled);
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
  const symbolGeo = createOrbitSymbols();
  disposableAuxGeos.push(symbolGeo);
  const symbolMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...stationLineMat.uniforms, uPixelRatio: stageMat.uniforms["uPixelRatio"]! },
    vertexShader: `
      ${STATION_DEPLOY_GLSL}
      uniform float uTime, uPixelRatio, uCollect;
      attribute float aSection, aKind, aSize;
      varying float vKind, vAlpha;
      void main() {
        float assembled;
        vec3 p = deployStation(spinHalo(position, aSection, uTime), aSection, assembled);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vAlpha = assembled * (1.0 - smoothstep(0.0, 0.55, uCollect));
        vKind = aKind;
        gl_PointSize = clamp(aSize * uPixelRatio * 15.0 / max(2.0, -mv.z), 2.0, 62.0 * uPixelRatio);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: ORBIT_SYMBOL_FRAGMENT,
  });
  const symbols = new THREE.Points(symbolGeo, symbolMat);
  symbols.frustumCulled = false;
  orbitRig.add(symbols);

  const beamConeGeo = new THREE.ConeGeometry(0.16, 1.58, 40, 1, true);
  beamConeGeo.rotateZ(-Math.PI * 0.5);
  beamConeGeo.translate(-3.20, 0, 0);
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
        float axial = smoothstep(0.0, 0.76, vUv.y);
        vec3 col = mix(vec3(0.62, 0.66, 1.0), vec3(0.98, 0.97, 1.0), vUv.y);
        gl_FragColor = vec4(col, axial * 0.55 * uBeamIntensity);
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
  const boxGeo = new THREE.BoxGeometry(3.00, 3.50, 2.65);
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
  const roseDustMat = new THREE.ShaderMaterial({
    uniforms: {
      uMist: { value: 0 },
      uPixelRatio: stageMat.uniforms["uPixelRatio"]!,
      uScaleFactor: stageMat.uniforms["uScaleFactor"]!,
      uCollect: stageMat.uniforms["uCollect"]!,
      uCollectTargetLocal: stageMat.uniforms["uCollectTargetLocal"]!,
    },
    vertexColors: true, transparent: true, depthWrite: true,
    vertexShader: `
      attribute float aSize;
      uniform float uPixelRatio, uScaleFactor, uCollect, uMist;
      uniform vec3 uCollectTargetLocal;
      varying vec3 vColor;
      ${COLLECT_GLSL}
      void main() {
        vColor = color;
        vec3 p = collectPosition(position, uCollect, uCollectTargetLocal);
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * eye;
        float size = aSize * uPixelRatio * uScaleFactor * mix(19.0, 52.0, uMist) / max(1.0, -eye.z);
        gl_PointSize = clamp(size * mix(1.0, 0.32, uCollect), 1.0, 22.0);
      }`,
    fragmentShader: `
      uniform float uMist;
      varying vec3 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.;
        if (r > .95) discard;
        float grain = (1.0 - smoothstep(.44, 1., r)) * .90;
        float haze = exp(-3.8 * r * r) * .24;
        gl_FragColor = vec4(vColor, mix(grain, haze, uMist));
        #include <colorspace_fragment>
      }`,
  });
  // Lay down the soft cloud underneath the depth-tested fibres. Both draws
  // reference the same static buffer and collect into the same badge target.
  const roseMistMat = roseDustMat.clone();
  roseMistMat.uniforms = { ...roseDustMat.uniforms, uMist: { value: 1 } };
  roseMistMat.depthWrite = false;
  let roseDust: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined;
  const castleMat = createCastleMaterial({
    uCollect: stageMat.uniforms["uCollect"]!,
    uCollectTargetLocal: stageMat.uniforms["uCollectTargetLocal"]!,
    uBokehBlur: stageMat.uniforms["uBokehBlur"]!,
  }, COLLECT_GLSL);
  let castleShell: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined;

  // Diffraction star, broad mist and drifting fine sparks share a helical orbit.
  const cometCount = 2700;
  const seeds = new Float32Array(cometCount * 3);
  const cometRng = createSeededRng(seed ^ 0xcc014);
  for (let i = 0; i < seeds.length; i++) seeds[i] = cometRng();
  const cometGeo = new THREE.BufferGeometry();
  cometGeo.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  cometGeo.setAttribute("aTail", new THREE.Float32BufferAttribute(
    Array.from({ length: cometCount }, (_, i) => i / (cometCount - 1)), 1));
  disposableAuxGeos.push(cometGeo);
  const cometMat = new THREE.ShaderMaterial({
    uniforms: { uHead: { value: 0 }, uOpacity: { value: 0 }, uDpr: stageMat.uniforms["uPixelRatio"]! },
    vertexShader: `
      uniform float uHead, uDpr;
      attribute float aTail;
      varying float vTail, vMote, vHead, vValid;
      void main() {
        float t = uHead - aTail * 0.83;
        vValid = step(0.0, t);
        t = clamp(t, 0.0, 1.0);
        float angle = -3.03 + 11.9 * t;
        float radius = mix(2.68, 0.73, pow(t, 1.22));
        vec3 p = vec3(
          0.19 + cos(angle) * radius,
          -1.57 + 4.06 * t + 0.13 * sin(angle),
          0.12 + sin(angle) * radius * 0.77
        );
        vMote = step(0.24, position.x);
        vHead = 1.0 - step(0.0001, aTail);
        float scatter = (0.019 + 0.102 * sqrt(aTail)) * vMote * (1.0 - vHead);
        p += (position * 2.0 - 1.0) * scatter;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        vTail = aTail;
        float size = mix(12.0 + 9.0 * position.y, 1.5 + 3.8 * position.z, vMote);
        gl_PointSize = uDpr * mix(size, 38.0, vHead);
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying float vTail, vMote, vHead, vValid;
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        float radius = length(p);
        float radiusSquared = dot(p, p);
        float haze = exp(-3.8 * radiusSquared) * (1.0 - smoothstep(0.76, 1.0, radius));
        vec2 crosslight = exp(-20.0 * abs(p)) * exp(-3.7 * abs(p.yx));
        float star = exp(-10.0 * radiusSquared) + 0.45 * (crosslight.x + crosslight.y);
        float fade = pow(1.0 - vTail, 0.85) * uOpacity * vValid;
        vec3 hue = mix(vec3(0.91, 0.90, 1.0), vec3(0.48, 0.37, 0.82), min(1.0, vTail * 1.7));
        float glow = mix(haze * mix(0.26, 0.65, vMote), star + 1.5 * exp(-26.0 * radiusSquared), vHead);
        gl_FragColor = vec4(hue, glow * fade);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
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
      fillOrbitParticles(pos, col, siz, pha, rol, aux, rng);
    } else if (sceneId === "rose") {
      if (!roseDust) {
        roseDust = new THREE.Points(createRoseGeometry(maxPoints * 10, seed ^ 0x5e42d), roseDustMat);
        roseDust.frustumCulled = false;
        const mist = new THREE.Points(roseDust.geometry, roseMistMat);
        mist.frustumCulled = false;
        mist.renderOrder = 1;
        roseDust.renderOrder = 2;
        roseDust.add(mist);
        group.add(roseDust);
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
        castleShell = new THREE.Mesh(shell, castleMat);
        castleShell.frustumCulled = false;
        group.add(castleShell);
      }
      const buildingCount = castleBuildingPointCount(maxPoints);
      for (let i = 0; i < maxPoints; i++) {
        pha[i] = rng();
        // Offsets for the rack-focus opening stay independent of the architecture.
        rol[i] = i < buildingCount ? 0 : 1;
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
    const cueDuration = CUE_SHEET_SECONDS[params.sceneId];
    const elapsed = isPreview
      ? (params.previewSeconds ?? (params.ambientPhase / TWO_PI) * cueDuration)
      : THREE.MathUtils.clamp(params.localSeconds, 0, meta.durationSeconds);
    const t = isPreview ? elapsed % cueDuration : elapsed / meta.durationSeconds * cueDuration;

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

    // Keep continuous motion, including sparkles and heartbeats, at its natural cadence.
    stageMat.uniforms["uTime"]!.value = elapsed;
    stageMat.uniforms["uCueTime"]!.value = t;
    stageMat.uniforms["uSceneIndex"]!.value = meta.index;
    stageMat.uniforms["uOpacity"]!.value = isPreview ? 0.86 : 1.0;
    stageMat.uniforms["uBokehBlur"]!.value = 0;
    stageMat.uniforms["uDiagonalReveal"]!.value = 1;
    stageMat.uniforms["uAscentCloud"]!.value = 0;
    stageMat.uniforms["uHeartbeat"]!.value = 0;

    orbitRig.visible = false;
    roseShowcaseBox.visible = false;
    if (roseDust) roseDust.visible = params.sceneId === "rose";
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
      if (isPreview || params.reducedMotion) {
        group.rotation.set(0.06, 0.68 + (params.reducedMotion ? 0 : Math.sin(t * 0.40) * 0.16), -0.23);
        beamConeMat.uniforms["uBeamIntensity"]!.value = 0.10;
      } else {
        // Track along the spindle, then fly back to the near muzzle as the beam opens.
        const sideView = THREE.MathUtils.smoothstep(t, 0.9, 7.3);
        const closeMouth = THREE.MathUtils.smoothstep(t, 8.1, 11.1);
        const landscape = THREE.MathUtils.smoothstep(camera.aspect, 0.87, 1.45);
        const dolly = closeMouth * landscape;
        group.rotation.set(0.10 + 0.06 * Math.sin(t * 0.40),
          1.02 - 0.94 * sideView + 0.85 * closeMouth,
          -0.58 + 0.58 * sideView - 0.19 * closeMouth);
        group.scale.multiplyScalar(1 + 0.45 * dolly);
        group.position.x += 2.10 * dolly;
        group.position.y += progress * (0.18 + 0.83 * dolly);
        const beamOn =
          THREE.MathUtils.smoothstep(t, 8.2, 9.0) *
          (1 - THREE.MathUtils.smoothstep(t, 10.8, 11.9));
        beamConeMat.uniforms["uBeamIntensity"]!.value = beamOn;
        auroraBoost += beamOn * 0.35;
      }
    } else if (params.sceneId === "rose") {
      roseShowcaseBox.visible = true;
      roseBoxMat.opacity = isPreview ? 0.18 : 0.27;
      group.rotation.y = TWO_PI * t / cueDuration;
      group.rotation.x = -0.31;
    } else if (params.sceneId === "castle") {
      // Lift the viewing angle from the tree's overhead orbit to the facade.
      const push = isPreview || params.reducedMotion ? 0 : THREE.MathUtils.smoothstep(t, 2.2, 12.1);
      group.rotation.x = -0.49;
      group.rotation.y = -0.51 + (isPreview ? 0.055 * Math.sin(t * 0.45) : 0.07 * push);
      group.scale.multiplyScalar(0.95 + 0.12 * push);
      if (!isPreview) {
        const blur = 1 - THREE.MathUtils.smoothstep(t, 0.25, 2.15);
        stageMat.uniforms["uBokehBlur"]!.value = params.reducedMotion ? blur * .26 : blur;
        castleCometPoints.visible = t > 4.35 && t < 12.85 && params.mode !== "collecting";
        cometMat.uniforms["uHead"]!.value = THREE.MathUtils.clamp((t - 4.35) / 7.65, 0, 1);
        cometMat.uniforms["uOpacity"]!.value = THREE.MathUtils.smoothstep(t, 4.35, 4.85)
          * (1 - THREE.MathUtils.smoothstep(t, 11.95, 12.85));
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
        const theta = elapsed * speed + (k / KOI_COUNT) * TWO_PI;
        const fishY = 0.38 + Math.sin(elapsed * 1.2 + k * 1.1) * 0.52 + ascentProgress * 2.1;
        const cx = Math.cos(theta) * orbitR;
        const cz = Math.sin(theta) * orbitR;
        const tangentAngle = theta + (speed > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
        const cosH = Math.cos(tangentAngle);
        const sinH = Math.sin(tangentAngle);

        for (let p = 0; p < POINTS_PER_KOI; p++) {
          const idx = k * POINTS_PER_KOI + p;
          const lx = koiBaseLocal[p * 3]!;
          const ly = koiBaseLocal[p * 3 + 1]!;
          const tailSway = Math.sin(elapsed * 6.5 - p * 0.22 + k) * (p / POINTS_PER_KOI) * 0.09;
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
      const beatPhase = (elapsed * 1.15) % 1;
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
      if (roseDust) {
        group.remove(roseDust);
        roseDust.geometry.dispose();
        roseDust = undefined;
      }
      allocatePointBuffers(maxPoints);
    },
    getFilledSceneId: () => activeFilledScene,
    dispose: () => {
      parentScene.remove(group);
      parentScene.remove(emblemsGroup);
      stageGeo.dispose();
      stageMat.dispose();
      disposableAuxGeos.forEach((g) => g.dispose());
      stationLineMat.dispose();
      symbolMat.dispose();
      beamConeMat.dispose();
      roseBoxMat.dispose();
      roseDust?.geometry.dispose();
      roseDustMat.dispose();
      roseMistMat.dispose();
      castleShell?.geometry.dispose();
      castleMat.dispose();
      surfaceMat.dispose();
      cometMat.dispose();
      koiMat.dispose();
      emblemMatList.forEach((m) => m.dispose());
    },
  };
}
