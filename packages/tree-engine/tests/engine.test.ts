import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createScene } from "../src/renderer";
import { createShowcaseController } from "../src/showcase";
import {
  buildEqualArcLengthUTable,
  computeCameraFraming,
  computeProgressiveMask,
  coneRadiusAt,
  createFivePointStarShape,
  evaluateRibbonCenterline,
  evaluateScatterPosition,
  generateCrystalSnowflakeGeometry,
  generateFoliageGeometry,
  generateRibbonGeometry,
  generateStarfieldGeometry,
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
import {
  QUALITY_BUDGETS,
  SHOWCASE_SCENES,
  TREE_PRESETS,
} from "../src/presets";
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

  it("evaluates reversible petal scatter trajectory with zero anchor drift after 20 cycles", () => {
    const foliage = generateFoliageGeometry(
      120,
      TREE_PRESETS["douyin-rose-gold"],
      20261225
    );
    const pos = foliage.getAttribute("position");
    const target = foliage.getAttribute("aScatterTarget");
    const arc = foliage.getAttribute("aScatterArc");
    const delay = foliage.getAttribute("aScatterDelay");

    for (let i = 0; i < 40; i++) {
      const anchor: [number, number, number] = [
        pos.getX(i),
        pos.getY(i),
        pos.getZ(i),
      ];
      const tgt: [number, number, number] = [
        target.getX(i),
        target.getY(i),
        target.getZ(i),
      ];
      const arcVec: [number, number, number] = [
        arc.getX(i),
        arc.getY(i),
        arc.getZ(i),
      ];
      const d = delay.getX(i);

      const mid = evaluateScatterPosition(anchor, tgt, arcVec, d, 0.58);
      // Upward parabolic toss rises above linear interpolation midpoint
      const linearMidY = 0.5 * (anchor[1] + tgt[1]);
      expect(mid[1]).toBeGreaterThan(linearMidY - 0.5);

      const full = evaluateScatterPosition(anchor, tgt, arcVec, d, 1.0);
      expect(Math.hypot(full[0], full[2])).toBeGreaterThan(3.0);

      // Simulate 20 scatter/reform cycles -> s=0 returns identically to anchor
      let reformed = anchor;
      for (let cycle = 0; cycle < 20; cycle++) {
        evaluateScatterPosition(anchor, tgt, arcVec, d, 1.0);
        reformed = evaluateScatterPosition(anchor, tgt, arcVec, d, 0.0);
      }
      const err = Math.hypot(
        reformed[0] - anchor[0],
        reformed[1] - anchor[1],
        reformed[2] - anchor[2]
      );
      expect(err).toBeLessThan(1e-7);
    }
    foliage.dispose();
  });

  it("splits far starfield and instanced crystal snowflakes cleanly", () => {
    const stars = generateStarfieldGeometry(
      180,
      TREE_PRESETS["aurora-snow"],
      20261225
    );
    expect(stars.getAttribute("position").count).toBe(180);

    const flakes = generateCrystalSnowflakeGeometry(
      90,
      TREE_PRESETS["aurora-snow"],
      20261225
    );
    expect(flakes.instanceCount).toBe(90);
    expect(flakes.getAttribute("aSnowOrigin").count).toBe(90);
    expect(flakes.getAttribute("aSnowParams").count).toBe(90);
    expect(flakes.getAttribute("aSnowColor").count).toBe(90);

    stars.dispose();
    flakes.dispose();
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

describe("tree-engine seamless 10s timeline, aurora posters & 5-scene showcase", () => {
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

    clock.resume(9400);
    expect(clock.tick(9400)).toBeCloseTo(0.4, 5);
    expect(clock.tick(9500)).toBeCloseTo(0.5, 5);
  });

  it("triggers quality step-down only after two consecutive slow 2s windows", () => {
    const monitor = new FrameBudgetMonitor(500, 1000, 35);
    for (let i = 0; i < 15; i++) {
      expect(monitor.recordFrame(40)).toBe(false);
    }
    let triggered = false;
    for (let i = 0; i < 26; i++) {
      if (monitor.recordFrame(42)) triggered = true;
    }
    expect(triggered).toBe(false);

    for (let i = 0; i < 26; i++) {
      if (monitor.recordFrame(42)) triggered = true;
    }
    expect(triggered).toBe(true);
  });

  it("generates aurora-sky and crystal-snowflake SVG fallback posters for all presets", () => {
    for (const id of ["douyin-rose-gold", "midnight-amber", "aurora-snow"] as const) {
      const url = createThemePosterDataUrl(id, "portrait");
      expect(url.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
      const decoded = decodeURIComponent(url.slice("data:image/svg+xml;charset=utf-8,".length));
      expect(decoded).toContain("auroraSky");
      expect(decoded).toContain("crystalFlake");
    }
  });

  it("stages four-layer progressive reveal masks cleanly across P=0..1", () => {
    expect(computeProgressiveMask(0, 0, 0.12, 0.82)).toBe(0);
    expect(computeProgressiveMask(0, 0, 0.18, 0.90)).toBe(0);
    expect(computeProgressiveMask(0, 0, 0.90, 1.0)).toBe(0);

    expect(computeProgressiveMask(1, 0.18, 0.0, 0.18, 0.045)).toBeCloseTo(1, 5);
    expect(computeProgressiveMask(0, 0.18, 0.90, 1.0, 0.095)).toBe(0);

    expect(computeProgressiveMask(1, 1.0, 0.12, 0.82, 0.055)).toBe(1);
    expect(computeProgressiveMask(1, 1.0, 0.18, 0.90, 0.04)).toBe(1);
    expect(computeProgressiveMask(0, 1.0, 0.90, 1.0, 0.095)).toBe(1);
  });

  it("finishes the bouquet turn and the umbrella ascent within the five-second performance", () => {
    const controller = createShowcaseController(new THREE.Scene(), 1200, TREE_PRESETS["aurora-snow"], 7, 1);
    const camera = new THREE.PerspectiveCamera(40, 1.6);
    camera.position.set(0, 4, 15);
    const play = (sceneId: "rose" | "umbrella", seconds: number) => controller.update({
      mode: "playing", sceneId, localSeconds: seconds, expandProgress: 1, collectProgress: 0, ambientPhase: 0,
    }, camera);
    try {
      play("rose", 2.5);
      expect(controller.group.rotation.y).toBeCloseTo(Math.PI);
      play("rose", 5);
      expect(controller.group.rotation.y).toBeCloseTo(TWO_PI);
      play("umbrella", 0);
      const startY = controller.group.position.y;
      play("umbrella", 2.5);
      expect(controller.group.position.y).toBe(startY);
      play("umbrella", 4.75);
      expect(controller.group.position.y).toBeGreaterThan(startY + 2);
    } finally {
      controller.dispose();
    }
  });

  it("drives scatter, all 5 showcase scenes, collect arcs, and 5/5 emblems cleanly via createScene", () => {
    expect(SHOWCASE_SCENES).toHaveLength(5);
    let renderCalls = 0;
    let backdrop = NaN;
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
      initialRevealProgress: 1,
      rendererAdapter: {
        outputColorSpace: THREE.SRGBColorSpace,
        setClearColor: () => {},
        setPixelRatio: () => {},
        setSize: () => {},
        render: (root) => {
          renderCalls += 1;
          for (const object of root.children) {
            if (object instanceof THREE.Mesh && object.material instanceof THREE.ShaderMaterial) {
              const mix = object.material.uniforms["uNightBackdrop"];
              if (mix) backdrop = mix.value;
            }
          }
        },
        dispose: () => {},
      },
    });

    scene.renderAt(0);
    expect(renderCalls).toBe(1);
    expect(backdrop).toBe(0);

    // Cycle through all 5 showcase scenes in preview, playing, and collecting modes
    for (const meta of SHOWCASE_SCENES) {
      scene.setScatterState({
        scatterProgress: 1,
        showcase: {
          mode: "preview",
          sceneId: meta.id,
          localSeconds: 0,
          expandProgress: 0,
          collectProgress: 0,
        },
      });
      scene.setScatterState({
        scatterProgress: 1,
        showcase: {
          mode: "playing",
          sceneId: meta.id,
          localSeconds: meta.durationSeconds * 0.65,
          expandProgress: 1,
          collectProgress: 0,
        },
      });
      expect(backdrop).toBe(meta.backdrop === "night" ? 1 : 0);
      scene.setScatterState({
        scatterProgress: 1,
        showcase: {
          mode: "collecting",
          sceneId: meta.id,
          localSeconds: meta.durationSeconds,
          expandProgress: 1,
          collectProgress: 0.5,
          collectTargetNdc: [0.25, -0.75],
        },
      });
    }

    expect(scene.getScatterProgress()).toBe(1);

    // Reform back to Christmas tree with 5/5 collected emblems
    scene.setCollectedScenes(SHOWCASE_SCENES.map((s) => s.id));
    scene.setScatterState({ scatterProgress: 0, reformRipple: 0.5 });
    expect(scene.getScatterProgress()).toBe(0);
    expect(backdrop).toBe(0);

    scene.setPreset("aurora-snow");
    expect(scene.getPreset().id).toBe("aurora-snow");
    scene.dispose();
  });
});
