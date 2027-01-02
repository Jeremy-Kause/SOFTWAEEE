// Klien, utilitas transport useChat, dan parser SSE streaming untuk POST /api/chat (AI SDK 7 UIMessageStream + data-plan).
import type { ErrorCode } from "@buywaee/contracts";
import { ApiClientError, errorCodeMessage } from "./api-client";

export interface AgentStep {
  id: string;
  tool: string;
  label: string;
  status: "done" | "running" | "error";
  detail?: string;
}

export interface BudgetErrorInfo {
  cheapestTotal: number;
  suggestions: string[];
}

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  steps?: AgentStep[];
  planId?: string;
  budgetError?: BudgetErrorInfo;
  pinWarning?: boolean;
  isError?: boolean;
}

export interface StreamHandlers {
  onTextDelta?: (delta: string) => void;
  onToolStart?: (step: AgentStep) => void;
  onToolDone?: (toolCallId: string, meta?: { status?: "done" | "error"; detail?: string; budgetError?: BudgetErrorInfo }) => void;
  onPlanId?: (planId: string) => void;
  onErrorText?: (message: string) => void;
}

const TOOL_LABELS: Record<string, string> = {
  list_cities: "Memeriksa daftar kota tersedia",
  search_transports: "Mencari jadwal transportasi & sisa kursi",
  search_hotels: "Mencari kamar hotel keluarga yang cocok",
  search_attractions: "Mencari tempat wisata & jam buka",
  create_bundle: "Menyusun 1 bundle terhubung sesuai budget",
  get_plan: "Membaca rincian rencana perjalanan",
  update_plan: "Memperbarui isi rencana & menghitung ulang total",
  create_repairs: "Menyusun pilihan perbaikan & menahan kursi 15 menit",
};

export function toolStepLabel(toolName: string): string {
  return TOOL_LABELS[toolName] ?? `Menjalankan langkah ${toolName}`;
}

export function extractBudgetError(output: unknown): BudgetErrorInfo | undefined {
  if (!output || typeof output !== "object") return undefined;
  const err = (output as { error?: Record<string, unknown> }).error;
  if (!err || err.code !== "BUDGET_NOT_MET") return undefined;
  const cheapestTotal = typeof err.cheapestTotal === "number" ? err.cheapestTotal : null;
  const suggestions = Array.isArray(err.suggestions)
    ? err.suggestions.filter((s): s is string => typeof s === "string")
    : [];
  if (cheapestTotal === null) return undefined;
  return { cheapestTotal, suggestions };
}

export function parseSseEventLine(line: string): Record<string, unknown> | "[DONE]" | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return null;
  const payload = trimmed.slice(5).trim();
  if (!payload) return null;
  if (payload === "[DONE]") return "[DONE]";
  try {
    return JSON.parse(payload) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function applySseChunk(chunk: Record<string, unknown>, handlers: StreamHandlers): void {
  const type = typeof chunk.type === "string" ? chunk.type : "";

  if (type === "text-delta" && typeof chunk.delta === "string") {
    handlers.onTextDelta?.(chunk.delta);
    return;
  }

  if ((type === "tool-input-start" || type === "tool-input-available") && typeof chunk.toolCallId === "string") {
    const toolName = typeof chunk.toolName === "string" ? chunk.toolName : "tool";
    handlers.onToolStart?.({
      id: chunk.toolCallId,
      tool: toolName,
      label: toolStepLabel(toolName),
      status: "running",
    });
    return;
  }

  if (type === "tool-output-available" && typeof chunk.toolCallId === "string") {
    const output = chunk.output;
    const budgetError = extractBudgetError(output);
    const errObj = output && typeof output === "object" ? (output as { error?: { code?: string; message?: string } }).error : undefined;
    handlers.onToolDone?.(chunk.toolCallId, {
      status: errObj ? "error" : "done",
      detail: errObj?.code,
      budgetError,
    });
    return;
  }

  if (type === "tool-output-error" && typeof chunk.toolCallId === "string") {
    handlers.onToolDone?.(chunk.toolCallId, {
      status: "error",
      detail: typeof chunk.errorText === "string" ? chunk.errorText : "ERROR",
    });
    return;
  }

  if (type === "data-plan" && chunk.data && typeof chunk.data === "object") {
    const planId = (chunk.data as { planId?: unknown }).planId;
    if (typeof planId === "string" && planId.length > 0) {
      handlers.onPlanId?.(planId);
    }
    return;
  }

  if (type === "error" && typeof chunk.errorText === "string") {
    handlers.onErrorText?.(chunk.errorText);
  }
}

export async function consumeAgentStream(body: ReadableStream<Uint8Array>, handlers: StreamHandlers): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const parsed = parseSseEventLine(line);
        if (parsed === "[DONE]") return;
        if (parsed) applySseChunk(parsed, handlers);
      }
    }

    if (buffer.trim()) {
      const parsed = parseSseEventLine(buffer);
      if (parsed && parsed !== "[DONE]") applySseChunk(parsed, handlers);
    }
  } finally {
    reader.releaseLock();
  }
}

// Pembungkus fetch untuk DefaultChatTransport (useChat) yang menerjemahkan error HTTP menjadi ApiClientError berbahasa Indonesia.
export function createAgentChatFetch(baseFetch: typeof fetch = fetch): typeof fetch {
  return async (input, init) => {
    let response: Response;
    try {
      response = await baseFetch(input, init);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      throw new ApiClientError(
        "NETWORK_ERROR",
        0,
        "Tidak dapat terhubung ke server agen. Periksa koneksi atau gunakan halaman Cari & Pesan.",
      );
    }

    if (!response.ok) {
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const payload = (await response.json().catch(() => null)) as {
          status?: string;
          message?: string;
          data?: Record<string, unknown> & { code?: ErrorCode };
        } | null;
        if (payload?.status === "error" && payload.data?.code) {
          throw new ApiClientError(
            payload.data.code,
            response.status,
            errorCodeMessage(payload.data.code, payload.message),
            payload.data,
          );
        }
      }
      if (response.status === 404 || response.status === 405 || response.status === 501) {
        throw new ApiClientError(
          "ENDPOINT_UNAVAILABLE",
          response.status,
          "Endpoint percakapan agen (/api/chat) belum terpasang di server. Kamu tetap bisa menggunakan Cari & Pesan.",
        );
      }
      if (response.status === 401) {
        throw new ApiClientError(
          "UNAUTHORIZED",
          401,
          "Masuk dengan akun demo terlebih dahulu untuk berbicara dengan agen.",
        );
      }
      throw new ApiClientError(
        "INTERNAL_ERROR",
        response.status,
        "Agen sedang bermasalah. Coba lagi, atau cari sendiri lewat halaman Cari dan Pesan.",
      );
    }

    return response;
  };
}

// Ambil teks pesan user terakhir dari daftar UIMessage untuk body POST /api/chat.
export function extractLastUserText(messages: Array<{ role?: string; parts?: unknown; content?: unknown }>): string {
  for (let idx = messages.length - 1; idx >= 0; idx -= 1) {
    const msg = messages[idx];
    if (msg.role !== "user") continue;
    const parts = Array.isArray(msg.parts) ? (msg.parts as Array<Record<string, unknown>>) : [];
    const fromParts = parts
      .filter((part) => part.type === "text" && typeof part.text === "string")
      .map((part) => String(part.text))
      .join("")
      .trim();
    if (fromParts) return fromParts;
    if (typeof msg.content === "string" && msg.content.trim()) return msg.content.trim();
  }
  return "";
}

export async function sendChatStream(
  input: { chatId: string; planId: string | null; message: string; signal?: AbortSignal },
  handlers: StreamHandlers,
): Promise<void> {
  const agentFetch = createAgentChatFetch();
  const response = await agentFetch("/api/chat", {
    method: "POST",
    credentials: "include",
    signal: input.signal,
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream, application/json",
    },
    body: JSON.stringify({
      chatId: input.chatId,
      planId: input.planId,
      message: input.message,
    }),
  });

  if (!response.body) {
    throw new ApiClientError("INTERNAL_ERROR", 500, "Stream respons agen kosong.");
  }

  await consumeAgentStream(response.body, handlers);
}

// Konversi riwayat dan pesan live UIMessage AI SDK 7 menjadi bentuk tampilan ChatTurn.
export function uiMessagesToChatTurns(messages: Array<Record<string, unknown>>): ChatTurn[] {
  const turns: ChatTurn[] = [];
  for (let idx = 0; idx < messages.length; idx += 1) {
    const raw = messages[idx];
    const role = raw.role === "user" ? "user" : raw.role === "assistant" ? "assistant" : null;
    if (!role) continue;

    const metadata =
      raw.metadata && typeof raw.metadata === "object" ? (raw.metadata as Record<string, unknown>) : undefined;
    const id = typeof raw.id === "string" ? raw.id : `hist-${idx}`;
    const createdAt =
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : typeof metadata?.createdAt === "string"
          ? metadata.createdAt
          : new Date().toISOString();
    const parts = Array.isArray(raw.parts) ? (raw.parts as Array<Record<string, unknown>>) : [];

    let text = typeof raw.content === "string" ? raw.content : "";
    const steps: AgentStep[] = [];
    let planId: string | undefined;
    let budgetError: BudgetErrorInfo | undefined;
    const pinWarning = metadata?.pinWarning === true;
    const isError = metadata?.isError === true;

    for (const part of parts) {
      const partType = typeof part.type === "string" ? part.type : "";
      if (partType === "text" && typeof part.text === "string") {
        text += part.text;
      } else if (partType === "data-plan" && part.data && typeof part.data === "object") {
        const pid = (part.data as { planId?: unknown }).planId;
        if (typeof pid === "string") planId = pid;
      } else if (partType === "dynamic-tool" || partType.startsWith("tool-")) {
        const toolName =
          partType === "dynamic-tool"
            ? typeof part.toolName === "string"
              ? part.toolName
              : "tool"
            : partType.slice(5);
        const callId = typeof part.toolCallId === "string" ? part.toolCallId : `${id}-${steps.length}`;
        const state = typeof part.state === "string" ? part.state : undefined;

        if (state === "input-streaming" || state === "input-available") {
          steps.push({
            id: callId,
            tool: toolName,
            label: toolStepLabel(toolName),
            status: "running",
          });
        } else if (state === "output-error") {
          steps.push({
            id: callId,
            tool: toolName,
            label: toolStepLabel(toolName),
            status: "error",
            detail: typeof part.errorText === "string" ? part.errorText : "ERROR",
          });
        } else {
          const output = part.output;
          const foundBudget = extractBudgetError(output);
          if (foundBudget) budgetError = foundBudget;
          const errCode =
            output && typeof output === "object" ? (output as { error?: { code?: string } }).error?.code : undefined;
          steps.push({
            id: callId,
            tool: toolName,
            label: toolStepLabel(toolName),
            status: errCode ? "error" : "done",
            detail: errCode,
          });
        }
      }
    }

    turns.push({
      id,
      role,
      content: text.trim(),
      createdAt,
      ...(steps.length > 0 ? { steps } : {}),
      ...(planId ? { planId } : {}),
      ...(budgetError ? { budgetError } : {}),
      ...(pinWarning ? { pinWarning: true } : {}),
      ...(isError ? { isError: true } : {}),
    });
  }
  return turns;
}
