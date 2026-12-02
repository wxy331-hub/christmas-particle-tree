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
  inReturnCenterLock: boolean;
}

interface TrajectorySample {
  x: number;
  y: number;
  ms: number;
}

/**
 * Discrete gesture recognizer for the 7-state Five-Scene Showcase:
 * 1. First open palm (>= 0.76 for 200ms) in TREE -> "scatter" (consumed immediately; returning to TREE requires < 0.62 release first).
 * 2. Wave left/right from center [0.33, 0.67] (>= 0.17 screen width in 140..480ms, |dx| >= 1.5*|dy|) -> "wave-next" / "wave-prev" + return-to-center lock.
 * 3. Slight close [0.36, 0.64] steady 180ms in center -> arms play; re-opening >= 0.76 steady 220ms -> "expand-play" (cancelled on any lateral wave).
 * 4. Fist <= 0.28 held 420ms -> "reform-tree" (highest priority, continuous across SCATTER->SELECT and EXPAND->PLAY).
 */
export class ShowcaseGestureRecognizer {
  private activeHandedness: string | undefined = undefined;
  private treeOpenStartMs: number | null = null;
  private requireTreeOpenRelease = false;

  private fistStartMs: number | null = null;
  private requireFistRelease = false;

  private armRelaxStartMs: number | null = null;
  private playArmed = false;
  private playReopenStartMs: number | null = null;

  private centerSteadyStartMs: number | null = null;
  private returnToCenterLock = false;
  private lastWaveFiredMs = -Infinity;
  private history: TrajectorySample[] = [];

  public resetAll(): void {
    this.activeHandedness = undefined;
    this.treeOpenStartMs = null;
    this.fistStartMs = null;
    this.armRelaxStartMs = null;
    this.playArmed = false;
    this.playReopenStartMs = null;
    this.centerSteadyStartMs = null;
    this.returnToCenterLock = false;
    this.history = [];
  }

  /**
   * Called when user clicks a UI button to change stage phase, preventing a
   * pre-held hand posture from immediately firing an unintended reverse action.
   */
  public notifyManualTransition(targetPhase: ShowcaseStagePhase): void {
    this.treeOpenStartMs = null;
    this.fistStartMs = null;
    this.armRelaxStartMs = null;
    this.playArmed = false;
    this.playReopenStartMs = null;
    this.centerSteadyStartMs = null;
    this.returnToCenterLock = false;
    this.history = [];
    this.requireTreeOpenRelease = targetPhase === "TREE";
    this.requireFistRelease = targetPhase !== "TREE";
  }

  public notifyEnteredSelectFromScatter(): void {
    this.armRelaxStartMs = null;
    this.playArmed = false;
    this.playReopenStartMs = null;
    this.history = [];
  }

  public notifyReturnedToTree(): void {
    this.requireTreeOpenRelease = true;
    this.treeOpenStartMs = null;
    this.playArmed = false;
    this.armRelaxStartMs = null;
    this.playReopenStartMs = null;
    this.returnToCenterLock = false;
    this.history = [];
  }

  public evaluate(
    frame: SmoothedGestureFrame,
    phase: ShowcaseStagePhase,
    nowMs: number
  ): StageGestureEvaluation {
    if (!frame.hasHand) {
      this.resetAll();
      return {
        intent: "none",
        playArmed: false,
        inReturnCenterLock: false,
      };
    }

    if (
      frame.handedness &&
      this.activeHandedness &&
      frame.handedness !== this.activeHandedness
    ) {
      this.resetAll();
    }
    this.activeHandedness = frame.handedness;

    const g = frame.openness;

    // Release locks once posture exits threshold band
    if (this.requireTreeOpenRelease && g < 0.62) {
      this.requireTreeOpenRelease = false;
    }
    if (this.requireFistRelease && g > 0.40) {
      this.requireFistRelease = false;
    }

    // 1. Highest-priority Fist-to-Reform across all non-TREE phases (except REFORM itself)
    if (phase !== "TREE" && phase !== "REFORM") {
      if (!this.requireFistRelease && g <= 0.28) {
        if (this.fistStartMs === null) {
          this.fistStartMs = nowMs;
        } else if (nowMs - this.fistStartMs >= 420) {
          this.fistStartMs = null;
          this.requireFistRelease = true;
          this.requireTreeOpenRelease = true;
          this.playArmed = false;
          return {
            intent: "reform-tree",
            playArmed: false,
            inReturnCenterLock: false,
          };
        }
      } else if (g > 0.34) {
        this.fistStartMs = null;
      }
    } else {
      this.fistStartMs = null;
    }

    // Guard against thumb-index star pinch counting toward open-palm scatter or play
    if (frame.posture === "pinch") {
      this.treeOpenStartMs = null;
      this.playReopenStartMs = null;
      return {
        intent: "none",
        playArmed: this.playArmed,
        inReturnCenterLock: this.returnToCenterLock,
      };
    }

    // 2. TREE phase: open palm >= 0.76 for 200ms -> "scatter"
    if (phase === "TREE") {
      if (!this.requireTreeOpenRelease && g >= 0.76) {
        if (this.treeOpenStartMs === null) {
          this.treeOpenStartMs = nowMs;
        } else if (nowMs - this.treeOpenStartMs >= 200) {
          this.treeOpenStartMs = null;
          this.requireTreeOpenRelease = true;
          this.playArmed = false;
          this.armRelaxStartMs = null;
          return {
            intent: "scatter",
            playArmed: false,
            inReturnCenterLock: false,
          };
        }
      } else {
        this.treeOpenStartMs = null;
      }
      return {
        intent: "none",
        playArmed: false,
        inReturnCenterLock: false,
      };
    }

    // 3. SELECT phase: lateral wave selection + center arm-and-reopen playback
    if (phase === "SELECT") {
      this.history.push({ x: frame.screenX, y: frame.screenY, ms: nowMs });
      const cutoff = nowMs - 520;
      while (this.history.length > 0 && this.history[0]!.ms < cutoff) {
        this.history.shift();
      }

      const inCenter = frame.screenX >= 0.33 && frame.screenX <= 0.67;
      const recent =
        this.history.length >= 2
          ? this.history[this.history.length - 2]!
          : null;
      const dtRecentSec = recent ? Math.max(0.016, (nowMs - recent.ms) / 1000) : 0.05;
      const instSpeedX = recent
        ? Math.abs(frame.screenX - recent.x) / dtRecentSec
        : 0;

      // Unlock return-to-center lock once >= 400ms elapsed AND steady in center for 160ms
      if (this.returnToCenterLock) {
        if (nowMs - this.lastWaveFiredMs >= 400 && inCenter && instSpeedX < 0.65) {
          if (this.centerSteadyStartMs === null) {
            this.centerSteadyStartMs = nowMs;
          } else if (nowMs - this.centerSteadyStartMs >= 160) {
            this.returnToCenterLock = false;
            this.centerSteadyStartMs = null;
            this.history = [{ x: frame.screenX, y: frame.screenY, ms: nowMs }];
          }
        } else {
          this.centerSteadyStartMs = null;
        }

        this.playArmed = false;
        this.armRelaxStartMs = null;
        this.playReopenStartMs = null;
        return {
          intent: "none",
          playArmed: false,
          inReturnCenterLock: this.returnToCenterLock,
        };
      }

      // Check outward wave from a center-zone anchor within 140..480ms
      for (let i = 0; i < this.history.length - 1; i++) {
        const anchor = this.history[i]!;
        const elapsed = nowMs - anchor.ms;
        if (elapsed < 140 || elapsed > 480) continue;
        if (anchor.x < 0.33 || anchor.x > 0.67) continue;

        const dx = frame.screenX - anchor.x;
        const dy = frame.screenY - anchor.y;
        if (Math.abs(dx) >= 0.17 && Math.abs(dx) >= Math.abs(dy) * 1.5) {
          this.returnToCenterLock = true;
          this.lastWaveFiredMs = nowMs;
          this.centerSteadyStartMs = null;
          this.playArmed = false;
          this.armRelaxStartMs = null;
          this.playReopenStartMs = null;
          this.history = [];
          return {
            intent: dx < 0 ? "wave-next" : "wave-prev",
            playArmed: false,
            inReturnCenterLock: true,
          };
        }
      }

      // Revoke play arming if lateral movement starts
      if (instSpeedX > 0.48 || frame.screenX < 0.25 || frame.screenX > 0.75) {
        this.playArmed = false;
        this.armRelaxStartMs = null;
        this.playReopenStartMs = null;
      } else if (!this.playArmed) {
        // Arm when fingers relax into [0.36, 0.64] inside center zone for 180ms
        if (inCenter && g >= 0.36 && g <= 0.64) {
          if (this.armRelaxStartMs === null) {
            this.armRelaxStartMs = nowMs;
          } else if (nowMs - this.armRelaxStartMs >= 180) {
            this.playArmed = true;
            this.armRelaxStartMs = null;
            this.playReopenStartMs = null;
          }
        } else {
          this.armRelaxStartMs = null;
        }
      } else {
        // Already armed: re-opening >= 0.76 steady for 220ms launches playback!
        if (g >= 0.76 && instSpeedX < 0.38) {
          if (this.playReopenStartMs === null) {
            this.playReopenStartMs = nowMs;
          } else if (nowMs - this.playReopenStartMs >= 220) {
            this.playArmed = false;
            this.playReopenStartMs = null;
            this.armRelaxStartMs = null;
            return {
              intent: "expand-play",
              playArmed: false,
              inReturnCenterLock: false,
            };
          }
        } else if (g < 0.30) {
          // Dropping into fist cancels play arming
          this.playArmed = false;
          this.playReopenStartMs = null;
        } else {
          this.playReopenStartMs = null;
        }
      }

      return {
        intent: "none",
        playArmed: this.playArmed,
        inReturnCenterLock: false,
      };
    }

    return {
      intent: "none",
      playArmed: false,
      inReturnCenterLock: false,
    };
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
