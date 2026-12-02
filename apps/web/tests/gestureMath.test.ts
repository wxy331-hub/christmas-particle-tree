import { describe, expect, it } from "vitest";
import {
  analyzeHandLandmarks,
  HandGestureStateMachine,
  Landmark2D,
  ShowcaseGestureRecognizer,
  SmoothedGestureFrame,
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

  landmarks[0] = { x: cx, y: cy };
  landmarks[5] = { x: cx - 40 / w, y: cy - 60 / h };
  landmarks[9] = { x: cx, y: cy - palmPx / h };
  landmarks[17] = { x: cx + 40 / w, y: cy - 60 / h };

  const tipDist = palmPx * opts.tipDistanceFactor;
  landmarks[8] = { x: cx - 30 / w, y: cy - tipDist / h };
  landmarks[12] = { x: cx, y: cy - tipDist / h };
  landmarks[16] = { x: cx + 20 / w, y: cy - tipDist / h };
  landmarks[20] = { x: cx + 40 / w, y: cy - tipDist / h };

  const pinchDist = palmPx * (opts.pinchDistanceFactor ?? 0.75);
  landmarks[4] = {
    x: landmarks[8]!.x + pinchDist / w,
    y: landmarks[8]!.y,
  };

  return { landmarks, w, h };
}

function makeFrame(
  openness: number,
  screenX = 0.5,
  screenY = 0.5,
  handedness = "Right"
): SmoothedGestureFrame {
  return {
    hasHand: true,
    posture: openness <= 0.28 ? "fist" : openness >= 0.74 ? "open" : "neutral",
    openness,
    screenX,
    screenY,
    mirroredX: (screenX - 0.5) * 2,
    normalizedY: (screenY - 0.5) * 2,
    visualScale: 1,
    nebulaSpread: 0,
    palmFollowProgress: 1,
    growthVelocityPerSec: 0,
    azimuthOffset: 0,
    polarOffset: 0,
    pinchTriggered: false,
    handedness,
  };
}

describe("hand gesture biomechanics & ShowcaseGestureRecognizer", () => {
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

  it("maps fist grab and open palm accurately in HandGestureStateMachine", () => {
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
    expect(fFrame.palmFollowProgress).toBeCloseTo(0.06, 2);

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
    expect(oFrame.palmFollowProgress).toBe(1.0);
  });

  it("consumes first open palm on scatter and never auto-plays until slight-close + re-open", () => {
    const rec = new ShowcaseGestureRecognizer();

    // Holding open palm for 5s: triggers 1 scatter in TREE, 0 plays in SELECT
    expect(rec.evaluate(makeFrame(0.88), "TREE", 0).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.88), "TREE", 220).intent).toBe("scatter");

    rec.notifyEnteredSelectFromScatter();
    for (let ms = 300; ms <= 5000; ms += 100) {
      const res = rec.evaluate(makeFrame(0.88), "SELECT", ms);
      expect(res.intent).toBe("none");
      expect(res.playArmed).toBe(false);
    }

    // Slight finger close [0.36..0.64] steady 180ms arms playback, then re-open >=0.76 for 220ms plays!
    expect(rec.evaluate(makeFrame(0.50), "SELECT", 5100).playArmed).toBe(false);
    expect(rec.evaluate(makeFrame(0.50), "SELECT", 5300).playArmed).toBe(true);
    expect(rec.evaluate(makeFrame(0.86), "SELECT", 5360).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.86), "SELECT", 5600).intent).toBe(
      "expand-play"
    );
  });

  it("switches exactly 1 item on outward wave and blocks reverse bounce via return-to-center lock", () => {
    const rec = new ShowcaseGestureRecognizer();

    // Steady in center [0.50], then wave left to 0.24 within 260ms -> wave-next ONCE
    rec.evaluate(makeFrame(0.85, 0.50), "SELECT", 1000);
    rec.evaluate(makeFrame(0.85, 0.42), "SELECT", 1120);
    const waveRes = rec.evaluate(makeFrame(0.85, 0.26), "SELECT", 1260);
    expect(waveRes.intent).toBe("wave-next");
    expect(waveRes.inReturnCenterLock).toBe(true);

    // Bringing hand back right to center (0.26 -> 0.52) must NOT trigger wave-prev or play!
    expect(rec.evaluate(makeFrame(0.85, 0.38), "SELECT", 1420).intent).toBe(
      "none"
    );
    expect(rec.evaluate(makeFrame(0.85, 0.51), "SELECT", 1680).intent).toBe(
      "none"
    );
    // Steady in center for >=160ms after >=400ms unlocks return-to-center lock
    const unlocked = rec.evaluate(makeFrame(0.85, 0.51), "SELECT", 1860);
    expect(unlocked.inReturnCenterLock).toBe(false);
  });

  it("accumulates fist-to-reform continuously across SCATTER -> SELECT transition and ignores pinch frames for scatter", () => {
    const rec = new ShowcaseGestureRecognizer();
    const pinchHighOpen = { ...makeFrame(0.88), posture: "pinch" as const };
    expect(rec.evaluate(pinchHighOpen, "TREE", 0).intent).toBe("none");
    expect(rec.evaluate(pinchHighOpen, "TREE", 300).intent).toBe("none");

    expect(rec.evaluate(makeFrame(0.18), "SCATTER", 400).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.18), "SELECT", 650).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.18), "SELECT", 840).intent).toBe(
      "reform-tree"
    );
  });
});
