// Setujui dan bayar satu rencana draf dengan PIN (Docs/API.md, endpoint 12).
import { payRequestSchema } from "@buywaee/contracts";
import { payPlan } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ planId: string }> };

export const POST = withSession(async (request, userId, { params }: Context) =>
  ok("Rencana dibayar", await payPlan(userId, (await params).planId, await readBody(request, payRequestSchema))),
);
