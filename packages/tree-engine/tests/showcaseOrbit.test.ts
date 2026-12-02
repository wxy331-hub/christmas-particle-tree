import * as THREE from "three";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TREE_PRESETS } from "../src/presets";
import { createShowcaseController, type ShowcaseController, type ShowcaseRenderParams } from "../src/showcase";

describe("orbital station playback", () => {
  const camera = new THREE.PerspectiveCamera(40, 1.6, 0.1, 100);
  camera.position.set(0, 4, 15);
  let controller: ShowcaseController;
  let stage: THREE.ShaderMaterial;

  beforeEach(() => {
    controller = createShowcaseController(new THREE.Scene(), 5200, TREE_PRESETS["aurora-snow"], 19, 1);
    const points = controller.group.children.find(
      child => child instanceof THREE.Points && child.material.uniforms?.uStationBuild
    ) as THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
    stage = points.material;
  });
  afterEach(() => controller.dispose());

  function update(mode: ShowcaseRenderParams["mode"], localSeconds: number, reducedMotion = false) {
    controller.update({
      mode, sceneId: "orbit", localSeconds, reducedMotion, ambientPhase: 0,
      expandProgress: 1, collectProgress: mode === "collecting" ? 0.35 : 0,
    }, camera);
    return stage.uniforms["uStationBuild"]!.value as number;
  }

  it("previews the complete station and keeps all seven modules visible with reduced motion", () => {
    expect(update("preview", 0)).toBe(7);
    expect(update("playing", 0, true)).toBe(7);
  });

  it("reveals successive modules before firing the beam, with tracks and orbital symbols following the particle clock", () => {
    let sharedLayers = 0;
    controller.group.traverse(child => {
      if (!(child instanceof THREE.Points || child instanceof THREE.LineSegments)) return;
      const section = child.geometry.getAttribute("aSection");
      if (!section) return;
      const indices = [...new Set(section.array)].sort();
      expect(indices).toEqual(child instanceof THREE.Points ? [0, 1, 2, 3, 5, 6] : [0, 1, 2, 3, 4, 5, 6]);
      expect(child.material.uniforms.uStationBuild).toBe(stage.uniforms["uStationBuild"]);
      sharedLayers++;
    });
    expect(sharedLayers).toBe(2);

    for (const [time, started] of [[0, 1], [0.17, 2], [0.75, 4]] as const) {
      const reveal = update("playing", time);
      expect(reveal).toBeGreaterThan(started - 1);
      expect(reveal).toBeLessThan(started);
      expect(stage.uniforms["uOrbitBeam"]!.value).toBe(0);
    }
    expect(update("playing", 1.75)).toBe(7);
    expect(stage.uniforms["uOrbitBeam"]!.value).toBe(0);
    expect(update("playing", 3.92)).toBe(7);
    expect(stage.uniforms["uOrbitBeam"]!.value).toBeCloseTo(1);
    expect(update("collecting", 5)).toBe(7);
    expect(stage.uniforms["uOrbitBeam"]!.value).toBe(0);
  });
});
