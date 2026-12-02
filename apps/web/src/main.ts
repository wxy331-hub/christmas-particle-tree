import "./style.css";
import {
  createScene,
  createThemePosterDataUrl,
  isPresetId,
  PresetId,
  TREE_PRESETS,
  TreeSceneController,
} from "@christmas/tree-engine";
import {
  ApiClientError,
  createWishCard,
  fetchWishCard,
  sparkWishCard,
  WishCardRecord,
} from "./api";
import { MusicBoxPlayer } from "./audio";
import { HandCameraController } from "./handCamera";
import {
  CardDraftInput,
  CardRevealMode,
  getOrCreateClientToken,
  isRevealMode,
  isValidSlug,
  validateFullDraft,
  validateHeadline,
  validateMessage,
  validateRecipient,
  validateSender,
} from "./validation";

// --- DOM Elements ---
const stageEl = document.querySelector<HTMLElement>("#stage")!;
const posterEl = document.querySelector<HTMLImageElement>("#scene-poster")!;
const canvasEl = document.querySelector<HTMLCanvasElement>("#scene-canvas")!;
const loadingPillEl = document.querySelector<HTMLElement>("#card-loading-pill")!;
const previewBannerEl = document.querySelector<HTMLElement>("#preview-banner")!;
const btnExitPreview = document.querySelector<HTMLButtonElement>("#btn-exit-preview")!;
const greetingTitleEl = document.querySelector<HTMLHeadingElement>("#greeting-title")!;
const hudBottomEl = document.querySelector<HTMLElement>("#hud-bottom")!;

// Camera Guard & Constellation Mirror
const cameraGuardWidgetEl = document.querySelector<HTMLElement>("#camera-guard-widget")!;
const mirrorFrameEl = document.querySelector<HTMLElement>("#mirror-frame")!;
const mirrorCanvasEl = document.querySelector<HTMLCanvasElement>("#constellation-mirror")!;
const mirrorPostureBadgeEl = document.querySelector<HTMLElement>("#mirror-posture-badge")!;
const btnCameraGuardStop = document.querySelector<HTMLButtonElement>("#btn-camera-guard-stop")!;

// Seal & Wish Panels
const sealPanelEl = document.querySelector<HTMLElement>("#seal-panel")!;
const sealRecipientEl = document.querySelector<HTMLElement>("#seal-recipient")!;
const btnSealCamera = document.querySelector<HTMLButtonElement>("#btn-seal-camera")!;
const btnSealDirectOpen = document.querySelector<HTMLButtonElement>("#btn-seal-direct-open")!;

const wishPanelEl = document.querySelector<HTMLElement>("#wish-panel")!;
const wishRecipientEl = document.querySelector<HTMLElement>("#wish-recipient")!;
const btnToggleWish = document.querySelector<HTMLButtonElement>("#btn-toggle-wish")!;
const wishFullHeadlineEl = document.querySelector<HTMLElement>("#wish-full-headline")!;
const wishMessageEl = document.querySelector<HTMLElement>("#wish-message")!;
const wishSenderEl = document.querySelector<HTMLElement>("#wish-sender")!;
const btnSpark = document.querySelector<HTMLButtonElement>("#btn-spark")!;
const btnMakeOwn = document.querySelector<HTMLButtonElement>("#btn-make-own")!;
const sparkFeedbackEl = document.querySelector<HTMLElement>("#spark-feedback")!;

// Notice Panel
const noticePanelEl = document.querySelector<HTMLElement>("#notice-panel")!;
const noticeTextEl = document.querySelector<HTMLElement>("#notice-text")!;
const btnRetryLoad = document.querySelector<HTMLButtonElement>("#btn-retry-load")!;
const btnNoticeCreate = document.querySelector<HTMLButtonElement>("#btn-notice-create")!;

// Unified Star-Track & Hand-Gesture Panel
const gestureStagePanelEl = document.querySelector<HTMLElement>("#gesture-stage-panel")!;
const revealStageReadoutEl = document.querySelector<HTMLElement>("#reveal-stage-readout")!;
const btnCloseStagePanel = document.querySelector<HTMLButtonElement>("#btn-close-stage-panel")!;
const inputRevealSlider = document.querySelector<HTMLInputElement>("#input-reveal-slider")!;
const btnAutoGrow = document.querySelector<HTMLButtonElement>("#btn-auto-grow")!;
const btnPanelCamera = document.querySelector<HTMLButtonElement>("#btn-panel-camera")!;
const btnResumeGestureProgress = document.querySelector<HTMLButtonElement>("#btn-resume-gesture-progress")!;
const cameraRunningOptionsEl = document.querySelector<HTMLElement>("#camera-running-options")!;
const btnPalmFollow = document.querySelector<HTMLButtonElement>("#btn-palm-follow")!;
const btnMirrorVideo = document.querySelector<HTMLButtonElement>("#btn-mirror-video")!;
const cameraStatusTextEl = document.querySelector<HTMLElement>("#camera-status-text")!;

// Dock & Restore
const controlDockEl = document.querySelector<HTMLElement>("#control-dock")!;
const btnOpenCustomize = document.querySelector<HTMLButtonElement>("#btn-open-customize")!;
const btnOpenGesture = document.querySelector<HTMLButtonElement>("#btn-open-gesture")!;
const btnOpenGrowth = document.querySelector<HTMLButtonElement>("#btn-open-growth")!;
const btnMusicBox = document.querySelector<HTMLButtonElement>("#btn-music-box")!;
const btnMotionToggle = document.querySelector<HTMLButtonElement>("#btn-motion-toggle")!;
const btnResetView = document.querySelector<HTMLButtonElement>("#btn-reset-view")!;
const btnHideUi = document.querySelector<HTMLButtonElement>("#btn-hide-ui")!;
const btnShowUi = document.querySelector<HTMLButtonElement>("#btn-show-ui")!;

// Dialog & Form
const dialogEl = document.querySelector<HTMLDialogElement>("#customize-dialog")!;
const formViewEl = document.querySelector<HTMLElement>("#dialog-form-view")!;
const resultViewEl = document.querySelector<HTMLElement>("#dialog-result-view")!;
const resultTitleEl = document.querySelector<HTMLHeadingElement>("#result-title")!;
const formEl = document.querySelector<HTMLFormElement>("#customize-form")!;
const btnDialogCloseTop = document.querySelector<HTMLButtonElement>("#btn-dialog-close-top")!;
const btnResultCloseTop = document.querySelector<HTMLButtonElement>("#btn-result-close-top")!;
const btnDialogCancel = document.querySelector<HTMLButtonElement>("#btn-dialog-cancel")!;
const btnSubmitCard = document.querySelector<HTMLButtonElement>("#btn-submit-card")!;
const submitErrorBannerEl = document.querySelector<HTMLElement>("#form-submit-error")!;
const submitErrorTextEl = document.querySelector<HTMLElement>("#form-submit-error-text")!;

const inputHeadline = document.querySelector<HTMLInputElement>("#input-headline")!;
const inputRecipient = document.querySelector<HTMLInputElement>("#input-recipient")!;
const inputMessage = document.querySelector<HTMLTextAreaElement>("#input-message")!;
const inputSender = document.querySelector<HTMLInputElement>("#input-sender")!;

const countHeadlineEl = document.querySelector<HTMLElement>("#count-headline")!;
const countRecipientEl = document.querySelector<HTMLElement>("#count-recipient")!;
const countMessageEl = document.querySelector<HTMLElement>("#count-message")!;
const countSenderEl = document.querySelector<HTMLElement>("#count-sender")!;

const outputShareUrlEl = document.querySelector<HTMLInputElement>("#output-share-url")!;
const btnCopyUrl = document.querySelector<HTMLButtonElement>("#btn-copy-url")!;
const copyFeedbackEl = document.querySelector<HTMLElement>("#copy-feedback")!;
const btnPreviewRecipient = document.querySelector<HTMLButtonElement>("#btn-preview-recipient")!;
const btnContinueEdit = document.querySelector<HTMLButtonElement>("#btn-continue-edit")!;
const btnCreateAnother = document.querySelector<HTMLButtonElement>("#btn-create-another")!;

const liveAnnouncerEl = document.querySelector<HTMLElement>("#live-announcer")!;

// --- Accessibility Live Announcer (only discrete events, never spammed per frame) ---
let announceTimer: number | undefined;
function announcePolite(message: string, delayMs = 120): void {
  window.clearTimeout(announceTimer);
  liveAnnouncerEl.textContent = "";
  announceTimer = window.setTimeout(() => {
    liveAnnouncerEl.textContent = message;
  }, delayMs);
}

// --- Storage Helpers ---
const DRAFT_STORAGE_KEY = "christmas_tree_draft_v2";
const GENERATED_CARD_STORAGE_KEY = "christmas_tree_generated_v2";
const UNSEALED_SLUGS_KEY = "christmas_tree_unsealed_slugs_v1";

function hasPersistedUnseal(slug: string): boolean {
  try {
    const raw = window.localStorage.getItem(UNSEALED_SLUGS_KEY);
    if (!raw) return false;
    const arr = JSON.parse(raw) as unknown;
    return Array.isArray(arr) && arr.includes(slug);
  } catch {
    return false;
  }
}

function persistUnseal(slug: string): void {
  try {
    const raw = window.localStorage.getItem(UNSEALED_SLUGS_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
    if (!list.includes(slug)) {
      list.push(slug);
      window.localStorage.setItem(
        UNSEALED_SLUGS_KEY,
        JSON.stringify(list.slice(-100))
      );
    }
  } catch {
    // Ignore private-mode storage restriction
  }
}

let memoryDraft: CardDraftInput = {
  presetId: "douyin-rose-gold",
  revealMode: "summon",
  headline: "",
  recipient: "",
  message: "",
  sender: "",
};
let lastGeneratedResult: { card: WishCardRecord; shareUrl: string } | null = null;

function loadSessionState(): void {
  try {
    const savedDraft = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (savedDraft) {
      const parsed = JSON.parse(savedDraft) as Partial<CardDraftInput>;
      memoryDraft = {
        presetId: isPresetId(parsed.presetId) ? parsed.presetId : "douyin-rose-gold",
        revealMode: isRevealMode(parsed.revealMode) ? parsed.revealMode : "summon",
        headline: typeof parsed.headline === "string" ? parsed.headline : "",
        recipient: typeof parsed.recipient === "string" ? parsed.recipient : "",
        message: typeof parsed.message === "string" ? parsed.message : "",
        sender: typeof parsed.sender === "string" ? parsed.sender : "",
      };
    }
    const savedGen = window.sessionStorage.getItem(GENERATED_CARD_STORAGE_KEY);
    if (savedGen) {
      const parsedGen = JSON.parse(savedGen) as {
        card?: WishCardRecord;
        shareUrl?: string;
      };
      if (parsedGen?.card?.slug && parsedGen.shareUrl) {
        lastGeneratedResult = {
          card: parsedGen.card,
          shareUrl: parsedGen.shareUrl,
        };
      }
    }
  } catch {
    // Fallback to memory
  }
}

function saveDraftState(draft: CardDraftInput): void {
  memoryDraft = { ...draft };
  try {
    window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(memoryDraft));
  } catch {
    // Ignore
  }
}

function saveGeneratedState(
  result: { card: WishCardRecord; shareUrl: string } | null
): void {
  lastGeneratedResult = result;
  try {
    if (result) {
      window.sessionStorage.setItem(
        GENERATED_CARD_STORAGE_KEY,
        JSON.stringify(result)
      );
    } else {
      window.sessionStorage.removeItem(GENERATED_CARD_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
  syncDockPrimaryLabel();
}

loadSessionState();

// --- Application View & Progress Ownership State ---
interface ViewState {
  mode: "home" | "recipient" | "error";
  presetId: PresetId;
  headline: string;
  card: WishCardRecord | null;
  viewerHasSparked: boolean;
  wishCollapsed: boolean;
  cardUnsealed: boolean;
  revealProgress: number;
  errorMessage: string;
  errorCanRetry: boolean;
}

let underlyingView: ViewState = {
  mode: "home",
  presetId: "douyin-rose-gold",
  headline: "Merry Christmas",
  card: null,
  viewerHasSparked: false,
  wishCollapsed: false,
  cardUnsealed: true,
  revealProgress: 1,
  errorMessage: "",
  errorCanRetry: false,
};

let activeView: ViewState = underlyingView;
let isCreatorPreviewMode = false;
let isReEditingAfterGenerate = false;
let editingFromGeneratedSlug: string | null = null;
let sparkCooldownUntilMs = 0;
let isUiHidden = false;
let wishCollapsedBeforeHide = false;
let stagePanelOpenBeforeHide = false;
let webglDegraded = false;

// Progress ownership: "gesture" | "auto" | "manual"
let progressOwner: "gesture" | "auto" | "manual" = "gesture";
let palmFollowEnabled = false;
let autoGrowActive = false;
let autoGrowPausedMidway = false;
let autoGrowRafId: number | null = null;
let autoGrowLastMs: number | null = null;
let completionCelebratedForRun = true; // Initially at 100%, arm when < 0.96

const AUTO_GROW_DURATION_SEC = 5.6;

const clientToken = getOrCreateClientToken();
const musicBox = new MusicBoxPlayer();
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let userMotionOverride: boolean | null = null;

function shouldPlayAnimation(): boolean {
  if (userMotionOverride !== null) return userMotionOverride;
  return !reducedMotionQuery.matches;
}

// --- Stage Readout & Progress Controller ---
function describeRevealStage(p: number): string {
  if (p >= 0.995) return "树顶星已点亮";
  if (p >= 0.88) return "正在点亮树顶五角星";
  if (p >= 0.42) return "树身与流光丝带生长中";
  if (p >= 0.14) return "正在凝聚圆锥树身";
  return "正在唤醒底部星环";
}

function updateAutoGrowButtonLabel(): void {
  if (autoGrowActive) {
    btnAutoGrow.textContent = "暂停生长";
  } else if (activeView.revealProgress >= 0.995) {
    btnAutoGrow.textContent = "重新生长";
  } else if (autoGrowPausedMidway && activeView.revealProgress > 0.01) {
    btnAutoGrow.textContent = "继续生长";
  } else {
    btnAutoGrow.textContent = "自动生长";
  }
}

function syncResumeGestureButton(): void {
  const camRunning = cameraController.getStatus() === "running";
  btnResumeGestureProgress.hidden = !(camRunning && progressOwner !== "gesture");
}

function applyRevealProgress(
  nextP: number,
  options: { celebrateOnComplete?: boolean } = {}
): void {
  const clamped = Math.min(1, Math.max(0, nextP));
  activeView.revealProgress = clamped;
  sceneController?.setRevealProgress(clamped);

  if (clamped < 0.95) {
    completionCelebratedForRun = false;
  }

  const pct = Math.round(clamped * 100);
  const desc = describeRevealStage(clamped);
  inputRevealSlider.value = String(pct);
  inputRevealSlider.setAttribute("aria-valuetext", `${pct}%，${desc}`);
  revealStageReadoutEl.textContent = `${pct}% · ${desc}`;

  if (clamped >= 0.995) {
    if (!completionCelebratedForRun && (options.celebrateOnComplete ?? true)) {
      completionCelebratedForRun = true;
      if (shouldPlayAnimation()) {
        sceneController?.triggerCompletionPulse();
      }
      musicBox.playStarChimeIfActive();
    }
    if (activeView.mode === "recipient" && !activeView.cardUnsealed) {
      unsealActiveCard({ moveFocusToWish: false, collapseStageOnNarrow: true });
    }
  }

  updateAutoGrowButtonLabel();
}

function stopAutoGrow(markPaused = false): void {
  autoGrowActive = false;
  autoGrowPausedMidway = markPaused && activeView.revealProgress < 0.995;
  autoGrowLastMs = null;
  if (autoGrowRafId !== null) {
    cancelAnimationFrame(autoGrowRafId);
    autoGrowRafId = null;
  }
  updateAutoGrowButtonLabel();
}

function startAutoGrowFromCurrent(restartIfFull = true): void {
  if (webglDegraded) return;
  progressOwner = "auto";
  syncResumeGestureButton();

  if (activeView.revealProgress >= 0.995 && restartIfFull) {
    completionCelebratedForRun = false;
    applyRevealProgress(0, { celebrateOnComplete: false });
  }
  autoGrowActive = true;
  autoGrowPausedMidway = false;
  autoGrowLastMs = null;
  updateAutoGrowButtonLabel();

  const step = (nowMs: number): void => {
    if (!autoGrowActive) return;
    autoGrowRafId = requestAnimationFrame(step);
    if (document.hidden) {
      autoGrowLastMs = null;
      return;
    }
    if (autoGrowLastMs === null) {
      autoGrowLastMs = nowMs;
      return;
    }
    const dt = Math.min(0.2, Math.max(0, (nowMs - autoGrowLastMs) / 1000));
    autoGrowLastMs = nowMs;
    const next = Math.min(
      1,
      activeView.revealProgress + dt / AUTO_GROW_DURATION_SEC
    );
    applyRevealProgress(next, { celebrateOnComplete: true });
    if (next >= 1) {
      stopAutoGrow(false);
    }
  };

  if (autoGrowRafId === null) {
    autoGrowRafId = requestAnimationFrame(step);
  }
}

// --- Stage Panel Visibility ---
function setStagePanelOpen(open: boolean): void {
  if (webglDegraded) {
    gestureStagePanelEl.hidden = true;
    btnOpenGesture.hidden = true;
    btnOpenGrowth.hidden = true;
    return;
  }
  btnOpenGesture.hidden = false;
  btnOpenGrowth.hidden = false;
  gestureStagePanelEl.hidden = !open;
  btnOpenGesture.setAttribute("aria-expanded", open ? "true" : "false");
  btnOpenGrowth.setAttribute("aria-expanded", open ? "true" : "false");
}

// --- Seal & Unseal Recipient Wish Logic (Decoupled from tree progress per UX review #1) ---
function unsealActiveCard(opts: {
  moveFocusToWish: boolean;
  collapseStageOnNarrow: boolean;
}): void {
  if (!activeView.card || activeView.cardUnsealed) return;
  activeView.cardUnsealed = true;

  if (!isCreatorPreviewMode) {
    persistUnseal(activeView.card.slug);
  }

  sealPanelEl.hidden = true;
  renderWishCardUI(
    activeView.card,
    activeView.viewerHasSparked,
    activeView.wishCollapsed
  );

  // On narrow screens, collapse the stage slider bar once unsealed so wish card has room
  if (
    opts.collapseStageOnNarrow &&
    window.innerWidth <= 680 &&
    cameraController.getStatus() !== "running"
  ) {
    setStagePanelOpen(false);
  }

  announcePolite("圣诞树已点亮，专属祝福已展开");
  if (opts.moveFocusToWish) {
    wishRecipientEl.focus();
  }
}

// --- Poster & Headline Helpers ---
const CJK_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

function applyThemeVisuals(presetId: PresetId, headlineText: string): void {
  const preset = TREE_PRESETS[presetId];
  const displayHeadline = headlineText.trim() || "Merry Christmas";
  greetingTitleEl.textContent = displayHeadline;
  const hasCjk = CJK_REGEX.test(displayHeadline);
  greetingTitleEl.classList.toggle("is-cjk", hasCjk);
  greetingTitleEl.lang = hasCjk ? "zh-CN" : "en";

  document.documentElement.style.setProperty("--bg-cosmos", preset.backgroundHex);
  document.documentElement.style.setProperty("--ink-blossom", preset.headlineColor);
  document.documentElement.style.setProperty(
    "--accent-rose-glow",
    preset.headlineGlowPrimary
  );
  document.documentElement.style.setProperty(
    "--accent-rose-soft",
    preset.headlineGlowSecondary
  );

  const aspect =
    window.innerWidth < window.innerHeight ? "portrait" : "landscape";
  posterEl.src = createThemePosterDataUrl(presetId, aspect);
  sceneController?.setPreset(presetId);
}

function syncDockPrimaryLabel(): void {
  btnOpenCustomize.textContent =
    lastGeneratedResult && !isCreatorPreviewMode
      ? "查看已生成链接"
      : "定制祝福";
}

function updateSparkButtonDisplay(
  sparkCount: number,
  sparked: boolean,
  loading = false
): void {
  if (loading) {
    btnSpark.disabled = true;
    btnSpark.textContent = "正在点亮…";
    return;
  }
  btnSpark.disabled = sparked;
  if (sparked) {
    btnSpark.textContent = `✦ 星光已送达 · ${sparkCount}`;
  } else if (sparkCount > 0) {
    btnSpark.textContent = `✦ 点亮一颗星 · ${sparkCount}`;
  } else {
    btnSpark.textContent = "✦ 点亮一颗星";
  }
}

function renderWishCardUI(
  card: WishCardRecord,
  viewerHasSparked: boolean,
  collapsed = false
): void {
  noticePanelEl.hidden = true;
  sealPanelEl.hidden = true;
  wishPanelEl.hidden = false;
  wishRecipientEl.textContent = `给 ${card.recipient}`;
  wishMessageEl.textContent = card.message;

  if (card.headline !== "Merry Christmas") {
    wishFullHeadlineEl.textContent = card.headline;
    wishFullHeadlineEl.hidden = false;
  } else {
    wishFullHeadlineEl.hidden = true;
  }

  if (card.sender) {
    wishSenderEl.textContent = `— ${card.sender}`;
    wishSenderEl.hidden = false;
  } else {
    wishSenderEl.textContent = "";
    wishSenderEl.hidden = true;
  }

  wishPanelEl.classList.toggle("is-collapsed", collapsed);
  btnToggleWish.setAttribute("aria-expanded", collapsed ? "false" : "true");
  btnToggleWish.textContent = collapsed ? "展开祝福" : "收起祝福";

  const cooldownRemSec = Math.ceil((sparkCooldownUntilMs - Date.now()) / 1000);
  if (!viewerHasSparked && !isCreatorPreviewMode && cooldownRemSec > 0) {
    updateSparkButtonDisplay(card.sparkCount, false, false);
    btnSpark.disabled = true;
    sparkFeedbackEl.textContent = `点亮太频繁，请 ${cooldownRemSec} 秒后再试。`;
    sparkFeedbackEl.hidden = false;
  } else {
    sparkFeedbackEl.hidden = true;
    updateSparkButtonDisplay(card.sparkCount, viewerHasSparked, false);
  }
}

function renderSealedCardUI(card: WishCardRecord): void {
  noticePanelEl.hidden = true;
  wishPanelEl.hidden = true;
  sealPanelEl.hidden = false;
  sealRecipientEl.textContent = `给 ${card.recipient}`;
  setStagePanelOpen(true);
}

function applyViewStateToScreen(state: ViewState): void {
  applyThemeVisuals(state.presetId, state.headline);
  applyRevealProgress(state.revealProgress, { celebrateOnComplete: false });

  if (state.mode === "recipient" && state.card) {
    if (state.cardUnsealed || webglDegraded || reducedMotionQuery.matches) {
      state.cardUnsealed = true;
      if (webglDegraded || reducedMotionQuery.matches) {
        applyRevealProgress(1, { celebrateOnComplete: false });
      }
      renderWishCardUI(state.card, state.viewerHasSparked, state.wishCollapsed);
    } else {
      renderSealedCardUI(state.card);
    }
  } else if (state.mode === "error") {
    sealPanelEl.hidden = true;
    wishPanelEl.hidden = true;
    noticePanelEl.hidden = false;
    noticeTextEl.textContent =
      state.errorMessage || "贺卡内容加载未成功，请稍后重试。";
    btnRetryLoad.hidden = !state.errorCanRetry;
    if (state.errorCanRetry) {
      btnRetryLoad.disabled = false;
      btnRetryLoad.textContent = "重新加载";
    }
  } else {
    sealPanelEl.hidden = true;
    wishPanelEl.hidden = true;
    noticePanelEl.hidden = true;
  }
}

// --- 3D Scene Initialization ---
let sceneController: TreeSceneController | null = null;
let webglReady = false;

function syncMotionToggleUi(): void {
  if (webglDegraded || !sceneController) {
    btnMotionToggle.hidden = true;
    return;
  }
  if (reducedMotionQuery.matches || userMotionOverride !== null) {
    btnMotionToggle.hidden = false;
    const playing = sceneController.isPlaying();
    btnMotionToggle.textContent = playing ? "暂停动画" : "播放动画";
  } else {
    btnMotionToggle.hidden = true;
  }
}

// --- Camera Hand-Gesture Controller ---
let lastHandFramePerfMs: number | null = null;

const cameraController = new HandCameraController(mirrorCanvasEl, {
  onStatusChange: (status, detailMessage) => {
    const isPreparing =
      status === "requesting-permission" || status === "loading-model";
    const isRunning = status === "running";

    // Top-right always-visible camera guard widget
    cameraGuardWidgetEl.hidden = !(isPreparing || isRunning);
    mirrorFrameEl.hidden = !isRunning || isUiHidden;
    btnCameraGuardStop.textContent = isPreparing ? "取消开启" : "关闭摄像头";

    // Stage panel & seal card buttons
    cameraRunningOptionsEl.hidden = !isRunning;
    if (isPreparing) {
      btnPanelCamera.textContent = "取消开启";
      btnSealCamera.textContent = "取消开启";
    } else if (isRunning) {
      btnPanelCamera.textContent = "关闭摄像头";
      btnSealCamera.textContent = "摄像头已开启";
      btnSealCamera.disabled = true;
      if (!autoGrowActive && progressOwner !== "manual") {
        progressOwner = "gesture";
      }
    } else {
      btnPanelCamera.textContent =
        status === "error" ? "重试手势识别" : "开启摄像头";
      btnSealCamera.textContent = "开启摄像头";
      btnSealCamera.disabled = false;
      sceneController?.setGestureInput({ active: false });
    }

    if (!isRunning) {
      btnMirrorVideo.setAttribute("aria-pressed", "false");
    }

    if (detailMessage) {
      cameraStatusTextEl.textContent = detailMessage;
      if (status === "error" || status === "running" || status === "idle") {
        announcePolite(detailMessage);
      }
    }
    syncResumeGestureButton();
  },
  onFrame: (frame, noHandOver3Sec) => {
    const nowMs = performance.now();
    const dtSec =
      lastHandFramePerfMs !== null
        ? Math.min(0.15, Math.max(0, (nowMs - lastHandFramePerfMs) / 1000))
        : 0.05;
    lastHandFramePerfMs = nowMs;

    if (!frame.hasHand) {
      mirrorPostureBadgeEl.textContent = "等待手入镜";
      if (noHandOver3Sec) {
        cameraStatusTextEl.textContent =
          "把一只手完整放进画面，张开放大、握拳缩小。";
      }
      sceneController?.setGestureInput({ active: false });
      return;
    }

    // Update single concise posture badge inside Constellation Mirror
    switch (frame.posture) {
      case "fist":
        mirrorPostureBadgeEl.textContent = "握拳 · 聚拢缩小";
        break;
      case "open":
        mirrorPostureBadgeEl.textContent = "张手 · 舒展放大";
        break;
      case "pinch":
        mirrorPostureBadgeEl.textContent = "轻捏 · 摘星流光";
        break;
      default:
        mirrorPostureBadgeEl.textContent = "手掌已识别";
    }

    if (frame.pinchTriggered) {
      sceneController?.triggerSparkBurst();
      musicBox.playStarChimeIfActive();
      cameraStatusTextEl.textContent = "已触发摘星流光（松开手指后可再次摘星）";
    }

    sceneController?.setGestureInput({
      active: true,
      visualScale: frame.visualScale,
      nebulaSpread: frame.nebulaSpread,
      azimuthOffset: frame.azimuthOffset,
      polarOffset: frame.polarOffset,
    });

    // Update tree revealProgress only when gesture owns progress & reduced-motion not blocking
    if (progressOwner === "gesture" && shouldPlayAnimation()) {
      if (palmFollowEnabled) {
        applyRevealProgress(frame.palmFollowProgress, {
          celebrateOnComplete: true,
        });
      } else if (
        activeView.revealProgress < 1 &&
        frame.growthVelocityPerSec > 0
      ) {
        const nextP = Math.min(
          1,
          activeView.revealProgress + frame.growthVelocityPerSec * dtSec
        );
        applyRevealProgress(nextP, { celebrateOnComplete: true });
      }
    }
  },
});

try {
  sceneController = createScene(canvasEl, {
    presetId: "douyin-rose-gold",
    initialRevealProgress: 1,
    autoPlay: shouldPlayAnimation(),
    enableInteraction: true,
    autoStepDown: true,
    onFirstFrame: () => {
      webglReady = true;
      if (!stageEl.classList.contains("is-awaiting-card")) {
        posterEl.classList.add("is-hidden");
      }
    },
    onCameraOffsetChange: (isOffset) => {
      btnResetView.hidden = !isOffset || webglDegraded || isUiHidden;
    },
    onContextLostChange: (isLost) => {
      webglDegraded = isLost;
      if (isLost) {
        stopAutoGrow(false);
        cameraController.stop("图形上下文已切换为静态海报，已停止摄像头");
        setStagePanelOpen(false);
        if (activeView.mode === "recipient" && activeView.card) {
          activeView.cardUnsealed = true;
          renderWishCardUI(
            activeView.card,
            activeView.viewerHasSparked,
            activeView.wishCollapsed
          );
        }
        applyThemeVisuals(activeView.presetId, activeView.headline);
        posterEl.classList.remove("is-hidden");
        btnResetView.hidden = true;
      } else {
        posterEl.classList.add("is-hidden");
        btnOpenGesture.hidden = false;
        btnOpenGrowth.hidden = false;
      }
      syncMotionToggleUi();
    },
    onBlankCanvasWake: () => {
      wakeControlDock();
    },
  });

  const syncCanvasSize = (): void => {
    sceneController?.resize(
      window.innerWidth,
      window.innerHeight,
      window.devicePixelRatio || 1
    );
  };

  syncCanvasSize();
  if (!shouldPlayAnimation()) {
    sceneController.renderAt(0);
  } else {
    sceneController.start();
  }
  syncMotionToggleUi();

  window.addEventListener("resize", () => {
    const currentPreset =
      sceneController?.getPreset().id ?? activeView.presetId;
    const aspect =
      window.innerWidth < window.innerHeight ? "portrait" : "landscape";
    posterEl.src = createThemePosterDataUrl(currentPreset, aspect);
    syncCanvasSize();
  });
} catch {
  webglDegraded = true;
  setStagePanelOpen(false);
  applyThemeVisuals("douyin-rose-gold", "Merry Christmas");
  posterEl.classList.remove("is-hidden");
  syncMotionToggleUi();
}

// --- Idle Fade for Bottom Control Dock (Camera Guard never fades) ---
let idleTimer: number | undefined;
function wakeControlDock(): void {
  controlDockEl.classList.remove("is-idle");
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    if (!dialogEl.open && !isUiHidden && gestureStagePanelEl.hidden) {
      controlDockEl.classList.add("is-idle");
    }
  }, 4000);
}

window.addEventListener("pointermove", wakeControlDock, { passive: true });
window.addEventListener("pointerdown", wakeControlDock, { passive: true });
window.addEventListener("keydown", wakeControlDock);
wakeControlDock();

// --- Visibility, Unload & Reduced Motion Listeners ---
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    sceneController?.pause();
    cameraController.stop("页面切入后台，本页已停止使用摄像头");
    void musicBox.suspendForBackground();
  } else {
    if (shouldPlayAnimation()) {
      sceneController?.resume();
    }
    if (musicBox.wantsPlayback()) {
      void musicBox.resumeFromBackground().then((resumed) => {
        btnMusicBox.setAttribute("aria-pressed", resumed ? "true" : "false");
      });
    }
  }
});

window.addEventListener("pagehide", () => {
  cameraController.stop();
});

reducedMotionQuery.addEventListener("change", () => {
  if (userMotionOverride === null && sceneController) {
    if (reducedMotionQuery.matches) {
      stopAutoGrow(false);
      sceneController.pause();
      if (activeView.mode === "recipient" && activeView.card && !activeView.cardUnsealed) {
        applyRevealProgress(1, { celebrateOnComplete: false });
        unsealActiveCard({ moveFocusToWish: false, collapseStageOnNarrow: false });
      }
      sceneController.renderAt(0);
    } else if (!document.hidden) {
      sceneController.resume();
      sceneController.start();
    }
  }
  syncMotionToggleUi();
});

// --- Stage Slider, Auto-Grow & Camera Controls ---
inputRevealSlider.addEventListener("keydown", (e) => {
  if (
    e.key.startsWith("Arrow") ||
    e.key === "Home" ||
    e.key === "End" ||
    e.key === "+" ||
    e.key === "-"
  ) {
    e.stopPropagation();
  }
});

inputRevealSlider.addEventListener("input", () => {
  stopAutoGrow(false);
  progressOwner = "manual";
  syncResumeGestureButton();
  const val = Number(inputRevealSlider.value) / 100;
  applyRevealProgress(val, { celebrateOnComplete: true });
});

btnAutoGrow.addEventListener("click", () => {
  if (autoGrowActive) {
    stopAutoGrow(true);
    return;
  }
  startAutoGrowFromCurrent(true);
});

function handleCameraToggleAction(): void {
  const st = cameraController.getStatus();
  if (
    st === "running" ||
    st === "requesting-permission" ||
    st === "loading-model"
  ) {
    cameraController.stop("本页已停止使用摄像头");
  } else {
    setStagePanelOpen(true);
    lastHandFramePerfMs = null;
    void cameraController.start();
  }
}

btnPanelCamera.addEventListener("click", handleCameraToggleAction);
btnSealCamera.addEventListener("click", handleCameraToggleAction);
btnCameraGuardStop.addEventListener("click", () => {
  cameraController.stop("本页已停止使用摄像头");
  if (isUiHidden) {
    btnShowUi.focus();
  }
});

btnResumeGestureProgress.addEventListener("click", () => {
  stopAutoGrow(false);
  progressOwner = "gesture";
  syncResumeGestureButton();
});

btnPalmFollow.addEventListener("click", () => {
  palmFollowEnabled = !palmFollowEnabled;
  btnPalmFollow.setAttribute(
    "aria-pressed",
    palmFollowEnabled ? "true" : "false"
  );
  if (palmFollowEnabled) {
    stopAutoGrow(false);
    progressOwner = "gesture";
    syncResumeGestureButton();
    cameraStatusTextEl.textContent =
      "已开启掌心随动：张开手掌生长放大，握拳聚拢收回。";
  } else {
    cameraStatusTextEl.textContent =
      "已切回生长锁定：长满 100% 后保持完整树，手势专注缩放。";
  }
});

btnMirrorVideo.addEventListener("click", () => {
  const next = !cameraController.isShowingMirroredVideo();
  cameraController.setShowMirroredVideo(next);
  btnMirrorVideo.setAttribute("aria-pressed", next ? "true" : "false");
  cameraStatusTextEl.textContent = next
    ? "仅在本机显示半透明镜像画面，不会上传。"
    : "摄像头已开启，仅显示手部骨架。";
});

btnOpenGesture.addEventListener("click", () => {
  const willOpen = gestureStagePanelEl.hidden;
  setStagePanelOpen(willOpen);
  if (willOpen) btnPanelCamera.focus();
});

btnOpenGrowth.addEventListener("click", () => {
  const willOpen = gestureStagePanelEl.hidden;
  setStagePanelOpen(willOpen);
  if (willOpen) inputRevealSlider.focus();
});

btnCloseStagePanel.addEventListener("click", () => {
  setStagePanelOpen(false);
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !dialogEl.open && !gestureStagePanelEl.hidden) {
    setStagePanelOpen(false);
  }
});

btnSealDirectOpen.addEventListener("click", () => {
  stopAutoGrow(false);
  cameraController.stop("已直接展开祝福，停止使用摄像头");
  unsealActiveCard({ moveFocusToWish: true, collapseStageOnNarrow: true });
  applyRevealProgress(1, { celebrateOnComplete: true });
  wishRecipientEl.focus();
});

// --- Route Parsing & Initial Card Fetch (/c/:slug) ---
function parseSlugFromLocation(): string | null {
  const match = window.location.pathname.match(/^\/c\/([^/?#]+)\/?$/);
  if (match?.[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return null;
}

const activeSlugRoute = parseSlugFromLocation();

async function loadCardRoute(slug: string): Promise<void> {
  if (!isValidSlug(slug)) {
    document.documentElement.classList.remove("is-card-route-booting");
    stageEl.classList.remove("is-awaiting-card");
    loadingPillEl.hidden = true;
    underlyingView = {
      mode: "error",
      presetId: "douyin-rose-gold",
      headline: "Merry Christmas",
      card: null,
      viewerHasSparked: false,
      wishCollapsed: false,
      cardUnsealed: true,
      revealProgress: 1,
      errorMessage: "贺卡链接格式有误，请向发送者确认。",
      errorCanRetry: false,
    };
    if (!isCreatorPreviewMode) {
      activeView = underlyingView;
      if (!dialogEl.open) {
        applyViewStateToScreen(activeView);
      }
    }
    if (webglReady) posterEl.classList.add("is-hidden");
    announcePolite("贺卡链接格式有误，请向发送者确认。");
    return;
  }

  if (!dialogEl.open && !isCreatorPreviewMode) {
    stageEl.classList.add("is-awaiting-card");
  }
  const slowTimer = window.setTimeout(() => {
    if (!dialogEl.open && !isCreatorPreviewMode) {
      loadingPillEl.hidden = false;
    }
  }, 250);

  btnRetryLoad.disabled = true;
  btnRetryLoad.textContent = "正在加载…";

  try {
    const { card, viewerHasSparked } = await fetchWishCard(slug, clientToken);
    window.clearTimeout(slowTimer);
    loadingPillEl.hidden = true;

    const effectiveRevealMode: CardRevealMode = isRevealMode(card.revealMode)
      ? card.revealMode
      : "instant";
    const alreadyUnsealed =
      effectiveRevealMode === "instant" ||
      hasPersistedUnseal(card.slug) ||
      reducedMotionQuery.matches ||
      webglDegraded;

    underlyingView = {
      mode: "recipient",
      presetId: card.presetId,
      headline: card.headline,
      card,
      viewerHasSparked,
      wishCollapsed: false,
      cardUnsealed: alreadyUnsealed,
      revealProgress: alreadyUnsealed ? 1 : 0.06,
      errorMessage: "",
      errorCanRetry: false,
    };

    if (!isCreatorPreviewMode) {
      activeView = underlyingView;
      completionCelebratedForRun = alreadyUnsealed;
      if (!dialogEl.open) {
        applyViewStateToScreen(activeView);
      }
    }

    document.documentElement.classList.remove("is-card-route-booting");
    stageEl.classList.remove("is-awaiting-card");
    if (webglReady && !webglDegraded) {
      posterEl.classList.add("is-hidden");
    }
    document.title = `${card.headline} · 给 ${card.recipient} 的圣诞树`;
  } catch (err) {
    window.clearTimeout(slowTimer);
    loadingPillEl.hidden = true;
    document.documentElement.classList.remove("is-card-route-booting");
    stageEl.classList.remove("is-awaiting-card");

    const is404 = err instanceof ApiClientError && err.detail.status === 404;
    const errMsg = is404
      ? "未找到这张定制贺卡，当前展示默认圣诞树。"
      : err instanceof ApiClientError
        ? err.detail.message
        : "贺卡内容加载未成功，请稍后重试。";

    underlyingView = {
      mode: "error",
      presetId: "douyin-rose-gold",
      headline: "Merry Christmas",
      card: null,
      viewerHasSparked: false,
      wishCollapsed: false,
      cardUnsealed: true,
      revealProgress: 1,
      errorMessage: errMsg,
      errorCanRetry: !is404,
    };

    if (!isCreatorPreviewMode) {
      activeView = underlyingView;
      if (!dialogEl.open) {
        applyViewStateToScreen(activeView);
      }
    }
    if (webglReady && !webglDegraded) {
      posterEl.classList.add("is-hidden");
    }
    announcePolite(errMsg);
  }
}

if (activeSlugRoute !== null) {
  void loadCardRoute(activeSlugRoute);
} else {
  applyViewStateToScreen(activeView);
  syncDockPrimaryLabel();
}

btnRetryLoad.addEventListener("click", () => {
  if (activeSlugRoute) {
    void loadCardRoute(activeSlugRoute);
  }
});

// --- Wish Note Collapse & Spark Interaction ---
btnToggleWish.addEventListener("click", () => {
  const nextCollapsed = !wishPanelEl.classList.contains("is-collapsed");
  wishPanelEl.classList.toggle("is-collapsed", nextCollapsed);
  activeView.wishCollapsed = nextCollapsed;
  btnToggleWish.setAttribute("aria-expanded", nextCollapsed ? "false" : "true");
  btnToggleWish.textContent = nextCollapsed ? "展开祝福" : "收起祝福";
});

let sparkRetryTimer: number | undefined;

btnSpark.addEventListener("click", async () => {
  if (isCreatorPreviewMode) {
    sceneController?.triggerSparkBurst();
    sparkFeedbackEl.textContent = "预览演示：朋友打开正式链接后可在此点亮星光。";
    sparkFeedbackEl.hidden = false;
    announcePolite(sparkFeedbackEl.textContent);
    return;
  }

  const targetView = underlyingView;
  const card = targetView.card;
  if (!card || targetView.viewerHasSparked) return;

  window.clearInterval(sparkRetryTimer);
  sparkFeedbackEl.hidden = true;
  updateSparkButtonDisplay(card.sparkCount, false, true);

  try {
    const result = await sparkWishCard(card.slug, clientToken);
    card.sparkCount = result.sparkCount;
    targetView.viewerHasSparked = true;
    if (!dialogEl.open && !isCreatorPreviewMode) {
      sceneController?.triggerSparkBurst();
      updateSparkButtonDisplay(card.sparkCount, true, false);
    }
    announcePolite(`星光已送达，当前已点亮 ${card.sparkCount} 次`);
  } catch (err) {
    if (!dialogEl.open && !isCreatorPreviewMode) {
      updateSparkButtonDisplay(card.sparkCount, false, false);
      sparkFeedbackEl.hidden = false;
    }

    if (err instanceof ApiClientError && err.detail.status === 429) {
      const waitSec = err.detail.retryAfterSeconds;
      if (waitSec && waitSec > 0) {
        sparkCooldownUntilMs = Date.now() + waitSec * 1000;
        if (!dialogEl.open && !isCreatorPreviewMode) {
          btnSpark.disabled = true;
          sparkFeedbackEl.textContent = `点亮太频繁，请 ${waitSec} 秒后再试。`;
          sparkFeedbackEl.hidden = false;
        }
        announcePolite(`点亮太频繁，请 ${waitSec} 秒后再试。`);
        sparkRetryTimer = window.setInterval(() => {
          const remaining = Math.ceil((sparkCooldownUntilMs - Date.now()) / 1000);
          if (remaining <= 0) {
            window.clearInterval(sparkRetryTimer);
            sparkCooldownUntilMs = 0;
            if (!dialogEl.open && !isCreatorPreviewMode && !underlyingView.viewerHasSparked) {
              btnSpark.disabled = false;
              sparkFeedbackEl.hidden = true;
            }
          } else if (!dialogEl.open && !isCreatorPreviewMode) {
            btnSpark.disabled = true;
            sparkFeedbackEl.hidden = false;
            sparkFeedbackEl.textContent = `点亮太频繁，请 ${remaining} 秒后再试。`;
          }
        }, 1000);
      } else {
        sparkFeedbackEl.textContent = "点亮太频繁，请稍后再试。";
        announcePolite(sparkFeedbackEl.textContent);
      }
    } else {
      sparkFeedbackEl.textContent = "暂未确认点亮结果，可点击重试。";
      announcePolite(sparkFeedbackEl.textContent);
    }
  }
});

// --- Dock Controls ---
btnMusicBox.addEventListener("click", async () => {
  const running = await musicBox.toggle();
  btnMusicBox.setAttribute("aria-pressed", running ? "true" : "false");
  if (running) {
    announcePolite("八音盒已开启");
  } else if (!musicBox.wantsPlayback()) {
    announcePolite("八音盒已关闭");
  } else {
    announcePolite("暂时无法播放八音盒，请点按重试");
  }
});

btnMotionToggle.addEventListener("click", () => {
  if (!sceneController) return;
  if (sceneController.isPlaying()) {
    userMotionOverride = false;
    stopAutoGrow(true);
    sceneController.pause();
    sceneController.renderAt(sceneController.getCurrentSeconds());
    announcePolite("已暂停动画");
  } else {
    userMotionOverride = true;
    sceneController.resume();
    sceneController.start();
    announcePolite("已开始播放动画");
  }
  syncMotionToggleUi();
});

btnResetView.addEventListener("click", () => {
  sceneController?.resetView(!shouldPlayAnimation());
});

btnHideUi.addEventListener("click", () => {
  isUiHidden = true;
  wishCollapsedBeforeHide = activeView.wishCollapsed;
  stagePanelOpenBeforeHide = !gestureStagePanelEl.hidden;
  hudBottomEl.hidden = true;
  previewBannerEl.hidden = true;
  mirrorFrameEl.hidden = true; // Keep only camera stop button visible if camera is active
  btnShowUi.hidden = false;
  btnShowUi.focus();
});

btnShowUi.addEventListener("click", () => {
  isUiHidden = false;
  btnShowUi.hidden = true;
  hudBottomEl.hidden = false;
  if (cameraController.getStatus() === "running") {
    mirrorFrameEl.hidden = false;
  }
  if (isCreatorPreviewMode) {
    previewBannerEl.hidden = false;
  }
  setStagePanelOpen(stagePanelOpenBeforeHide);
  activeView.wishCollapsed = wishCollapsedBeforeHide;
  applyViewStateToScreen(activeView);
  wakeControlDock();
  btnHideUi.focus();
});

// --- Modern Web Guidance: Dialog Light-Dismiss Fallback & Form Validation ---
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const isOutsideDialog = (e: PointerEvent, dlg: HTMLDialogElement): boolean => {
    const r = dlg.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };
  let pressedOutside = false;
  dialogEl.addEventListener("pointerdown", (e) => {
    pressedOutside = e.target === dialogEl && isOutsideDialog(e, dialogEl);
  });
  dialogEl.addEventListener("pointerup", (e) => {
    if (pressedOutside && e.target === dialogEl && isOutsideDialog(e, dialogEl)) {
      dialogEl.close();
    }
    pressedOutside = false;
  });
}

if (window.visualViewport) {
  const syncDialogViewportHeight = (): void => {
    if (!dialogEl.open || !window.visualViewport) return;
    if (window.innerWidth <= 680) {
      dialogEl.style.maxHeight = `${Math.max(220, window.visualViewport.height - 12)}px`;
    } else {
      dialogEl.style.maxHeight = "";
    }
  };
  window.visualViewport.addEventListener("resize", syncDialogViewportHeight);
}

const composingFields = new WeakSet<HTMLElement>();
const dirtyFallbackState = new WeakMap<
  HTMLElement,
  { interacted: boolean; blurred: boolean }
>();
const announcedErrors = new WeakSet<HTMLElement>();
const supportsNativeUserInvalid = CSS.supports("selector(:user-invalid)");

function linkFieldErrorAria(
  el: HTMLInputElement | HTMLTextAreaElement,
  shown: boolean
): void {
  const errorId = el.dataset["error"];
  if (!errorId) return;
  const ids = (el.getAttribute("aria-describedby") || "")
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length > 0) {
    el.setAttribute("aria-describedby", ids.join(" "));
  } else {
    el.removeAttribute("aria-describedby");
  }
}

function evaluateFieldConstraint(
  el: HTMLInputElement | HTMLTextAreaElement
): { valid: boolean; count: number; max: number; errorMessage: string } {
  switch (el.name) {
    case "headline": {
      const r = validateHeadline(el.value);
      return { valid: r.valid, count: r.count, max: 36, errorMessage: r.errorMessage };
    }
    case "recipient": {
      const r = validateRecipient(el.value);
      return { valid: r.valid, count: r.count, max: 24, errorMessage: r.errorMessage };
    }
    case "message": {
      const r = validateMessage(el.value);
      return { valid: r.valid, count: r.count, max: 120, errorMessage: r.errorMessage };
    }
    case "sender": {
      const r = validateSender(el.value);
      return { valid: r.valid, count: r.count, max: 24, errorMessage: r.errorMessage };
    }
    default:
      return { valid: true, count: 0, max: 100, errorMessage: "" };
  }
}

function syncFieldValidationUI(
  el: HTMLInputElement | HTMLTextAreaElement,
  shouldAnnounce = false,
  forceShowFallback = false
): boolean {
  const result = evaluateFieldConstraint(el);
  el.setCustomValidity(result.valid ? "" : result.errorMessage);

  const counterMap: Record<string, HTMLElement> = {
    headline: countHeadlineEl,
    recipient: countRecipientEl,
    message: countMessageEl,
    sender: countSenderEl,
  };
  const counterEl = counterMap[el.name];
  if (counterEl) {
    counterEl.textContent = `${result.count} / ${result.max}`;
    counterEl.classList.toggle("is-over", result.count > result.max);
  }

  const errorId = el.dataset["error"];
  const errorContainer = errorId ? document.getElementById(errorId) : null;
  const errorTextSpan = errorContainer?.querySelector<HTMLElement>(".error-text");
  if (errorTextSpan && result.errorMessage) {
    errorTextSpan.textContent = result.errorMessage;
  }

  let isVisuallyInvalid = false;
  if (supportsNativeUserInvalid) {
    isVisuallyInvalid = el.matches(":user-invalid");
  } else {
    const st = dirtyFallbackState.get(el);
    const committed = forceShowFallback || Boolean(st?.interacted && st?.blurred);
    isVisuallyInvalid = committed && !result.valid;
    el.classList.toggle("user-invalid-fallback", isVisuallyInvalid);
    el.classList.toggle("user-valid-fallback", committed && result.valid);
  }

  el.setAttribute("aria-invalid", isVisuallyInvalid ? "true" : "false");
  linkFieldErrorAria(el, isVisuallyInvalid);

  if (isVisuallyInvalid) {
    if (shouldAnnounce && !announcedErrors.has(el)) {
      const labelText = el.labels?.[0]?.textContent?.trim() ?? "";
      announcePolite(`${labelText}：${result.errorMessage}`, 500);
      announcedErrors.add(el);
    }
  } else {
    announcedErrors.delete(el);
  }

  return result.valid;
}

const formControls = [
  inputHeadline,
  inputRecipient,
  inputMessage,
  inputSender,
] as const;

for (const ctrl of formControls) {
  ctrl.addEventListener("compositionstart", () => {
    composingFields.add(ctrl);
  });
  ctrl.addEventListener("compositionend", () => {
    composingFields.delete(ctrl);
    syncFieldValidationUI(ctrl, false);
    handleDraftLivePreview();
  });
  ctrl.addEventListener("input", () => {
    const st = dirtyFallbackState.get(ctrl) ?? { interacted: false, blurred: false };
    st.interacted = true;
    dirtyFallbackState.set(ctrl, st);
    if (!composingFields.has(ctrl)) {
      syncFieldValidationUI(ctrl, false);
      handleDraftLivePreview();
    }
  });
  ctrl.addEventListener("blur", () => {
    const st = dirtyFallbackState.get(ctrl) ?? { interacted: false, blurred: false };
    st.blurred = true;
    dirtyFallbackState.set(ctrl, st);
    if (!composingFields.has(ctrl)) {
      syncFieldValidationUI(ctrl, true);
    }
  });
  ctrl.addEventListener("invalid", () => {
    dirtyFallbackState.set(ctrl, { interacted: true, blurred: true });
    syncFieldValidationUI(ctrl, false, true);
  });
}

function readDraftFromForm(): CardDraftInput {
  const checkedPreset = formEl.querySelector<HTMLInputElement>(
    'input[name="presetId"]:checked'
  )?.value;
  const checkedReveal = formEl.querySelector<HTMLInputElement>(
    'input[name="revealMode"]:checked'
  )?.value;
  return {
    presetId: isPresetId(checkedPreset) ? checkedPreset : "douyin-rose-gold",
    revealMode: isRevealMode(checkedReveal) ? checkedReveal : "summon",
    headline: inputHeadline.value,
    recipient: inputRecipient.value,
    message: inputMessage.value,
    sender: inputSender.value,
  };
}

function populateFormFromDraft(draft: CardDraftInput): void {
  const presetRadio = formEl.querySelector<HTMLInputElement>(
    `input[name="presetId"][value="${draft.presetId}"]`
  );
  if (presetRadio) presetRadio.checked = true;

  const revealRadio = formEl.querySelector<HTMLInputElement>(
    `input[name="revealMode"][value="${draft.revealMode}"]`
  );
  if (revealRadio) revealRadio.checked = true;

  inputHeadline.value = draft.headline;
  inputRecipient.value = draft.recipient;
  inputMessage.value = draft.message;
  inputSender.value = draft.sender;

  for (const ctrl of formControls) {
    ctrl.classList.remove("user-invalid-fallback", "user-valid-fallback");
    ctrl.setAttribute("aria-invalid", "false");
    linkFieldErrorAria(ctrl, false);
    syncFieldValidationUI(ctrl, false);
  }
}

function handleDraftLivePreview(): void {
  const draft = readDraftFromForm();
  saveDraftState(draft);
  if (!dialogEl.open || !resultViewEl.hidden) return;

  const previewHeadline = draft.headline.trim() || "Merry Christmas";
  applyThemeVisuals(draft.presetId, previewHeadline);
  sceneController?.setRevealProgress(1);

  const hasText =
    draft.recipient.trim().length > 0 || draft.message.trim().length > 0;
  if (hasText) {
    renderWishCardUI(
      {
        slug: "preview00",
        presetId: draft.presetId,
        revealMode: draft.revealMode,
        headline: previewHeadline,
        recipient: draft.recipient.trim() || "朋友",
        message: draft.message.trim() || "圣诞快乐",
        sender: draft.sender.trim(),
        sparkCount: 0,
        viewCount: 0,
        createdAt: new Date().toISOString(),
      },
      false,
      false
    );
  } else {
    wishPanelEl.hidden = true;
    sealPanelEl.hidden = true;
  }
}

formEl
  .querySelectorAll<HTMLInputElement>(
    'input[name="presetId"], input[name="revealMode"]'
  )
  .forEach((radio) => {
    radio.addEventListener("change", () => {
      handleDraftLivePreview();
    });
  });

// --- Opening & Closing Customize Dialog ---
function openCustomizeDialog(mode: "draft" | "result" | "new-from-friend"): void {
  // Always stop active camera session & auto-grow when opening dialog per UX review #3
  stopAutoGrow(false);
  cameraController.stop("打开定制抽屉，本页已停止使用摄像头");

  if (isCreatorPreviewMode) {
    isCreatorPreviewMode = false;
    previewBannerEl.hidden = true;
    activeView = underlyingView;
  }

  sceneController?.setInteractionLocked(true);
  submitErrorBannerEl.hidden = true;
  copyFeedbackEl.hidden = true;

  if (mode === "result" && lastGeneratedResult) {
    formViewEl.hidden = true;
    resultViewEl.hidden = false;
    outputShareUrlEl.value = lastGeneratedResult.shareUrl;
    applyThemeVisuals(
      lastGeneratedResult.card.presetId,
      lastGeneratedResult.card.headline
    );
    sceneController?.setRevealProgress(1);
    renderWishCardUI(lastGeneratedResult.card, false, false);
    dialogEl.showModal();
    resultTitleEl.focus();
    return;
  }

    if (mode === "new-from-friend") {
      isReEditingAfterGenerate = false;
      editingFromGeneratedSlug = null;
    }

  btnSubmitCard.textContent = isReEditingAfterGenerate
    ? "生成新链接"
    : "生成专属链接";
  formViewEl.hidden = false;
  resultViewEl.hidden = true;
  populateFormFromDraft(memoryDraft);

  dialogEl.showModal();
  handleDraftLivePreview();
}

btnOpenCustomize.addEventListener("click", () => {
  if (lastGeneratedResult && !isCreatorPreviewMode) {
    openCustomizeDialog("result");
  } else {
    openCustomizeDialog("draft");
  }
});

btnMakeOwn.addEventListener("click", () => {
  openCustomizeDialog("new-from-friend");
});

btnNoticeCreate.addEventListener("click", () => {
  openCustomizeDialog("draft");
});

btnDialogCloseTop.addEventListener("click", () => dialogEl.close());
btnResultCloseTop.addEventListener("click", () => dialogEl.close());
btnDialogCancel.addEventListener("click", () => dialogEl.close());

dialogEl.addEventListener("close", () => {
  dialogEl.returnValue = "";
  dialogEl.style.maxHeight = "";
  sceneController?.setInteractionLocked(false);

  if (!isCreatorPreviewMode) {
    activeView = underlyingView;
    applyViewStateToScreen(activeView);
  }
  syncDockPrimaryLabel();
  wakeControlDock();
});

// --- Submit Form -> Mint Short Link ---
let createCooldownTimer: number | undefined;

function clearCreateCooldown(): void {
  if (createCooldownTimer !== undefined) {
    window.clearInterval(createCooldownTimer);
    createCooldownTimer = undefined;
  }
}

formEl.addEventListener("submit", async (e) => {
  e.preventDefault();
  submitErrorBannerEl.hidden = true;

  let firstInvalid: (HTMLInputElement | HTMLTextAreaElement) | null = null;
  for (const ctrl of formControls) {
    dirtyFallbackState.set(ctrl, { interacted: true, blurred: true });
    const ok = syncFieldValidationUI(ctrl, false, true);
    if (!ok && !firstInvalid) {
      firstInvalid = ctrl;
    }
  }

  const draft = readDraftFromForm();
  const fullCheck = validateFullDraft(draft);
  if (!fullCheck.valid || firstInvalid) {
    firstInvalid?.focus();
    return;
  }

  clearCreateCooldown();
  btnSubmitCard.disabled = true;
  const originalBtnLabel = btnSubmitCard.textContent;
  btnSubmitCard.textContent = "正在生成链接…";

  try {
    const { card, sharePath } = await createWishCard(fullCheck.payload);
    card.revealMode = card.revealMode ?? fullCheck.payload.revealMode;
    const shareUrl = new URL(sharePath, window.location.origin).toString();
    saveGeneratedState({ card, shareUrl });
    isReEditingAfterGenerate = false;
    editingFromGeneratedSlug = null;

    if (dialogEl.open) {
      outputShareUrlEl.value = shareUrl;
      copyFeedbackEl.hidden = true;
      formViewEl.hidden = true;
      resultViewEl.hidden = false;

      applyThemeVisuals(card.presetId, card.headline);
      sceneController?.setRevealProgress(1);
      renderWishCardUI(card, false, false);

      resultTitleEl.focus();
    }
    announcePolite("专属圣诞树链接已生成");
  } catch (err) {
    if (dialogEl.open) {
      submitErrorBannerEl.hidden = false;
    }
    if (err instanceof ApiClientError && err.detail.status === 429) {
      const waitSec = err.detail.retryAfterSeconds;
      if (waitSec && waitSec > 0) {
        let rem = waitSec;
        submitErrorTextEl.textContent = `生成过于频繁，请 ${rem} 秒后再试。`;
        announcePolite(submitErrorTextEl.textContent);
        createCooldownTimer = window.setInterval(() => {
          rem -= 1;
          if (rem <= 0) {
            clearCreateCooldown();
            btnSubmitCard.disabled = false;
            btnSubmitCard.textContent = originalBtnLabel;
            submitErrorBannerEl.hidden = true;
          } else {
            submitErrorTextEl.textContent = `生成过于频繁，请 ${rem} 秒后再试。`;
          }
        }, 1000);
        return;
      }
      submitErrorTextEl.textContent = "生成过于频繁，请稍后再试。";
    } else if (err instanceof ApiClientError) {
      submitErrorTextEl.textContent = err.detail.message;
    } else {
      submitErrorTextEl.textContent = "暂时无法生成链接，请稍后重试。";
    }
    announcePolite(submitErrorTextEl.textContent);
  } finally {
    if (createCooldownTimer === undefined) {
      btnSubmitCard.disabled = false;
      btnSubmitCard.textContent = originalBtnLabel;
    }
  }
});

// --- Result Actions: Copy, Continue Edit, Create Another, Creator Preview ---
btnCopyUrl.addEventListener("click", async () => {
  const url = outputShareUrlEl.value;
  if (!url) return;

  try {
    await navigator.clipboard.writeText(url);
    copyFeedbackEl.textContent = "链接已复制";
    copyFeedbackEl.hidden = false;
    announcePolite("链接已复制");
  } catch {
    outputShareUrlEl.focus();
    outputShareUrlEl.select();
    const isTouch =
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0;
    copyFeedbackEl.textContent = isTouch
      ? "长按上方链接，选择“复制”"
      : "选中上方链接后按 Ctrl+C 或 ⌘C 复制";
    copyFeedbackEl.hidden = false;
    announcePolite(copyFeedbackEl.textContent);
  }
});

btnContinueEdit.addEventListener("click", () => {
  if (!lastGeneratedResult) return;
  const { card } = lastGeneratedResult;
  // Seed draft from generated card only on first re-edit of this slug; preserve subsequent unsaved edits!
  if (editingFromGeneratedSlug !== card.slug) {
    const editDraft: CardDraftInput = {
      presetId: card.presetId,
      revealMode: isRevealMode(card.revealMode) ? card.revealMode : "summon",
      headline: card.headline === "Merry Christmas" ? "" : card.headline,
      recipient: card.recipient,
      message: card.message,
      sender: card.sender,
    };
    saveDraftState(editDraft);
    editingFromGeneratedSlug = card.slug;
  }
  isReEditingAfterGenerate = true;
  btnSubmitCard.textContent = "生成新链接";
  resultViewEl.hidden = true;
  formViewEl.hidden = false;
  populateFormFromDraft(memoryDraft);
  handleDraftLivePreview();
  inputRecipient.focus();
});

btnCreateAnother.addEventListener("click", () => {
  const basePreset = lastGeneratedResult?.card.presetId ?? memoryDraft.presetId;
  const baseSender = lastGeneratedResult?.card.sender ?? memoryDraft.sender;
  const freshDraft: CardDraftInput = {
    presetId: basePreset,
    revealMode: "summon",
    headline: "",
    recipient: "",
    message: "",
    sender: baseSender,
  };
  saveDraftState(freshDraft);
  isReEditingAfterGenerate = false;
  editingFromGeneratedSlug = null;
  btnSubmitCard.textContent = "生成专属链接";
  resultViewEl.hidden = true;
  formViewEl.hidden = false;
  populateFormFromDraft(freshDraft);
  handleDraftLivePreview();
  inputRecipient.focus();
});

// Authentic Creator Preview (tests summon from 6% or instant from 100%, survives hide/show UI)
btnPreviewRecipient.addEventListener("click", () => {
  if (!lastGeneratedResult) return;
  isCreatorPreviewMode = true;
  dialogEl.close();

  const previewCard = { ...lastGeneratedResult.card };
  const mode: CardRevealMode = isRevealMode(previewCard.revealMode)
    ? previewCard.revealMode
    : "summon";
  const startUnsealed =
    mode === "instant" || reducedMotionQuery.matches || webglDegraded;

  activeView = {
    mode: "recipient",
    presetId: previewCard.presetId,
    headline: previewCard.headline,
    card: previewCard,
    viewerHasSparked: false,
    wishCollapsed: false,
    cardUnsealed: startUnsealed,
    revealProgress: startUnsealed ? 1 : 0.06,
    errorMessage: "",
    errorCanRetry: false,
  };
  completionCelebratedForRun = startUnsealed;
  applyViewStateToScreen(activeView);
  previewBannerEl.hidden = false;
  syncDockPrimaryLabel();
  btnExitPreview.focus();
  announcePolite("已进入收件人视角预览");
});

btnExitPreview.addEventListener("click", () => {
  cameraController.stop("退出预览，本页已停止使用摄像头");
  stopAutoGrow(false);
  openCustomizeDialog("result");
});

// Expose deterministic scene & reveal hook for automated verification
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
    sceneController?.pause();
    sceneController?.renderAt(sec);
  },
  pause: () => sceneController?.pause(),
  resume: () => sceneController?.resume(),
  getQuality: () => sceneController?.getQuality() ?? "balanced",
  setRevealProgress: (p: number) => {
    stopAutoGrow(false);
    applyRevealProgress(p, { celebrateOnComplete: true });
  },
  getRevealProgress: () => sceneController?.getRevealProgress() ?? 1,
};
