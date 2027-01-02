import { z } from "zod";
import { idSchema } from "./fields";

export const chatRequestSchema = z.object({
  chatId: idSchema.describe("Dibuat frontend"),
  planId: idSchema.nullable().describe("Diisi kalau membahas rencana yang sudah ada"),
  message: z.string().trim().min(1).max(2000),
});

// Bentuk pesan mengikuti UIMessage milik AI SDK, jadi tidak dirinci di kontrak
export const chatSchema = z.object({
  id: idSchema,
  planId: idSchema.nullable(),
  messages: z.array(z.record(z.string(), z.unknown())),
});
export type ChatHistory = z.infer<typeof chatSchema>;
