import { bundleRequestSchema } from "@buywaee/contracts";
import { createBundle, getPlan } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const POST = withSession(async (request, userId) => {
  const { id } = await createBundle(userId, await readBody(request, bundleRequestSchema));
  // Dibaca ulang supaya bentuknya sama persis dengan endpoint rencana lain
  return ok("Bundle disusun", await getPlan(userId, id), 201);
});
