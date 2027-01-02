// Ambil nama dan saldo akun demo yang sedang login (Docs/API.md, endpoint 2).
import { getProfile } from "@buywaee/core";
import { ok } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const GET = withSession(async (_request, userId) => ok("Profil ditemukan", await getProfile(userId)));
