// Muat riwayat percakapan milik pengguna (Docs/API.md, endpoint 18).
import { getChat } from "@buywaee/agent";
import { ok } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ chatId: string }> };

export const GET = withSession(async (_request, userId, { params }: Context) =>
  ok("Percakapan ditemukan", await getChat(userId, (await params).chatId)),
);
