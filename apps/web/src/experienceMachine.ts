import {
  getShowcaseSceneMeta,
  SHOWCASE_SCENES,
  ShowcaseSceneId,
  ShowcaseVisualMode,
} from "@christmas/tree-engine";
import { ShowcaseStagePhase } from "./gestureMath";

export interface ExperienceSnapshot {
  phase: ShowcaseStagePhase;
  selectedIndex: number;
  selectedSceneId: ShowcaseSceneId;
  scatterProgress: number;
  reformRipple: number;
  expandProgress: number;
  collectProgress: number;
  playLocalSeconds: number;
  playDurationSeconds: number;
  playbackSeq: number;
  showcaseMode: ShowcaseVisualMode;
}

export interface ExperienceEvents {
  onPhaseChange?: (
    nextPhase: ShowcaseStagePhase,
    prevPhase: ShowcaseStagePhase
  ) => void;
  onSceneComplete?: (
    sceneId: ShowcaseSceneId,
    playbackSeq: number,
    boundCardKey: string
  ) => void;
}

const SCATTER_DURATION_SEC = 0.88;
const EXPAND_DURATION_SEC = 0.45;
const COLLECT_DURATION_SEC = 0.68;
const REFORM_FULL_DURATION_SEC = 0.82;
const REFORM_RIPPLE_DURATION_SEC = 0.85;

/**
 * Deterministic 7-state experience state machine:
 * TREE -> SCATTER -> SELECT -> EXPAND -> PLAY -> COLLECT -> SELECT,
 * with REFORM available as highest-priority exit from any non-TREE phase.
 */
export class FiveSceneExperienceMachine {
  private phase: ShowcaseStagePhase = "TREE";
  private selectedIndex = 0;
  private scatterProgress = 0;
  private reformStartScatter = 1;
  private reformElapsedSec = 0;
  private reformDurationSec = REFORM_FULL_DURATION_SEC;
  private reformRippleElapsedSec: number | null = null;

  private expandProgress = 0;
  private collectProgress = 0;
  private playLocalSeconds = 0;
  private playbackSeq = 0;
  private activePlayCardKey = "default-home";
  private frozen = false;
  private reducedMotion = false;

  constructor(private readonly events: ExperienceEvents = {}) {}

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  public setFrozen(frozen: boolean): void {
    this.frozen = frozen;
  }

  public isFrozen(): boolean {
    return this.frozen;
  }

  public getPhase(): ShowcaseStagePhase {
    return this.phase;
  }

  public getSelectedSceneId(): ShowcaseSceneId {
    return SHOWCASE_SCENES[this.selectedIndex]?.id ?? "orbit";
  }

  public getSelectedIndex(): number {
    return this.selectedIndex;
  }

  /** Entering SCATTER from TREE */
  public triggerScatter(): boolean {
    if (this.phase !== "TREE") return false;
    this.reformRippleElapsedSec = null;
    if (this.reducedMotion) {
      this.scatterProgress = 1;
      this.transitionTo("SELECT");
      return true;
    }
    this.transitionTo("SCATTER");
    return true;
  }

  /** Select by exact slot index (0..4) in SELECT */
  public selectByIndex(index: number): boolean {
    if (this.phase !== "SELECT") return false;
    const count = SHOWCASE_SCENES.length;
    this.selectedIndex = ((index % count) + count) % count;
    return true;
  }

  /** Step selection (+1 = next, -1 = previous) in SELECT */
  public stepSelection(delta: 1 | -1): ShowcaseSceneId | null {
    if (this.phase !== "SELECT") return null;
    const count = SHOWCASE_SCENES.length;
    this.selectedIndex = (((this.selectedIndex + delta) % count) + count) % count;
    return this.getSelectedSceneId();
  }

  /** Expand & play currently selected scene from SELECT */
  public triggerPlaySelected(cardKey = "default-home"): boolean {
    if (this.phase !== "SELECT") return false;
    this.playbackSeq += 1;
    this.activePlayCardKey = cardKey;
    this.playLocalSeconds = 0;
    this.collectProgress = 0;
    if (this.reducedMotion) {
      this.expandProgress = 1;
      this.transitionTo("PLAY");
      return true;
    }
    this.expandProgress = 0;
    this.transitionTo("EXPAND");
    return true;
  }

  /** Immediately resets to TREE (e.g. on WebGL context loss or switching cards) */
  public resetToTree(): void {
    this.playbackSeq += 1;
    this.scatterProgress = 0;
    this.expandProgress = 0;
    this.collectProgress = 0;
    this.playLocalSeconds = 0;
    this.reformRippleElapsedSec = null;
    this.transitionTo("TREE");
  }

  /** Return from PLAY/EXPAND directly to SELECT without reforming tree */
  public returnToSelect(): boolean {
    if (this.phase !== "PLAY" && this.phase !== "EXPAND") return false;
    const meta = getShowcaseSceneMeta(this.getSelectedSceneId());
    if (this.phase === "PLAY" && this.playLocalSeconds >= meta.durationSeconds) {
      this.events.onSceneComplete?.(
        this.getSelectedSceneId(),
        this.playbackSeq,
        this.activePlayCardKey
      );
    }
    this.playbackSeq += 1; // Invalidate stale callbacks
    this.expandProgress = 0;
    this.collectProgress = 0;
    this.playLocalSeconds = 0;
    this.scatterProgress = 1;
    this.transitionTo("SELECT");
    return true;
  }

  /** Highest-priority return to Christmas tree from any expanded/scattered phase */
  public triggerReformToTree(): boolean {
    if (this.phase === "TREE" || this.phase === "REFORM") return false;

    // If natural end was already reached on this exact frame, honor collection before reforming
    const meta = getShowcaseSceneMeta(this.getSelectedSceneId());
    if (this.phase === "PLAY" && this.playLocalSeconds >= meta.durationSeconds) {
      this.events.onSceneComplete?.(
        this.getSelectedSceneId(),
        this.playbackSeq,
        this.activePlayCardKey
      );
    }

    this.playbackSeq += 1; // Cancel any in-flight play/collect completion
    this.expandProgress = 0;
    this.collectProgress = 0;
    this.playLocalSeconds = 0;

    if (this.reducedMotion || this.scatterProgress <= 0.02) {
      this.scatterProgress = 0;
      this.reformRippleElapsedSec = 0;
      this.transitionTo("TREE");
      return true;
    }

    this.reformStartScatter = this.scatterProgress;
    this.reformElapsedSec = 0;
    this.reformDurationSec = Math.max(
      0.24,
      REFORM_FULL_DURATION_SEC * this.reformStartScatter
    );
    this.transitionTo("REFORM");
    return true;
  }

  public tick(rawDtSec: number): ExperienceSnapshot {
    const elapsed = this.frozen || !Number.isFinite(rawDtSec) ? 0 : Math.max(0, rawDtSec);
    const dt = Math.min(0.15, elapsed);

    if (this.reformRippleElapsedSec !== null && !this.frozen) {
      this.reformRippleElapsedSec += dt;
      if (this.reformRippleElapsedSec >= REFORM_RIPPLE_DURATION_SEC) {
        this.reformRippleElapsedSec = null;
      }
    }

    switch (this.phase) {
      case "SCATTER": {
        this.scatterProgress = Math.min(
          1,
          this.scatterProgress + dt / SCATTER_DURATION_SEC
        );
        if (this.scatterProgress >= 1) {
          this.scatterProgress = 1;
          this.transitionTo("SELECT");
        }
        break;
      }
      case "EXPAND": {
        this.scatterProgress = 1;
        this.expandProgress = Math.min(
          1,
          this.expandProgress + dt / EXPAND_DURATION_SEC
        );
        if (this.expandProgress >= 1) {
          this.expandProgress = 1;
          this.playLocalSeconds = 0;
          this.transitionTo("PLAY");
        }
        break;
      }
      case "PLAY": {
        this.scatterProgress = 1;
        const meta = getShowcaseSceneMeta(this.getSelectedSceneId());
        // The five-second performance follows foreground time even on slow frames.
        this.playLocalSeconds += elapsed;
        if (this.playLocalSeconds >= meta.durationSeconds) {
          this.playLocalSeconds = meta.durationSeconds;
          // Immediately credit badge collection on natural completion
          this.events.onSceneComplete?.(
            this.getSelectedSceneId(),
            this.playbackSeq,
            this.activePlayCardKey
          );
          if (this.reducedMotion) {
            this.collectProgress = 0;
            this.transitionTo("SELECT");
          } else {
            this.collectProgress = 0;
            this.transitionTo("COLLECT");
          }
        }
        break;
      }
      case "COLLECT": {
        this.scatterProgress = 1;
        this.collectProgress = Math.min(
          1,
          this.collectProgress + dt / COLLECT_DURATION_SEC
        );
        if (this.collectProgress >= 1) {
          this.collectProgress = 0;
          this.expandProgress = 0;
          this.transitionTo("SELECT");
        }
        break;
      }
      case "REFORM": {
        this.reformElapsedSec += dt;
        const u = Math.min(1, this.reformElapsedSec / this.reformDurationSec);
        const eased = 1 - u * u * (3 - 2 * u);
        this.scatterProgress = Math.max(0, this.reformStartScatter * eased);
        if (u >= 1 || this.scatterProgress <= 0.001) {
          this.scatterProgress = 0;
          this.reformRippleElapsedSec = 0;
          this.transitionTo("TREE");
        }
        break;
      }
      default:
        break;
    }

    return this.getSnapshot();
  }

  public getSnapshot(): ExperienceSnapshot {
    const selectedSceneId = this.getSelectedSceneId();
    const meta = getShowcaseSceneMeta(selectedSceneId);

    let showcaseMode: ShowcaseVisualMode = "hidden";
    if (this.phase === "SELECT") showcaseMode = "preview";
    else if (this.phase === "EXPAND") showcaseMode = "expanding";
    else if (this.phase === "PLAY") showcaseMode = "playing";
    else if (this.phase === "COLLECT") showcaseMode = "collecting";

    const reformRipple =
      this.reformRippleElapsedSec !== null
        ? Math.min(1, this.reformRippleElapsedSec / REFORM_RIPPLE_DURATION_SEC)
        : 0;

    return {
      phase: this.phase,
      selectedIndex: this.selectedIndex,
      selectedSceneId,
      scatterProgress: this.scatterProgress,
      reformRipple,
      expandProgress: this.expandProgress,
      collectProgress: this.collectProgress,
      playLocalSeconds: this.playLocalSeconds,
      playDurationSeconds: meta.durationSeconds,
      playbackSeq: this.playbackSeq,
      showcaseMode,
    };
  }

  private transitionTo(next: ShowcaseStagePhase): void {
    if (this.phase === next) return;
    const prev = this.phase;
    this.phase = next;
    this.events.onPhaseChange?.(next, prev);
  }
}
