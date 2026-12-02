import * as THREE from "three";
import {
  PresetId,
  QualityTier,
  QUALITY_BUDGETS,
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
  generateFoliageGeometry,
  generateRibbonGeometry,
  generateSnowAndStarsGeometry,
  generateVortexGeometry,
  getStarCenterY,
  TREE_DIMENSIONS,
} from "./geometry";
import {
  createFoliageMaterial,
  createRibbonMaterial,
  createSnowMaterial,
  createStarHaloMaterial,
  createVortexMaterial,
} from "./materials";

export interface GestureSceneInput {
  active: boolean;
  /** Visual scale factor: >1 enlarges tree (zooms closer), <1 shrinks tree */
  visualScale?: number;
  /** Subtle radial nebula expansion in [0, 1] when palm opens fully */
  nebulaSpread?: number;
  /** Additive horizontal orbit offset in radians from palm X */
  azimuthOffset?: number;
  /** Additive polar pitch offset in radians from palm Y */
  polarOffset?: number;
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
  scene.fog = new THREE.FogExp2(currentPreset.backgroundHex, 0.022);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.2, 85);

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
  const snowMat = createSnowMaterial(effectiveDpr);

  function syncRevealUniforms(): void {
    foliageMat.uniforms["uReveal"]!.value = revealProgress;
    ribbonMat.uniforms["uReveal"]!.value = revealProgress;
    vortexMat.uniforms["uReveal"]!.value = revealProgress;
    snowMat.uniforms["uReveal"]!.value = revealProgress;
  }
  syncRevealUniforms();

  let foliagePoints: THREE.Points | null = null;
  let ribbonPoints: THREE.Points | null = null;
  let vortexPoints: THREE.Points | null = null;
  let snowPoints: THREE.Points | null = null;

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
    if (snowPoints) {
      scene.remove(snowPoints);
      snowPoints.geometry.dispose();
    }

    foliagePoints = new THREE.Points(
      generateFoliageGeometry(budget.foliageCount, currentPreset, seed),
      foliageMat
    );
    ribbonPoints = new THREE.Points(
      generateRibbonGeometry(budget.ribbonCount, currentPreset, seed),
      ribbonMat
    );
    vortexPoints = new THREE.Points(
      generateVortexGeometry(budget.vortexCount, currentPreset, seed),
      vortexMat
    );
    snowPoints = new THREE.Points(
      generateSnowAndStarsGeometry(
        budget.snowCount,
        budget.starfieldCount,
        currentPreset,
        seed
      ),
      snowMat
    );

    treeGroup.add(foliagePoints);
    treeGroup.add(ribbonPoints);
    vortexGroup.add(vortexPoints);
    scene.add(snowPoints);
    syncRevealUniforms();
  }

  rebuildParticleLayers();

  // Viewport, Manual Camera & Additive Gesture State (decoupled per UX review #9)
  let viewportWidth = canvas.clientWidth || 1280;
  let viewportHeight = canvas.clientHeight || 720;
  let baseFraming = computeCameraFraming(viewportWidth, viewportHeight, 38);

  let currentAzimuth = 0;
  let targetAzimuth = 0;
  let currentPolar = baseFraming.polarRad;
  let targetPolar = baseFraming.polarRad;
  let currentZoomFactor = 1;
  let targetZoomFactor = 1;

  // Additive gesture offsets (so losing hand only clears gesture offset without wiping manual angle!)
  let gestureActive = false;
  let gestureOrbitOwnedByManual = false;
  let gestureZoomOwnedByManual = false;
  let currentGestureAzimuth = 0;
  let targetGestureAzimuth = 0;
  let currentGesturePolar = 0;
  let targetGesturePolar = 0;
  let currentNebulaSpread = 0;
  let targetNebulaSpread = 0;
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
    const dist = baseFraming.distance * currentZoomFactor;
    const finalAzimuth = currentAzimuth + currentGestureAzimuth;
    const finalPolar = THREE.MathUtils.clamp(
      currentPolar + currentGesturePolar,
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
    starGroup.quaternion.copy(camera.quaternion);
  }

  function stepOrbitAndGesture(nowMs: number, dtSec: number): void {
    if (!enableInteraction && !gestureActive && currentNebulaSpread < 0.001) {
      return;
    }

    // Manual auto-return after 2.2s idle ONLY when gesture is not actively steering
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

    // Gesture lost auto-decay after 2.2s clears only gesture offsets
    if (
      !gestureActive &&
      gestureLostAtMs !== null &&
      nowMs - gestureLostAtMs >= AUTO_RETURN_DELAY_MS
    ) {
      targetGestureAzimuth = 0;
      targetGesturePolar = 0;
      targetNebulaSpread = 0;
    }

    const damping = 1 - Math.exp(-Math.min(0.1, dtSec) * 9.0);
    currentAzimuth += (targetAzimuth - currentAzimuth) * damping;
    currentPolar += (targetPolar - currentPolar) * damping;
    currentZoomFactor += (targetZoomFactor - currentZoomFactor) * damping;
    currentGestureAzimuth +=
      (targetGestureAzimuth - currentGestureAzimuth) * damping;
    currentGesturePolar += (targetGesturePolar - currentGesturePolar) * damping;
    currentNebulaSpread += (targetNebulaSpread - currentNebulaSpread) * damping;

    foliageMat.uniforms["uNebulaSpread"]!.value = currentNebulaSpread;
    ribbonMat.uniforms["uNebulaSpread"]!.value = currentNebulaSpread;
    vortexMat.uniforms["uNebulaSpread"]!.value = currentNebulaSpread;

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

    camera.aspect = viewportWidth / viewportHeight;
    baseFraming = computeCameraFraming(viewportWidth, viewportHeight, 38);
    camera.fov = baseFraming.fovDeg;
    camera.updateProjectionMatrix();

    if (!wasOffsetReported) {
      currentPolar = baseFraming.polarRad;
      targetPolar = baseFraming.polarRad;
    }

    const scaleFactor = Math.max(0.75, Math.min(1.35, viewportHeight / 820));
    foliageMat.uniforms["uPixelRatio"]!.value = effectiveDpr;
    ribbonMat.uniforms["uPixelRatio"]!.value = effectiveDpr;
    vortexMat.uniforms["uPixelRatio"]!.value = effectiveDpr;
    snowMat.uniforms["uPixelRatio"]!.value = effectiveDpr;

    foliageMat.uniforms["uScaleFactor"]!.value = scaleFactor;
    ribbonMat.uniforms["uScaleFactor"]!.value = scaleFactor;
    vortexMat.uniforms["uScaleFactor"]!.value = scaleFactor;
    snowMat.uniforms["uScaleFactor"]!.value = scaleFactor;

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

  function renderAt(seconds: number, nowMsForEffects?: number): void {
    if (contextLost || disposed) return;

    const state = computeLoopState(seconds);
    treeGroup.rotation.y = state.treeRotationY;
    vortexGroup.rotation.y = state.vortexRotationY;

    foliageMat.uniforms["uPhase"]!.value = state.phase;
    ribbonMat.uniforms["uPhase"]!.value = state.phase;
    vortexMat.uniforms["uPhase"]!.value = state.phase;
    snowMat.uniforms["uProgress"]!.value = state.progress;
    snowMat.uniforms["uPhase"]!.value = state.phase;

    // Stage 4 [0.90, 1.00]: topper star and corona share threshold so no glow floats early
    const starReveal =
      revealProgress >= 0.9999
        ? 1
        : computeProgressiveMask(0, revealProgress, 0.9, 1.0, 0.095);

    let extraHaloBoost = 0;
    if (nowMsForEffects !== undefined) {
      extraHaloBoost += updateSparkBurst(nowMsForEffects);
      extraHaloBoost += updateCompletionPulse(nowMsForEffects);
    }

    starGroup.visible = starReveal > 0.002;
    starCoreMat.opacity = starReveal;
    const baseScale = 0.97 + (state.starPulse - 0.94) * 0.6;
    const revealScale = 0.15 + 0.85 * starReveal;
    starGroup.scale.setScalar(
      baseScale * revealScale * (1 + extraHaloBoost * 0.18)
    );
    starHaloMat.uniforms["uIntensity"]!.value =
      (state.starPulse + extraHaloBoost) * starReveal;

    updateCameraTransform();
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
    if (!enableInteraction || interactionLocked) return;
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
    if (!enableInteraction || interactionLocked) return;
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
          // Absorb current gesture offset into manual base cleanly on takeover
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
    if (!enableInteraction || interactionLocked) return;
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
    if (!enableInteraction || interactionLocked) return;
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

  function setGestureInput(input: GestureSceneInput): void {
    const prevActive = gestureActive;
    gestureActive = input.active;

    if (!input.active) {
      if (prevActive) {
        gestureLostAtMs = performance.now();
        // Hand leaving and re-entering releases manual lock next time hand enters
        gestureOrbitOwnedByManual = false;
        gestureZoomOwnedByManual = false;
      }
      targetNebulaSpread = 0;
      return;
    }

    gestureLostAtMs = null;

    if (input.visualScale !== undefined && !gestureZoomOwnedByManual) {
      // Larger visualScale => smaller camera distance factor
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

    targetNebulaSpread = THREE.MathUtils.clamp(input.nebulaSpread ?? 0, 0, 1);
  }

  function setPreset(presetId: PresetId): void {
    if (currentPreset.id === presetId) return;
    currentPreset = TREE_PRESETS[presetId];
    renderer.setClearColor(new THREE.Color(currentPreset.backgroundHex), 1);
    scene.fog = new THREE.FogExp2(currentPreset.backgroundHex, 0.022);
    starCoreMat.color.set(currentPreset.starCoreHex);
    starHaloMat.uniforms["uCoreColor"]!.value.set(currentPreset.starCoreHex);
    starHaloMat.uniforms["uCoronaColor"]!.value.set(
      currentPreset.starCoronaHex
    );
    foliageMat.uniforms["uCrestColor"]!.value.set(currentPreset.starCoronaHex);
    ribbonMat.uniforms["uCrestColor"]!.value.set(currentPreset.ribbonCoreHex);
    vortexMat.uniforms["uCrestColor"]!.value.set(currentPreset.starCoronaHex);
    sparkMat.color.set(currentPreset.starCoronaHex);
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
    snowPoints?.geometry.dispose();
    sparkGeo.dispose();
    starGeometry.dispose();
    haloGeo.dispose();

    foliageMat.dispose();
    ribbonMat.dispose();
    vortexMat.dispose();
    snowMat.dispose();
    sparkMat.dispose();
    starCoreMat.dispose();
    starHaloMat.dispose();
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
