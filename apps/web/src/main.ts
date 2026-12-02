import "./style.css";
import {
  createScene,
  createThemePosterDataUrl,
  getShowcaseSceneMeta,
  isPresetId,
  PresetId,
  SHOWCASE_SCENES,
  ShowcaseSceneId,
  TREE_PRESETS,
  TreeSceneController,
} from "@christmas/tree-engine";
import {
  ApiClientError,
  createWishCard,
  fetchShareConfig,
  fetchWishCard,
  sparkWishCard,
  WishCardRecord,
} from "./api";
import { MusicBoxPlayer } from "./audio";
import { FiveSceneExperienceMachine } from "./experienceMachine";
import {
  ShowcaseGestureRecognizer,
  ShowcaseStagePhase,
} from "./gestureMath";
import { HandCameraController } from "./handCamera";
import {
  buildValidatedShareCardUrl,
  decodeShareCardHash,
  generateShareCardId,
  getCollectedScenes,
  markSceneCollected,
  normalizePublicShareOrigin,
} from "./shareCardCodec";
import {
  CardDraftInput,
  CardRevealMode,
  countGraphemes,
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
const btnOpenShowcase = document.querySelector<HTMLButtonElement>("#btn-open-showcase")!;
const btnOpenGesture = document.querySelector<HTMLButtonElement>("#btn-open-gesture")!;
const btnOpenGrowth = document.querySelector<HTMLButtonElement>("#btn-open-growth")!;
const btnMusicBox = document.querySelector<HTMLButtonElement>("#btn-music-box")!;
const btnMotionToggle = document.querySelector<HTMLButtonElement>("#btn-motion-toggle")!;
const btnResetView = document.querySelector<HTMLButtonElement>("#btn-reset-view")!;
const btnHideUi = document.querySelector<HTMLButtonElement>("#btn-hide-ui")!;
const btnShowUi = document.querySelector<HTMLButtonElement>("#btn-show-ui")!;

// Five-Scene Showcase HUD
const showcaseHudEl = document.querySelector<HTMLElement>("#showcase-hud")!;
const showcaseTitleCardEl = document.querySelector<HTMLElement>("#showcase-title-card")!;
const showcaseSceneIndexEl = document.querySelector<HTMLElement>("#showcase-scene-index")!;
const showcaseSceneTitleEl = document.querySelector<HTMLElement>("#showcase-scene-title")!;
const showcaseSceneSubtitleEl = document.querySelector<HTMLElement>("#showcase-scene-subtitle")!;
const showcaseSelectRowEl = document.querySelector<HTMLElement>("#showcase-select-row")!;
const galleryDockEl = document.querySelector<HTMLElement>("#gallery-dock")!;
const btnScenePrev = document.querySelector<HTMLButtonElement>("#btn-scene-prev")!;
const btnSceneNext = document.querySelector<HTMLButtonElement>("#btn-scene-next")!;
const showcaseSelectActionsEl = document.querySelector<HTMLElement>("#showcase-select-actions")!;
const btnScenePlay = document.querySelector<HTMLButtonElement>("#btn-scene-play")!;
const btnReformTree = document.querySelector<HTMLButtonElement>("#btn-reform-tree")!;
const showcasePlayCapsuleEl = document.querySelector<HTMLElement>("#showcase-play-capsule")!;
const playCapsuleTitleEl = document.querySelector<HTMLElement>("#play-capsule-title")!;
const playCapsuleProgressEl = document.querySelector<HTMLProgressElement>("#play-capsule-progress")!;
const btnBackToSelect = document.querySelector<HTMLButtonElement>("#btn-back-to-select")!;
const btnPlayReform = document.querySelector<HTMLButtonElement>("#btn-play-reform")!;
const gestureHintBarEl = document.querySelector<HTMLElement>("#gesture-hint-bar")!;
const toastRegionEl = document.querySelector<HTMLElement>("#toast-region")!;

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
const shareLocalWarningEl = document.querySelector<HTMLElement>("#share-local-warning")!;
const btnShareCard = document.querySelector<HTMLButtonElement>("#btn-share-card")!;
const btnCopyUrl = document.querySelector<HTMLButtonElement>("#btn-copy-url")!;
const copyStatusBubbleEl = document.querySelector<HTMLElement>("#copy-status-bubble")!;
const copyFeedbackEl = document.querySelector<HTMLElement>("#copy-feedback")!;
const btnPreviewRecipient = document.querySelector<HTMLButtonElement>("#btn-preview-recipient")!;
const btnContinueEdit = document.querySelector<HTMLButtonElement>("#btn-continue-edit")!;
const btnCreateAnother = document.querySelector<HTMLButtonElement>("#btn-create-another")!;

const liveAnnouncerEl = document.querySelector<HTMLElement>("#live-announcer")!;

// --- Accessibility Live Announcer & Toast ---
let announceTimer: number | undefined;
let lastAnnouncedText = "";
function announcePolite(message: string, delayMs = 120): void {
  window.clearTimeout(announceTimer);
  liveAnnouncerEl.textContent = "";
  let out = message;
  if (out === lastAnnouncedText) out += "\u00A0";
  lastAnnouncedText = out;
  announceTimer = window.setTimeout(() => {
    liveAnnouncerEl.textContent = out;
  }, delayMs);
}

let toastTimer: number | undefined;
let pendingToastWhileDialogOpen: string | null = null;
function showCollectionToast(message: string): void {
  if (dialogEl.open) {
    pendingToastWhileDialogOpen = message;
    return;
  }
  window.clearTimeout(toastTimer);
  toastRegionEl.textContent = "";
  const pill = document.createElement("div");
  pill.className = "toast-pill";
  pill.textContent = message;
  toastRegionEl.append(pill);

  toastTimer = window.setTimeout(() => {
    pill.remove();
  }, 2400);
}

// --- Storage Helpers ---
const DRAFT_STORAGE_KEY = "christmas_tree_draft_v3";
const GENERATED_CARD_STORAGE_KEY = "christmas_tree_generated_v3";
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
    const list = Array.isArray(arr)
      ? arr.filter((x) => typeof x === "string")
      : [];
    if (!list.includes(slug)) {
      list.push(slug);
      window.localStorage.setItem(
        UNSEALED_SLUGS_KEY,
        JSON.stringify(list.slice(-100))
      );
    }
  } catch {
    // Ignore storage restriction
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
let lastGeneratedResult: {
  card: WishCardRecord;
  shareUrl: string;
  isPublicHttps: boolean;
} | null = null;

function loadSessionState(): void {
  try {
    const savedDraft = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (savedDraft) {
      const parsed = JSON.parse(savedDraft) as Partial<CardDraftInput>;
      memoryDraft = {
        presetId: isPresetId(parsed.presetId)
          ? parsed.presetId
          : "douyin-rose-gold",
        revealMode: isRevealMode(parsed.revealMode)
          ? parsed.revealMode
          : "summon",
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
        isPublicHttps?: boolean;
      };
      if (parsedGen?.card?.slug && parsedGen.shareUrl) {
        lastGeneratedResult = {
          card: parsedGen.card,
          shareUrl: parsedGen.shareUrl,
          isPublicHttps: Boolean(parsedGen.isPublicHttps),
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
  result: { card: WishCardRecord; shareUrl: string; isPublicHttps: boolean } | null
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

// --- Configured Public Share Origin (Env or /api/share-config) ---
let configuredPublicOrigin: string | null = normalizePublicShareOrigin(
  import.meta.env.VITE_PUBLIC_SHARE_ORIGIN
);

void fetchShareConfig().then((cfg) => {
  if (cfg?.publicShareOrigin) {
    const clean = normalizePublicShareOrigin(cfg.publicShareOrigin);
    if (clean) {
      configuredPublicOrigin = clean;
    }
  }
});

// --- Application View & Experience State ---
interface ViewState {
  mode: "home" | "recipient" | "error";
  presetId: PresetId;
  headline: string;
  card: WishCardRecord | null;
  isStatelessCard: boolean;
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
  isStatelessCard: false,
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
let isShareSheetOpen = false;
let wishCollapsedBeforeHide = false;
let stagePanelOpenBeforeHide = false;
let webglDegraded = false;
let triggerElementBeforeDialog: HTMLElement | null = null;

// Progress ownership: "gesture" | "auto" | "manual"
let progressOwner: "gesture" | "auto" | "manual" = "gesture";
let palmFollowEnabled = false;
let autoGrowActive = false;
let autoGrowPausedMidway = false;
let autoGrowRafId: number | null = null;
let autoGrowLastMs: number | null = null;
let completionCelebratedForRun = true;

const AUTO_GROW_DURATION_SEC = 5.6;

const clientToken = getOrCreateClientToken();
const musicBox = new MusicBoxPlayer();
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let userMotionOverride: boolean | null = null;

function shouldPlayAnimation(): boolean {
  if (userMotionOverride !== null) return userMotionOverride;
  return !reducedMotionQuery.matches;
}

function getActiveCardCollectionKey(): string {
  return activeView.card?.slug ?? "default-home";
}

// --- Five-Scene Gallery Slots & Experience State Machine ---
const gallerySlotButtons = new Map<ShowcaseSceneId, HTMLButtonElement>();
let currentGestureArmed = false;
let awaitingUprightFingers = false;
let lastGestureHintText = "";
let showcaseDirty = false;
let routeNavSeq = 0;

const gestureRecognizer = new ShowcaseGestureRecognizer();

const experienceMachine = new FiveSceneExperienceMachine({
  onPhaseChange: (nextPhase, prevPhase) => {
    showcaseDirty = true;
    if (nextPhase === "SELECT" && prevPhase === "SCATTER") {
      gestureRecognizer.notifyEnteredSelectFromScatter();
    } else if (nextPhase === "TREE") {
      gestureRecognizer.notifyReturnedToTree();
    }
    syncShowcaseHudUI();
    syncGestureHintBar();
  },
  onSceneComplete: (sceneId, _playbackSeq, boundCardKey) => {
    const meta = getShowcaseSceneMeta(sceneId);
    const { collected, newlyLit, completedAllFive } = markSceneCollected(
      boundCardKey,
      sceneId
    );
    if (boundCardKey === getActiveCardCollectionKey()) {
      sceneController?.setCollectedScenes(collected);
      syncCollectionIndicators(collected);
    }
    musicBox.playStarChimeIfActive();

    if (completedAllFive) {
      showCollectionToast("五境已集齐，回到圣诞树看星环");
      announcePolite("五境已集齐，回到圣诞树可看五曜星环");
    } else if (newlyLit) {
      const msg = `已点亮《${meta.title}》 · ${collected.size}/5`;
      showCollectionToast(msg);
      announcePolite(msg);
    } else {
      const msg = `已重温《${meta.title}》`;
      showCollectionToast(msg);
      announcePolite(msg);
    }
  },
});
experienceMachine.setReducedMotion(reducedMotionQuery.matches);

function buildGalleryDockSlots(): void {
  galleryDockEl.textContent = "";
  SHOWCASE_SCENES.forEach((meta, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.className = "gallery-slot";
    btn.dataset["sceneId"] = meta.id;
    btn.dataset["sceneIndex"] = String(idx);
    btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
    btn.tabIndex = idx === 0 ? 0 : -1;

    const mark = document.createElement("span");
    mark.className = "gallery-slot-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "✦";

    const label = document.createElement("span");
    label.textContent = meta.badgeLabel;

    btn.append(mark, label);
    btn.addEventListener("click", (e) => {
      if (performance.now() < suppressClickUntilMs) {
        e.preventDefault();
        return;
      }
      if (experienceMachine.selectByIndex(idx)) {
        showcaseDirty = true;
        syncShowcaseHudUI(true);
      }
    });
    gallerySlotButtons.set(meta.id, btn);
    galleryDockEl.append(btn);
  });
}
buildGalleryDockSlots();

function syncCollectionIndicators(
  collected = getCollectedScenes(getActiveCardCollectionKey())
): void {
  const count = collected.size;
  if (count >= SHOWCASE_SCENES.length) {
    btnOpenShowcase.textContent = "进入五境 · 5/5 ✦";
  } else if (count > 0) {
    btnOpenShowcase.textContent = `进入五境 · ${count}/5`;
  } else {
    btnOpenShowcase.textContent = "进入五境";
  }

  SHOWCASE_SCENES.forEach((meta) => {
    const slot = gallerySlotButtons.get(meta.id);
    if (!slot) return;
    const isLit = collected.has(meta.id);
    slot.classList.toggle("is-collected", isLit);
    slot.setAttribute(
      "aria-label",
      isLit ? `${meta.title}（已点亮）` : `${meta.title}（未点亮）`
    );
  });

  const selectedId = experienceMachine.getSelectedSceneId();
  btnScenePlay.textContent = collected.has(selectedId) ? "再看一次" : "播放";
}

function syncShowcaseHudUI(scrollTabIntoView = false): void {
  const snap = experienceMachine.getSnapshot();
  const phase = snap.phase;
  const meta = getShowcaseSceneMeta(snap.selectedSceneId);
  const collected = getCollectedScenes(getActiveCardCollectionKey());

  const inShowcase =
    !webglDegraded && phase !== "TREE" && phase !== "REFORM";
  stageEl.classList.toggle("is-showcase-open", inShowcase);
  stageEl.classList.toggle("has-night-backdrop", inShowcase && meta.backdrop === "night");
  stageEl.classList.toggle(
    "is-showcase-playing",
    phase === "EXPAND" || phase === "PLAY"
  );

  btnOpenShowcase.hidden = phase !== "TREE" || webglDegraded;
  btnOpenGrowth.hidden = webglDegraded || phase !== "TREE";

  if (!inShowcase || isUiHidden || webglDegraded) {
    showcaseHudEl.hidden = true;
    return;
  }

  showcaseHudEl.hidden = false;
  showcaseSceneIndexEl.textContent = `0${meta.index + 1} / 05 · ${meta.durationSeconds}s`;
  showcaseSceneTitleEl.textContent = meta.title;
  showcaseSceneSubtitleEl.textContent = meta.subtitle;
  showcaseTitleCardEl.classList.toggle(
    "is-armed",
    phase === "SELECT" && currentGestureArmed
  );

  // Update tab selection states
  SHOWCASE_SCENES.forEach((item, idx) => {
    const btn = gallerySlotButtons.get(item.id);
    if (!btn) return;
    const selected = idx === snap.selectedIndex;
    btn.setAttribute("aria-selected", selected ? "true" : "false");
    btn.tabIndex = selected ? 0 : -1;
    if (selected && scrollTabIntoView) {
      try {
        btn.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          container: "nearest",
        } as ScrollIntoViewOptions);
      } catch {
        btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  });

  btnScenePlay.textContent = collected.has(snap.selectedSceneId)
    ? "再看一次"
    : "播放";

  if (phase === "SCATTER") {
    showcaseTitleCardEl.hidden = false;
    showcaseSelectRowEl.hidden = false;
    showcaseSelectActionsEl.hidden = true;
    showcasePlayCapsuleEl.hidden = true;
  } else if (phase === "SELECT") {
    showcaseTitleCardEl.hidden = false;
    showcaseSelectRowEl.hidden = false;
    showcaseSelectActionsEl.hidden = false;
    showcasePlayCapsuleEl.hidden = true;
  } else if (phase === "COLLECT") {
    // Keep gallery dock visible in COLLECT so badge flies to exact measured slot coordinates
    showcaseTitleCardEl.hidden = true;
    showcaseSelectRowEl.hidden = false;
    showcaseSelectActionsEl.hidden = true;
    showcasePlayCapsuleEl.hidden = true;
  } else {
    // EXPAND or PLAY
    showcaseTitleCardEl.hidden = true;
    showcaseSelectRowEl.hidden = true;
    showcaseSelectActionsEl.hidden = true;
    showcasePlayCapsuleEl.hidden = false;
    const remSec = Math.max(
      0,
      Math.ceil(snap.playDurationSeconds - snap.playLocalSeconds)
    );
    playCapsuleTitleEl.textContent = `《${meta.title}》 · ${remSec}s`;
    playCapsuleProgressEl.value =
      snap.playDurationSeconds > 0
        ? Math.min(1, snap.playLocalSeconds / snap.playDurationSeconds)
        : 0;
  }
}

function measureCollectSlotNdc(
  sceneId: ShowcaseSceneId
): [number, number] | undefined {
  const slot = gallerySlotButtons.get(sceneId);
  if (!slot || showcaseHudEl.hidden || showcaseSelectRowEl.hidden) {
    return undefined;
  }
  const rect = slot.getBoundingClientRect();
  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  if (rect.width <= 0 || rect.height <= 0) return undefined;
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  return [(cx / vw) * 2 - 1, -((cy / vh) * 2 - 1)];
}

function syncGestureHintBar(): void {
  const camRunning = cameraController.getStatus() === "running";
  if (!camRunning || isUiHidden || webglDegraded || dialogEl.open) {
    gestureHintBarEl.hidden = true;
    return;
  }

  const phase = experienceMachine.getPhase();
  let text = "";
  if (phase === "TREE") {
    text = "张开手掌，进入五境";
  } else if (phase === "SELECT") {
    if (currentGestureArmed) {
      text = "松开播放 · 继续握满 1.5 秒回树";
    } else if (awaitingUprightFingers) {
      text = "四指摆回正中，可再次选片";
    } else {
      text = "四指左摆上一幕，右摆下一幕 · 短握后松开播放 · 长握 1.5 秒回树";
    }
  } else if (phase === "PLAY") {
    text = "播完点亮图鉴 · 长握 1.5 秒回树";
  }

  if (!text) {
    gestureHintBarEl.hidden = true;
    return;
  }

  gestureHintBarEl.hidden = false;
  if (text !== lastGestureHintText) {
    lastGestureHintText = text;
    gestureHintBarEl.textContent = text;
  }
}

let lastExpTickMs: number | null = null;

function syncExperienceFrozenState(): void {
  const shouldFreeze =
    dialogEl.open ||
    document.hidden ||
    isShareSheetOpen ||
    webglDegraded ||
    userMotionOverride === false;
  if (shouldFreeze && !experienceMachine.isFrozen()) {
    gestureRecognizer.notifyManualTransition(experienceMachine.getPhase());
    currentGestureArmed = false;
    awaitingUprightFingers = false;
  }
  if (shouldFreeze !== experienceMachine.isFrozen()) lastExpTickMs = null;
  experienceMachine.setFrozen(shouldFreeze);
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
  if (experienceMachine.getPhase() !== "TREE") {
    gestureRecognizer.notifyManualTransition("REFORM");
    experienceMachine.triggerReformToTree();
  }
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
    if (document.hidden || dialogEl.open) {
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

function setStagePanelOpen(open: boolean): void {
  if (webglDegraded) {
    gestureStagePanelEl.hidden = true;
    btnOpenGesture.hidden = true;
    btnOpenGrowth.hidden = true;
    return;
  }
  btnOpenGesture.hidden = false;
  btnOpenGrowth.hidden = experienceMachine.getPhase() !== "TREE";
  gestureStagePanelEl.hidden = !open;
  btnOpenGesture.setAttribute("aria-expanded", open ? "true" : "false");
  btnOpenGrowth.setAttribute("aria-expanded", open ? "true" : "false");
}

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
    btnSpark.textContent =
      sparkCount > 0 ? `✦ 星光已送达 · ${sparkCount}` : "✦ 星光已点亮";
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
  btnToggleWish.textContent = collapsed ? "读完整祝福" : "收起祝福";

  const cooldownRemSec = Math.ceil((sparkCooldownUntilMs - Date.now()) / 1000);
  if (
    !viewerHasSparked &&
    !isCreatorPreviewMode &&
    !activeView.isStatelessCard &&
    cooldownRemSec > 0
  ) {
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

  const collected = getCollectedScenes(state.card?.slug ?? "default-home");
  sceneController?.setCollectedScenes(collected);
  syncCollectionIndicators(collected);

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

  syncShowcaseHudUI();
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
  onStatusChange: (status, detailMessage, errorReason) => {
    const isPreparing =
      status === "requesting-permission" || status === "loading-model";
    const isRunning = status === "running";

    cameraGuardWidgetEl.hidden = !(isPreparing || isRunning);
    mirrorFrameEl.hidden = !isRunning || isUiHidden;
    btnCameraGuardStop.textContent = isPreparing ? "取消" : "关闭摄像头";

    cameraRunningOptionsEl.hidden = !isRunning;
    if (isPreparing) {
      btnPanelCamera.textContent = "取消";
      btnSealCamera.textContent = "取消";
    } else if (isRunning) {
      btnPanelCamera.textContent = "关闭手势";
      btnSealCamera.textContent = "手势已开启";
      btnSealCamera.disabled = true;
      if (!autoGrowActive && progressOwner !== "manual") {
        progressOwner = "gesture";
      }
    } else {
      gestureRecognizer.resetAll();
      currentGestureArmed = false;
      awaitingUprightFingers = false;
      btnPanelCamera.textContent =
        status === "error"
          ? errorReason === "model-failed"
            ? "重新加载手势"
            : "重试手势"
          : "开启摄像头";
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
    syncShowcaseHudUI();
    syncGestureHintBar();
  },
  onFrame: (frame, noHandOver3Sec) => {
    const nowMs = performance.now();
    const dtSec =
      lastHandFramePerfMs !== null
        ? Math.min(0.15, Math.max(0, (nowMs - lastHandFramePerfMs) / 1000))
        : 0.05;
    lastHandFramePerfMs = nowMs;

    if (!frame.hasHand) {
      gestureRecognizer.evaluate(frame, experienceMachine.getPhase(), nowMs);
      currentGestureArmed = false;
      awaitingUprightFingers = false;
      mirrorPostureBadgeEl.textContent = "等待手入镜";
      if (noHandOver3Sec) {
        cameraStatusTextEl.textContent =
          "竖掌进入五境，掌根保持原位，四指左右摆动选片。短握后松开播放，持续握拳超过 1.5 秒回树。";
      }
      sceneController?.setGestureInput({ active: false });
      syncShowcaseHudUI();
      syncGestureHintBar();
      return;
    }

    // If summon card is still sealed (< 100%), let open hand grow tree to 100% first!
    if (
      experienceMachine.getPhase() === "TREE" &&
      activeView.revealProgress < 0.995 &&
      progressOwner === "gesture" &&
      shouldPlayAnimation()
    ) {
      mirrorPostureBadgeEl.textContent =
        frame.posture === "open" ? "张掌 · 唤醒圣诞树" : "手掌已识别";
      if (palmFollowEnabled) {
        applyRevealProgress(frame.palmFollowProgress, {
          celebrateOnComplete: true,
        });
      } else if (frame.growthVelocityPerSec > 0) {
        applyRevealProgress(
          Math.min(1, activeView.revealProgress + frame.growthVelocityPerSec * dtSec),
          { celebrateOnComplete: true }
        );
      }
      // Consume this open hand so reaching 100% unseals tree cleanly before next scatter
      gestureRecognizer.notifyReturnedToTree();
      sceneController?.setGestureInput({
        active: true,
        azimuthOffset: frame.azimuthOffset,
        polarOffset: frame.polarOffset,
      });
      return;
    }

    // Evaluate discrete 7-state stage gesture intents when not frozen
    if (!experienceMachine.isFrozen()) {
      const evalRes = gestureRecognizer.evaluate(
        frame,
        experienceMachine.getPhase(),
        nowMs,
        experienceMachine.getSelectedIndex()
      );
      currentGestureArmed = evalRes.playArmed;
      awaitingUprightFingers = evalRes.awaitingUprightFingers;

      switch (evalRes.intent) {
        case "scatter":
          if (experienceMachine.triggerScatter()) {
            announcePolite("五境已展开，四指向左摆选上一幕，向右摆选下一幕");
          }
          break;
        case "wave-next": {
          const nextId = experienceMachine.stepSelection(1);
          if (nextId) {
            showcaseDirty = true;
            syncShowcaseHudUI(true);
            announcePolite(`已选中 ${getShowcaseSceneMeta(nextId).title}`);
          }
          break;
        }
        case "wave-prev": {
          const prevId = experienceMachine.stepSelection(-1);
          if (prevId) {
            showcaseDirty = true;
            syncShowcaseHudUI(true);
            announcePolite(`已选中 ${getShowcaseSceneMeta(prevId).title}`);
          }
          break;
        }
        case "expand-play": {
          const meta = getShowcaseSceneMeta(experienceMachine.getSelectedSceneId());
          if (
            experienceMachine.triggerPlaySelected(getActiveCardCollectionKey())
          ) {
            announcePolite(`开始播放 ${meta.title}`);
          }
          break;
        }
        case "reform-tree":
          if (experienceMachine.triggerReformToTree()) {
            announcePolite("已收拢回到圣诞树");
          }
          break;
        default:
          break;
      }
    }

    const phase = experienceMachine.getPhase();
    if (phase === "SELECT" && currentGestureArmed) {
      mirrorPostureBadgeEl.textContent = "松开播放 · 长握回树";
    } else if (frame.posture === "fist") {
      mirrorPostureBadgeEl.textContent = phase === "TREE" ? "握拳" : "长握 1.5 秒回树";
    } else if (frame.posture === "open") {
      mirrorPostureBadgeEl.textContent =
        phase === "TREE" ? "张掌 · 天女散花" : "手掌张开";
    } else if (frame.posture === "pinch") {
      mirrorPostureBadgeEl.textContent = "轻捏 · 摘星流光";
    } else {
      mirrorPostureBadgeEl.textContent = "手掌已识别";
    }

    if (frame.pinchTriggered && phase === "TREE") {
      sceneController?.triggerSparkBurst();
      musicBox.playStarChimeIfActive();
    }

    sceneController?.setGestureInput({
      active: true,
      nebulaSpread: frame.nebulaSpread,
      azimuthOffset: frame.azimuthOffset,
      polarOffset: frame.polarOffset,
      windX: frame.mirroredX,
      windY: -frame.normalizedY,
    });

    syncShowcaseHudUI();
    syncGestureHintBar();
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
      btnResetView.hidden =
        !isOffset ||
        webglDegraded ||
        isUiHidden ||
        experienceMachine.getPhase() !== "TREE";
    },
    onContextLostChange: (isLost) => {
      webglDegraded = isLost;
      syncExperienceFrozenState();
      if (isLost) {
        stopAutoGrow(false);
        resetStageShowcaseToTree();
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
        resetStageShowcaseToTree();
        posterEl.classList.add("is-hidden");
        btnOpenGesture.hidden = false;
        btnOpenGrowth.hidden = false;
      }
      syncShowcaseHudUI();
      syncMotionToggleUi();
    },
    onBlankCanvasWake: () => {
      wakeControlDock();
    },
  });

  const syncCanvasSize = (): void => {
    gestureRecognizer.resetAll();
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

// --- Foreground Experience Loop syncing 7-State Machine -> TreeEngine ---
let lastSyncedRipple = 0;

if (typeof ResizeObserver !== "undefined") {
  const hudResizeObserver = new ResizeObserver(() => {
    const h = hudBottomEl.hidden ? 0 : hudBottomEl.offsetHeight;
    stageEl.style.setProperty("--hud-bottom-clearance", `${Math.ceil(h)}px`);
  });
  hudResizeObserver.observe(hudBottomEl);
}

function resetStageShowcaseToTree(): void {
  if (experienceMachine.getPhase() !== "TREE") {
    experienceMachine.resetToTree();
  }
  lastSyncedRipple = 0;
  sceneController?.setScatterState({ scatterProgress: 0, reformRipple: 0 });
  syncShowcaseHudUI();
}

function stepExperienceLoop(nowMs: number): void {
  requestAnimationFrame(stepExperienceLoop);
  if (webglDegraded || !sceneController) {
    lastExpTickMs = null;
    return;
  }
  syncExperienceFrozenState();
  const dtSec =
    lastExpTickMs !== null ? Math.max(0, (nowMs - lastExpTickMs) / 1000) : 0;
  lastExpTickMs = nowMs;

  const prevPhase = experienceMachine.getPhase();
  const isPausedLoop = experienceMachine.isFrozen() || !sceneController.isPlaying();
  const snap = experienceMachine.tick(dtSec);

  if (
    (!isPausedLoop &&
      (snap.phase !== "TREE" ||
        prevPhase !== "TREE" ||
        snap.reformRipple > 0 ||
        lastSyncedRipple > 0)) ||
    showcaseDirty
  ) {
    showcaseDirty = false;
    lastSyncedRipple = snap.reformRipple;
    const collectTargetNdc =
      snap.phase === "COLLECT"
        ? measureCollectSlotNdc(snap.selectedSceneId)
        : undefined;

    sceneController.setScatterState({
      scatterProgress: snap.scatterProgress,
      reformRipple: snap.reformRipple,
      showcase: {
        mode: snap.showcaseMode,
        sceneId: snap.selectedSceneId,
        localSeconds: snap.playLocalSeconds,
        expandProgress: snap.expandProgress,
        collectProgress: snap.collectProgress,
        collectTargetNdc,
        reducedMotion: reducedMotionQuery.matches,
      },
    });

    if (snap.phase === "PLAY" || snap.phase === "EXPAND") {
      syncShowcaseHudUI();
    }
  }
}
requestAnimationFrame(stepExperienceLoop);

// --- Showcase Button, Keyboard & Touch Swipe Controls ---
function enterFiveScenesManually(): void {
  if (webglDegraded) return;
  stopAutoGrow(false);
  if (activeView.revealProgress < 1) {
    applyRevealProgress(1, { celebrateOnComplete: false });
  }
  gestureRecognizer.notifyManualTransition("SCATTER");
  if (experienceMachine.triggerScatter()) {
    syncShowcaseHudUI();
    announcePolite("已进入五境星光选择");
  }
}

btnOpenShowcase.addEventListener("click", enterFiveScenesManually);

btnScenePrev.addEventListener("click", () => {
  const id = experienceMachine.stepSelection(-1);
  if (id) {
    showcaseDirty = true;
    syncShowcaseHudUI(true);
    announcePolite(`已选中 ${getShowcaseSceneMeta(id).title}`);
  }
});

btnSceneNext.addEventListener("click", () => {
  const id = experienceMachine.stepSelection(1);
  if (id) {
    showcaseDirty = true;
    syncShowcaseHudUI(true);
    announcePolite(`已选中 ${getShowcaseSceneMeta(id).title}`);
  }
});

btnScenePlay.addEventListener("click", () => {
  gestureRecognizer.notifyManualTransition("EXPAND");
  const meta = getShowcaseSceneMeta(experienceMachine.getSelectedSceneId());
  if (experienceMachine.triggerPlaySelected(getActiveCardCollectionKey())) {
    syncShowcaseHudUI();
    announcePolite(`开始播放 ${meta.title}`);
  }
});

btnBackToSelect.addEventListener("click", () => {
  gestureRecognizer.notifyManualTransition("SELECT");
  if (experienceMachine.returnToSelect()) {
    syncShowcaseHudUI();
    announcePolite("已返回选片");
  }
});

function reformTreeManually(): void {
  gestureRecognizer.notifyManualTransition("REFORM");
  if (experienceMachine.triggerReformToTree()) {
    syncShowcaseHudUI();
    announcePolite("正在收拢回到圣诞树");
  }
}

btnReformTree.addEventListener("click", reformTreeManually);
btnPlayReform.addEventListener("click", reformTreeManually);

// Touch horizontal swipe in SELECT (consumes trailing click)
let swipePointerId: number | null = null;
let swipeStartX = 0;
let swipeStartY = 0;
let swipeConsumed = false;
let suppressClickUntilMs = 0;

function onStageSwipeStart(e: PointerEvent): void {
  if (
    experienceMachine.getPhase() !== "SELECT" ||
    dialogEl.open ||
    !e.isPrimary
  ) {
    return;
  }
  swipePointerId = e.pointerId;
  swipeStartX = e.clientX;
  swipeStartY = e.clientY;
  swipeConsumed = false;
}

function onStageSwipeMove(e: PointerEvent): void {
  if (swipePointerId !== e.pointerId || swipeConsumed) return;
  if (experienceMachine.getPhase() !== "SELECT") {
    swipePointerId = null;
    return;
  }
  const dx = e.clientX - swipeStartX;
  const dy = e.clientY - swipeStartY;
  if (Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx)) {
    // Vertical scroll/drag cancels horizontal swipe recognition
    swipePointerId = null;
    return;
  }
  if (Math.abs(dx) >= 44 && Math.abs(dx) >= Math.abs(dy) * 1.5) {
    swipeConsumed = true;
    suppressClickUntilMs = performance.now() + 380;
    const nextId = experienceMachine.stepSelection(dx < 0 ? 1 : -1);
    if (nextId) {
      showcaseDirty = true;
      syncShowcaseHudUI(true);
      announcePolite(`已选中 ${getShowcaseSceneMeta(nextId).title}`);
    }
  }
}

function onStageSwipeEnd(e: PointerEvent): void {
  if (swipePointerId === e.pointerId) {
    swipePointerId = null;
  }
}

stageEl.addEventListener("pointerdown", onStageSwipeStart, { passive: true });
stageEl.addEventListener("pointermove", onStageSwipeMove, { passive: true });
stageEl.addEventListener("pointerup", onStageSwipeEnd, { passive: true });
stageEl.addEventListener("pointercancel", onStageSwipeEnd, { passive: true });

// Stage keyboard navigation (guarded against dialog, text inputs, and IME)
window.addEventListener("keydown", (e) => {
  if (e.isComposing || dialogEl.open) return;
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable)
  ) {
    return;
  }

  const phase: ShowcaseStagePhase = experienceMachine.getPhase();
  if (e.key === "Escape") {
    if (!gestureStagePanelEl.hidden) {
      setStagePanelOpen(false);
      e.preventDefault();
      return;
    }
    if (phase !== "TREE" && phase !== "REFORM") {
      reformTreeManually();
      e.preventDefault();
    }
    return;
  }

  if (phase === "SELECT" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    e.preventDefault();
    const delta = e.key === "ArrowLeft" ? -1 : 1;
    const id = experienceMachine.stepSelection(delta);
    if (id) {
      showcaseDirty = true;
      syncShowcaseHudUI(true);
      if (target?.classList.contains("gallery-slot")) {
        gallerySlotButtons.get(id)?.focus();
      }
    }
  }
});

// --- Idle Fade for Bottom Control Dock ---
let idleTimer: number | undefined;
function wakeControlDock(): void {
  controlDockEl.classList.remove("is-idle");
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    if (
      !dialogEl.open &&
      !isUiHidden &&
      gestureStagePanelEl.hidden &&
      experienceMachine.getPhase() === "TREE"
    ) {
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
  syncExperienceFrozenState();
  if (document.hidden) {
    sceneController?.pause();
    if (cameraController.getStatus() !== "idle") {
      cameraController.stop("页面切回前台后可点击重新开启手势");
      btnPanelCamera.textContent = "恢复手势";
    }
    void musicBox.suspendForBackground();
  } else {
    lastExpTickMs = null;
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
  experienceMachine.setReducedMotion(reducedMotionQuery.matches);
  if (userMotionOverride === null && sceneController) {
    if (reducedMotionQuery.matches) {
      stopAutoGrow(false);
      sceneController.pause();
      if (activeView.mode === "recipient" && activeView.card && !activeView.cardUnsealed) {
        applyRevealProgress(1, { celebrateOnComplete: false });
        unsealActiveCard({ moveFocusToWish: false, collapseStageOnNarrow: false });
      }
      sceneController.renderAt(sceneController.getCurrentSeconds());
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
    cameraController.stop("已关闭手势识别，可继续用触屏或鼠标操作");
  } else {
    lastHandFramePerfMs = null;
    void cameraController.start();
  }
}

btnPanelCamera.addEventListener("click", handleCameraToggleAction);
btnSealCamera.addEventListener("click", handleCameraToggleAction);
btnCameraGuardStop.addEventListener("click", () => {
  cameraController.stop("已关闭手势识别");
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

btnSealDirectOpen.addEventListener("click", () => {
  stopAutoGrow(false);
  cameraController.stop("已直接展开祝福");
  unsealActiveCard({ moveFocusToWish: true, collapseStageOnNarrow: true });
  applyRevealProgress(1, { celebrateOnComplete: true });
  wishRecipientEl.focus();
});

// --- Route Parsing: Stateless #card=v1.<base64url> First, then /c/:slug ---
function parseSlugFromLocation(): string | null {
  const match = window.location.pathname.match(/\/c\/([^/?#]+)\/?$/);
  if (match?.[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return null;
}

function shouldCollapseLongWishOnNarrow(message: string): boolean {
  if (window.innerWidth > 480) return false;
  return countGraphemes(message) > 56 || message.split("\n").length > 2;
}

function applyHashCardOrFallback(rawHash: string): boolean {
  const decoded = decodeShareCardHash(rawHash);
  if (decoded.kind === "none") return false;

  // Invalidate any in-flight /c/:slug fetch so late responses cannot overwrite this hash card
  routeNavSeq += 1;

  document.documentElement.classList.remove("is-card-route-booting");
  stageEl.classList.remove("is-awaiting-card");
  loadingPillEl.hidden = true;

  if (decoded.kind === "ok") {
    const { card } = decoded;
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
      isStatelessCard: true,
      viewerHasSparked: false,
      wishCollapsed: shouldCollapseLongWishOnNarrow(card.message),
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
    if (webglReady && !webglDegraded) {
      posterEl.classList.add("is-hidden");
    }
    document.title = `${card.headline} · 给 ${card.recipient} 的圣诞树`;
    return true;
  }

  // Corrupted or unsupported #card= fragment -> open default card cleanly with notice
  underlyingView = {
    mode: "error",
    presetId: "douyin-rose-gold",
    headline: "Merry Christmas",
    card: null,
    isStatelessCard: false,
    viewerHasSparked: false,
    wishCollapsed: false,
    cardUnsealed: true,
    revealProgress: 1,
    errorMessage: decoded.message,
    errorCanRetry: false,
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
  announcePolite(decoded.message);
  return true;
}

const activeSlugRoute = parseSlugFromLocation();

async function loadCardRoute(slug: string): Promise<void> {
  const myNavSeq = ++routeNavSeq;
  if (!isValidSlug(slug)) {
    document.documentElement.classList.remove("is-card-route-booting");
    stageEl.classList.remove("is-awaiting-card");
    loadingPillEl.hidden = true;
    underlyingView = {
      mode: "error",
      presetId: "douyin-rose-gold",
      headline: "Merry Christmas",
      card: null,
      isStatelessCard: false,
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
    if (myNavSeq === routeNavSeq && !dialogEl.open && !isCreatorPreviewMode) {
      loadingPillEl.hidden = false;
    }
  }, 250);

  btnRetryLoad.disabled = true;
  btnRetryLoad.textContent = "正在加载…";

  try {
    const { card, viewerHasSparked } = await fetchWishCard(slug, clientToken);
    window.clearTimeout(slowTimer);
    if (myNavSeq !== routeNavSeq) return;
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
      isStatelessCard: false,
      viewerHasSparked,
      wishCollapsed: shouldCollapseLongWishOnNarrow(card.message),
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
    if (myNavSeq !== routeNavSeq) return;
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
      isStatelessCard: false,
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

if (!applyHashCardOrFallback(window.location.hash)) {
  if (activeSlugRoute !== null) {
    void loadCardRoute(activeSlugRoute);
  } else {
    document.documentElement.classList.remove("is-card-route-booting");
    applyViewStateToScreen(activeView);
    syncDockPrimaryLabel();
  }
} else {
  syncDockPrimaryLabel();
}

window.addEventListener("hashchange", () => {
  isCreatorPreviewMode = false;
  previewBannerEl.hidden = true;
  resetStageShowcaseToTree();
  if (!applyHashCardOrFallback(window.location.hash)) {
    const slug = parseSlugFromLocation();
    if (slug !== null) {
      void loadCardRoute(slug);
    } else {
      underlyingView = {
        mode: "home",
        presetId: "douyin-rose-gold",
        headline: "Merry Christmas",
        card: null,
        isStatelessCard: false,
        viewerHasSparked: false,
        wishCollapsed: false,
        cardUnsealed: true,
        revealProgress: 1,
        errorMessage: "",
        errorCanRetry: false,
      };
      activeView = underlyingView;
      document.title = "Merry Christmas · 定制三维粒子圣诞树";
      if (!dialogEl.open) {
        applyViewStateToScreen(activeView);
      }
      syncDockPrimaryLabel();
    }
  }
});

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
  btnToggleWish.textContent = nextCollapsed ? "读完整祝福" : "收起祝福";
});

let sparkRetryTimer: number | undefined;

btnSpark.addEventListener("click", async () => {
  if (isCreatorPreviewMode || activeView.isStatelessCard) {
    sceneController?.triggerSparkBurst();
    musicBox.playStarChimeIfActive();
    if (activeView.isStatelessCard && !isCreatorPreviewMode) {
      activeView.viewerHasSparked = true;
      updateSparkButtonDisplay(0, true, false);
      announcePolite("星光已点亮");
    } else {
      sparkFeedbackEl.textContent = "预览演示：朋友打开正式链接后可在此点亮星光。";
      sparkFeedbackEl.hidden = false;
      announcePolite(sparkFeedbackEl.textContent);
    }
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
            if (
              !dialogEl.open &&
              !isCreatorPreviewMode &&
              !underlyingView.viewerHasSparked
            ) {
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
  syncExperienceFrozenState();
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
  showcaseHudEl.hidden = true;
  gestureHintBarEl.hidden = true;
  previewBannerEl.hidden = true;
  mirrorFrameEl.hidden = true;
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
  syncShowcaseHudUI();
  syncGestureHintBar();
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
      return { valid: r.valid, count: r.count, max: 160, errorMessage: r.errorMessage };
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
  if (experienceMachine.getPhase() === "TREE") {
    sceneController?.setRevealProgress(1);
  }

  const hasText =
    draft.recipient.trim().length > 0 || draft.message.trim().length > 0;
  if (hasText && experienceMachine.getPhase() === "TREE") {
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

// --- Share Sheet State Helpers ---
function renderResultShareSheet(result: {
  card: WishCardRecord;
  shareUrl: string;
  isPublicHttps: boolean;
}): void {
  outputShareUrlEl.value = result.shareUrl;
  shareLocalWarningEl.hidden = result.isPublicHttps;
  const canNativeShare =
    result.isPublicHttps && typeof navigator.share === "function";
  btnShareCard.hidden = !canNativeShare;
  copyStatusBubbleEl.textContent = "";
  copyStatusBubbleEl.classList.remove("is-visible");
  copyFeedbackEl.hidden = true;
}

// --- Opening & Closing Customize Dialog ---
function openCustomizeDialog(
  mode: "draft" | "result" | "new-from-friend",
  triggerEl?: HTMLElement | null
): void {
  triggerElementBeforeDialog =
    triggerEl ?? (document.activeElement as HTMLElement | null);
  stopAutoGrow(false);
  cameraController.stop("打开定制窗口，本页已停止使用摄像头");
  gestureRecognizer.resetAll();

  if (isCreatorPreviewMode) {
    isCreatorPreviewMode = false;
    previewBannerEl.hidden = true;
    resetStageShowcaseToTree();
    activeView = underlyingView;
  }

  sceneController?.setInteractionLocked(true);
  submitErrorBannerEl.hidden = true;
  copyFeedbackEl.hidden = true;

  if (mode === "result" && lastGeneratedResult) {
    formViewEl.hidden = true;
    resultViewEl.hidden = false;
    renderResultShareSheet(lastGeneratedResult);
    applyThemeVisuals(
      lastGeneratedResult.card.presetId,
      lastGeneratedResult.card.headline
    );
    dialogEl.showModal();
    syncExperienceFrozenState();
    syncGestureHintBar();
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
  syncExperienceFrozenState();
  syncGestureHintBar();
  handleDraftLivePreview();
}

btnOpenCustomize.addEventListener("click", () => {
  if (lastGeneratedResult && !isCreatorPreviewMode) {
    openCustomizeDialog("result", btnOpenCustomize);
  } else {
    openCustomizeDialog("draft", btnOpenCustomize);
  }
});

btnMakeOwn.addEventListener("click", () => {
  openCustomizeDialog("new-from-friend", btnMakeOwn);
});

btnNoticeCreate.addEventListener("click", () => {
  openCustomizeDialog("draft", btnNoticeCreate);
});

btnDialogCloseTop.addEventListener("click", () => dialogEl.close());
btnResultCloseTop.addEventListener("click", () => dialogEl.close());
btnDialogCancel.addEventListener("click", () => dialogEl.close());

dialogEl.addEventListener("close", () => {
  dialogEl.returnValue = "";
  dialogEl.style.maxHeight = "";
  sceneController?.setInteractionLocked(false);
  lastExpTickMs = null;
  syncExperienceFrozenState();
  syncGestureHintBar();

  if (!isCreatorPreviewMode) {
    activeView = underlyingView;
    applyViewStateToScreen(activeView);
  }
  syncDockPrimaryLabel();
  wakeControlDock();

  if (pendingToastWhileDialogOpen) {
    const queued = pendingToastWhileDialogOpen;
    pendingToastWhileDialogOpen = null;
    showCollectionToast(queued);
  }

  if (triggerElementBeforeDialog && triggerElementBeforeDialog.isConnected) {
    triggerElementBeforeDialog.focus({ preventScroll: true });
  }
  triggerElementBeforeDialog = null;
});

// --- Submit Form -> Mint Stateless #card=v1.<base64url> (+ Optional Server Sync) ---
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

  // Always mint a fresh 8-char card ID for each new card generation (matching server 8-char slug length)
  const freshCardId = generateShareCardId(8);
  const localShare = buildValidatedShareCardUrl(
    fullCheck.payload,
    freshCardId,
    configuredPublicOrigin
  );

  if (!localShare.ok) {
    submitErrorBannerEl.hidden = false;
    submitErrorTextEl.textContent = localShare.errorMessage;
    submitErrorBannerEl.scrollIntoView({ block: "nearest" });
    announcePolite(localShare.errorMessage);
    return;
  }

  clearCreateCooldown();
  btnSubmitCard.disabled = true;
  const originalBtnLabel = btnSubmitCard.textContent;
  btnSubmitCard.textContent = "正在生成链接…";

  try {
    let finalCard: WishCardRecord = localShare.card;
    let finalShareUrl = localShare.shareUrl;
    let finalIsPublicHttps = localShare.isPublicHttps;

    // Best-effort sync with optional full-stack /api/cards when available
    let persistedOnServer = false;
    try {
      const apiRes = await createWishCard(fullCheck.payload);
      persistedOnServer = true;
      finalCard = {
        ...apiRes.card,
        revealMode: apiRes.card.revealMode ?? fullCheck.payload.revealMode,
      };
      if (apiRes.publicShareUrl) {
        finalShareUrl = apiRes.publicShareUrl;
        finalIsPublicHttps = true;
      } else if (configuredPublicOrigin) {
        const rebuilt = buildValidatedShareCardUrl(
          fullCheck.payload,
          finalCard.slug,
          configuredPublicOrigin
        );
        if (rebuilt.ok) {
          finalShareUrl = rebuilt.shareUrl;
          finalIsPublicHttps = rebuilt.isPublicHttps;
        }
      } else {
        // Full-stack deployment without external static origin: preserve /c/:slug DB route & spark persistence
        finalShareUrl = new URL(
          apiRes.sharePath,
          window.location.origin
        ).toString();
        finalIsPublicHttps =
          window.location.protocol === "https:" &&
          Boolean(normalizePublicShareOrigin(window.location.origin));
      }
    } catch (apiErr) {
      // On pure static hosting (GitHub Pages), /api/cards is absent -> use stateless #card=v1 link seamlessly!
      if (apiErr instanceof ApiClientError && apiErr.detail.status === 429) {
        throw apiErr;
      }
      if (
        apiErr instanceof ApiClientError &&
        apiErr.detail.status === 400 &&
        apiErr.detail.code === "VALIDATION_ERROR"
      ) {
        throw apiErr;
      }
    }
    void persistedOnServer;

    const generated = {
      card: finalCard,
      shareUrl: finalShareUrl,
      isPublicHttps: finalIsPublicHttps,
    };
    saveGeneratedState(generated);
    isReEditingAfterGenerate = false;
    editingFromGeneratedSlug = finalCard.slug;

    if (dialogEl.open) {
      renderResultShareSheet(generated);
      formViewEl.hidden = true;
      resultViewEl.hidden = false;

      applyThemeVisuals(finalCard.presetId, finalCard.headline);
      resultTitleEl.focus();
    }
    announcePolite("专属圣诞树贺卡链接已生成");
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

// --- Result Actions: Native Share, Copy Button (Modern Web Guidance), Edit & Preview ---
btnShareCard.addEventListener("click", async () => {
  if (!lastGeneratedResult || typeof navigator.share !== "function") return;
  isShareSheetOpen = true;
  syncExperienceFrozenState();
  try {
    await navigator.share({
      title: `${lastGeneratedResult.card.headline} · 给 ${lastGeneratedResult.card.recipient} 的圣诞贺卡`,
      text: lastGeneratedResult.card.message,
      url: lastGeneratedResult.shareUrl,
    });
  } catch {
    // User cancelled share sheet -> remain in dialog peacefully
  } finally {
    isShareSheetOpen = false;
    syncExperienceFrozenState();
  }
});

let copyBubbleTimer: number | undefined;
let lastCopyAnnounced = "";

btnCopyUrl.addEventListener("click", async () => {
  const url = outputShareUrlEl.value;
  if (!url) return;

  window.clearTimeout(copyBubbleTimer);
  btnCopyUrl.removeAttribute("data-copied");
  btnCopyUrl.removeAttribute("data-failed");

  try {
    await navigator.clipboard.writeText(url);
    let msg = "链接已复制";
    if (msg === lastCopyAnnounced) msg += "\u00A0";
    lastCopyAnnounced = msg;

    btnCopyUrl.setAttribute("data-copied", "");
    copyStatusBubbleEl.textContent = "";
    requestAnimationFrame(() => {
      copyStatusBubbleEl.textContent = msg;
      copyStatusBubbleEl.classList.add("is-visible");
    });
    copyFeedbackEl.hidden = true;
    copyBubbleTimer = window.setTimeout(() => {
      btnCopyUrl.removeAttribute("data-copied");
      copyStatusBubbleEl.classList.remove("is-visible");
      copyStatusBubbleEl.textContent = "";
    }, 2200);
  } catch {
    btnCopyUrl.setAttribute("data-failed", "");
    outputShareUrlEl.focus();
    outputShareUrlEl.select();
    const isTouch =
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0;
    const fallbackMsg = isTouch
      ? "长按上方链接选择“复制”"
      : "已选中链接，按 Ctrl+C 或 ⌘C 复制";
    copyFeedbackEl.textContent = fallbackMsg;
    copyFeedbackEl.hidden = false;
    announcePolite(fallbackMsg);
  }
});

btnContinueEdit.addEventListener("click", () => {
  if (!lastGeneratedResult) return;
  const { card } = lastGeneratedResult;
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

btnPreviewRecipient.addEventListener("click", () => {
  if (!lastGeneratedResult) return;
  isCreatorPreviewMode = true;
  resetStageShowcaseToTree();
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
    isStatelessCard: true,
    viewerHasSparked: false,
    wishCollapsed: shouldCollapseLongWishOnNarrow(previewCard.message),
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
  stopAutoGrow(false);
  openCustomizeDialog("result", btnExitPreview);
});

// Expose deterministic scene & experience hooks for automated verification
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
      | "getScatterProgress"
    >;
    __christmasExperience?: {
      getSnapshot: () => ReturnType<FiveSceneExperienceMachine["getSnapshot"]>;
      enterShowcase: () => void;
      selectScene: (index: number) => void;
      playSelected: () => void;
      reformTree: () => void;
    };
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
  getScatterProgress: () => sceneController?.getScatterProgress() ?? 0,
};

(
  window as unknown as {
    __christmasExperience?: {
      getSnapshot: () => ReturnType<FiveSceneExperienceMachine["getSnapshot"]>;
      enterShowcase: () => void;
      selectScene: (index: number) => void;
      playSelected: () => void;
      reformTree: () => void;
    };
  }
).__christmasExperience = {
  getSnapshot: () => experienceMachine.getSnapshot(),
  enterShowcase: () => enterFiveScenesManually(),
  selectScene: (index: number) => {
    experienceMachine.selectByIndex(index);
    showcaseDirty = true;
    syncShowcaseHudUI(true);
  },
  playSelected: () => {
    experienceMachine.triggerPlaySelected(getActiveCardCollectionKey());
    syncShowcaseHudUI();
  },
  reformTree: () => reformTreeManually(),
};
