import { ApiError } from "./errors.js";
import { validateCard } from "./validation.js";

export interface ShareCardV1Payload {
  v: 1;
  id: string;
  presetId: string;
  revealMode: "instant" | "summon";
  headline: string;
  recipient: string;
  message: string;
  sender: string;
}

export const maxShareUrlLength = 1800;
const maxShareHashLength = 2400;
const cardFields = ["presetId", "revealMode", "headline", "recipient", "message", "sender"] as const;

export function encodeShareCardHash(
  { id, presetId, revealMode, headline, recipient, message, sender }: Omit<ShareCardV1Payload, "v">,
): string {
  const payload: ShareCardV1Payload = { v: 1, id, presetId, revealMode, headline, recipient, message, sender };
  return "#card=v1." + Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function buildPublicShareUrl(
  publicShareOrigin: string | null, shareHash: string, maxLength = maxShareUrlLength,
): string | null {
  if (publicShareOrigin === null) return null;
  const url = publicShareOrigin + shareHash;
  if (url.length > maxLength) {
    throw new ApiError(400, "VALIDATION_ERROR", `链接超出 ${url.length - maxLength} 个字符，请精简文字或表情`, { field: "message" });
  }
  return url;
}

type DecodeResult =
  | { ok: true; card: ShareCardV1Payload }
  | { ok: false; reason: "INVALID_PAYLOAD" | "UNSUPPORTED_VERSION" };

export function decodeShareCardHash(rawHashOrUrl: string): DecodeResult {
  const invalid = { ok: false, reason: "INVALID_PAYLOAD" } as const;
  const start = rawHashOrUrl.indexOf("#");
  if (start < 0 || rawHashOrUrl.length - start > maxShareHashLength) return invalid;
  if (start > 0 && !URL.canParse(rawHashOrUrl)) return invalid;
  const hash = rawHashOrUrl.slice(start);
  const prefix = /^#card=v(\d+)\./.exec(hash);
  if (!prefix) return invalid;
  if (prefix[1] !== "1") return { ok: false, reason: "UNSUPPORTED_VERSION" };

  const encoded = hash.slice(prefix[0].length);
  const bytes = Buffer.from(encoded, "base64url");
  // Buffer 也接受有填充或夹杂非编码字符的输入，回编码确保使用规范的无填充 base64url。
  if (!encoded || bytes.toString("base64url") !== encoded) return invalid;
  try {
    const parsed: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return invalid;
    const data = parsed as Record<string, unknown>;
    if (data.v !== 1 || typeof data.id !== "string" || !/^[A-Za-z0-9_-]{6,24}$/.test(data.id)) return invalid;
    if (!cardFields.every(field => typeof data[field] === "string")) return invalid;
    return { ok: true, card: { v: 1, id: data.id, ...validateCard(data) } };
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError || error instanceof ApiError) return invalid;
    throw error;
  }
}
