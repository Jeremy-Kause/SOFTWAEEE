import { transportQuerySchema } from "@buywaee/contracts";
import { searchTransports } from "@buywaee/core";
import { ok, readQuery } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const GET = withSession(async (request) =>
  ok("Hasil pencarian transportasi", await searchTransports(readQuery(request, transportQuerySchema))),
);
