// Baca atau ubah isi satu rencana draf milik pengguna (Docs/API.md, endpoint 10–11).
import { updatePlanRequestSchema } from "@buywaee/contracts";
import { getPlan, updatePlan } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ planId: string }> };

export const GET = withSession(async (_request, userId, { params }: Context) =>
  ok("Rencana ditemukan", await getPlan(userId, (await params).planId)),
);

export const PUT = withSession(async (request, userId, { params }: Context) =>
  ok(
    "Rencana diubah",
    await updatePlan(userId, (await params).planId, await readBody(request, updatePlanRequestSchema)),
  ),
);
