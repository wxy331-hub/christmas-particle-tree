import {
  isPresetId,
  isShowcaseSceneId,
  PresetId,
  SHOWCASE_SCENES,
  ShowcaseSceneId,
} from "@christmas/tree-engine";
import { WishCardRecord } from "./api";
import {
  CardDraftInput,
  CardRevealMode,
  isRevealMode,
  validateFullDraft,
} from "./validation";

export const MAX_SHARE_URL_LENGTH = 1800;
export const MAX_RAW_HASH_LENGTH = 2400;
const CARD_ID_REGEX = /^[A-Za-z0-9_-]{6,24}$/;
const BASE62_ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

export interface ShareCardV1Payload {
  v: 1;
  id: string;
  presetId: PresetId;
  revealMode: CardRevealMode;
  headline: string;
  recipient: string;
  message: string;
  sender: string;
}

export type DecodedShareCardResult =
  | { kind: "none" }
  | { kind: "ok"; card: WishCardRecord; payload: ShareCardV1Payload }
  | { kind: "unsupported-version"; message: string }
  | { kind: "invalid"; message: string };

export function generateShareCardId(length = 8): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += BASE62_ALPHABET[bytes[i]! % BASE62_ALPHABET.length];
  }
  return out;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlToBytes(encoded: string): Uint8Array | null {
  if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
  const remainder = encoded.length % 4;
  if (remainder === 1) return null;
  const padded =
    encoded.replace(/-/g, "+").replace(/_/g, "/") +
    (remainder === 0 ? "" : "=".repeat(4 - remainder));
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function encodeShareCardHash(
  payload: Omit<ShareCardV1Payload, "v">
): string {
  const full: ShareCardV1Payload = {
    v: 1,
    id: CARD_ID_REGEX.test(payload.id) ? payload.id : generateShareCardId(8),
    presetId: payload.presetId,
    revealMode: payload.revealMode,
    headline: payload.headline,
    recipient: payload.recipient,
    message: payload.message,
    sender: payload.sender,
  };
  const utf8 = new TextEncoder().encode(JSON.stringify(full));
  return `#card=v1.${bytesToBase64Url(utf8)}`;
}

export function isLocalOrPrivateHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "[::1]" ||
    host === "0.0.0.0" ||
    host.endsWith(".local")
  ) {
    return true;
  }
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
  const m172 = /^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(host);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

export function normalizePublicShareOrigin(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== "https:" ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash ||
      isLocalOrPrivateHost(parsed.hostname)
    ) {
      return null;
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${cleanPath}/`;
  } catch {
    return null;
  }
}

export function resolveShareBaseUrl(
  configuredPublicOrigin?: string | null,
  loc: Pick<Location, "protocol" | "hostname" | "origin" | "pathname"> = window.location
): { baseUrl: string; isPublicHttps: boolean } {
  const normalizedConfigured = normalizePublicShareOrigin(configuredPublicOrigin);
  if (normalizedConfigured) {
    return { baseUrl: normalizedConfigured, isPublicHttps: true };
  }

  const stripCardRoute = (pathname: string): string => {
    const withoutCard = pathname.replace(/\/c\/[^/]+\/?$/, "/");
    return withoutCard.endsWith("/")
      ? withoutCard
      : withoutCard.replace(/\/[^/]*$/, "/");
  };

  if (loc.protocol === "https:" && !isLocalOrPrivateHost(loc.hostname)) {
    return {
      baseUrl: `${loc.origin}${stripCardRoute(loc.pathname)}`,
      isPublicHttps: true,
    };
  }

  // Local preview fallback: explicitly marked isPublicHttps = false so UI warns sender clearly
  return {
    baseUrl: `${loc.origin}${stripCardRoute(loc.pathname)}`,
    isPublicHttps: false,
  };
}

export function buildValidatedShareCardUrl(
  draft: CardDraftInput,
  cardId: string,
  configuredPublicOrigin?: string | null,
  loc: Pick<Location, "protocol" | "hostname" | "origin" | "pathname"> = window.location
):
  | {
      ok: true;
      cardId: string;
      shareHash: string;
      shareUrl: string;
      isPublicHttps: boolean;
      card: WishCardRecord;
    }
  | {
      ok: false;
      errorMessage: string;
    } {
  const check = validateFullDraft(draft);
  if (!check.valid) {
    const firstMsg =
      Object.values(check.errors).find(Boolean) ?? "请检查贺卡填写内容";
    return { ok: false, errorMessage: firstMsg };
  }

  const normalizedId = CARD_ID_REGEX.test(cardId)
    ? cardId
    : generateShareCardId(8);
  const shareHash = encodeShareCardHash({
    id: normalizedId,
    ...check.payload,
  });
  const { baseUrl, isPublicHttps } = resolveShareBaseUrl(
    configuredPublicOrigin,
    loc
  );
  const shareUrl = `${baseUrl}${shareHash}`;

  if (shareUrl.length > MAX_SHARE_URL_LENGTH) {
    const overflow = shareUrl.length - MAX_SHARE_URL_LENGTH;
    return {
      ok: false,
      errorMessage: `链接超出 ${overflow} 个字符，请精简文字或表情`,
    };
  }

  const card: WishCardRecord = {
    slug: normalizedId,
    presetId: check.payload.presetId,
    revealMode: check.payload.revealMode,
    headline: check.payload.headline,
    recipient: check.payload.recipient,
    message: check.payload.message,
    sender: check.payload.sender,
    sparkCount: 0,
    viewCount: 0,
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    cardId: normalizedId,
    shareHash,
    shareUrl,
    isPublicHttps,
    card,
  };
}

export function decodeShareCardHash(rawHashOrUrl: string): DecodedShareCardResult {
  if (!rawHashOrUrl) return { kind: "none" };
  let hash = rawHashOrUrl.trim();
  const hashIdx = hash.indexOf("#");
  if (hashIdx >= 0) {
    hash = hash.slice(hashIdx);
  } else if (hash.startsWith("card=")) {
    hash = `#${hash}`;
  } else {
    return { kind: "none" };
  }

  if (!hash.startsWith("#card=")) {
    return { kind: "none" };
  }

  if (hash.length > MAX_RAW_HASH_LENGTH) {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }

  const body = hash.slice("#card=".length);
  const dotIdx = body.indexOf(".");
  if (dotIdx <= 0) {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }

  const versionTag = body.slice(0, dotIdx);
  const encodedPayload = body.slice(dotIdx + 1);

  if (!/^v\d+$/.test(versionTag)) {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }
  if (versionTag !== "v1") {
    return {
      kind: "unsupported-version",
      message: "暂不支持此版本，已打开默认贺卡",
    };
  }

  const bytes = base64UrlToBytes(encodedPayload);
  if (!bytes) {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }

  let parsed: unknown;
  try {
    const jsonText = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }

  const obj = parsed as Record<string, unknown>;
  if (
    obj["v"] !== 1 ||
    typeof obj["id"] !== "string" ||
    !CARD_ID_REGEX.test(obj["id"]) ||
    !isPresetId(obj["presetId"]) ||
    (obj["revealMode"] !== undefined && !isRevealMode(obj["revealMode"])) ||
    typeof obj["recipient"] !== "string" ||
    typeof obj["message"] !== "string" ||
    (obj["headline"] !== undefined && typeof obj["headline"] !== "string") ||
    (obj["sender"] !== undefined && typeof obj["sender"] !== "string")
  ) {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }

  const draftCheck = validateFullDraft({
    presetId: obj["presetId"],
    revealMode: isRevealMode(obj["revealMode"]) ? obj["revealMode"] : "instant",
    headline: typeof obj["headline"] === "string" ? obj["headline"] : "",
    recipient: obj["recipient"],
    message: obj["message"],
    sender: typeof obj["sender"] === "string" ? obj["sender"] : "",
  });

  if (!draftCheck.valid) {
    return {
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    };
  }

  const payload: ShareCardV1Payload = {
    v: 1,
    id: obj["id"],
    ...draftCheck.payload,
  };

  return {
    kind: "ok",
    payload,
    card: {
      slug: payload.id,
      presetId: payload.presetId,
      revealMode: payload.revealMode,
      headline: payload.headline,
      recipient: payload.recipient,
      message: payload.message,
      sender: payload.sender,
      sparkCount: 0,
      viewCount: 0,
      createdAt: "",
    },
  };
}

// --- Per-Card 5-Scene Collection Persistence ---
const COLLECTION_STORAGE_KEY = "christmas_tree_v3_collections";
const memoryCollections = new Map<string, Set<ShowcaseSceneId>>();

function normalizeCardKey(cardId: string | null | undefined): string {
  const clean = cardId?.trim();
  return clean && CARD_ID_REGEX.test(clean) ? clean : "default-home";
}

function readStoredMap(): Record<string, ShowcaseSceneId[]> {
  const result: Record<string, ShowcaseSceneId[]> = Object.create(
    null
  ) as Record<string, ShowcaseSceneId[]>;
  try {
    const raw = window.localStorage.getItem(COLLECTION_STORAGE_KEY);
    if (!raw) return result;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return result;
    }
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (Object.hasOwn(parsed, k) && Array.isArray(v)) {
        result[k] = v.filter(isShowcaseSceneId);
      }
    }
    return result;
  } catch {
    return result;
  }
}

export function getCollectedScenes(
  cardId?: string | null
): Set<ShowcaseSceneId> {
  const key = normalizeCardKey(cardId);
  const map = readStoredMap();
  const stored = Object.hasOwn(map, key) ? map[key] : undefined;
  const mem = memoryCollections.get(key);
  const combined = new Set<ShowcaseSceneId>([
    ...(stored ?? []),
    ...(mem ? [...mem] : []),
  ]);
  memoryCollections.set(key, combined);
  return new Set(combined);
}

export function markSceneCollected(
  cardId: string | null | undefined,
  sceneId: ShowcaseSceneId
): {
  collected: Set<ShowcaseSceneId>;
  newlyLit: boolean;
  completedAllFive: boolean;
} {
  const key = normalizeCardKey(cardId);
  const current = getCollectedScenes(key);
  const hadBefore = current.has(sceneId);
  const wasAllFiveBefore = current.size >= SHOWCASE_SCENES.length;

  current.add(sceneId);
  memoryCollections.set(key, new Set(current));

  try {
    const all = readStoredMap();
    all[key] = [...current];
    // Cap stored card keys to 60 most recent entries
    const entries = Object.entries(all).slice(-60);
    window.localStorage.setItem(
      COLLECTION_STORAGE_KEY,
      JSON.stringify(Object.fromEntries(entries))
    );
  } catch {
    // Keep session memory collection intact when localStorage is restricted
  }

  return {
    collected: new Set(current),
    newlyLit: !hadBefore,
    completedAllFive: !wasAllFiveBefore && current.size >= SHOWCASE_SCENES.length,
  };
}
