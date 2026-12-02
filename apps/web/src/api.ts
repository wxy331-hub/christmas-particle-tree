import { PresetId } from "@christmas/tree-engine";
import { CardDraftInput, CardRevealMode } from "./validation";

export interface WishCardRecord {
  slug: string;
  presetId: PresetId;
  revealMode?: CardRevealMode;
  headline: string;
  recipient: string;
  message: string;
  sender: string;
  sparkCount: number;
  viewCount: number;
  createdAt: string;
}

export interface ApiErrorDetail {
  status: number;
  code: string;
  message: string;
  field?: string;
  retryAfterSeconds?: number;
  isOffline: boolean;
}

export class ApiClientError extends Error {
  public readonly detail: ApiErrorDetail;

  constructor(detail: ApiErrorDetail) {
    super(detail.message);
    this.name = "ApiClientError";
    this.detail = detail;
  }
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (res.ok) {
    return body as T;
  }

  const retryHeader = res.headers.get("Retry-After");
  const parsedHeaderSec = retryHeader ? Number.parseInt(retryHeader, 10) : NaN;
  const errObj =
    body && typeof body === "object" && "error" in body
      ? (body as {
          error?: {
            code?: string;
            message?: string;
            field?: string;
            retryAfterSeconds?: number;
          };
        }).error
      : undefined;

  const retryAfterSeconds =
    errObj?.retryAfterSeconds ??
    (Number.isFinite(parsedHeaderSec) && parsedHeaderSec > 0
      ? parsedHeaderSec
      : undefined);

  throw new ApiClientError({
    status: res.status,
    code: errObj?.code ?? `HTTP_${res.status}`,
    message: errObj?.message ?? "请求未完成，请稍后重试",
    field: errObj?.field,
    retryAfterSeconds,
    isOffline: false,
  });
}

async function requestWithTimeout<T>(
  input: string,
  init: RequestInit = {},
  timeoutMs = 8000
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(input, {
      ...init,
      signal: controller.signal,
    });
    return await parseApiResponse<T>(res);
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    const offline = typeof navigator !== "undefined" && !navigator.onLine;
    throw new ApiClientError({
      status: 0,
      code: offline ? "OFFLINE" : "NETWORK_ERROR",
      message: offline
        ? "网络连接已断开，恢复后可重试"
        : "网络请求超时或连接异常，请稍后重试",
      isOffline: offline,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export interface ShareConfigResponse {
  publicShareOrigin: string | null;
  shareProtocol: string;
  maxShareUrlLength: number;
}

export async function fetchShareConfig(): Promise<ShareConfigResponse | null> {
  try {
    return await requestWithTimeout<ShareConfigResponse>(
      "/api/share-config",
      { method: "GET" },
      2200
    );
  } catch {
    return null;
  }
}

export async function createWishCard(
  payload: CardDraftInput
): Promise<{
  card: WishCardRecord;
  sharePath: string;
  shareHash?: string;
  publicShareUrl?: string | null;
}> {
  return requestWithTimeout<{
    card: WishCardRecord;
    sharePath: string;
    shareHash?: string;
    publicShareUrl?: string | null;
  }>(
    "/api/cards",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
    3500
  );
}

export async function fetchWishCard(
  slug: string,
  clientToken: string
): Promise<{ card: WishCardRecord; viewerHasSparked: boolean }> {
  return requestWithTimeout<{ card: WishCardRecord; viewerHasSparked: boolean }>(
    `/api/cards/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      headers: {
        "X-Spark-Token": clientToken,
      },
    }
  );
}

export async function sparkWishCard(
  slug: string,
  clientToken: string
): Promise<{
  slug: string;
  sparkCount: number;
  viewerHasSparked: boolean;
  alreadySparked: boolean;
}> {
  return requestWithTimeout(
    `/api/cards/${encodeURIComponent(slug)}/spark`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Spark-Token": clientToken,
      },
      body: JSON.stringify({ clientToken }),
    }
  );
}
