// Daftar kota yang tersedia pada katalog (Docs/API.md, endpoint 3).
import { listCities } from "@buywaee/core";
import { ok } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const GET = withSession(async () => ok("Daftar kota", await listCities()));
