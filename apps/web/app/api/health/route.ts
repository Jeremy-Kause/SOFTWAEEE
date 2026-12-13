import type { Health } from "@buywaee/contracts";

export async function GET() {
  return Response.json({ status: "ok" } satisfies Health);
}
