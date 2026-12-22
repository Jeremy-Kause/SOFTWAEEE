import { z } from "zod";

// Semua endpoint menjawab { status, message, data } (Docs/API.md), kecuali stream pesan agen.
export const apiSuccessSchema = <T extends z.ZodType>(data: T) =>
  z.object({ status: z.literal("success"), message: z.string(), data });

// Kode error dan status HTTP-nya, sama dengan tabel di Docs/API.md
export const errorStatus = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  PIN_WRONG: 401,
  NOT_FOUND: 404,
  NOT_AVAILABLE: 409,
  PRICE_CHANGED: 409,
  INSUFFICIENT_BALANCE: 409,
  INVALID_STATUS: 409,
  OPTION_EXPIRED: 410,
  BUDGET_NOT_MET: 422,
  NO_OPTION: 422,
  PIN_LOCKED: 423,
  INTERNAL_ERROR: 500,
} as const;

export type ErrorCode = keyof typeof errorStatus;
export const errorCodeSchema = z.enum(Object.keys(errorStatus) as [ErrorCode, ...ErrorCode[]]);

// `data` berisi `code`, ditambah info lain sesuai kodenya
export const apiErrorSchema = z.object({
  status: z.literal("error"),
  message: z.string(),
  data: z.object({ code: errorCodeSchema }).catchall(z.unknown()),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
