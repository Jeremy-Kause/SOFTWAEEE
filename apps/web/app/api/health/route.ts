import { errorStatus, type ApiError, type Health } from "@buywaee/contracts";
import { db } from "@buywaee/db";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
  } catch {
    return Response.json(
      {
        status: "error",
        message: "Database tidak terjangkau",
        data: { code: "INTERNAL_ERROR" },
      } satisfies ApiError,
      { status: errorStatus.INTERNAL_ERROR },
    );
  }
  return Response.json({
    status: "success",
    message: "Aplikasi berjalan",
    data: { database: "ok" } satisfies Health,
  });
}
