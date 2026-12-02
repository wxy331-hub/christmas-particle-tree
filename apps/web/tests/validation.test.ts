import { describe, expect, it } from "vitest";
import {
  countGraphemes,
  isRevealMode,
  isValidSlug,
  validateFullDraft,
  validateHeadline,
  validateMessage,
  validateRecipient,
  validateSender,
} from "../src/validation";

describe("web validation & grapheme counting", () => {
  it("counts emojis and CJK characters as single user-perceived graphemes", () => {
    expect(countGraphemes("阿宁🎄")).toBe(3);
    expect(countGraphemes("👨‍👩‍👧✨")).toBe(2);

    const exact24Emojis = "🎄".repeat(24);
    const over25Emojis = "🎄".repeat(25);
    expect(validateRecipient(exact24Emojis).valid).toBe(true);
    expect(validateRecipient(over25Emojis)).toMatchObject({
      valid: false,
      errorMessage: "收件人称呼最多 24 个字符",
    });
  });

  it("separates empty vs over-length error messages cleanly after trim", () => {
    expect(validateRecipient("   \t  ")).toMatchObject({
      valid: false,
      errorMessage: "请填写收件人称呼",
    });

    expect(validateMessage("   \n  ")).toMatchObject({
      valid: false,
      errorMessage: "请填写祝福内容",
    });

    expect(validateMessage("星".repeat(160)).valid).toBe(true);
    expect(validateMessage("星".repeat(161))).toMatchObject({
      valid: false,
      errorMessage: "祝福内容最多 160 个字符",
    });
  });

  it("falls back empty headline to Merry Christmas and validates sender/slug/revealMode", () => {
    expect(validateHeadline("   ")).toMatchObject({
      valid: true,
      normalized: "Merry Christmas",
    });
    expect(validateSender("")).toMatchObject({
      valid: true,
      normalized: "",
    });

    expect(isValidSlug("k9Xm2pQ7")).toBe(true);
    expect(isValidSlug("bad!")).toBe(false);
    expect(isValidSlug("ab")).toBe(false);
    expect(isRevealMode("summon")).toBe(true);
    expect(isRevealMode("instant")).toBe(true);
    expect(isRevealMode("unknown")).toBe(false);
  });

  it("validates full draft payload end-to-end including revealMode", () => {
    const res = validateFullDraft({
      presetId: "aurora-snow",
      revealMode: "summon",
      headline: "",
      recipient: "  阿宁 ",
      message: "愿今年冬天的星光落在你肩上🎄",
      sender: " 小周 ",
    });

    expect(res.valid).toBe(true);
    expect(res.payload).toEqual({
      presetId: "aurora-snow",
      revealMode: "summon",
      headline: "Merry Christmas",
      recipient: "阿宁",
      message: "愿今年冬天的星光落在你肩上🎄",
      sender: "小周",
    });
  });

  it("rejects Unicode line separators U+2028/U+2029 in single-line fields and counts them as lines in message", () => {
    expect(validateRecipient("阿\u2028宁").valid).toBe(false);
    expect(validateHeadline("Merry\u2029Christmas").valid).toBe(false);
    expect(validateSender("小\u2028周").valid).toBe(false);

    const sevenUnicodeLines = ["1", "2", "3", "4", "5", "6", "7"].join("\u2028");
    expect(validateMessage(sevenUnicodeLines)).toMatchObject({
      valid: false,
      errorMessage: "祝福内容最多支持 6 行",
    });
  });
});
