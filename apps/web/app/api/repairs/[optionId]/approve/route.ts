// Setujui satu pilihan perbaikan dengan PIN (Docs/API.md, endpoint 14).
import { pinRequestSchema } from "@buywaee/contracts";
import { approveRepair } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ optionId: string }> };

export const POST = withSession(async (request, userId, { params }: Context) =>
  ok("Perbaikan disetujui", await approveRepair(userId, (await params).optionId, await readBody(request, pinRequestSchema))),
);
