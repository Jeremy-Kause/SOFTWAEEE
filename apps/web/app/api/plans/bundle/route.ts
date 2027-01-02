// Susun 1 bundle dari kebutuhan keluarga dan simpan sebagai draf (Docs/API.md, endpoint 7).
import { bundleRequestSchema } from "@buywaee/contracts";
import { createBundle } from "@buywaee/core";
import { ok, readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const POST = withSession(async (request, userId) =>
  ok("Bundle disusun", await createBundle(userId, await readBody(request, bundleRequestSchema)), 201),
);
