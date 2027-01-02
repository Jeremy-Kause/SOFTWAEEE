// Bentuk jawaban, pembaca query dan isi request, dan middleware error untuk semua route (Docs/API.md, aturan umum).
import { errorStatus, type ApiError, type ErrorCode } from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import type { z } from "zod";

export const ok = <T>(message: string, data: T, status: 200 | 201 = 200) =>
  Response.json({ status: "success", message, data }, { status });

const fail = (code: ErrorCode, message: string, details?: Record<string, unknown>) =>
  Response.json({ status: "error", message, data: { ...details, code } } satisfies ApiError, { status: errorStatus[code] });

// AppError dijawab apa adanya. Error lain hanya dicatat di server, supaya isinya tidak bocor ke pengguna.
export const withErrors =
  <Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) =>
  async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof AppError) return fail(error.code, error.message, error.details);
      console.error(error);
      return fail("INTERNAL_ERROR", "Terjadi kesalahan di server");
    }
  };

export function readQuery<T>(request: Request, schema: z.ZodType<T>): T {
  const query = schema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) throw new AppError("VALIDATION_ERROR", "Isi pencarian tidak sesuai");
  return query.data;
}

export async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  // JSON yang rusak dianggap isi yang salah, bukan kesalahan server
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    const customMessage = body.error.issues.find((issue) => issue.code === "custom")?.message;
    throw new AppError("VALIDATION_ERROR", customMessage ?? "Isi request tidak sesuai");
  }
  return body.data;
}
