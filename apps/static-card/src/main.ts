import "./style.css";
import {
  createScene,
  createThemePosterDataUrl,
  TreeSceneController,
} from "@christmas/tree-engine";

const posterEl = document.querySelector<HTMLImageElement>("#scene-poster")!;
const canvasEl = document.querySelector<HTMLCanvasElement>("#scene-canvas")!;

function updatePosterSource(): void {
  const aspect =
    window.innerWidth < window.innerHeight ? "portrait" : "landscape";
  posterEl.src = createThemePosterDataUrl("douyin-rose-gold", aspect);
}

updatePosterSource();

const reducedMotionQuery = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// Optional ?intro=1 plays a one-shot 6s progressive growth (0% -> 100%) with zero UI buttons
const searchParams = new URLSearchParams(window.location.search);
const wantsIntroGrowth =
  searchParams.get("intro") === "1" && !reducedMotionQuery.matches;
const INTRO_DURATION_SECONDS = 6.0;

let controller: TreeSceneController | null = null;
let introElapsedSeconds = 0;
let introLastMs: number | null = null;
let introRafId: number | null = null;

function stopIntroLoop(): void {
  if (introRafId !== null) {
    cancelAnimationFrame(introRafId);
    introRafId = null;
  }
  introLastMs = null;
}

function stepIntroGrowth(nowMs: number): void {
  if (!controller || introElapsedSeconds >= INTRO_DURATION_SECONDS) {
    stopIntroLoop();
    return;
  }
  introRafId = requestAnimationFrame(stepIntroGrowth);
  if (document.hidden) {
    introLastMs = null;
    return;
  }
  if (introLastMs === null) {
    introLastMs = nowMs;
    return;
  }
  const dt = Math.min(0.25, Math.max(0, (nowMs - introLastMs) / 1000));
  introLastMs = nowMs;
  introElapsedSeconds = Math.min(
    INTRO_DURATION_SECONDS,
    introElapsedSeconds + dt
  );
  const p = introElapsedSeconds / INTRO_DURATION_SECONDS;
  controller.setRevealProgress(p);
  if (p >= 1) {
    controller.triggerCompletionPulse();
    stopIntroLoop();
  }
}

try {
  controller = createScene(canvasEl, {
    presetId: "douyin-rose-gold",
    initialRevealProgress: wantsIntroGrowth ? 0 : 1,
    autoPlay: !reducedMotionQuery.matches,
    enableInteraction: false,
    autoStepDown: true,
    onFirstFrame: () => {
      posterEl.classList.add("is-hidden");
    },
    onContextLostChange: (isLost) => {
      if (isLost) {
        updatePosterSource();
        posterEl.classList.remove("is-hidden");
      } else {
        posterEl.classList.add("is-hidden");
      }
    },
  });

  const syncViewport = (): void => {
    const vv = window.visualViewport;
    const width = vv ? vv.width : window.innerWidth;
    const height = vv ? vv.height : window.innerHeight;
    controller?.resize(width, height, window.devicePixelRatio || 1);
  };

  syncViewport();
  if (reducedMotionQuery.matches) {
    controller.setRevealProgress(1);
    controller.renderAt(0);
  } else {
    controller.start();
    if (wantsIntroGrowth) {
      introRafId = requestAnimationFrame(stepIntroGrowth);
    }
  }

  window.addEventListener("resize", () => {
    updatePosterSource();
    syncViewport();
  });

  document.addEventListener("visibilitychange", () => {
    if (!controller) return;
    if (document.hidden) {
      introLastMs = null;
      controller.pause();
    } else if (!reducedMotionQuery.matches) {
      controller.resume();
    }
  });

  reducedMotionQuery.addEventListener("change", (event) => {
    if (!controller) return;
    if (event.matches) {
      stopIntroLoop();
      controller.setRevealProgress(1);
      controller.pause();
      controller.renderAt(0);
    } else if (!document.hidden) {
      controller.resume();
      controller.start();
    }
  });

  (
    window as unknown as {
      __christmasScene?: Pick<
        TreeSceneController,
        | "renderAt"
        | "pause"
        | "resume"
        | "getQuality"
        | "setRevealProgress"
        | "getRevealProgress"
      >;
    }
  ).__christmasScene = {
    renderAt: (sec: number) => {
      controller?.pause();
      controller?.renderAt(sec);
    },
    pause: () => controller?.pause(),
    resume: () => controller?.resume(),
    getQuality: () => controller?.getQuality() ?? "balanced",
    setRevealProgress: (p: number) => {
      stopIntroLoop();
      controller?.setRevealProgress(p);
    },
    getRevealProgress: () => controller?.getRevealProgress() ?? 1,
  };
} catch {
  posterEl.classList.remove("is-hidden");
}
