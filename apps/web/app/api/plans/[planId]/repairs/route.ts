// Susun pilihan perbaikan untuk rencana yang terganggu (Docs/API.md, endpoint 13).
import { repairRequestSchema } from "@buywaee/contracts";
import { createRepairs, getPlan } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ planId: string }> };

export const POST = withSession(async (request, userId, { params }: Context) => {
  const { planId } = await params;
  await createRepairs(userId, planId, await readBody(request, repairRequestSchema));
  return ok("Pilihan perbaikan disusun", await getPlan(userId, planId), 201);
});
