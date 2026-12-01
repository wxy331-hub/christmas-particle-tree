import { describe, expect, it } from "vitest";
import {
  analyzeHandLandmarks,
  HandGestureStateMachine,
  Landmark2D,
} from "../src/gestureMath";

function makeSyntheticHand(opts: {
  tipDistanceFactor: number;
  pinchDistanceFactor?: number;
  centerX?: number;
  centerY?: number;
  frameW?: number;
  frameH?: number;
}): { landmarks: Landmark2D[]; w: number; h: number } {
  const w = opts.frameW ?? 640;
  const h = opts.frameH ?? 480;
  const cx = opts.centerX ?? 0.5;
  const cy = opts.centerY ?? 0.65;
  const palmPx = 80;

  const landmarks: Landmark2D[] = Array.from({ length: 21 }, () => ({
    x: cx,
    y: cy,
  }));

  // Wrist (0), indexMcp (5), middleMcp (9), pinkyMcp (17) -> palmScalePx = 80
  landmarks[0] = { x: cx, y: cy };
  landmarks[5] = { x: cx - 40 / w, y: cy - 60 / h };
  landmarks[9] = { x: cx, y: cy - palmPx / h };
  landmarks[17] = { x: cx + 40 / w, y: cy - 60 / h };

  // Tips (8, 12, 16, 20)
  const tipDist = palmPx * opts.tipDistanceFactor;
  landmarks[8] = { x: cx - 30 / w, y: cy - tipDist / h };
  landmarks[12] = { x: cx, y: cy - tipDist / h };
  landmarks[16] = { x: cx + 20 / w, y: cy - tipDist / h };
  landmarks[20] = { x: cx + 40 / w, y: cy - tipDist / h };

  // Thumb tip (4) placed relative to index tip (8)
  const pinchDist = palmPx * (opts.pinchDistanceFactor ?? 0.75);
  landmarks[4] = {
    x: landmarks[8]!.x + pinchDist / w,
    y: landmarks[8]!.y,
  };

  return { landmarks, w, h };
}

describe("hand gesture biomechanics & hysteresis state machine", () => {
  it("computes identical palm openness across landscape and portrait aspect ratios", () => {
    const land = makeSyntheticHand({
      tipDistanceFactor: 1.9,
      frameW: 640,
      frameH: 480,
    });
    const port = makeSyntheticHand({
      tipDistanceFactor: 1.9,
      frameW: 480,
      frameH: 640,
    });

    const mLand = analyzeHandLandmarks(land.landmarks, land.w, land.h);
    const mPort = analyzeHandLandmarks(port.landmarks, port.w, port.h);

    expect(mLand.valid).toBe(true);
    expect(mPort.valid).toBe(true);
    expect(mLand.openness).toBeCloseTo(mPort.openness, 5);
    expect(mLand.openness).toBeGreaterThan(0.95);
  });

  it("maps fist grab to shrink scale and open palm to enlarged scale + 100% snap", () => {
    const sm = new HandGestureStateMachine();

    const fist = makeSyntheticHand({
      tipDistanceFactor: 0.92,
      pinchDistanceFactor: 0.4,
    });
    const fFrame = sm.update(
      analyzeHandLandmarks(fist.landmarks, fist.w, fist.h),
      100
    );
    expect(fFrame.posture).toBe("fist");
    expect(fFrame.visualScale).toBeCloseTo(0.64, 2);
    expect(fFrame.palmFollowProgress).toBeCloseTo(0.06, 2);
    expect(fFrame.growthVelocityPerSec).toBe(0);

    // Feed open palm frames until smoothed openness >= 0.72 -> snaps to exact 1.0
    const open = makeSyntheticHand({
      tipDistanceFactor: 1.95,
      pinchDistanceFactor: 0.85,
    });
    let oFrame = fFrame;
    for (let i = 1; i <= 10; i++) {
      oFrame = sm.update(
        analyzeHandLandmarks(open.landmarks, open.w, open.h),
        100 + i * 50
      );
    }
    expect(oFrame.posture).toBe("open");
    expect(oFrame.visualScale).toBeGreaterThan(1.32);
    expect(oFrame.palmFollowProgress).toBe(1.0);
    expect(oFrame.growthVelocityPerSec).toBeGreaterThan(0.2);
  });

  it("requires full release + cooldown on thumb-index pinch and prevents fist misfire", () => {
    const sm = new HandGestureStateMachine();

    // 1. Fist with close thumb/index must NOT fire pinch because middle/ring are curled
    const fistClose = makeSyntheticHand({
      tipDistanceFactor: 0.95,
      pinchDistanceFactor: 0.15,
    });
    expect(
      sm.update(
        analyzeHandLandmarks(fistClose.landmarks, fistClose.w, fistClose.h),
        0
      ).pinchTriggered
    ).toBe(false);
    expect(
      sm.update(
        analyzeHandLandmarks(fistClose.landmarks, fistClose.w, fistClose.h),
        200
      ).pinchTriggered
    ).toBe(false);

    // 2. Arm with open hand, then pinch with middle/ring extended for >=120ms -> fires ONCE
    const openHand = makeSyntheticHand({
      tipDistanceFactor: 1.85,
      pinchDistanceFactor: 0.65,
    });
    sm.update(
      analyzeHandLandmarks(openHand.landmarks, openHand.w, openHand.h),
      300
    );

    const pinchHand = makeSyntheticHand({
      tipDistanceFactor: 1.8,
      pinchDistanceFactor: 0.18,
    });
    expect(
      sm.update(
        analyzeHandLandmarks(pinchHand.landmarks, pinchHand.w, pinchHand.h),
        350
      ).pinchTriggered
    ).toBe(false);
    expect(
      sm.update(
        analyzeHandLandmarks(pinchHand.landmarks, pinchHand.w, pinchHand.h),
        490
      ).pinchTriggered
    ).toBe(true);

    // 3. Holding pinch past 1.8s cooldown without releasing must NOT re-fire
    expect(
      sm.update(
        analyzeHandLandmarks(pinchHand.landmarks, pinchHand.w, pinchHand.h),
        2500
      ).pinchTriggered
    ).toBe(false);

    // 4. Releasing thumb-index (>= 0.42) re-arms, then pinching again fires cleanly
    sm.update(
      analyzeHandLandmarks(openHand.landmarks, openHand.w, openHand.h),
      2600
    );
    sm.update(
      analyzeHandLandmarks(pinchHand.landmarks, pinchHand.w, pinchHand.h),
      2650
    );
    expect(
      sm.update(
        analyzeHandLandmarks(pinchHand.landmarks, pinchHand.w, pinchHand.h),
        2800
      ).pinchTriggered
    ).toBe(true);
  });
});
