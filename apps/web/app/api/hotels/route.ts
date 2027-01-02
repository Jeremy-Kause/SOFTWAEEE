// Cari kamar hotel yang tersedia di seluruh malam menginap (Docs/API.md, endpoint 5).
import { hotelQuerySchema } from "@buywaee/contracts";
import { searchHotels } from "@buywaee/core";
import { ok, readQuery } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const GET = withSession(async (request) =>
  ok("Hasil pencarian hotel", await searchHotels(readQuery(request, hotelQuerySchema))),
);
