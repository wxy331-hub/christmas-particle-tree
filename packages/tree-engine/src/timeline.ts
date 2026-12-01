export const LOOP_DURATION_SECONDS = 10;
export const TWO_PI = Math.PI * 2;

export interface LoopState {
  /** Normalized progress in [0, 1) over the 10-second loop */
  progress: number;
  /** Primary angular phase in [0, 2π) */
  phase: number;
  /** Tree rotation angle (1 full turn per 10 seconds) */
  treeRotationY: number;
  /** Ground vortex rotation angle (1 full turn per 10 seconds) */
  vortexRotationY: number;
  /** Subtle topper star pulse factor */
  starPulse: number;
}

/**
 * Normalizes any timestamp (including exact multiples of 10s or negative values)
 * into a deterministic 10-second periodic state where renderAt(0) === renderAt(10).
 */
export function computeLoopState(seconds: number): LoopState {
  const safeSeconds = Number.isFinite(seconds) ? seconds : 0;
  const wrapped =
    ((safeSeconds % LOOP_DURATION_SECONDS) + LOOP_DURATION_SECONDS) %
    LOOP_DURATION_SECONDS;
  const progress = wrapped / LOOP_DURATION_SECONDS;
  const phase = progress * TWO_PI;

  return {
    progress,
    phase,
    treeRotationY: phase,
    vortexRotationY: phase,
    starPulse: 0.94 + 0.06 * Math.sin(phase * 2),
  };
}

/**
 * Foreground playback clock that supports seamless pause/resume from the exact
 * paused timestamp when switching browser tabs or toggling reduced-motion playback.
 */
export class PlaybackTimeline {
  private accumulatedSeconds = 0;
  private lastTimestampMs: number | null = null;
  private playing = true;

  constructor(initialSeconds = 0, autoPlay = true) {
    this.accumulatedSeconds = initialSeconds;
    this.playing = autoPlay;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public pause(nowMs?: number): void {
    if (this.playing && nowMs !== undefined && this.lastTimestampMs !== null) {
      const delta = Math.max(0, (nowMs - this.lastTimestampMs) / 1000);
      this.accumulatedSeconds += Math.min(delta, 0.25);
    }
    this.playing = false;
    this.lastTimestampMs = null;
  }

  public resume(nowMs?: number): void {
    if (!this.playing) {
      this.playing = true;
      this.lastTimestampMs = nowMs ?? null;
    }
  }

  public seek(seconds: number): void {
    this.accumulatedSeconds = seconds;
    this.lastTimestampMs = null;
  }

  public tick(nowMs: number): number {
    if (!this.playing) {
      this.lastTimestampMs = null;
      return this.accumulatedSeconds;
    }
    if (this.lastTimestampMs === null) {
      this.lastTimestampMs = nowMs;
      return this.accumulatedSeconds;
    }
    const rawDelta = Math.max(0, (nowMs - this.lastTimestampMs) / 1000);
    // Clamp huge frame jumps so tab wakeups resume cleanly from paused position
    const delta = Math.min(rawDelta, 0.25);
    this.accumulatedSeconds += delta;
    this.lastTimestampMs = nowMs;
    return this.accumulatedSeconds;
  }

  public getSeconds(): number {
    return this.accumulatedSeconds;
  }
}

/**
 * Rolling frame-interval monitor: triggers step-down if two consecutive 2-second
 * windows exceed P95 > 35ms after an initial warm-up period.
 */
export class FrameBudgetMonitor {
  private readonly warmupMs: number;
  private readonly windowMs: number;
  private readonly p95ThresholdMs: number;
  private elapsedWarmupMs = 0;
  private windowElapsedMs = 0;
  private samples: number[] = [];
  private consecutiveSlowWindows = 0;

  constructor(warmupMs = 3000, windowMs = 2000, p95ThresholdMs = 35) {
    this.warmupMs = warmupMs;
    this.windowMs = windowMs;
    this.p95ThresholdMs = p95ThresholdMs;
  }

  public recordFrame(deltaMs: number): boolean {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0 || deltaMs > 250) {
      return false;
    }
    if (this.elapsedWarmupMs < this.warmupMs) {
      this.elapsedWarmupMs += deltaMs;
      return false;
    }

    this.samples.push(deltaMs);
    this.windowElapsedMs += deltaMs;

    if (this.windowElapsedMs < this.windowMs) {
      return false;
    }

    const sorted = [...this.samples].sort((a, b) => a - b);
    const p95Index = Math.min(
      sorted.length - 1,
      Math.floor(sorted.length * 0.95)
    );
    const p95 = sorted[p95Index] ?? 0;

    this.samples = [];
    this.windowElapsedMs = 0;

    if (p95 > this.p95ThresholdMs) {
      this.consecutiveSlowWindows += 1;
    } else {
      this.consecutiveSlowWindows = 0;
    }

    if (this.consecutiveSlowWindows >= 2) {
      this.consecutiveSlowWindows = 0;
      return true;
    }
    return false;
  }

  public reset(): void {
    this.samples = [];
    this.windowElapsedMs = 0;
    this.consecutiveSlowWindows = 0;
  }
}
