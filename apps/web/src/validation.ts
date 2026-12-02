import { isPresetId, PresetId } from "@christmas/tree-engine";

const segmenter = new Intl.Segmenter("zh", { granularity: "grapheme" });

const SLUG_REGEX = /^[A-Za-z0-9]{6,12}$/;
const TOKEN_REGEX = /^[A-Za-z0-9_-]{8,64}$/;
const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;
const LINE_BREAK_TEST = /[\r\n\u2028\u2029]/u;
const LINE_BREAK_GLOBAL = /\r\n|[\r\n\u2028\u2029]/gu;

export function countGraphemes(text: string): number {
  if (!text) return 0;
  let count = 0;
  for (const _ of segmenter.segment(text)) {
    count += 1;
  }
  return count;
}

export function normalizeSingleLine(raw: string): string {
  return raw
    .replace(CONTROL_CHAR_REGEX, "")
    .replace(LINE_BREAK_GLOBAL, " ")
    .trim();
}

export function normalizeMultiline(raw: string): string {
  return raw
    .replace(LINE_BREAK_GLOBAL, "\n")
    .replace(CONTROL_CHAR_REGEX, "")
    .trim();
}

export function isValidSlug(slug: string): boolean {
  return SLUG_REGEX.test(slug);
}

export type CardRevealMode = "instant" | "summon";

export function isRevealMode(value: unknown): value is CardRevealMode {
  return value === "instant" || value === "summon";
}

export interface CardDraftInput {
  presetId: PresetId;
  revealMode: CardRevealMode;
  headline: string;
  recipient: string;
  message: string;
  sender: string;
}

export interface FieldValidationResult {
  valid: boolean;
  normalized: string;
  count: number;
  errorMessage: string;
}

export function validateHeadline(raw: string): FieldValidationResult {
  if (CONTROL_CHAR_REGEX.test(raw)) {
    CONTROL_CHAR_REGEX.lastIndex = 0;
    return {
      valid: false,
      normalized: normalizeSingleLine(raw),
      count: countGraphemes(raw.trim()),
      errorMessage: "画面主标题不能包含控制字符",
    };
  }
  if (LINE_BREAK_TEST.test(raw)) {
    return {
      valid: false,
      normalized: normalizeSingleLine(raw),
      count: countGraphemes(raw.trim()),
      errorMessage: "画面主标题不支持换行",
    };
  }
  const cleaned = normalizeSingleLine(raw);
  const count = countGraphemes(cleaned);
  if (count > 36) {
    return {
      valid: false,
      normalized: cleaned,
      count,
      errorMessage: "画面主标题最多 36 个字符",
    };
  }
  return {
    valid: true,
    normalized: cleaned || "Merry Christmas",
    count,
    errorMessage: "",
  };
}

export function validateRecipient(raw: string): FieldValidationResult {
  if (CONTROL_CHAR_REGEX.test(raw)) {
    CONTROL_CHAR_REGEX.lastIndex = 0;
    return {
      valid: false,
      normalized: normalizeSingleLine(raw),
      count: countGraphemes(raw.trim()),
      errorMessage: "收件人称呼不能包含控制字符",
    };
  }
  if (LINE_BREAK_TEST.test(raw)) {
    return {
      valid: false,
      normalized: normalizeSingleLine(raw),
      count: countGraphemes(raw.trim()),
      errorMessage: "收件人称呼不支持换行",
    };
  }
  const cleaned = normalizeSingleLine(raw);
  const count = countGraphemes(cleaned);
  if (count === 0) {
    return {
      valid: false,
      normalized: "",
      count: 0,
      errorMessage: "请填写收件人称呼",
    };
  }
  if (count > 24) {
    return {
      valid: false,
      normalized: cleaned,
      count,
      errorMessage: "收件人称呼最多 24 个字符",
    };
  }
  return {
    valid: true,
    normalized: cleaned,
    count,
    errorMessage: "",
  };
}

export function validateMessage(raw: string): FieldValidationResult {
  if (CONTROL_CHAR_REGEX.test(raw)) {
    CONTROL_CHAR_REGEX.lastIndex = 0;
    return {
      valid: false,
      normalized: normalizeMultiline(raw),
      count: countGraphemes(raw.trim()),
      errorMessage: "祝福内容不能包含控制字符",
    };
  }
  const cleaned = normalizeMultiline(raw);
  const count = countGraphemes(cleaned);
  if (count === 0) {
    return {
      valid: false,
      normalized: "",
      count: 0,
      errorMessage: "请填写祝福内容",
    };
  }
  if (count > 160) {
    return {
      valid: false,
      normalized: cleaned,
      count,
      errorMessage: "祝福内容最多 160 个字符",
    };
  }
  const lineCount = cleaned.split("\n").length;
  if (lineCount > 6) {
    return {
      valid: false,
      normalized: cleaned,
      count,
      errorMessage: "祝福内容最多支持 6 行",
    };
  }
  return {
    valid: true,
    normalized: cleaned,
    count,
    errorMessage: "",
  };
}

export function validateSender(raw: string): FieldValidationResult {
  if (CONTROL_CHAR_REGEX.test(raw)) {
    CONTROL_CHAR_REGEX.lastIndex = 0;
    return {
      valid: false,
      normalized: normalizeSingleLine(raw),
      count: countGraphemes(raw.trim()),
      errorMessage: "署名不能包含控制字符",
    };
  }
  if (LINE_BREAK_TEST.test(raw)) {
    return {
      valid: false,
      normalized: normalizeSingleLine(raw),
      count: countGraphemes(raw.trim()),
      errorMessage: "署名不支持换行",
    };
  }
  const cleaned = normalizeSingleLine(raw);
  const count = countGraphemes(cleaned);
  if (count > 24) {
    return {
      valid: false,
      normalized: cleaned,
      count,
      errorMessage: "署名最多 24 个字符",
    };
  }
  return {
    valid: true,
    normalized: cleaned,
    count,
    errorMessage: "",
  };
}

export function validateFullDraft(draft: CardDraftInput): {
  valid: boolean;
  payload: CardDraftInput;
  errors: Partial<Record<keyof CardDraftInput, string>>;
} {
  const errors: Partial<Record<keyof CardDraftInput, string>> = {};
  if (!isPresetId(draft.presetId)) {
    errors.presetId = "不支持的主题配色";
  }
  if (!isRevealMode(draft.revealMode)) {
    errors.revealMode = "不支持的呈现方式";
  }

  const h = validateHeadline(draft.headline);
  if (!h.valid) errors.headline = h.errorMessage;

  const r = validateRecipient(draft.recipient);
  if (!r.valid) errors.recipient = r.errorMessage;

  const m = validateMessage(draft.message);
  if (!m.valid) errors.message = m.errorMessage;

  const s = validateSender(draft.sender);
  if (!s.valid) errors.sender = s.errorMessage;

  return {
    valid: Object.keys(errors).length === 0,
    payload: {
      presetId: isPresetId(draft.presetId) ? draft.presetId : "douyin-rose-gold",
      revealMode: isRevealMode(draft.revealMode) ? draft.revealMode : "summon",
      headline: h.normalized,
      recipient: r.normalized,
      message: m.normalized,
      sender: s.normalized,
    },
    errors,
  };
}

const SPARK_TOKEN_STORAGE_KEY = "christmas_tree_spark_token_v1";
let memoryFallbackToken: string | null = null;

export function getOrCreateClientToken(): string {
  try {
    const existing = window.localStorage.getItem(SPARK_TOKEN_STORAGE_KEY);
    if (existing && TOKEN_REGEX.test(existing)) {
      return existing;
    }
  } catch {
    // Storage disabled or private browsing restriction
  }

  if (memoryFallbackToken && TOKEN_REGEX.test(memoryFallbackToken)) {
    return memoryFallbackToken;
  }

  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const token = `tok_${hex}`;
  memoryFallbackToken = token;

  try {
    window.localStorage.setItem(SPARK_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage write error; keep in-memory token for current page lifecycle
  }
  return token;
}
