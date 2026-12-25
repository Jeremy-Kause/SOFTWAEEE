import { hotelQuerySchema } from "@buywaee/contracts";
import { searchHotels } from "@buywaee/core";
import { ok, readQuery } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const GET = withSession(async (request) =>
  ok("Hasil pencarian hotel", await searchHotels(readQuery(request, hotelQuerySchema))),
);
