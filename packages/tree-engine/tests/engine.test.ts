import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createScene } from "../src/renderer";
import {
  buildEqualArcLengthUTable,
  computeCameraFraming,
  computeProgressiveMask,
  coneRadiusAt,
  createFivePointStarShape,
  evaluateRibbonCenterline,
  generateFoliageGeometry,
  generateRibbonGeometry,
  generateVortexGeometry,
  getStarCenterY,
  TREE_DIMENSIONS,
} from "../src/geometry";
import {
  computeLoopState,
  FrameBudgetMonitor,
  PlaybackTimeline,
  TWO_PI,
} from "../src/timeline";
import { QUALITY_BUDGETS, TREE_PRESETS } from "../src/presets";
import { createThemePosterDataUrl } from "../src/poster";

describe("tree-engine mathematical geometry", () => {
  it("tapers cone radius smoothly with height and converges to 0 at apex", () => {
    const r0 = coneRadiusAt(0);
    const rQuarter = coneRadiusAt(0.25);
    const rHalf = coneRadiusAt(0.5);
    const rThreeQuarter = coneRadiusAt(0.75);
    const rApex = coneRadiusAt(1);

    expect(r0).toBeCloseTo(TREE_DIMENSIONS.baseRadius, 4);
    expect(rQuarter).toBeLessThan(r0);
    expect(rHalf).toBeLessThan(rQuarter);
    expect(rThreeQuarter).toBeLessThan(rHalf);
    expect(rApex).toBe(0);
  });

  it("winds spiral ribbon 4.75 turns and meets topper star center at u=1", () => {
    const start = evaluateRibbonCenterline(0, 0);
    const mid = evaluateRibbonCenterline(0.5, 0);
    const end = evaluateRibbonCenterline(1, 0);

    expect(end.theta - start.theta).toBeCloseTo(TWO_PI * 4.75, 6);
    expect(mid.theta - start.theta).toBeCloseTo(TWO_PI * 2.375, 6);

    const midRadius = Math.hypot(mid.x, mid.z);
    expect(midRadius).toBeGreaterThan(0.45 * TREE_DIMENSIONS.baseRadius);
    expect(midRadius).toBeLessThan(0.54 * TREE_DIMENSIONS.baseRadius);

    expect(Math.hypot(end.x, end.z)).toBeCloseTo(0, 6);
    expect(end.y).toBeCloseTo(getStarCenterY(), 4);
  });

  it("maintains full 4.75-turn ribbon coverage even in lite quality tier", () => {
    const uTable = buildEqualArcLengthUTable(512);
    expect(uTable[0]).toBe(0);
    expect(uTable[uTable.length - 1]).toBe(1);

    const liteGeo = generateRibbonGeometry(
      QUALITY_BUDGETS.lite.ribbonCount,
      TREE_PRESETS["douyin-rose-gold"],
      20261225
    );
    const uAttr = liteGeo.getAttribute("aRibbonU");
    let minU = Infinity;
    let maxU = -Infinity;
    for (let i = 0; i < uAttr.count; i++) {
      const val = uAttr.getX(i);
      if (val < minU) minU = val;
      if (val > maxU) maxU = val;
    }
    expect(minU).toBeLessThan(0.01);
    expect(maxU).toBeCloseTo(1, 5);
    liteGeo.dispose();
  });

  it("preserves the dark base moat [1.00R, 1.16R] while populating primary bright rings", () => {
    const R = TREE_DIMENSIONS.baseRadius;
    const vortexGeo = generateVortexGeometry(
      QUALITY_BUDGETS.lite.vortexCount,
      TREE_PRESETS["douyin-rose-gold"],
      20261225
    );
    const pos = vortexGeo.getAttribute("position");

    let inDarkGap = 0;
    let inRing1 = 0;
    let inRing2 = 0;
    let inRing3 = 0;

    for (let i = 0; i < pos.count; i++) {
      const rFactor = Math.hypot(pos.getX(i), pos.getZ(i)) / R;
      if (rFactor >= 1.0 && rFactor < TREE_DIMENSIONS.darkGapOuterFactor) {
        inDarkGap++;
      }
      if (Math.abs(rFactor - 1.3) < 0.09) inRing1++;
      if (Math.abs(rFactor - 1.58) < 0.1) inRing2++;
      if (Math.abs(rFactor - 1.88) < 0.12) inRing3++;
    }

    expect(inDarkGap).toBe(0);
    expect(inRing1).toBeGreaterThan(250);
    expect(inRing2).toBeGreaterThan(250);
    expect(inRing3).toBeGreaterThan(250);
    vortexGeo.dispose();
  });

  it("builds a 10-vertex 5-pointed topper star shape and responsive camera framing", () => {
    const shape = createFivePointStarShape();
    const pts = shape.getPoints(1);
    expect(pts.length).toBeGreaterThanOrEqual(10);

    const portraitFraming = computeCameraFraming(390, 844);
    const desktopFraming = computeCameraFraming(1440, 900);
    expect(portraitFraming.distance).toBeGreaterThan(desktopFraming.distance);
    expect(portraitFraming.polarRad).toBeCloseTo(
      Math.PI / 2 - (27 * Math.PI) / 180,
      5
    );
  });
});

describe("tree-engine seamless 10s timeline & quality monitor", () => {
  it("produces identical periodic state at t=0s and t=10s", () => {
    const s0 = computeLoopState(0);
    const s10 = computeLoopState(10);
    const s20 = computeLoopState(20);

    expect(s10.progress).toBeCloseTo(s0.progress, 10);
    expect(s10.phase).toBeCloseTo(s0.phase, 10);
    expect(s10.treeRotationY).toBeCloseTo(s0.treeRotationY, 10);
    expect(s10.vortexRotationY).toBeCloseTo(s0.vortexRotationY, 10);
    expect(s10.starPulse).toBeCloseTo(s0.starPulse, 10);
    expect(s20.phase).toBeCloseTo(s0.phase, 10);
  });

  it("resumes playback from exact paused timestamp on visibility return", () => {
    const clock = new PlaybackTimeline(0, true);
    clock.tick(1000);
    expect(clock.tick(1200)).toBeCloseTo(0.2, 5);
    clock.pause(1400);
    const pausedAt = clock.getSeconds();
    expect(pausedAt).toBeCloseTo(0.4, 5);

    // Simulate 8 seconds spent in background tab
    clock.resume(9400);
    expect(clock.tick(9400)).toBeCloseTo(0.4, 5);
    expect(clock.tick(9500)).toBeCloseTo(0.5, 5);
  });

  it("triggers quality step-down only after two consecutive slow 2s windows", () => {
    const monitor = new FrameBudgetMonitor(500, 1000, 35);
    // Warmup 500ms
    for (let i = 0; i < 15; i++) {
      expect(monitor.recordFrame(40)).toBe(false);
    }
    // Window 1 slow (P95 = 42ms > 35ms) -> not yet triggered
    let triggered = false;
    for (let i = 0; i < 26; i++) {
      if (monitor.recordFrame(42)) triggered = true;
    }
    expect(triggered).toBe(false);

    // Window 2 slow -> triggers step-down
    for (let i = 0; i < 26; i++) {
      if (monitor.recordFrame(42)) triggered = true;
    }
    expect(triggered).toBe(true);
  });

  it("generates theme-specific SVG fallback posters for all presets", () => {
    for (const id of ["douyin-rose-gold", "midnight-amber", "aurora-snow"] as const) {
      const url = createThemePosterDataUrl(id, "portrait");
      expect(url.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
    }
  });

  it("stages four-layer progressive reveal masks cleanly across P=0..1", () => {
    // At P=0, foliage, ribbon, and star masks are 0
    expect(computeProgressiveMask(0, 0, 0.12, 0.82)).toBe(0);
    expect(computeProgressiveMask(0, 0, 0.18, 0.90)).toBe(0);
    expect(computeProgressiveMask(0, 0, 0.90, 1.0)).toBe(0);

    // At P=0.18, ground vortex is fully revealed while topper star is still unlit
    expect(computeProgressiveMask(1, 0.18, 0.0, 0.18, 0.045)).toBeCloseTo(1, 5);
    expect(computeProgressiveMask(0, 0.18, 0.90, 1.0, 0.095)).toBe(0);

    // At P=0.50, lower half of foliage & ribbon are visible while upper apex & star remain 0
    expect(computeProgressiveMask(0.2, 0.50, 0.12, 0.82, 0.055)).toBeCloseTo(1, 5);
    expect(computeProgressiveMask(0.95, 0.50, 0.12, 0.82, 0.055)).toBe(0);
    expect(computeProgressiveMask(0.2, 0.50, 0.18, 0.90, 0.04)).toBeCloseTo(1, 5);
    expect(computeProgressiveMask(0.95, 0.50, 0.18, 0.90, 0.04)).toBe(0);

    // At P=1.0, every layer reaches exact 1.0 with zero residual edge shift
    expect(computeProgressiveMask(1, 1.0, 0.12, 0.82, 0.055)).toBe(1);
    expect(computeProgressiveMask(1, 1.0, 0.18, 0.90, 0.04)).toBe(1);
    expect(computeProgressiveMask(0, 1.0, 0.90, 1.0, 0.095)).toBe(1);

    // Verify geometry attributes exist for progressive reveal
    const foliage = generateFoliageGeometry(200, TREE_PRESETS["douyin-rose-gold"], 1);
    const ribbon = generateRibbonGeometry(200, TREE_PRESETS["douyin-rose-gold"], 1);
    const vortex = generateVortexGeometry(200, TREE_PRESETS["douyin-rose-gold"], 1);
    expect(foliage.getAttribute("aHeightU").count).toBe(200);
    expect(ribbon.getAttribute("aRibbonArc").count).toBe(200);
    expect(vortex.getAttribute("aRingOrder").count).toBe(200);
    foliage.dispose();
    ribbon.dispose();
    vortex.dispose();
  });

  it("initializes createScene cleanly and supports paused resize, revealProgress, and preset switching without TDZ errors", () => {
    let renderCalls = 0;
    let firstFrameNotified = false;
    const fakeCanvas = {
      clientWidth: 800,
      clientHeight: 600,
      addEventListener: () => {},
      removeEventListener: () => {},
      hasPointerCapture: () => false,
      setPointerCapture: () => {},
      releasePointerCapture: () => {},
    } as unknown as HTMLCanvasElement;

    const scene = createScene(fakeCanvas, {
      quality: "lite",
      autoPlay: false,
      enableInteraction: true,
      initialRevealProgress: 0.06,
      onFirstFrame: () => {
        firstFrameNotified = true;
      },
      rendererAdapter: {
        outputColorSpace: THREE.SRGBColorSpace,
        setClearColor: () => {},
        setPixelRatio: () => {},
        setSize: () => {},
        render: () => {
          renderCalls += 1;
        },
        dispose: () => {},
      },
    });

    expect(scene.getRevealProgress()).toBeCloseTo(0.06, 5);
    scene.renderAt(0);
    expect(firstFrameNotified).toBe(true);
    expect(renderCalls).toBe(1);

    // Paused resize must immediately re-render so canvas is never left blank
    scene.resize(390, 844, 2);
    expect(renderCalls).toBe(2);

    // Paused setRevealProgress must re-render immediately
    scene.setRevealProgress(0.55);
    expect(scene.getRevealProgress()).toBeCloseTo(0.55, 5);
    expect(renderCalls).toBe(3);

    scene.setPreset("aurora-snow");
    expect(scene.getPreset().id).toBe("aurora-snow");
    scene.dispose();
  });
});
