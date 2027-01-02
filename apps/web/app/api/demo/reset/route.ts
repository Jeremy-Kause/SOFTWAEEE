// Ulangi akun demo ini ke kondisi awal tanpa mengubah akun lain (Docs/API.md, endpoint 20).
import { resetDemo } from "@buywaee/core";
import { ok } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const POST = withSession(async (_request, userId) =>
  ok("Demo diulang ke kondisi awal", await resetDemo(userId)),
);
