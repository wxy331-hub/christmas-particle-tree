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
  /** Mirrored lateral direction of each extended finger, from index to pinky. */
  fingerDirections?: readonly number[];
  palmScalePx: number;
  openness: number;
  pinchRatio: number;
  middleRingExtended: boolean;
  /** Mirrored horizontal offset in [-1, 1] (-1 = left of mirror, +1 = right) */
  mirroredX: number;
  /** Mirrored horizontal position in [0, 1] (0 = left edge of mirror, 1 = right edge) */
  screenX: number;
  /** Vertical position in [0, 1] (0 = top, 1 = bottom) */
  screenY: number;
  /** Vertical offset in [-1, 1] (-1 = top, +1 = bottom) */
  normalizedY: number;
  handedness?: string;
}

export interface SmoothedGestureFrame {
  hasHand: boolean;
  fingerDirections?: readonly number[];
  posture: HandPostureLabel;
  openness: number;
  screenX: number;
  screenY: number;
  mirroredX: number;
  normalizedY: number;
  visualScale: number;
  nebulaSpread: number;
  /** Progress in [0.06, 1.0] with snap to exact 1.0 when openness >= 0.72 */
  palmFollowProgress: number;
  /** Rate per second for progressive growth in locked-summon mode */
  growthVelocityPerSec: number;
  azimuthOffset: number;
  polarOffset: number;
  pinchTriggered: boolean;
  handedness?: string;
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

// Each chord is local to its own knuckle but measured in screen axes, so
// translating the palm cancels while a natural sideways pivot at the wrist remains.
function measureFingerDirections(
  landmarks: readonly Landmark2D[], width: number, height: number, palmScale: number
): number[] | undefined {
  const directions: number[] = [];
  for (const mcp of [5, 9, 13, 17]) {
    const knuckle = landmarks[mcp]!, tip = landmarks[mcp + 3]!;
    const length = distPx(knuckle, tip, width, height);
    const bones = distPx(knuckle, landmarks[mcp + 1]!, width, height)
      + distPx(landmarks[mcp + 1]!, landmarks[mcp + 2]!, width, height)
      + distPx(landmarks[mcp + 2]!, tip, width, height);
    if (length < 0.40 * palmScale || length < 0.76 * bones ||
        (knuckle.y - tip.y) * height < 0.18 * palmScale) return undefined;
    directions.push((knuckle.x - tip.x) * width / length);
  }
  return directions;
}

/**
 * Computes aspect-ratio-invariant hand metrics from 21 MediaPipe landmarks.
 * Applies horizontal mirror conversion ONCE so screenX matches what the user sees.
 */
export function analyzeHandLandmarks(
  landmarks: readonly Landmark2D[],
  frameWidth: number,
  frameHeight: number,
  handedness?: string
): RawHandMetrics {
  if (landmarks.length < 21 || frameWidth <= 0 || frameHeight <= 0) {
    return {
      valid: false,
      palmScalePx: 0,
      openness: 0.5,
      pinchRatio: 1,
      middleRingExtended: false,
      mirroredX: 0,
      screenX: 0.5,
      screenY: 0.5,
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
      screenX: 0.5,
      screenY: 0.5,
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
      screenX: 0.5,
      screenY: 0.5,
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
  const openness = clamp((meanExt - 1.02) / (1.84 - 1.02), 0, 1);

  const pinchRatio =
    distPx(thumbTip, indexTip, frameWidth, frameHeight) / palmScalePx;
  const middleRingExtended = extMiddle >= 1.42 && extRing >= 1.34;

  const centerRawX = (wrist.x + indexMcp.x + pinkyMcp.x) / 3;
  const centerRawY = (wrist.y + middleMcp.y) / 2;
  const screenX = clamp(1 - centerRawX, 0, 1);
  const screenY = clamp(centerRawY, 0, 1);
  const mirroredX = clamp((screenX - 0.5) * 2, -1, 1);
  const normalizedY = clamp((screenY - 0.5) * 2, -1, 1);

  return {
    valid: true,
    fingerDirections: measureFingerDirections(landmarks, frameWidth, frameHeight, palmScalePx),
    palmScalePx,
    openness,
    pinchRatio,
    middleRingExtended,
    mirroredX,
    screenX,
    screenY,
    normalizedY,
    handedness,
  };
}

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
        screenX: 0.5,
        screenY: 0.5,
        mirroredX: 0,
        normalizedY: 0,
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
        this.pinchArmed = false;
        this.pinchHoldStartMs = null;
      }
    } else {
      this.pinchHoldStartMs = null;
      if (!raw.middleRingExtended && raw.openness < 0.25) {
        this.pinchArmed = false;
      }
    }

    if (!this.hasInitialized) {
      this.smoothedOpenness = raw.openness;
      this.smoothedX = raw.mirroredX;
      this.smoothedY = raw.normalizedY;
      this.hasInitialized = true;
    } else {
      if (!isPinchCandidate) {
        this.smoothedOpenness += (raw.openness - this.smoothedOpenness) * 0.32;
      }
      this.smoothedX += (raw.mirroredX - this.smoothedX) * 0.28;
      this.smoothedY += (raw.normalizedY - this.smoothedY) * 0.26;
    }

    const g = this.smoothedOpenness;
    const visualScale = clamp(0.64 + g * 0.80, 0.64, 1.44);
    const nebulaSpread = g > 0.76 ? clamp((g - 0.76) / 0.24, 0, 1) : 0;
    const palmFollowProgress = this.computePalmFollowProgress(g);
    const growthVelocityPerSec =
      g >= 0.42 ? 0.16 + 0.14 * ((g - 0.42) / 0.58) : 0;

    let posture: HandPostureLabel = "neutral";
    if (pinchTriggered || isPinchCandidate) {
      posture = "pinch";
    } else if (g <= 0.28) {
      posture = "fist";
    } else if (g >= 0.74) {
      posture = "open";
    }

    const screenX = clamp(0.5 + this.smoothedX * 0.5, 0, 1);
    const screenY = clamp(0.5 + this.smoothedY * 0.5, 0, 1);

    return {
      hasHand: true,
      fingerDirections: raw.fingerDirections,
      posture,
      openness: g,
      screenX,
      screenY,
      mirroredX: this.smoothedX,
      normalizedY: this.smoothedY,
      visualScale,
      nebulaSpread,
      palmFollowProgress,
      growthVelocityPerSec,
      azimuthOffset: this.smoothedX * 0.44,
      polarOffset: this.smoothedY * 0.16,
      pinchTriggered,
      handedness: raw.handedness,
    };
  }

  private computePalmFollowProgress(openness: number): number {
    if (openness >= 0.72) return 1.0;
    if (openness <= 0.16) return 0.06;
    return clamp(0.06 + ((openness - 0.16) / (0.72 - 0.16)) * 0.94, 0.06, 1.0);
  }
}

export type ShowcaseStagePhase =
  | "TREE"
  | "SCATTER"
  | "SELECT"
  | "EXPAND"
  | "PLAY"
  | "COLLECT"
  | "REFORM";

export type DiscreteStageGestureIntent =
  | "none"
  | "scatter"
  | "wave-next"
  | "wave-prev"
  | "expand-play"
  | "reform-tree";

export interface StageGestureEvaluation {
  intent: DiscreteStageGestureIntent;
  playArmed: boolean;
  awaitingUprightFingers: boolean;
}

const FIST_CLOSED = 0.28;
const FIST_RELEASED = 0.40;
const SHORT_FIST_MS = 120;
const RELEASE_CONFIRM_MS = 40;
const RETURN_HOLD_MS = 1500;
const TRACKING_GAP_MS = 400;

/** Open palm scatters the tree, a wave selects, and the duration of one fist chooses play or return. */
export class ShowcaseGestureRecognizer {
  private activeHandedness?: string;
  private lastFrameMs: number | null = null;
  private lastFrameClosed = false;
  private treeOpenStartMs: number | null = null;
  private requireTreeOpenRelease = false;
  private requireFistRelease = false;
  private afterLongReturn: "await-release" | "await-new-close" | null = null;
  private fist: {
    startMs: number;
    releaseStartMs: number | null;
    playIndex: number | null;
    armed: boolean;
  } | null = null;

  private neutralFingers: readonly number[] | null = null;
  private neutralStartMs: number | null = null;
  private lastNeutralMs = -Infinity;
  private awaitingUprightFingers = false;
  private waveCandidate: { direction: number; startMs: number } | null = null;

  private result(intent: DiscreteStageGestureIntent = "none"): StageGestureEvaluation {
    return { intent, playArmed: this.fist?.armed ?? false, awaitingUprightFingers: this.awaitingUprightFingers };
  }

  private clearFingerWave(): void {
    this.neutralFingers = null;
    this.neutralStartMs = null;
    this.lastNeutralMs = -Infinity;
    this.awaitingUprightFingers = false;
    this.waveCandidate = null;
  }

  private evaluateFingerWave(fingers: readonly number[] | undefined, nowMs: number): StageGestureEvaluation {
    if (!fingers) {
      this.clearFingerWave();
      return this.result();
    }

    const mean = fingers.reduce((sum, x) => sum + x, 0) / fingers.length;
    const upright = Math.abs(mean) <= 0.22 && fingers.every(x => Math.abs(x) <= 0.60);
    if (upright) {
      this.waveCandidate = null;
      this.neutralStartMs ??= nowMs;
      if (nowMs - this.neutralStartMs >= 100) {
        this.neutralFingers ??= fingers;
        this.lastNeutralMs = nowMs;
        this.awaitingUprightFingers = false;
      }
      return this.result();
    }

    this.neutralStartMs = null;
    if (nowMs - this.lastNeutralMs > 700) this.neutralFingers = null;
    const baseline = this.neutralFingers;
    if (!baseline || this.awaitingUprightFingers) return this.result();

    const direction = Math.sign(mean);
    const allMoved = Math.abs(mean) >= 0.35 &&
      fingers.every((x, i) => (x - baseline[i]!) * direction >= 0.26);
    if (!allMoved) {
      this.waveCandidate = null;
    } else if (this.waveCandidate?.direction !== direction) {
      this.waveCandidate = { direction, startMs: nowMs };
    } else if (nowMs - this.waveCandidate.startMs >= 40) {
      this.clearFingerWave();
      this.awaitingUprightFingers = true;
      return this.result(direction > 0 ? "wave-next" : "wave-prev");
    }
    return this.result();
  }

  private clearTracking(): void {
    this.activeHandedness = undefined;
    this.lastFrameMs = null;
    this.lastFrameClosed = false;
    this.treeOpenStartMs = null;
    this.fist = null;
    this.clearFingerWave();
  }

  public resetAll(): void {
    this.clearTracking();
    this.requireTreeOpenRelease = false;
    this.requireFistRelease = false;
    this.afterLongReturn = null;
  }

  /** A hand already closed when a button is pressed must be released before a new press. */
  public notifyManualTransition(targetPhase: ShowcaseStagePhase): void {
    this.requireFistRelease ||= this.lastFrameClosed;
    this.clearTracking();
    this.requireTreeOpenRelease = targetPhase === "TREE";
    if (targetPhase !== "TREE" && targetPhase !== "REFORM") this.afterLongReturn = null;
  }

  public notifyEnteredSelectFromScatter(): void {
    this.clearFingerWave();
  }

  public notifyReturnedToTree(): void {
    this.notifyManualTransition("TREE");
  }

  public evaluate(
    frame: SmoothedGestureFrame,
    phase: ShowcaseStagePhase,
    nowMs: number,
    selectionIndex = 0,
  ): StageGestureEvaluation {
    const switchedHand = frame.handedness && this.activeHandedness &&
      frame.handedness !== this.activeHandedness;
    const stale = this.lastFrameMs !== null && nowMs - this.lastFrameMs > TRACKING_GAP_MS;
    if (!frame.hasHand || switchedHand || stale) {
      this.requireFistRelease ||= this.lastFrameClosed;
      this.clearTracking();
      if (!frame.hasHand) return this.result();
    }
    this.activeHandedness = frame.handedness ?? this.activeHandedness;
    this.lastFrameMs = nowMs;
    const g = frame.openness;
    this.lastFrameClosed = g <= FIST_CLOSED || (this.fist !== null && g < FIST_RELEASED);

    if (this.requireTreeOpenRelease && g < 0.62) this.requireTreeOpenRelease = false;
    if (g >= FIST_RELEASED) this.requireFistRelease = false;

    // Opening the hand that just returned to the tree finishes that gesture.
    // Only a subsequent close can start a fresh open-palm entry.
    if (this.afterLongReturn && (phase === "TREE" || phase === "REFORM")) {
      if (this.afterLongReturn === "await-release" && g >= FIST_RELEASED) {
        this.afterLongReturn = "await-new-close";
      } else if (this.afterLongReturn === "await-new-close" && phase === "TREE" && g <= FIST_CLOSED) {
        this.afterLongReturn = null;
      }
      return this.result();
    }

    if (frame.posture === "pinch") {
      this.requireFistRelease ||= this.fist !== null;
      this.fist = null;
      this.treeOpenStartMs = null;
      if (phase === "SELECT" && !this.requireFistRelease) {
        return this.evaluateFingerWave(frame.fingerDirections, nowMs);
      }
      this.clearFingerWave();
      return this.result();
    }

    if (phase === "TREE") {
      this.fist = null;
      if (!this.requireTreeOpenRelease && g >= 0.76) {
        this.treeOpenStartMs ??= nowMs;
        if (nowMs - this.treeOpenStartMs >= 200) {
          this.treeOpenStartMs = null;
          this.requireTreeOpenRelease = true;
          return this.result("scatter");
        }
      } else {
        this.treeOpenStartMs = null;
      }
      return this.result();
    }

    if (phase === "REFORM") {
      this.fist = null;
      return this.result();
    }

    // Measure from the first closed sample. Release hysteresis absorbs small
    // openness fluctuations. A confirmed short press only acts on release, so
    // continuing to hold never starts a scene on the way to returning home.
    if (this.fist === null && !this.requireFistRelease && g <= FIST_CLOSED) {
      this.fist = {
        startMs: nowMs, releaseStartMs: null,
        playIndex: phase === "SELECT" ? selectionIndex : null, armed: false,
      };
      this.clearFingerWave();
    }
    if (this.fist) {
      if (phase !== "SELECT" || this.fist.playIndex !== selectionIndex) {
        this.fist.playIndex = null;
        this.fist.armed = false;
      }
      // A single noisy open frame cannot play a held fist. Classify duration
      // at the first release frame, so release confirmation adds no hold time.
      if (g >= FIST_RELEASED) this.fist.releaseStartMs ??= nowMs;
      else this.fist.releaseStartMs = null;
      const elapsed = (this.fist.releaseStartMs ?? nowMs) - this.fist.startMs;
      if (elapsed > RETURN_HOLD_MS) {
        this.fist = null;
        this.requireFistRelease = g < FIST_RELEASED;
        this.requireTreeOpenRelease = true;
        this.afterLongReturn = g < FIST_RELEASED ? "await-release" : "await-new-close";
        return this.result("reform-tree");
      }
      if (this.fist.releaseStartMs !== null) {
        if (nowMs - this.fist.releaseStartMs < RELEASE_CONFIRM_MS) return this.result();
        const play = this.fist.playIndex !== null && elapsed >= SHORT_FIST_MS;
        this.fist = null;
        return this.result(play ? "expand-play" : "none");
      }
      this.fist.armed = this.fist.playIndex !== null && elapsed >= SHORT_FIST_MS;
      return this.result();
    }

    if (phase === "SELECT" && !this.requireFistRelease) {
      return this.evaluateFingerWave(frame.fingerDirections, nowMs);
    }
    this.clearFingerWave();

    return this.result();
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
