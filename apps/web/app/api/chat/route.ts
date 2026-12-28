// Kirim pesan ke agen dan jawab dengan stream AI SDK (Docs/API.md, endpoint 17).
import { createGemini, sendChatMessage } from "@buywaee/agent";
import { chatRequestSchema } from "@buywaee/contracts";
import { readBody } from "@/lib/api-route";
import { withSession } from "@/lib/session";

export const maxDuration = 30;

export const POST = withSession(async (request, userId) =>
  sendChatMessage(userId, await readBody(request, chatRequestSchema), createGemini),
);
