// Cari tempat wisata yang buka pada satu tanggal (Docs/API.md, endpoint 6).
import { attractionQuerySchema } from "@buywaee/contracts";
import { searchAttractions } from "@buywaee/core";
import { ok, readQuery } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const GET = withSession(async (request) =>
  ok("Hasil pencarian tempat wisata", await searchAttractions(readQuery(request, attractionQuerySchema))),
);
