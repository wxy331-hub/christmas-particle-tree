export type ValidationField = "presetId" | "revealMode" | "headline" | "recipient" | "message" | "sender" | "clientToken";

type ErrorCode =
  | "INVALID_JSON" | "PAYLOAD_TOO_LARGE" | "VALIDATION_ERROR" | "INVALID_SLUG"
  | "CARD_NOT_FOUND" | "RATE_LIMITED" | "METHOD_NOT_ALLOWED" | "NOT_FOUND" | "INTERNAL_ERROR";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details: { field?: ValidationField; retryAfterSeconds?: number } = {},
  ) {
    super(message);
  }
}

export function cardNotFound() {
  return new ApiError(404, "CARD_NOT_FOUND", "未找到这张定制贺卡");
}
