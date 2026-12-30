// Jalankan satu giliran agen dan kirim stream yang dibaca halaman (Docs/API.md, endpoint 17).
import {
  APICallError,
  RetryError,
  isStepCount,
  streamText,
  toUIMessageStream,
  type LanguageModel,
  type ModelMessage,
} from "ai";
import { withPlanData } from "./plan-data";
import { buildSystemPrompt } from "./prompts";
import { createTools } from "./tools";
import { corePlanFunctions, type PlanFunctions } from "./tools/plan-functions";

const MAX_STEPS = 15; // SPEC.md bagian 4
const QUOTA_ERROR = "Kuota agen sedang habis. Coba lagi nanti, atau cari sendiri lewat halaman Cari dan Pesan.";
const AGENT_ERROR = "Agen sedang bermasalah. Coba lagi, atau cari sendiri lewat halaman Cari dan Pesan.";

function isQuotaError(error: unknown): boolean {
  if (RetryError.isInstance(error)) return isQuotaError(error.lastError);
  return APICallError.isInstance(error) && error.statusCode === 429;
}

export const agentErrorMessage = (error: unknown) => (isQuotaError(error) ? QUOTA_ERROR : AGENT_ERROR);

type AgentTurn = {
  model: LanguageModel;
  /** Dari sesi di server */
  userId: string;
  messages: ModelMessage[];
  system?: string;
  plans?: PlanFunctions;
};

export function streamAgent({
  model,
  userId,
  messages,
  system = buildSystemPrompt(),
  plans = corePlanFunctions,
}: AgentTurn) {
  const result = streamText({
    model,
    messages,
    system,
    tools: createTools(userId, plans),
    stopWhen: isStepCount(MAX_STEPS),
    // Objek error dari penyedia model memuat isi percakapan, jadi hanya pesannya yang dicatat
    onError: ({ error }) => console.error("Agen gagal:", error instanceof Error ? error.message : "tidak dikenal"),
  });

  return toUIMessageStream({ stream: result.stream, sendReasoning: false, onError: agentErrorMessage }).pipeThrough(
    withPlanData(),
  );
}
