// Batalkan pesanan yang terganggu dan kembalikan dananya 100% dengan PIN (Docs/API.md, endpoint 16).
import { pinRequestSchema } from "@buywaee/contracts";
import { refundPlan } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ planId: string }> };

export const POST = withSession(async (request, userId, { params }: Context) =>
  ok("Dana pesanan dikembalikan", await refundPlan(userId, (await params).planId, await readBody(request, pinRequestSchema))),
);
