import {
  analyzeHandLandmarks,
  HAND_BONE_CONNECTIONS,
  HandGestureStateMachine,
  Landmark2D,
  SmoothedGestureFrame,
} from "./gestureMath";

export type CameraSessionStatus =
  | "idle"
  | "requesting-permission"
  | "loading-model"
  | "running"
  | "error";

export type CameraErrorReason =
  | "denied"
  | "no-device"
  | "insecure-context"
  | "model-failed"
  | "disconnected"
  | "unknown";

export interface HandCameraCallbacks {
  onStatusChange: (
    status: CameraSessionStatus,
    detailMessage?: string,
    errorReason?: CameraErrorReason
  ) => void;
  onFrame: (frame: SmoothedGestureFrame, noHandOver3Sec: boolean) => void;
}

interface VisionHandLandmarker {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number
  ) => {
    landmarks?: Landmark2D[][];
    handednesses?: Array<Array<{ categoryName?: string }>>;
  };
  close: () => void;
}

let cachedLandmarkerPromise: Promise<VisionHandLandmarker> | null = null;

export function resolveMediaPipeAssetUrls(
  baseEnvUrl: string = import.meta.env.BASE_URL,
  docBaseUri: string = document.baseURI
): { wasmBaseUrl: string; modelUrl: string } {
  const normalizedBase = baseEnvUrl.endsWith("/")
    ? baseEnvUrl
    : `${baseEnvUrl}/`;
  const appBase = new URL(normalizedBase, docBaseUri);
  return {
    wasmBaseUrl: new URL("mediapipe/wasm", appBase)
      .toString()
      .replace(/\/+$/, ""),
    modelUrl: new URL("mediapipe/hand_landmarker.task", appBase).toString(),
  };
}

async function loadLocalHandLandmarker(): Promise<VisionHandLandmarker> {
  if (cachedLandmarkerPromise) return cachedLandmarkerPromise;

  cachedLandmarkerPromise = (async () => {
    try {
      const vision = await import("@mediapipe/tasks-vision");
      const { wasmBaseUrl, modelUrl } = resolveMediaPipeAssetUrls();

      const fileset = await vision.FilesetResolver.forVisionTasks(wasmBaseUrl);
      try {
        return await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch {
        // Fallback to CPU delegate if WebGL delegate fails on older drivers
        return await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
        });
      }
    } catch (err) {
      cachedLandmarkerPromise = null;
      throw err;
    }
  })();

  return cachedLandmarkerPromise;
}

export class HandCameraController {
  private sessionId = 0;
  private status: CameraSessionStatus = "idle";
  private stream: MediaStream | null = null;
  private videoEl: HTMLVideoElement;
  private mirrorCanvas: HTMLCanvasElement;
  private mirrorCtx: CanvasRenderingContext2D | null;
  private showMirroredVideo = false;
  private stateMachine = new HandGestureStateMachine();
  private timerId: number | null = null;
  private slowPermissionTimer: number | null = null;
  private inferenceBusy = false;
  private lastVideoTime = -1;
  private lastHandSeenMs = 0;

  constructor(
    mirrorCanvas: HTMLCanvasElement,
    private readonly callbacks: HandCameraCallbacks
  ) {
    this.mirrorCanvas = mirrorCanvas;
    this.mirrorCtx = mirrorCanvas.getContext("2d");

    this.videoEl = document.createElement("video");
    this.videoEl.playsInline = true;
    this.videoEl.muted = true;
    this.videoEl.autoplay = true;
  }

  public getStatus(): CameraSessionStatus {
    return this.status;
  }

  public setShowMirroredVideo(show: boolean): void {
    this.showMirroredVideo = show;
  }

  public isShowingMirroredVideo(): boolean {
    return this.showMirroredVideo;
  }

  public async start(): Promise<void> {
    if (
      this.status === "requesting-permission" ||
      this.status === "loading-model" ||
      this.status === "running"
    ) {
      return;
    }

    const currentSession = ++this.sessionId;
    this.showMirroredVideo = false; // Always start in privacy skeleton view per UX review #6
    this.stateMachine.reset();

    if (
      typeof window !== "undefined" &&
      !window.isSecureContext &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      this.status = "error";
      this.callbacks.onStatusChange(
        "error",
        "当前连接不支持调用摄像头，请通过 HTTPS 或 localhost 打开，或直接使用星轨进度。",
        "insecure-context"
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      this.status = "error";
      this.callbacks.onStatusChange(
        "error",
        "当前浏览器不支持摄像头接口，可使用星轨进度或自动生长。",
        "no-device"
      );
      return;
    }

    this.status = "requesting-permission";
    this.callbacks.onStatusChange(
      "requesting-permission",
      "正在等待浏览器摄像头授权…"
    );

    window.clearTimeout(this.slowPermissionTimer ?? undefined);
    this.slowPermissionTimer = window.setTimeout(() => {
      if (
        this.sessionId === currentSession &&
        this.status === "requesting-permission"
      ) {
        this.callbacks.onStatusChange(
          "requesting-permission",
          "仍在等待浏览器授权，可点击取消开启或使用星轨进度。"
        );
      }
    }, 4500);

    let acquiredStream: MediaStream;
    try {
      acquiredStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
      });
    } catch (err) {
      window.clearTimeout(this.slowPermissionTimer ?? undefined);
      if (this.sessionId !== currentSession) return;

      const domName = err instanceof DOMException ? err.name : "";
      if (domName === "NotAllowedError" || domName === "PermissionDeniedError") {
        this.status = "error";
        this.callbacks.onStatusChange(
          "error",
          "未获得摄像头权限，可在浏览器网站权限中允许后再点重试，或使用星轨进度。",
          "denied"
        );
      } else if (
        domName === "NotFoundError" ||
        domName === "DevicesNotFoundError"
      ) {
        this.status = "error";
        this.callbacks.onStatusChange(
          "error",
          "未检测到可用摄像头，连接摄像头后可重试，或使用星轨进度。",
          "no-device"
        );
      } else {
        this.status = "error";
        this.callbacks.onStatusChange(
          "error",
          "摄像头暂时无法打开（可能被其他应用占用），可使用星轨进度。",
          "unknown"
        );
      }
      return;
    }

    window.clearTimeout(this.slowPermissionTimer ?? undefined);

    // If cancelled, backgrounded, or superseded while user answered prompt, stop immediately!
    if (this.sessionId !== currentSession) {
      acquiredStream.getTracks().forEach((t) => t.stop());
      return;
    }

    this.stream = acquiredStream;
    for (const track of acquiredStream.getVideoTracks()) {
      track.addEventListener("ended", () => {
        if (this.sessionId !== currentSession) return;
        this.sessionId += 1;
        this.cleanupSessionResources();
        this.status = "error";
        this.callbacks.onStatusChange(
          "error",
          "摄像头连接已中断，重新连接后可重试。",
          "disconnected"
        );
      });
    }

    this.videoEl.srcObject = acquiredStream;
    try {
      await this.videoEl.play();
    } catch {
      if (this.sessionId !== currentSession) {
        acquiredStream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.cleanupSessionResources();
      this.status = "error";
      this.callbacks.onStatusChange(
        "error",
        "摄像头画面未能正常播放，请点击重试或使用星轨进度。",
        "unknown"
      );
      return;
    }

    if (this.sessionId !== currentSession) {
      acquiredStream.getTracks().forEach((t) => t.stop());
      return;
    }

    this.status = "loading-model";
    this.callbacks.onStatusChange(
      "loading-model",
      "正在加载本机手势识别组件…"
    );

    let landmarker: VisionHandLandmarker;
    try {
      landmarker = await loadLocalHandLandmarker();
    } catch {
      if (this.sessionId !== currentSession) {
        acquiredStream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.cleanupSessionResources();
      this.status = "error";
      this.callbacks.onStatusChange(
        "error",
        "手势识别组件加载未成功，可点击重试或使用星轨进度。",
        "model-failed"
      );
      return;
    }

    if (this.sessionId !== currentSession) {
      acquiredStream.getTracks().forEach((t) => t.stop());
      return;
    }

    this.status = "running";
    this.lastHandSeenMs = performance.now();
    this.lastVideoTime = -1;
    this.callbacks.onStatusChange(
      "running",
      "摄像头已开启，仅显示手部骨架"
    );

    // 20 fps throttled inference loop so 60 fps Three.js rendering stays unblocked
    this.timerId = window.setInterval(() => {
      if (this.sessionId !== currentSession || this.status !== "running") {
        return;
      }
      this.processVideoFrame(landmarker, currentSession);
    }, 50);
  }

  public stop(reasonMessage = "本页已停止使用摄像头"): void {
    if (this.status === "idle") return;
    this.sessionId += 1;
    this.cleanupSessionResources();
    this.status = "idle";
    this.callbacks.onFrame(
      this.stateMachine.update(null, performance.now()),
      false
    );
    this.callbacks.onStatusChange("idle", reasonMessage);
  }

  private cleanupSessionResources(): void {
    window.clearTimeout(this.slowPermissionTimer ?? undefined);
    this.slowPermissionTimer = null;

    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }

    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }

    this.videoEl.pause();
    this.videoEl.srcObject = null;
    this.inferenceBusy = false;
    this.clearMirrorCanvas();
  }

  private processVideoFrame(
    landmarker: VisionHandLandmarker,
    expectedSession: number
  ): void {
    if (
      this.inferenceBusy ||
      this.videoEl.readyState < 2 ||
      this.videoEl.videoWidth <= 0
    ) {
      return;
    }
    if (this.videoEl.currentTime === this.lastVideoTime) {
      return;
    }

    this.inferenceBusy = true;
    this.lastVideoTime = this.videoEl.currentTime;
    const nowMs = performance.now();

    try {
      const detection = landmarker.detectForVideo(this.videoEl, nowMs);
      if (this.sessionId !== expectedSession) return;

      const hand = detection.landmarks?.[0];
      const handedness = detection.handednesses?.[0]?.[0]?.categoryName;
      const metrics = hand
        ? analyzeHandLandmarks(
            hand,
            this.videoEl.videoWidth,
            this.videoEl.videoHeight,
            handedness
          )
        : null;

      if (metrics?.valid) {
        this.lastHandSeenMs = nowMs;
      }

      const smoothed = this.stateMachine.update(metrics, nowMs);
      this.drawMirrorOverlay(hand && metrics?.valid ? hand : null);
      this.callbacks.onFrame(smoothed, nowMs - this.lastHandSeenMs >= 3000);
    } catch {
      // Ignore single-frame detection glitch
    } finally {
      this.inferenceBusy = false;
    }
  }

  private clearMirrorCanvas(): void {
    if (!this.mirrorCtx) return;
    this.mirrorCtx.clearRect(
      0,
      0,
      this.mirrorCanvas.width,
      this.mirrorCanvas.height
    );
  }

  private drawMirrorOverlay(landmarks: readonly Landmark2D[] | null): void {
    const ctx = this.mirrorCtx;
    if (!ctx) return;
    const w = this.mirrorCanvas.width;
    const h = this.mirrorCanvas.height;

    ctx.clearRect(0, 0, w, h);

    if (this.showMirroredVideo && this.videoEl.readyState >= 2) {
      ctx.save();
      ctx.globalAlpha = 0.36;
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(this.videoEl, 0, 0, w, h);
      ctx.restore();
    }

    if (!landmarks || landmarks.length < 21) return;

    // Draw rose-gold constellation bones
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(246, 178, 208, 0.78)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(255, 213, 115, 0.65)";
    ctx.shadowBlur = 6;

    for (const [aIdx, bIdx] of HAND_BONE_CONNECTIONS) {
      const a = landmarks[aIdx]!;
      const b = landmarks[bIdx]!;
      ctx.beginPath();
      ctx.moveTo((1 - a.x) * w, a.y * h);
      ctx.lineTo((1 - b.x) * w, b.y * h);
      ctx.stroke();
    }

    // Draw starlight joints (tips slightly brighter gold)
    const tipIndices = new Set([4, 8, 12, 16, 20]);
    for (let i = 0; i < landmarks.length; i++) {
      const pt = landmarks[i]!;
      const x = (1 - pt.x) * w;
      const y = pt.y * h;
      const isTip = tipIndices.has(i);

      ctx.beginPath();
      ctx.fillStyle = isTip ? "#FFE299" : "#FFF2F7";
      ctx.arc(x, y, isTip ? 3.3 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
