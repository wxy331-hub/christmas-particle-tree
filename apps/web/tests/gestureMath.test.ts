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

interface FingerPose {
  lean?: number; roll?: number; shift?: number;
  single?: boolean; curled?: boolean; tuckedThumb?: boolean;
}

/** Synthetic 21-landmark frames in camera coordinates, sampled through the real smoothing pipeline. */
function fingerSequence(side: "Right" | "Left") {
  const smoothed = new HandGestureStateMachine();
  const recognizer = new ShowcaseGestureRecognizer();
  return (ms: number, pose: FingerPose) => {
    const width = 640, height = 480, scale = 76;
    const roll = pose.roll ?? 0;
    const cameraPoint = (x: number, y: number) => ({
      x: 0.52 + (pose.shift ?? 0) + (x * Math.cos(roll) + y * Math.sin(roll)) * scale / width,
      y: 0.70 + (-x * Math.sin(roll) + y * Math.cos(roll)) * scale / height,
    });
    const points = Array.from({ length: 21 }, () => cameraPoint(0, 0));
    for (let finger = 0; finger < 4; finger++) {
      const knuckle = 5 + finger * 4;
      const x = [-0.48, -0.13, 0.19, 0.49][finger]! * (side === "Right" ? 1 : -1);
      const y = [-0.80, -0.93, -0.85, -0.73][finger]!;
      const length = [1.01, 1.15, 1.04, 0.82][finger]!;
      const lean = pose.single && finger !== 0 ? 0 : (pose.lean ?? 0);
      points[knuckle] = cameraPoint(x, y);
      for (let joint = 1; joint <= 3; joint++) {
        const fraction = pose.curled && joint === 3 ? 0.30 : joint / 3;
        points[knuckle + joint] = cameraPoint(
          x - Math.sin(lean) * length * fraction,
          y - Math.cos(lean) * length * fraction,
        );
      }
    }
    points[4] = pose.tuckedThumb ? { ...points[8]! } : cameraPoint(side === "Right" ? -1.22 : 1.22, -0.62);
    const metrics = analyzeHandLandmarks(points, width, height, side);
    return recognizer.evaluate(smoothed.update(metrics, ms), "SELECT", ms);
  };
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

  it("consumes the open palm on scatter, then plays exactly once on releasing a short fist", () => {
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

    expect(rec.evaluate(makeFrame(0.22, 0.77), "SELECT", 5100).playArmed).toBe(false);
    expect(rec.evaluate(makeFrame(0.32, 0.77), "SELECT", 5250).playArmed).toBe(true);
    expect(rec.evaluate(makeFrame(0.42, 0.77), "SELECT", 5300).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.8, 0.77), "SELECT", 5350).intent).toBe("expand-play");
    expect(rec.evaluate(makeFrame(0.90, 0.77), "SELECT", 5400).intent).toBe("none");
  });

  for (const side of ["Right", "Left"] as const) {
    it.each([1, -1])("recognizes a mirrored four-finger wave (%i) with the " + side + " hand", dir => {
      const read = fingerSequence(side);
      for (const t of [0, 50, 100, 150]) read(t, {});
      read(200, { lean: dir * 0.28 });
      expect(read(250, { lean: dir * 0.50 }).intent).toBe("none");
      const wave = read(300, { lean: dir * 0.58 });
      expect(wave.intent).toBe(dir > 0 ? "wave-next" : "wave-prev");
      expect(wave.awaitingUprightFingers).toBe(true);
      // Crossing directly to the opposite direction cannot bounce-select.
      for (const t of [350, 400, 450]) expect(read(t, { lean: -dir * 0.58 }).intent).toBe("none");
      for (const t of [500, 550, 600]) expect(read(t, {}).intent).toBe("none");
      read(650, { lean: -dir * 0.52 });
      expect(read(700, { lean: -dir * 0.58 }).intent).toBe(dir < 0 ? "wave-next" : "wave-prev");
    });
  }

  it("recognizes a wrist pivot and gives the same direction when the thumb is tucked", () => {
    const read = fingerSequence("Right");
    for (const t of [0, 50, 100, 150]) read(t, {});
    const intents = [0.20, 0.38, 0.56, 0.64].map((roll, i) =>
      read(200 + 50 * i, { roll, tuckedThumb: true }).intent);
    expect(intents.filter(i => i !== "none")).toEqual(["wave-next"]);
  });

  it.each(["translate", "one finger", "static tilt", "curl", "thumb only"])(
    "ignores %s when selecting scenes", action => {
      const read = fingerSequence("Left");
      for (let frame = 0; frame < 20; frame++) {
        const u = Math.min(1, Math.max(0, (frame - 3) / 5));
        const sample = {
          shift: action === "translate" ? -0.24 * u : 0,
          lean: action === "static tilt" ? 0.62 : ["one finger", "curl"].includes(action) ? 0.64 * u : 0,
          single: action === "one finger", curled: action === "curl" && u > 0,
          tuckedThumb: action === "thumb only" && u > 0,
        };
        expect(read(frame * 50, sample).intent).toBe("none");
      }
    }
  );

  it("ignores pinch and carries a long hold across SCATTER to SELECT", () => {
    const rec = new ShowcaseGestureRecognizer();
    const pinchHighOpen = { ...makeFrame(0.88), posture: "pinch" as const };
    expect(rec.evaluate(pinchHighOpen, "TREE", 0).intent).toBe("none");
    expect(rec.evaluate(pinchHighOpen, "TREE", 300).intent).toBe("none");

    expect(rec.evaluate(makeFrame(0.18), "SCATTER", 400).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.18), "SELECT", 650).intent).toBe("none");
    for (let t = 700; t <= 1900; t += 100) {
      expect(rec.evaluate(makeFrame(0.18), "SELECT", t).intent).toBe("none");
    }
    expect(rec.evaluate(makeFrame(0.18), "SELECT", 1901).intent).toBe("reform-tree");
    expect(rec.evaluate(makeFrame(0.18), "SELECT", 2000).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.9), "SELECT", 2050).intent).toBe("none");
  });

  it.each(["SELECT", "PLAY"] as const)("returns directly from %s only after more than 1500 ms", phase => {
    const rec = new ShowcaseGestureRecognizer();
    for (let t = 0; t <= 1500; t += 100) {
      expect(rec.evaluate(makeFrame(0.18), phase, t).intent).toBe("none");
    }
    expect(rec.evaluate(makeFrame(0.19), phase, 1501).intent).toBe("reform-tree");
    expect(rec.evaluate(makeFrame(0.8), phase, 1600).intent).toBe("none");
  });

  it("filters brief closures and does not play a fist held in the preceding scene", () => {
    const rec = new ShowcaseGestureRecognizer();
    rec.evaluate(makeFrame(0.2), "SELECT", 100);
    expect(rec.evaluate(makeFrame(0.6), "SELECT", 150).intent).toBe("none");
    rec.evaluate(makeFrame(0.2), "PLAY", 300);
    rec.evaluate(makeFrame(0.2), "COLLECT", 420);
    expect(rec.evaluate(makeFrame(0.2), "SELECT", 520).playArmed).toBe(false);
    expect(rec.evaluate(makeFrame(0.6), "SELECT", 570).intent).toBe("none");
  });

  it.each(["no hand", "gap", "switched hand", "manual", "pinch", "reset", "selection"])(
    "cancels a pending short fist on %s", reason => {
      const rec = new ShowcaseGestureRecognizer();
      rec.evaluate(makeFrame(0.19), "SELECT", 0);
      expect(rec.evaluate(makeFrame(0.19), "SELECT", 150).playArmed).toBe(true);
      if (reason === "no hand") rec.evaluate({ ...makeFrame(0), hasHand: false }, "SELECT", 170);
      if (reason === "pinch") rec.evaluate({ ...makeFrame(0.19), posture: "pinch" }, "SELECT", 170);
      if (reason === "manual") rec.notifyManualTransition("SELECT");
      if (reason === "reset") rec.resetAll();
      const hand = reason === "switched hand" ? "Left" : "Right";
      const index = reason === "selection" ? 1 : 0;
      const t = reason === "gap" ? 1900 : 220;
      expect(rec.evaluate(makeFrame(0.8, 0.5, 0.5, hand), "SELECT", t, index).intent).toBe("none");
      expect(rec.evaluate(makeFrame(0.8, 0.5, 0.5, hand), "SELECT", t + 50, index).intent).toBe("none");
      rec.evaluate(makeFrame(0.22), "SELECT", t + 100, index);
      rec.evaluate(makeFrame(0.22), "SELECT", t + 230, index);
      expect(rec.evaluate(makeFrame(0.6), "SELECT", t + 280, index).intent).toBe("none");
      expect(rec.evaluate(makeFrame(0.6), "SELECT", t + 330, index).intent).toBe("expand-play");
    }
  );

  it("ignores one spurious open frame and measures duration at the start of a real release", () => {
    const rec = new ShowcaseGestureRecognizer();
    for (let t = 0; t <= 1400; t += 100) {
      expect(rec.evaluate(makeFrame(t === 700 ? 0.49 : 0.20), "SELECT", t).intent).toBe("none");
    }
    expect(rec.evaluate(makeFrame(0.49), "SELECT", 1500).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.65), "SELECT", 1550).intent).toBe("expand-play");
  });

  it.each([false, true])("consumes the release of a long hold after returning to TREE (tracking loss: %s)", trackingLoss => {
    const rec = new ShowcaseGestureRecognizer();
    for (let t = 0; t <= 1500; t += 100) rec.evaluate(makeFrame(0.20), "PLAY", t);
    expect(rec.evaluate(makeFrame(0.20), "PLAY", 1550).intent).toBe("reform-tree");
    rec.evaluate(makeFrame(0.20), "REFORM", 1650);
    rec.notifyReturnedToTree();
    expect(rec.evaluate(makeFrame(0.20), "TREE", 1800).intent).toBe("none");
    if (trackingLoss) rec.evaluate({ ...makeFrame(0), hasHand: false }, "TREE", 1900);
    for (let t = 1950; t <= 2750; t += 100) {
      expect(rec.evaluate(makeFrame(0.90), "TREE", t).intent).toBe("none");
    }
    expect(rec.evaluate(makeFrame(0.20), "TREE", 2850).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.90), "TREE", 2950).intent).toBe("none");
    expect(rec.evaluate(makeFrame(0.90), "TREE", 3150).intent).toBe("scatter");
  });

  it.each([[119, "none"], [120, "expand-play"]] as const)(
    "classifies a low-frame-rate short fist released at %i ms", (duration, intent) => {
      const rec = new ShowcaseGestureRecognizer();
      rec.evaluate(makeFrame(0.18), "SELECT", 0);
      rec.evaluate(makeFrame(0.18), "SELECT", 90);
      expect(rec.evaluate(makeFrame(0.60), "SELECT", duration).intent).toBe("none");
      expect(rec.evaluate(makeFrame(0.80), "SELECT", duration + 90).intent).toBe(intent);
    }
  );

  it("recognizes a close/release cycle from synthetic landmarks sampled at 10 Hz", () => {
    const rec = new ShowcaseGestureRecognizer();
    const sm = new HandGestureStateMachine();
    const sequence = [1.9, 1.9, 1.9, 0.92, 0.92, 0.92, 0.92, 0.92, 0.92, 1.9, 1.9, 1.9];
    const intents = sequence.map((tipDistanceFactor, i) => {
      const { landmarks, w, h } = makeSyntheticHand({ tipDistanceFactor });
      const hand = sm.update(analyzeHandLandmarks(landmarks, w, h), i * 100);
      return rec.evaluate(hand, "SELECT", i * 100).intent;
    });
    expect(intents.filter(intent => intent !== "none")).toEqual(["expand-play"]);
  });
});
