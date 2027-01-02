// Muat riwayat percakapan dan jalankan giliran agen dengan penyimpanan ke tabel chats (Docs/API.md, endpoint 17–18).
import type { chatRequestSchema } from "@buywaee/contracts";
import { AppError, isUuid } from "@buywaee/core";
import { db } from "@buywaee/db";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  type LanguageModel,
  type UIMessage,
} from "ai";
import type { z } from "zod";
import { createGemini } from "./llm/gemini";
import { PIN_REJECTED_MESSAGE, containsPin } from "./pin-guard";
import { buildSystemPrompt } from "./prompts";
import { agentErrorMessage, streamAgent } from "./stream-agent";

const storedMessages = (value: unknown): UIMessage[] => (Array.isArray(value) ? (value as UIMessage[]) : []);

function latestSavedPlanId(message: UIMessage): string | null {
  for (let i = message.parts.length - 1; i >= 0; i--) {
    const part = message.parts[i] as { type: string; data?: { planId?: unknown } };
    if (part.type === "data-plan" && typeof part.data?.planId === "string") return part.data.planId;
  }
  return null;
}

export async function getChat(userId: string, chatId: string) {
  const chat = isUuid(chatId) ? await db.chat.findFirst({ where: { id: chatId, userId } }) : null;
  if (!chat) throw new AppError("NOT_FOUND", "Percakapan tidak ditemukan.");
  return {
    id: chat.id,
    planId: chat.planId,
    messages: storedMessages(chat.messages) as unknown as Record<string, unknown>[],
  };
}

export async function sendChatMessage(
  userId: string,
  request: z.infer<typeof chatRequestSchema>,
  getModel: () => LanguageModel = createGemini,
) {
  if (!isUuid(request.chatId)) throw new AppError("VALIDATION_ERROR", "ID percakapan tidak valid.");

  const existing = await db.chat.findUnique({ where: { id: request.chatId } });
  if (existing && existing.userId !== userId) throw new AppError("NOT_FOUND", "Percakapan tidak ditemukan.");

  if (request.planId !== null) {
    const plan = isUuid(request.planId)
      ? await db.plan.findFirst({ where: { id: request.planId, userId }, select: { id: true } })
      : null;
    if (!plan) throw new AppError("NOT_FOUND", "Rencana tidak ditemukan.");
  }

  // SPEC.md bagian 5: PIN tidak pernah diteruskan ke model maupun disimpan di tabel chats
  if (containsPin(request.message)) {
    const id = generateId();
    const stream = createUIMessageStream({
      execute: ({ writer }) => {
        writer.write({ type: "text-start", id });
        writer.write({ type: "text-delta", id, delta: PIN_REJECTED_MESSAGE });
        writer.write({ type: "text-end", id });
      },
    });
    return createUIMessageStreamResponse({ stream });
  }

  const activePlanId = request.planId ?? existing?.planId ?? null;
  const userMessage: UIMessage = { id: generateId(), role: "user", parts: [{ type: "text", text: request.message }] };
  const originalMessages = [...storedMessages(existing?.messages), userMessage];
  const modelMessages = await convertToModelMessages(originalMessages, { ignoreIncompleteToolCalls: true });
  const model = getModel();

  const stream = createUIMessageStream({
    originalMessages,
    onError: agentErrorMessage,
    execute: ({ writer }) => {
      writer.merge(
        streamAgent({
          model,
          userId,
          messages: modelMessages,
          system: buildSystemPrompt({ planId: activePlanId }),
        }),
      );
    },
    onEnd: async ({ messages, responseMessage }) => {
      if (!responseMessage.parts.some((part) => part.type !== "step-start")) return;
      const savedPlanId = latestSavedPlanId(responseMessage) ?? activePlanId;
      try {
        // Baca ulang riwayat terbaru agar dua giliran paralel pada chatId yang sama tidak saling menimpa
        const latest = await db.chat.findUnique({ where: { id: request.chatId }, select: { messages: true } });
        const merged = latest
          ? [...storedMessages(latest.messages), userMessage, responseMessage]
          : messages;
        const serialized = JSON.parse(JSON.stringify(merged));
        await db.chat.upsert({
          where: { id: request.chatId },
          create: { id: request.chatId, userId, planId: savedPlanId, messages: serialized },
          update: { planId: savedPlanId, messages: serialized },
        });
      } catch (error) {
        console.error("Gagal menyimpan percakapan:", error instanceof Error ? error.message : "tidak dikenal");
      }
    },
  });

  return createUIMessageStreamResponse({ stream });
}
