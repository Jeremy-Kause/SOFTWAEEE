// Baca, ubah, atau hapus satu rencana milik pengguna (Docs/API.md, endpoint 10, 11, dan 21).
import { updatePlanRequestSchema } from "@buywaee/contracts";
import { deletePlan, getPlan, updatePlan } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ planId: string }> };

export const GET = withSession(async (_request, userId, { params }: Context) =>
  ok("Rencana ditemukan", await getPlan(userId, (await params).planId)),
);

export const DELETE = withSession(async (_request, userId, { params }: Context) =>
  ok("Rencana dihapus", await deletePlan(userId, (await params).planId)),
);

export const PUT = withSession(async (request, userId, { params }: Context) =>
  ok(
    "Rencana diubah",
    await updatePlan(userId, (await params).planId, await readBody(request, updatePlanRequestSchema)),
  ),
);
