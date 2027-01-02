// Cek kesehatan aplikasi dan koneksi database (Docs/API.md, endpoint 1).
import type { Health } from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import { db } from "@buywaee/db";
import { ok, withErrors } from "@/lib/api-route";

export const GET = withErrors(async () => {
  try {
    await db.$queryRaw`SELECT 1`;
  } catch {
    throw new AppError("INTERNAL_ERROR", "Database tidak terjangkau");
  }
  return ok("Aplikasi berjalan", { database: "ok" } satisfies Health);
});
