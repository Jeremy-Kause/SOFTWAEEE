// Simulasikan gangguan pada transportasi rencana ACTIVE (Docs/API.md, endpoint 19).
import { disruptRequestSchema } from "@buywaee/contracts";
import { disruptPlan } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const POST = withSession(async (request, userId) =>
  ok("Gangguan disimulasikan", await disruptPlan(userId, await readBody(request, disruptRequestSchema))),
);
