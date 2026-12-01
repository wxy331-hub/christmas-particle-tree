import { ApiError, type ValidationField } from "./errors.js";
import { presets } from "./presets.js";

const segmenter = new Intl.Segmenter("zh", { granularity: "grapheme" });
const controls = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/u;
const lineBreak = /[\r\n\u2028\u2029]/u;
const slugPattern = /^[A-Za-z0-9]{6,12}$/;
const tokenPattern = /^[A-Za-z0-9_-]{8,64}$/;
const textRules = {
  headline: { label: "画面主标题", limit: 36, fallback: "Merry Christmas" },
  recipient: { label: "收件人称呼", limit: 24, fallback: undefined },
  message: { label: "祝福内容", limit: 120, fallback: undefined },
  sender: { label: "署名", limit: 24, fallback: "" },
} as const;

function invalid(field: ValidationField, message: string): ApiError {
  return new ApiError(400, "VALIDATION_ERROR", message, { field });
}

function fields(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? body as Record<string, unknown>
    : {};
}

function cardText(input: Record<string, unknown>, field: keyof typeof textRules): string {
  const { label, limit, fallback } = textRules[field];
  const value = input[field];
  if (value !== undefined && typeof value !== "string") {
    throw invalid(field, label + "必须是字符串");
  }
  const raw = value ?? "";
  let text = raw.trim();
  // trim 也会移除垂直制表符和换页符，禁用字符须在原值上检查。
  if (controls.test(raw)) throw invalid(field, label + "不能包含控制字符");
  if (text === "") {
    if (fallback !== undefined) return fallback;
    throw invalid(field, "请填写" + label);
  }
  if (field === "message") {
    text = text.replace(/\r\n?/g, "\n");
    if (text.split(lineBreak).length > 6) throw invalid(field, "祝福内容最多 6 行");
  } else if (lineBreak.test(raw)) {
    throw invalid(field, label + "不能包含换行");
  }
  let length = 0;
  for (const _ of segmenter.segment(text)) {
    if (++length > limit) throw invalid(field, `${label}最多 ${limit} 个字符`);
  }
  return text;
}

function cardRevealMode(value: unknown = ""): "instant" | "summon" {
  if (typeof value === "string" && !controls.test(value)) {
    const mode = value.trim() || "instant";
    if (mode === "instant" || mode === "summon") return mode;
  }
  throw invalid("revealMode", "不支持的呈现方式");
}

export function validateCard(body: unknown) {
  const input = fields(body);
  const rawPresetId = input.presetId;
  const presetId = typeof rawPresetId === "string" ? rawPresetId.trim() : rawPresetId;
  const preset = presetId === undefined || presetId === ""
    ? presets[0]
    : presets.find(({ id }) => id === presetId);
  if (!preset || (typeof rawPresetId === "string" && controls.test(rawPresetId))) {
    throw invalid("presetId", "不支持的主题配色");
  }
  return {
    presetId: preset.id,
    revealMode: cardRevealMode(input.revealMode),
    headline: cardText(input, "headline"),
    recipient: cardText(input, "recipient"),
    message: cardText(input, "message"),
    sender: cardText(input, "sender"),
  };
}

export type CardInput = ReturnType<typeof validateCard>;

export function validateSlug(segment: string): string {
  let slug: string;
  try {
    slug = decodeURIComponent(segment);
  } catch {
    slug = "";
  }
  if (!slugPattern.test(slug)) throw new ApiError(400, "INVALID_SLUG", "贺卡链接格式有误，请向发送者确认");
  return slug;
}

export function optionalToken(value: unknown): string | undefined {
  if (typeof value !== "string" || controls.test(value)) return undefined;
  const token = value.trim();
  return tokenPattern.test(token) ? token : undefined;
}

export function requireSparkToken(body: unknown, header: string | undefined): string {
  const value = fields(body).clientToken;
  const token = optionalToken(value === undefined ? header : value);
  if (!token) throw invalid("clientToken", "请提供有效的点亮标识");
  return token;
}
