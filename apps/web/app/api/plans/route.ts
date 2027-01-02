// Daftar rencana dan pembuatan rencana manual dari katalog (Docs/API.md, endpoint 8–9).
import { createPlanRequestSchema } from "@buywaee/contracts";
import { createPlan, listPlans } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const GET = withSession(async (_request, userId) => ok("Daftar rencana", await listPlans(userId)));

export const POST = withSession(async (request, userId) =>
  ok("Rencana dibuat", await createPlan(userId, await readBody(request, createPlanRequestSchema)), 201),
);
