import { z } from "zod";

export * from "./tools";

// Semua endpoint menjawab { status, message, data } (Docs/API.md).
// Satu-satunya pengecualian: stream pesan agen.
export const apiSuccessSchema = <T extends z.ZodType>(data: T) =>
  z.object({ status: z.literal("success"), message: z.string(), data });

// Kode error dan status HTTP-nya, sama dengan tabel di Docs/API.md.
export const errorStatus = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  NOT_AVAILABLE: 409,
  PRICE_CHANGED: 409,
  INSUFFICIENT_BALANCE: 409,
  APPROVAL_INVALID: 409,
  APPROVAL_EXPIRED: 410,
  HOLD_EXPIRED: 410,
  PIN_WRONG: 401,
  PIN_LOCKED: 423,
  BUDGET_NOT_MET: 422,
  INTERNAL_ERROR: 500,
} as const;

export type ErrorCode = keyof typeof errorStatus;
export const errorCodeSchema = z.enum(Object.keys(errorStatus) as [ErrorCode, ...ErrorCode[]]);

// `data` berisi `code`, ditambah info lain sesuai kodenya (attemptsLeft, shortfall, suggestions, ...).
export const apiErrorSchema = z.object({
  status: z.literal("error"),
  message: z.string(),
  data: z.object({ code: errorCodeSchema }).catchall(z.unknown()),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

export const healthSchema = z.object({ database: z.literal("ok") });
export type Health = z.infer<typeof healthSchema>;
