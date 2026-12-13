import { tool } from "ai";
import { z } from "zod";

export function getCurrentTime() {
  return { now: process.env.DEMO_NOW || new Date().toISOString() };
}

// Tool contoh untuk menguji function calling. Hapus setelah tool pertama dari core masuk.
export const currentTimeTool = tool({
  description: "Waktu sekarang dalam format ISO 8601.",
  inputSchema: z.object({}),
  execute: async () => getCurrentTime(),
});
