// Jalankan satu giliran agen dan kirim stream yang dibaca halaman (Docs/API.md, endpoint 17).
import { isStepCount, streamText, toUIMessageStream, type LanguageModel, type ModelMessage } from "ai";
import { withPlanData } from "./plan-data";
import { createTools } from "./tools";
import { pendingPlanFunctions, type PlanFunctions } from "./tools/plan-functions";

const MAX_STEPS = 15; // SPEC.md bagian 4
const AGENT_ERROR = "Agen sedang bermasalah. Coba lagi, atau cari sendiri lewat halaman Cari dan Pesan.";

type AgentTurn = {
  model: LanguageModel;
  /** Dari sesi di server */
  userId: string;
  messages: ModelMessage[];
  plans?: PlanFunctions;
};

export function streamAgent({ model, userId, messages, plans = pendingPlanFunctions }: AgentTurn) {
  const result = streamText({
    model,
    messages,
    tools: createTools(userId, plans),
    stopWhen: isStepCount(MAX_STEPS),
    // Objek error dari penyedia model memuat isi percakapan, jadi hanya pesannya yang dicatat
    onError: ({ error }) => console.error("Agen gagal:", error instanceof Error ? error.message : "tidak dikenal"),
  });

  return toUIMessageStream({ stream: result.stream, sendReasoning: false, onError: () => AGENT_ERROR }).pipeThrough(
    withPlanData(),
  );
}
