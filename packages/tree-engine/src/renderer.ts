import * as THREE from "three";
import {
  PresetId,
  getShowcaseSceneMeta,
  QualityTier,
  QUALITY_BUDGETS,
  ShowcaseSceneId,
  TREE_PRESETS,
  TreeThemePreset,
} from "./presets";
import {
  computeLoopState,
  FrameBudgetMonitor,
  PlaybackTimeline,
  TWO_PI,
} from "./timeline";
import {
  computeCameraFraming,
  computeProgressiveMask,
  createFivePointStarShape,
  createSeededRng,
  generateCrystalSnowflakeGeometry,
  generateFoliageGeometry,
  generateRibbonGeometry,
  generateStarfieldGeometry,
  generateVortexGeometry,
  getStarCenterY,
  TREE_DIMENSIONS,
} from "./geometry";
import {
  createAuroraSkyMaterial,
  createCrystalSnowflakeMaterial,
  createFoliageMaterial,
  createRibbonMaterial,
  createStarfieldMaterial,
  createStarHaloMaterial,
  createVortexMaterial,
} from "./materials";
import {
  createShowcaseController,
  ShowcaseRenderParams,
} from "./showcase";

export interface GestureSceneInput {
  active: boolean;
  /** Optional legacy visual scale factor */
  visualScale?: number;
  /** Subtle radial nebula expansion in [0, 1] */
  nebulaSpread?: number;
  /** Additive horizontal orbit offset in radians from palm X */
  azimuthOffset?: number;
  /** Additive polar pitch offset in radians from palm Y */
  polarOffset?: number;
  /** Normalized palm wind sway [-1, 1] while scattered */
  windX?: number;
  windY?: number;
}

export interface ScatterStageInput {
  /** 0 = exact Christmas tree form, 1 = celestial blossom scattered form */
  scatterProgress: number;
  /** 0..1 golden convergence ripple sweeping tree upon full reform */
  reformRipple?: number;
  /** Optional 5-scene showcase state */
  showcase?: Omit<ShowcaseRenderParams, "ambientPhase" | "previewSeconds">;
}

export interface RendererAdapter {
  outputColorSpace: string;
  setClearColor: (color: THREE.ColorRepresentation, alpha?: number) => void;
  setPixelRatio: (value: number) => void;
  setSize: (width: number, height: number, updateStyle?: boolean) => void;
  render: (scene: THREE.Scene, camera: THREE.Camera) => void;
  dispose: () => void;
}

export interface SceneOptions {
  presetId?: PresetId;
  quality?: QualityTier;
  seed?: number;
  initialRevealProgress?: number;
  autoPlay?: boolean;
  enableInteraction?: boolean;
  autoStepDown?: boolean;
  rendererAdapter?: RendererAdapter;
  onFirstFrame?: () => void;
  onQualityChange?: (tier: QualityTier) => void;
  onCameraOffsetChange?: (isOffset: boolean) => void;
  onContextLostChange?: (isLost: boolean) => void;
  onBlankCanvasWake?: () => void;
  onManualCameraTakeover?: (kind: "rotate" | "zoom") => void;
}

export interface TreeSceneController {
  renderAt: (seconds: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  isPlaying: () => boolean;
  getCurrentSeconds: () => number;
  setRevealProgress: (progress: number) => void;
  getRevealProgress: () => number;
  setGestureInput: (input: GestureSceneInput) => void;
  setScatterState: (state: ScatterStageInput) => void;
  getScatterProgress: () => number;
  setCollectedScenes: (sceneIds: Iterable<ShowcaseSceneId>) => void;
  setPreset: (presetId: PresetId) => void;
  getPreset: () => TreeThemePreset;
  setQuality: (tier: QualityTier) => void;
  getQuality: () => QualityTier;
  resize: (widthCssPx: number, heightCssPx: number, dpr?: number) => void;
  setInteractionLocked: (locked: boolean) => void;
  resetView: (immediate?: boolean) => void;
  triggerSparkBurst: () => void;
  triggerCompletionPulse: () => void;
  dispose: () => void;
}

const DEFAULT_SEED = 20261225;
const MIN_POLAR_RAD = THREE.MathUtils.degToRad(36);
const MAX_POLAR_RAD = THREE.MathUtils.degToRad(82);
const MIN_ZOOM_FACTOR = 0.68;
const MAX_ZOOM_FACTOR = 1.56;
const AUTO_RETURN_DELAY_MS = 2200;

export function selectInitialQualityTier(): QualityTier {
  if (typeof window === "undefined") return "balanced";
  const minSide = Math.min(window.innerWidth, window.innerHeight);
  const cores = navigator.hardwareConcurrency || 4;
  if (minSide >= 768 && cores >= 6) {
    return "high";
  }
  if (cores <= 2) {
    return "lite";
  }
  return "balanced";
}

export function createScene(
  canvas: HTMLCanvasElement,
  options: SceneOptions = {}
): TreeSceneController {
  const seed = options.seed ?? DEFAULT_SEED;
  let currentPreset: TreeThemePreset =
    TREE_PRESETS[options.presetId ?? "douyin-rose-gold"];
  let currentQuality: QualityTier =
    options.quality ?? selectInitialQualityTier();
  let revealProgress = Math.min(
    1,
    Math.max(0, options.initialRevealProgress ?? 1)
  );
  const autoStepDown = options.autoStepDown ?? true;
  const enableInteraction = options.enableInteraction ?? false;

  const renderer: RendererAdapter =
    options.rendererAdapter ??
    new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(new THREE.Color(currentPreset.backgroundHex), 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.2, 90);

  // Fullscreen Aurora Borealis Sky Layer (rendered behind all 3D geometry)
  const auroraGeo = new THREE.PlaneGeometry(2, 2);
  const auroraMat = createAuroraSkyMaterial(currentPreset);
  const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
  auroraMesh.frustumCulled = false;
  auroraMesh.renderOrder = -100;
  scene.add(auroraMesh);

  const treeGroup = new THREE.Group();
  const vortexGroup = new THREE.Group();
  const starGroup = new THREE.Group();
  starGroup.position.set(0, getStarCenterY(), 0);

  scene.add(vortexGroup);
  scene.add(treeGroup);
  scene.add(starGroup);

  const starShape = createFivePointStarShape();
  const starGeometry = new THREE.ShapeGeometry(starShape);
  const starCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(currentPreset.starCoreHex),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
    depthWrite: false,
  });
  const starMesh = new THREE.Mesh(starGeometry, starCoreMat);

  const haloGeo = new THREE.PlaneGeometry(2.3, 2.3);
  const starHaloMat = createStarHaloMaterial(
    currentPreset.starCoreHex,
    currentPreset.starCoronaHex
  );
  const starHaloMesh = new THREE.Mesh(haloGeo, starHaloMat);
  starGroup.add(starHaloMesh);
  starGroup.add(starMesh);

  let effectiveDpr = Math.min(
    typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
    QUALITY_BUDGETS[currentQuality].maxDpr
  );

  const foliageMat = createFoliageMaterial(
    effectiveDpr,
    currentPreset.starCoronaHex
  );
  const ribbonMat = createRibbonMaterial(
    effectiveDpr,
    currentPreset.ribbonCoreHex
  );
  const vortexMat = createVortexMaterial(
    effectiveDpr,
    currentPreset.starCoronaHex
  );
  const starfieldMat = createStarfieldMaterial(effectiveDpr);
  const crystalSnowMat = createCrystalSnowflakeMaterial();

  const showcase = createShowcaseController(
    scene,
    QUALITY_BUDGETS[currentQuality].stagePointCount,
    currentPreset,
    seed,
    effectiveDpr
  );

  let scatterState: ScatterStageInput = {
    scatterProgress: 0,
    reformRipple: 0,
  };
  let scatterDirty = false;
  let collectedSceneIds = new Set<ShowcaseSceneId>();

  function syncRevealUniforms(): void {
    foliageMat.uniforms["uReveal"]!.value = revealProgress;
    ribbonMat.uniforms["uReveal"]!.value = revealProgress;
    vortexMat.uniforms["uReveal"]!.value = revealProgress;
    crystalSnowMat.uniforms["uReveal"]!.value = revealProgress;
  }
  syncRevealUniforms();

  let foliagePoints: THREE.Points | null = null;
  let ribbonPoints: THREE.Points | null = null;
  let vortexPoints: THREE.Points | null = null;
  let starfieldPoints: THREE.Points | null = null;
  let crystalSnowMesh: THREE.Mesh | null = null;

  // Spark burst particles
  const sparkCount = 90;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkSeeds = new Float32Array(sparkCount);
  const sparkRng = createSeededRng(seed ^ 0x77771225);
  for (let i = 0; i < sparkCount; i++) {
    sparkSeeds[i] = i / sparkCount + sparkRng() * 0.02;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(sparkPositions, 3)
  );
  const sparkMat = new THREE.PointsMaterial({
    color: new THREE.Color(currentPreset.starCoronaHex),
    size: 0.24,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.visible = false;
  scene.add(sparkPoints);

  let sparkBurstStartMs: number | null = null;
  let completionPulseStartMs: number | null = null;
  const SPARK_BURST_DURATION_MS = 1450;
  const COMPLETION_PULSE_DURATION_MS = 950;

  function rebuildParticleLayers(): void {
    const budget = QUALITY_BUDGETS[currentQuality];

    if (foliagePoints) {
      treeGroup.remove(foliagePoints);
      foliagePoints.geometry.dispose();
    }
    if (ribbonPoints) {
      treeGroup.remove(ribbonPoints);
      ribbonPoints.geometry.dispose();
    }
    if (vortexPoints) {
      vortexGroup.remove(vortexPoints);
      vortexPoints.geometry.dispose();
    }
    if (starfieldPoints) {
      scene.remove(starfieldPoints);
      starfieldPoints.geometry.dispose();
    }
    if (crystalSnowMesh) {
      scene.remove(crystalSnowMesh);
      crystalSnowMesh.geometry.dispose();
    }

    foliagePoints = new THREE.Points(
      generateFoliageGeometry(budget.foliageCount, currentPreset, seed),
      foliageMat
    );
    foliagePoints.frustumCulled = false;

    ribbonPoints = new THREE.Points(
      generateRibbonGeometry(budget.ribbonCount, currentPreset, seed),
      ribbonMat
    );
    ribbonPoints.frustumCulled = false;

    vortexPoints = new THREE.Points(
      generateVortexGeometry(budget.vortexCount, currentPreset, seed),
      vortexMat
    );
    vortexPoints.frustumCulled = false;

    starfieldPoints = new THREE.Points(
      generateStarfieldGeometry(budget.starfieldCount, currentPreset, seed),
      starfieldMat
    );
    starfieldPoints.frustumCulled = false;
    starfieldPoints.renderOrder = -50;

    crystalSnowMesh = new THREE.Mesh(
      generateCrystalSnowflakeGeometry(budget.snowCount, currentPreset, seed),
      crystalSnowMat
    );
    crystalSnowMesh.frustumCulled = false;
    crystalSnowMesh.renderOrder = 25;

    treeGroup.add(foliagePoints);
    treeGroup.add(ribbonPoints);
    vortexGroup.add(vortexPoints);
    scene.add(starfieldPoints);
    scene.add(crystalSnowMesh);

    showcase.rebuildCapacity(budget.stagePointCount);
    syncRevealUniforms();
  }

  rebuildParticleLayers();

  // Viewport, Manual Camera & Additive Gesture State
  let viewportWidth = canvas.clientWidth || 1280;
  let viewportHeight = canvas.clientHeight || 720;
  let baseFraming = computeCameraFraming(viewportWidth, viewportHeight, 38);

  let currentAzimuth = 0;
  let targetAzimuth = 0;
  let currentPolar = baseFraming.polarRad;
  let targetPolar = baseFraming.polarRad;
  let currentZoomFactor = 1;
  let targetZoomFactor = 1;

  let gestureActive = false;
  let gestureOrbitOwnedByManual = false;
  let gestureZoomOwnedByManual = false;
  let currentGestureAzimuth = 0;
  let targetGestureAzimuth = 0;
  let currentGesturePolar = 0;
  let targetGesturePolar = 0;
  let currentNebulaSpread = 0;
  let targetNebulaSpread = 0;
  let currentWindX = 0;
  let targetWindX = 0;
  let currentWindY = 0;
  let targetWindY = 0;
  let gestureLostAtMs: number | null = null;

  let interactionLocked = false;
  const activePointers = new Map<number, { x: number; y: number }>();
  let pointerStartPos: { x: number; y: number } | null = null;
  let draggedDuringGesture = false;
  let initialPinchDist: number | null = null;
  let initialPinchZoom = 1;
  let lastManualEndMs: number | null = null;
  let wasOffsetReported = false;

  function isCameraOffset(): boolean {
    const totalAz = currentAzimuth + currentGestureAzimuth;
    const totalPol = currentPolar + currentGesturePolar;
    return (
      Math.abs(totalAz) > 0.018 ||
      Math.abs(totalPol - baseFraming.polarRad) > 0.018 ||
      Math.abs(currentZoomFactor - 1) > 0.018
    );
  }

  function updateCameraTransform(): void {
    // While scattered into 5-scene selection/playback, keep framing steady near center
    const scatterWeight = THREE.MathUtils.clamp(scatterState.scatterProgress, 0, 1);
    const effectiveZoom = THREE.MathUtils.lerp(currentZoomFactor, 1.0, scatterWeight);
    const dist = baseFraming.distance * effectiveZoom;
    const finalAzimuth = (currentAzimuth + currentGestureAzimuth) * (1 - scatterWeight * 0.82);
    const finalPolar = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(
        currentPolar + currentGesturePolar,
        baseFraming.polarRad,
        scatterWeight * 0.75
      ),
      MIN_POLAR_RAD,
      MAX_POLAR_RAD
    );

    const sinP = Math.sin(finalPolar);
    const cosP = Math.cos(finalPolar);
    camera.position.set(
      dist * sinP * Math.sin(finalAzimuth),
      baseFraming.targetY + dist * cosP,
      dist * sinP * Math.cos(finalAzimuth)
    );
    camera.lookAt(0, baseFraming.targetY, 0);
    camera.updateMatrixWorld();
    starGroup.quaternion.copy(camera.quaternion);
  }

  function stepOrbitAndGesture(nowMs: number, dtSec: number): void {
    if (
      !enableInteraction &&
      !gestureActive &&
      currentNebulaSpread < 0.001 &&
      Math.abs(currentWindX) < 0.001 &&
      Math.abs(currentWindY) < 0.001
    ) {
      return;
    }

    if (
      !interactionLocked &&
      !gestureActive &&
      activePointers.size === 0 &&
      lastManualEndMs !== null &&
      nowMs - lastManualEndMs >= AUTO_RETURN_DELAY_MS
    ) {
      targetAzimuth = 0;
      targetPolar = baseFraming.polarRad;
      targetZoomFactor = 1;
    }

    if (
      !gestureActive &&
      gestureLostAtMs !== null &&
      nowMs - gestureLostAtMs >= AUTO_RETURN_DELAY_MS
    ) {
      targetGestureAzimuth = 0;
      targetGesturePolar = 0;
      targetNebulaSpread = 0;
      targetWindX = 0;
      targetWindY = 0;
    }

    const damping = 1 - Math.exp(-Math.min(0.1, dtSec) * 9.0);
    currentAzimuth += (targetAzimuth - currentAzimuth) * damping;
    currentPolar += (targetPolar - currentPolar) * damping;
    currentZoomFactor += (targetZoomFactor - currentZoomFactor) * damping;
    currentGestureAzimuth +=
      (targetGestureAzimuth - currentGestureAzimuth) * damping;
    currentGesturePolar += (targetGesturePolar - currentGesturePolar) * damping;
    currentNebulaSpread += (targetNebulaSpread - currentNebulaSpread) * damping;
    currentWindX += (targetWindX - currentWindX) * damping;
    currentWindY += (targetWindY - currentWindY) * damping;

    foliageMat.uniforms["uNebulaSpread"]!.value = currentNebulaSpread;
    ribbonMat.uniforms["uNebulaSpread"]!.value = currentNebulaSpread;
    vortexMat.uniforms["uNebulaSpread"]!.value = currentNebulaSpread;

    (foliageMat.uniforms["uWindOffset"]!.value as THREE.Vector2).set(
      currentWindX,
      currentWindY
    );
    (ribbonMat.uniforms["uWindOffset"]!.value as THREE.Vector2).set(
      currentWindX,
      currentWindY
    );
    (vortexMat.uniforms["uWindOffset"]!.value as THREE.Vector2).set(
      currentWindX,
      currentWindY
    );

    const offsetNow = isCameraOffset();
    if (offsetNow !== wasOffsetReported) {
      wasOffsetReported = offsetNow;
      options.onCameraOffsetChange?.(offsetNow);
    }
  }

  const timeline = new PlaybackTimeline(0, options.autoPlay ?? true);
  const frameMonitor = new FrameBudgetMonitor(3000, 2000, 35);
  let rafId: number | null = null;
  let prevFrameMs: number | null = null;
  let firstFrameFired = false;
  let contextLost = false;
  let disposed = false;

  function resize(widthCssPx: number, heightCssPx: number, dpr?: number): void {
    viewportWidth = Math.max(1, widthCssPx);
    viewportHeight = Math.max(1, heightCssPx);
    const rawDpr =
      dpr ?? (typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
    effectiveDpr = Math.min(rawDpr, QUALITY_BUDGETS[currentQuality].maxDpr);

    renderer.setPixelRatio(effectiveDpr);
    renderer.setSize(viewportWidth, viewportHeight, false);

    const aspect = viewportWidth / viewportHeight;
    camera.aspect = aspect;
    baseFraming = computeCameraFraming(viewportWidth, viewportHeight, 38);
    camera.fov = baseFraming.fovDeg;
    camera.updateProjectionMatrix();

    if (!wasOffsetReported) {
      currentPolar = baseFraming.polarRad;
      targetPolar = baseFraming.polarRad;
    }

    const scaleFactor = Math.max(0.75, Math.min(1.35, viewportHeight / 820));
    // Clamp horizontal scatter radius slightly on narrow portrait phones so bouquets stay framed
    const scatterAspectScale = aspect < 0.75 ? 0.72 : aspect < 1.0 ? 0.85 : 1.0;

    auroraMat.uniforms["uAspect"]!.value = aspect;

    foliageMat.uniforms["uPixelRatio"]!.value = effectiveDpr;
    ribbonMat.uniforms["uPixelRatio"]!.value = effectiveDpr;
    vortexMat.uniforms["uPixelRatio"]!.value = effectiveDpr;
    starfieldMat.uniforms["uPixelRatio"]!.value = effectiveDpr;

    foliageMat.uniforms["uScaleFactor"]!.value = scaleFactor;
    ribbonMat.uniforms["uScaleFactor"]!.value = scaleFactor;
    vortexMat.uniforms["uScaleFactor"]!.value = scaleFactor;
    starfieldMat.uniforms["uScaleFactor"]!.value = scaleFactor;

    foliageMat.uniforms["uScatterAspectScale"]!.value = scatterAspectScale;
    ribbonMat.uniforms["uScatterAspectScale"]!.value = scatterAspectScale;
    vortexMat.uniforms["uScatterAspectScale"]!.value = scatterAspectScale;

    showcase.setPixelRatioAndScale(effectiveDpr, scaleFactor);

    updateCameraTransform();
    if (firstFrameFired && !timeline.isPlaying()) {
      renderAt(timeline.getSeconds());
    }
  }

  resize(viewportWidth, viewportHeight);

  function updateSparkBurst(nowMs: number): number {
    if (sparkBurstStartMs === null) return 0;
    const elapsed = nowMs - sparkBurstStartMs;
    if (elapsed >= SPARK_BURST_DURATION_MS) {
      sparkBurstStartMs = null;
      sparkPoints.visible = false;
      sparkMat.opacity = 0;
      return 0;
    }

    const t = elapsed / SPARK_BURST_DURATION_MS;
    sparkPoints.visible = true;
    const posAttr = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
    const starY = getStarCenterY();

    for (let i = 0; i < sparkCount; i++) {
      const s = sparkSeeds[i] ?? 0;
      const localU = Math.min(1, Math.max(0, t * 1.28 - s * 0.28));
      const r =
        TREE_DIMENSIONS.baseRadius * 1.15 * Math.pow(1 - localU, 1.15);
      const angle = localU * TWO_PI * 2.6 + s * TWO_PI;
      posAttr.setXYZ(
        i,
        Math.cos(angle) * r,
        0.08 + (starY - 0.08) * localU,
        Math.sin(angle) * r
      );
    }
    posAttr.needsUpdate = true;
    sparkMat.opacity = Math.sin(Math.PI * t) * 0.95;

    return 0.55 * Math.exp(-Math.pow((t - 0.78) * 5.0, 2));
  }

  function updateCompletionPulse(nowMs: number): number {
    if (completionPulseStartMs === null) return 0;
    const elapsed = nowMs - completionPulseStartMs;
    if (elapsed >= COMPLETION_PULSE_DURATION_MS) {
      completionPulseStartMs = null;
      return 0;
    }
    const t = elapsed / COMPLETION_PULSE_DURATION_MS;
    return 0.65 * Math.sin(Math.PI * t);
  }

  let lastShowcaseBackdrop = 0;

  function renderAt(seconds: number, nowMsForEffects?: number): void {
    if (contextLost || disposed) return;
    scatterDirty = false;

    const safeSec = Number.isFinite(seconds) ? seconds : 0;
    const state = computeLoopState(safeSec);
    const sProgress = THREE.MathUtils.clamp(scatterState.scatterProgress, 0, 1);
    const ripple = THREE.MathUtils.clamp(scatterState.reformRipple ?? 0, 0, 1);

    // Full integer turn per 10s ensures seamless continuity across 9.999s -> 0.000s wrap even while scattered
    treeGroup.rotation.y = state.treeRotationY;
    vortexGroup.rotation.y = state.vortexRotationY;

    const showcaseState = scatterState.showcase;
    const showcaseMode = showcaseState?.mode ?? "hidden";
    // Keep the artwork's dark stage through a manual return, then dissolve it
    // as the scattered particles come back together into the tree.
    let nightBackdrop = lastShowcaseBackdrop * THREE.MathUtils.smoothstep(sProgress, 0, 1);
    if (showcaseState && showcaseMode !== "hidden") {
      const usesNightStage = getShowcaseSceneMeta(showcaseState.sceneId).backdrop === "night";
      const progress = showcaseMode === "expanding" ? showcaseState.expandProgress
        : showcaseMode === "collecting" ? 1 - showcaseState.collectProgress
        : showcaseMode === "playing" ? 1 : 0;
      nightBackdrop = usesNightStage ? 0.38 + 0.62 * THREE.MathUtils.smoothstep(progress, 0, 1) : 0;
      lastShowcaseBackdrop = nightBackdrop;
    } else if (sProgress <= 0) {
      lastShowcaseBackdrop = 0;
    }
    auroraMat.uniforms["uNightBackdrop"]!.value = nightBackdrop;
    crystalSnowMat.uniforms["uVisibility"]!.value = 1 - nightBackdrop;
    starfieldMat.uniforms["uVisibility"]!.value = 1 - nightBackdrop * 0.84;
    if (crystalSnowMesh) crystalSnowMesh.visible = nightBackdrop < 0.999;
    const isFullShowcase =
      showcaseMode === "expanding" ||
      showcaseMode === "playing" ||
      showcaseMode === "collecting";
    const scatterDim = (isFullShowcase
      ? 0.34
      : showcaseMode === "preview"
        ? 0.66
        : 1.0) * (1 - nightBackdrop);

    foliageMat.uniforms["uPhase"]!.value = state.phase;
    ribbonMat.uniforms["uPhase"]!.value = state.phase;
    vortexMat.uniforms["uPhase"]!.value = state.phase;

    foliageMat.uniforms["uScatter"]!.value = sProgress;
    ribbonMat.uniforms["uScatter"]!.value = sProgress;
    vortexMat.uniforms["uScatter"]!.value = sProgress;

    foliageMat.uniforms["uScatterDim"]!.value = scatterDim;
    ribbonMat.uniforms["uScatterDim"]!.value = scatterDim;
    vortexMat.uniforms["uScatterDim"]!.value = scatterDim * (1 - sProgress * 0.25);

    foliageMat.uniforms["uReformWave"]!.value = ripple;
    ribbonMat.uniforms["uReformWave"]!.value = ripple;
    vortexMat.uniforms["uReformWave"]!.value = ripple;

    starfieldMat.uniforms["uPhase"]!.value = state.phase;
    crystalSnowMat.uniforms["uProgress"]!.value = state.progress;
    crystalSnowMat.uniforms["uPhase"]!.value = state.phase;
    auroraMat.uniforms["uPhase"]!.value = state.phase;

    updateCameraTransform();

    // Update 5-scene showcase & sync aurora/snow modifiers
    const showcaseEffects = showcase.update(
      scatterState.showcase
        ? {
            ...scatterState.showcase,
            ambientPhase: state.phase,
            previewSeconds: Math.max(0, safeSec),
          }
        : {
            mode: "hidden",
            sceneId: "orbit",
            localSeconds: 0,
            expandProgress: 0,
            collectProgress: 0,
            ambientPhase: state.phase,
            previewSeconds: 0,
          },
      camera
    );

    // Show 5/5 collected orbiting emblems only when Christmas tree is formed
    showcase.emblemsGroup.visible =
      collectedSceneIds.size > 0 && sProgress < 0.08 && revealProgress > 0.85;

    auroraMat.uniforms["uStageDim"]!.value = showcaseEffects.auroraStageDim;
    auroraMat.uniforms["uAuroraBoost"]!.value =
      showcaseEffects.auroraBoost +
      (collectedSceneIds.size >= 5 ? 0.22 : 0) +
      ripple * 0.35;
    crystalSnowMat.uniforms["uCenterClear"]!.value =
      showcaseEffects.snowCenterClear;

    // Topper star descends toward guiding core during scatter, fading out cleanly when showcase appears
    const starReveal =
      revealProgress >= 0.9999
        ? 1
        : computeProgressiveMask(0, revealProgress, 0.9, 1.0, 0.095);

    let extraHaloBoost = 0;
    if (nowMsForEffects !== undefined) {
      extraHaloBoost += updateSparkBurst(nowMsForEffects);
      extraHaloBoost += updateCompletionPulse(nowMsForEffects);
    }

    const showcaseStarFade =
      showcaseMode === "hidden" ? 1 - sProgress * 0.35 : Math.max(0, 1 - sProgress * 1.4);
    const effectiveStarOpacity = starReveal * showcaseStarFade;
    starGroup.position.y = THREE.MathUtils.lerp(
      getStarCenterY(),
      2.75,
      sProgress
    );
    starGroup.visible = effectiveStarOpacity > 0.004;
    starCoreMat.opacity = effectiveStarOpacity;
    const baseScale = 0.97 + (state.starPulse - 0.94) * 0.6;
    const revealScale = (0.15 + 0.85 * starReveal) * (1 - sProgress * 0.32);
    starGroup.scale.setScalar(
      Math.max(0.01, baseScale * revealScale * (1 + extraHaloBoost * 0.18))
    );
    starHaloMat.uniforms["uIntensity"]!.value =
      (state.starPulse + extraHaloBoost) * effectiveStarOpacity;

    renderer.render(scene, camera);

    if (!firstFrameFired) {
      firstFrameFired = true;
      options.onFirstFrame?.();
    }
  }

  function animationLoop(nowMs: number): void {
    if (disposed) return;
    rafId = requestAnimationFrame(animationLoop);
    if (contextLost) return;

    const dtMs = prevFrameMs !== null ? nowMs - prevFrameMs : 16.67;
    prevFrameMs = nowMs;

    if (timeline.isPlaying() && autoStepDown && currentQuality !== "lite") {
      const shouldDrop = frameMonitor.recordFrame(dtMs);
      if (shouldDrop) {
        const nextTier: QualityTier =
          currentQuality === "high" ? "balanced" : "lite";
        setQuality(nextTier);
        options.onQualityChange?.(nextTier);
      }
    }

    stepOrbitAndGesture(nowMs, Math.max(0.001, dtMs / 1000));
    const currentSec = timeline.tick(nowMs);

    if (
      timeline.isPlaying() ||
      scatterDirty ||
      gestureActive ||
      wasOffsetReported ||
      sparkBurstStartMs !== null ||
      completionPulseStartMs !== null ||
      !firstFrameFired
    ) {
      renderAt(currentSec, nowMs);
    }
  }

  const onPointerDown = (e: PointerEvent): void => {
    if (!enableInteraction || interactionLocked || scatterState.scatterProgress > 0.05) {
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lastManualEndMs = null;

    if (activePointers.size === 1) {
      pointerStartPos = { x: e.clientX, y: e.clientY };
      draggedDuringGesture = false;
    } else if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      initialPinchDist = Math.hypot(
        pts[0]!.x - pts[1]!.x,
        pts[0]!.y - pts[1]!.y
      );
      initialPinchZoom = currentZoomFactor;
      targetZoomFactor = currentZoomFactor;
      gestureZoomOwnedByManual = true;
      options.onManualCameraTakeover?.("zoom");
      draggedDuringGesture = true;
    }
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (!enableInteraction || interactionLocked || scatterState.scatterProgress > 0.05) {
      return;
    }
    const prev = activePointers.get(e.pointerId);
    if (!prev) return;

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      if (
        pointerStartPos &&
        Math.hypot(
          e.clientX - pointerStartPos.x,
          e.clientY - pointerStartPos.y
        ) > 5
      ) {
        if (!draggedDuringGesture) {
          currentAzimuth += currentGestureAzimuth;
          targetAzimuth = currentAzimuth;
          currentGestureAzimuth = 0;
          targetGestureAzimuth = 0;
          currentPolar = THREE.MathUtils.clamp(
            currentPolar + currentGesturePolar,
            MIN_POLAR_RAD,
            MAX_POLAR_RAD
          );
          targetPolar = currentPolar;
          currentGesturePolar = 0;
          targetGesturePolar = 0;
          gestureOrbitOwnedByManual = true;
          options.onManualCameraTakeover?.("rotate");
        }
        draggedDuringGesture = true;
      }
      if (draggedDuringGesture) {
        targetAzimuth -= dx * 0.0065;
        targetPolar = THREE.MathUtils.clamp(
          targetPolar - dy * 0.0052,
          MIN_POLAR_RAD,
          MAX_POLAR_RAD
        );
        if (!timeline.isPlaying()) {
          currentAzimuth = targetAzimuth;
          currentPolar = targetPolar;
          wasOffsetReported = isCameraOffset();
          options.onCameraOffsetChange?.(wasOffsetReported);
          renderAt(timeline.getSeconds());
        }
      }
    } else if (
      activePointers.size === 2 &&
      initialPinchDist &&
      initialPinchDist > 10
    ) {
      const pts = [...activePointers.values()];
      const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
      const scale = initialPinchDist / Math.max(10, dist);
      targetZoomFactor = THREE.MathUtils.clamp(
        initialPinchZoom * scale,
        MIN_ZOOM_FACTOR,
        MAX_ZOOM_FACTOR
      );
      if (!timeline.isPlaying()) {
        currentZoomFactor = targetZoomFactor;
        wasOffsetReported = isCameraOffset();
        options.onCameraOffsetChange?.(wasOffsetReported);
        renderAt(timeline.getSeconds());
      }
    }
  };

  const finishPointer = (e: PointerEvent): void => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    if (activePointers.size < 2) {
      initialPinchDist = null;
    }
    if (activePointers.size === 0) {
      if (!draggedDuringGesture) {
        options.onBlankCanvasWake?.();
      } else {
        currentAzimuth =
          (((currentAzimuth + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI - Math.PI;
        targetAzimuth = currentAzimuth;
        lastManualEndMs = performance.now();
      }
      pointerStartPos = null;
    }
  };

  const onWheel = (e: WheelEvent): void => {
    if (!enableInteraction || interactionLocked || scatterState.scatterProgress > 0.05) {
      return;
    }
    e.preventDefault();
    gestureZoomOwnedByManual = true;
    options.onManualCameraTakeover?.("zoom");
    targetZoomFactor = THREE.MathUtils.clamp(
      currentZoomFactor + Math.sign(e.deltaY) * 0.08,
      MIN_ZOOM_FACTOR,
      MAX_ZOOM_FACTOR
    );
    lastManualEndMs = performance.now();
    if (!timeline.isPlaying()) {
      currentZoomFactor = targetZoomFactor;
      wasOffsetReported = isCameraOffset();
      options.onCameraOffsetChange?.(wasOffsetReported);
      renderAt(timeline.getSeconds());
    }
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (!enableInteraction || interactionLocked || scatterState.scatterProgress > 0.05) {
      return;
    }
    let handled = true;
    switch (e.key) {
      case "ArrowLeft":
        gestureOrbitOwnedByManual = true;
        targetAzimuth -= 0.14;
        break;
      case "ArrowRight":
        gestureOrbitOwnedByManual = true;
        targetAzimuth += 0.14;
        break;
      case "ArrowUp":
        gestureOrbitOwnedByManual = true;
        targetPolar = Math.max(MIN_POLAR_RAD, targetPolar - 0.08);
        break;
      case "ArrowDown":
        gestureOrbitOwnedByManual = true;
        targetPolar = Math.min(MAX_POLAR_RAD, targetPolar + 0.08);
        break;
      case "+":
      case "=":
        gestureZoomOwnedByManual = true;
        targetZoomFactor = Math.max(MIN_ZOOM_FACTOR, targetZoomFactor - 0.08);
        break;
      case "-":
      case "_":
        gestureZoomOwnedByManual = true;
        targetZoomFactor = Math.min(MAX_ZOOM_FACTOR, targetZoomFactor + 0.08);
        break;
      case "Home":
        resetView(!timeline.isPlaying());
        return;
      default:
        handled = false;
    }
    if (handled) {
      e.preventDefault();
      lastManualEndMs = performance.now();
      if (!timeline.isPlaying()) {
        currentAzimuth = targetAzimuth;
        currentPolar = targetPolar;
        currentZoomFactor = targetZoomFactor;
        wasOffsetReported = isCameraOffset();
        options.onCameraOffsetChange?.(wasOffsetReported);
        renderAt(timeline.getSeconds());
      }
    }
  };

  const onContextLost = (e: Event): void => {
    e.preventDefault();
    contextLost = true;
    options.onContextLostChange?.(true);
  };

  const onContextRestored = (): void => {
    contextLost = false;
    renderer.setClearColor(new THREE.Color(currentPreset.backgroundHex), 1);
    rebuildParticleLayers();
    resize(viewportWidth, viewportHeight);
    renderAt(timeline.getSeconds());
    options.onContextLostChange?.(false);
  };

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  if (enableInteraction) {
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", finishPointer);
    canvas.addEventListener("pointercancel", finishPointer);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("keydown", onKeyDown);
  }

  function setRevealProgress(progress: number): void {
    revealProgress = Math.min(1, Math.max(0, progress));
    syncRevealUniforms();
    if (!timeline.isPlaying()) {
      renderAt(timeline.getSeconds());
    }
  }

  function setScatterState(next: ScatterStageInput): void {
    scatterState = {
      scatterProgress: THREE.MathUtils.clamp(next.scatterProgress, 0, 1),
      reformRipple: THREE.MathUtils.clamp(next.reformRipple ?? 0, 0, 1),
      showcase: next.showcase,
    };
    scatterDirty = true;
    // When animationLoop is not running (e.g. headless tests), render synchronously; otherwise let RAF render once
    if (rafId === null && !timeline.isPlaying()) {
      renderAt(timeline.getSeconds());
    }
  }

  function setCollectedScenes(sceneIds: Iterable<ShowcaseSceneId>): void {
    collectedSceneIds = new Set(sceneIds);
    showcase.setCollectedScenes(collectedSceneIds);
    if (!timeline.isPlaying()) {
      renderAt(timeline.getSeconds());
    }
  }

  function setGestureInput(input: GestureSceneInput): void {
    const prevActive = gestureActive;
    gestureActive = input.active;

    if (!input.active) {
      if (prevActive) {
        gestureLostAtMs = performance.now();
        gestureOrbitOwnedByManual = false;
        gestureZoomOwnedByManual = false;
      }
      targetNebulaSpread = 0;
      targetWindX = 0;
      targetWindY = 0;
      return;
    }

    gestureLostAtMs = null;

    if (
      input.visualScale !== undefined &&
      !gestureZoomOwnedByManual &&
      scatterState.scatterProgress < 0.02
    ) {
      const clampedScale = THREE.MathUtils.clamp(input.visualScale, 0.64, 1.45);
      targetZoomFactor = THREE.MathUtils.clamp(
        1 / clampedScale,
        MIN_ZOOM_FACTOR,
        MAX_ZOOM_FACTOR
      );
    }

    if (!gestureOrbitOwnedByManual) {
      if (input.azimuthOffset !== undefined) {
        targetGestureAzimuth = THREE.MathUtils.clamp(
          input.azimuthOffset,
          -0.52,
          0.52
        );
      }
      if (input.polarOffset !== undefined) {
        targetGesturePolar = THREE.MathUtils.clamp(
          input.polarOffset,
          -0.24,
          0.24
        );
      }
    }

    targetWindX = THREE.MathUtils.clamp(input.windX ?? 0, -1, 1) * 0.48;
    targetWindY = THREE.MathUtils.clamp(input.windY ?? 0, -1, 1) * 0.36;
    targetNebulaSpread = THREE.MathUtils.clamp(input.nebulaSpread ?? 0, 0, 1);
  }

  function setPreset(presetId: PresetId): void {
    if (currentPreset.id === presetId) return;
    currentPreset = TREE_PRESETS[presetId];
    renderer.setClearColor(new THREE.Color(currentPreset.backgroundHex), 1);

    auroraMat.uniforms["uSkyTop"]!.value.set(currentPreset.auroraSkyTopHex);
    auroraMat.uniforms["uSkyMid"]!.value.set(currentPreset.backgroundHex);
    auroraMat.uniforms["uSkyHorizon"]!.value.set(
      currentPreset.auroraSkyHorizonHex
    );
    auroraMat.uniforms["uAuroraPrimary"]!.value.set(
      currentPreset.auroraBandPrimaryHex
    );
    auroraMat.uniforms["uAuroraSecondary"]!.value.set(
      currentPreset.auroraBandSecondaryHex
    );
    auroraMat.uniforms["uAuroraAccent"]!.value.set(
      currentPreset.auroraBandAccentHex
    );

    starCoreMat.color.set(currentPreset.starCoreHex);
    starHaloMat.uniforms["uCoreColor"]!.value.set(currentPreset.starCoreHex);
    starHaloMat.uniforms["uCoronaColor"]!.value.set(
      currentPreset.starCoronaHex
    );
    foliageMat.uniforms["uCrestColor"]!.value.set(currentPreset.starCoronaHex);
    ribbonMat.uniforms["uCrestColor"]!.value.set(currentPreset.ribbonCoreHex);
    vortexMat.uniforms["uCrestColor"]!.value.set(currentPreset.starCoronaHex);
    sparkMat.color.set(currentPreset.starCoronaHex);
    showcase.setPreset(currentPreset);

    rebuildParticleLayers();
    renderAt(timeline.getSeconds());
  }

  function setQuality(tier: QualityTier): void {
    if (currentQuality === tier) return;
    currentQuality = tier;
    frameMonitor.reset();
    rebuildParticleLayers();
    resize(viewportWidth, viewportHeight);
    renderAt(timeline.getSeconds());
  }

  function resetView(immediate = false): void {
    targetAzimuth = 0;
    targetPolar = baseFraming.polarRad;
    targetZoomFactor = 1;
    targetGestureAzimuth = 0;
    targetGesturePolar = 0;
    gestureOrbitOwnedByManual = false;
    gestureZoomOwnedByManual = false;
    lastManualEndMs = null;

    if (immediate || !timeline.isPlaying()) {
      currentAzimuth = 0;
      currentPolar = baseFraming.polarRad;
      currentZoomFactor = 1;
      currentGestureAzimuth = 0;
      currentGesturePolar = 0;
      if (wasOffsetReported) {
        wasOffsetReported = false;
        options.onCameraOffsetChange?.(false);
      }
      renderAt(timeline.getSeconds());
    }
  }

  function triggerSparkBurst(): void {
    if (!timeline.isPlaying()) {
      renderAt(timeline.getSeconds());
      return;
    }
    sparkBurstStartMs = performance.now();
  }

  function triggerCompletionPulse(): void {
    if (!timeline.isPlaying()) return;
    completionPulseStartMs = performance.now();
  }

  function start(): void {
    if (rafId === null && !disposed) {
      prevFrameMs = null;
      renderAt(timeline.getSeconds());
      rafId = requestAnimationFrame(animationLoop);
    }
  }

  function pause(): void {
    timeline.pause(performance.now());
  }

  function resume(): void {
    timeline.resume(performance.now());
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);
    if (enableInteraction) {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", finishPointer);
      canvas.removeEventListener("pointercancel", finishPointer);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKeyDown);
    }

    foliagePoints?.geometry.dispose();
    ribbonPoints?.geometry.dispose();
    vortexPoints?.geometry.dispose();
    starfieldPoints?.geometry.dispose();
    crystalSnowMesh?.geometry.dispose();
    auroraGeo.dispose();
    sparkGeo.dispose();
    starGeometry.dispose();
    haloGeo.dispose();

    auroraMat.dispose();
    foliageMat.dispose();
    ribbonMat.dispose();
    vortexMat.dispose();
    starfieldMat.dispose();
    crystalSnowMat.dispose();
    sparkMat.dispose();
    starCoreMat.dispose();
    starHaloMat.dispose();
    showcase.dispose();
    renderer.dispose();
  }

  return {
    renderAt: (sec: number) => {
      timeline.seek(sec);
      renderAt(sec);
    },
    start,
    pause,
    resume,
    isPlaying: () => timeline.isPlaying(),
    getCurrentSeconds: () => timeline.getSeconds(),
    setRevealProgress,
    getRevealProgress: () => revealProgress,
    setGestureInput,
    setScatterState,
    getScatterProgress: () => scatterState.scatterProgress,
    setCollectedScenes,
    setPreset,
    getPreset: () => currentPreset,
    setQuality,
    getQuality: () => currentQuality,
    resize,
    setInteractionLocked: (locked: boolean) => {
      interactionLocked = locked;
      if (locked) {
        activePointers.clear();
        lastManualEndMs = null;
      } else if (wasOffsetReported && !gestureActive) {
        lastManualEndMs = performance.now();
      }
    },
    resetView,
    triggerSparkBurst,
    triggerCompletionPulse,
    dispose,
  };
}
