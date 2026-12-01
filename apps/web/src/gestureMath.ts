export interface Landmark2D {
  x: number;
  y: number;
  z?: number;
}

export type HandPostureLabel =
  | "no-hand"
  | "fist"
  | "neutral"
  | "open"
  | "pinch";

export interface RawHandMetrics {
  valid: boolean;
  palmScalePx: number;
  openness: number;
  pinchRatio: number;
  middleRingExtended: boolean;
  /** Mirrored horizontal offset in [-1, 1] (-1 = left of mirror, +1 = right) */
  mirroredX: number;
  /** Vertical offset in [-1, 1] (-1 = top, +1 = bottom) */
  normalizedY: number;
}

export interface SmoothedGestureFrame {
  hasHand: boolean;
  posture: HandPostureLabel;
  openness: number;
  visualScale: number;
  nebulaSpread: number;
  /** Progress in [0.06, 1.0] with snap to exact 1.0 when openness >= 0.72 */
  palmFollowProgress: number;
  /** Rate per second for progressive growth in locked-summon mode */
  growthVelocityPerSec: number;
  azimuthOffset: number;
  polarOffset: number;
  pinchTriggered: boolean;
}

function distPx(
  a: Landmark2D,
  b: Landmark2D,
  w: number,
  h: number
): number {
  return Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/**
 * Computes aspect-ratio-invariant hand metrics from 21 MediaPipe landmarks.
 */
export function analyzeHandLandmarks(
  landmarks: readonly Landmark2D[],
  frameWidth: number,
  frameHeight: number
): RawHandMetrics {
  if (landmarks.length < 21 || frameWidth <= 0 || frameHeight <= 0) {
    return {
      valid: false,
      palmScalePx: 0,
      openness: 0.5,
      pinchRatio: 1,
      middleRingExtended: false,
      mirroredX: 0,
      normalizedY: 0,
    };
  }

  const wrist = landmarks[0]!;
  const thumbTip = landmarks[4]!;
  const indexMcp = landmarks[5]!;
  const indexTip = landmarks[8]!;
  const middleMcp = landmarks[9]!;
  const middleTip = landmarks[12]!;
  const ringTip = landmarks[16]!;
  const pinkyMcp = landmarks[17]!;
  const pinkyTip = landmarks[20]!;

  // Guard against severely clipped hands at frame border
  const margin = 0.02;
  if (
    wrist.x < margin ||
    wrist.x > 1 - margin ||
    wrist.y < margin ||
    wrist.y > 1 - margin ||
    middleMcp.x < margin ||
    middleMcp.x > 1 - margin
  ) {
    return {
      valid: false,
      palmScalePx: 0,
      openness: 0.5,
      pinchRatio: 1,
      middleRingExtended: false,
      mirroredX: 0,
      normalizedY: 0,
    };
  }

  const palmWidth = distPx(indexMcp, pinkyMcp, frameWidth, frameHeight);
  const palmLength = distPx(wrist, middleMcp, frameWidth, frameHeight);
  const palmScalePx = (palmWidth + palmLength) * 0.5;

  if (palmScalePx < 14) {
    return {
      valid: false,
      palmScalePx,
      openness: 0.5,
      pinchRatio: 1,
      middleRingExtended: false,
      mirroredX: 0,
      normalizedY: 0,
    };
  }

  const extIndex = distPx(wrist, indexTip, frameWidth, frameHeight) / palmScalePx;
  const extMiddle =
    distPx(wrist, middleTip, frameWidth, frameHeight) / palmScalePx;
  const extRing = distPx(wrist, ringTip, frameWidth, frameHeight) / palmScalePx;
  const extPinky =
    distPx(wrist, pinkyTip, frameWidth, frameHeight) / palmScalePx;

  const meanExt = (extIndex + extMiddle + extRing + extPinky) * 0.25;
  // Fist typically ~0.90..1.08, open palm typically ~1.78..2.05
  const openness = clamp((meanExt - 1.02) / (1.84 - 1.02), 0, 1);

  const pinchRatio =
    distPx(thumbTip, indexTip, frameWidth, frameHeight) / palmScalePx;
  const middleRingExtended = extMiddle >= 1.42 && extRing >= 1.34;

  // Palm center (mirrored X so moving physical hand right moves +X)
  const centerRawX = (wrist.x + indexMcp.x + pinkyMcp.x) / 3;
  const centerRawY = (wrist.y + middleMcp.y) / 2;
  const mirroredX = clamp((0.5 - centerRawX) * 2, -1, 1);
  const normalizedY = clamp((centerRawY - 0.5) * 2, -1, 1);

  return {
    valid: true,
    palmScalePx,
    openness,
    pinchRatio,
    middleRingExtended,
    mirroredX,
    normalizedY,
  };
}

/**
 * Stateful smoother & hysteresis tracker:
 * - Freezes openness during pinch candidates so thumb-index pinching doesn't shrink tree
 * - Enforces full release + 1.8s cooldown before re-triggering pinch
 * - Snaps palm-follow progress cleanly to 1.0 when openness >= 0.72
 */
export class HandGestureStateMachine {
  private smoothedOpenness = 0.55;
  private smoothedX = 0;
  private smoothedY = 0;
  private hasInitialized = false;

  private pinchArmed = false;
  private pinchHoldStartMs: number | null = null;
  private lastPinchFiredMs = -Infinity;

  public reset(): void {
    this.hasInitialized = false;
    this.pinchArmed = false;
    this.pinchHoldStartMs = null;
  }

  public update(
    raw: RawHandMetrics | null,
    nowMs: number
  ): SmoothedGestureFrame {
    if (!raw || !raw.valid) {
      this.pinchArmed = false;
      this.pinchHoldStartMs = null;
      return {
        hasHand: false,
        posture: "no-hand",
        openness: this.smoothedOpenness,
        visualScale: 1,
        nebulaSpread: 0,
        palmFollowProgress: this.computePalmFollowProgress(
          this.smoothedOpenness
        ),
        growthVelocityPerSec: 0,
        azimuthOffset: 0,
        polarOffset: 0,
        pinchTriggered: false,
      };
    }

    // Arm pinch only after seeing a non-fist hand with open thumb-index gap
    if (raw.middleRingExtended && raw.pinchRatio >= 0.42 && raw.openness >= 0.35) {
      this.pinchArmed = true;
    }

    const isPinchCandidate =
      this.pinchArmed && raw.middleRingExtended && raw.pinchRatio <= 0.27;

    let pinchTriggered = false;
    if (isPinchCandidate) {
      if (this.pinchHoldStartMs === null) {
        this.pinchHoldStartMs = nowMs;
      } else if (
        nowMs - this.pinchHoldStartMs >= 120 &&
        nowMs - this.lastPinchFiredMs >= 1800
      ) {
        pinchTriggered = true;
        this.lastPinchFiredMs = nowMs;
        this.pinchArmed = false; // Must fully release >= 0.42 before next trigger
        this.pinchHoldStartMs = null;
      }
    } else {
      this.pinchHoldStartMs = null;
      if (!raw.middleRingExtended && raw.openness < 0.25) {
        // Fist cancels pinch candidate
        this.pinchArmed = false;
      }
    }

    // Freeze openness updates during pinch candidate so bending index doesn't shrink tree
    if (!this.hasInitialized) {
      this.smoothedOpenness = raw.openness;
      this.smoothedX = raw.mirroredX;
      this.smoothedY = raw.normalizedY;
      this.hasInitialized = true;
    } else {
      if (!isPinchCandidate) {
        this.smoothedOpenness += (raw.openness - this.smoothedOpenness) * 0.28;
      }
      this.smoothedX += (raw.mirroredX - this.smoothedX) * 0.22;
      this.smoothedY += (raw.normalizedY - this.smoothedY) * 0.22;
    }

    const g = this.smoothedOpenness;
    const visualScale = clamp(0.64 + g * 0.80, 0.64, 1.44);
    const nebulaSpread = g > 0.76 ? clamp((g - 0.76) / 0.24, 0, 1) : 0;
    const palmFollowProgress = this.computePalmFollowProgress(g);

    // In summon-lock mode, open hand (>= 0.42) grows tree in ~4.5s; fist/relaxed pauses growth
    const growthVelocityPerSec =
      g >= 0.42 ? 0.16 + 0.14 * ((g - 0.42) / 0.58) : 0;

    let posture: HandPostureLabel = "neutral";
    if (pinchTriggered || isPinchCandidate) {
      posture = "pinch";
    } else if (g <= 0.26) {
      posture = "fist";
    } else if (g >= 0.68) {
      posture = "open";
    }

    return {
      hasHand: true,
      posture,
      openness: g,
      visualScale,
      nebulaSpread,
      palmFollowProgress,
      growthVelocityPerSec,
      azimuthOffset: this.smoothedX * 0.44,
      polarOffset: this.smoothedY * 0.16,
      pinchTriggered,
    };
  }

  private computePalmFollowProgress(openness: number): number {
    // Snap cleanly to exact 1.0 when openness >= 0.72 so summon cards reliably unlock
    if (openness >= 0.72) return 1.0;
    if (openness <= 0.16) return 0.06;
    return clamp(0.06 + ((openness - 0.16) / (0.72 - 0.16)) * 0.94, 0.06, 1.0);
  }
}

export const HAND_BONE_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];
