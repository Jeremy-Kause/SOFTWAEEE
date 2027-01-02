// Utilitas transport useChat, penjaga PIN sisi browser, dan konversi UIMessage AI SDK 7 untuk POST /api/chat.
import { ApiClientError, parseErrorResponse } from "./api-client";

export const CLIENT_PIN_REJECTED_MESSAGE =
  "Jangan tulis PIN di percakapan. Pesan tadi tidak dikirim ke asisten. PIN hanya diisi di halaman Konfirmasi.";

const BARE_PIN = /^\s*\d{3}[\s-]?\d{3}\s*$/;
const PIN_KEYWORD = /\b(pin|passcode|sandi|kode\s*(pin|konfirmasi|bayar|rahasia|persetujuan|otp))\b/i;
const SIX_DIGIT_CANDIDATE = /(?<![\d.,]|rp\s*)\b\d{3}[\s-]?\d{3}\b(?![\d]|[.,]\d)/i;

// Samakan aturan dengan packages/agent/src/pin-guard.ts agar PIN tidak sempat dikirim lewat HTTP.
export function containsClientPin(message: string): boolean {
  if (BARE_PIN.test(message)) return true;
  return PIN_KEYWORD.test(message) && SIX_DIGIT_CANDIDATE.test(message);
}

// Pesan berisi PIN tetap tampil di layar pengirimnya, tetapi angkanya disamarkan
export const maskPin = (message: string): string =>
  message.replace(/(?<![\d.,])\d{3}[\s-]?\d{3}(?![\d]|[.,]\d)/g, "••••••");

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

const TOOL_LABELS: Record<string, string> = {
  list_cities: "Mengecek daftar kota",
  search_transports: "Mencari kereta, pesawat, dan bus",
  search_hotels: "Mencari hotel",
  search_attractions: "Mencari tempat wisata",
  create_bundle: "Menyusun rencana sesuai budget",
  get_plan: "Membaca rencana",
  update_plan: "Mengubah rencana",
  create_repairs: "Menyusun pilihan pengganti",
};
const MODE_STEPS: Record<string, string> = { TRAIN: "Mencari kereta", PLANE: "Mencari pesawat", BUS: "Mencari bus" };

// input: masukan tool dari stream, untuk menyebut moda yang sedang dicari
export function toolStepLabel(toolName: string, input?: unknown): string {
  const mode = input && typeof input === "object" ? (input as { mode?: unknown }).mode : undefined;
  if (toolName === "search_transports" && typeof mode === "string" && MODE_STEPS[mode]) return MODE_STEPS[mode];
  return TOOL_LABELS[toolName] ?? "Mengecek data";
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
        "Asisten tidak bisa dihubungi. Periksa koneksi, atau pilih sendiri di Katalog.",
      );
    }

    if (!response.ok) {
      throw await parseErrorResponse(response, {
        unavailable: "Asisten belum tersedia. Anda tetap bisa memilih sendiri di Katalog.",
        unauthorized: "Masuk dulu untuk berbicara dengan asisten.",
        internal: "Asisten sedang bermasalah. Coba lagi, atau pilih sendiri di Katalog.",
      });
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

    const texts = typeof raw.content === "string" ? [raw.content] : [];
    const steps: AgentStep[] = [];
    let planId: string | undefined;
    let budgetError: BudgetErrorInfo | undefined;
    const pinWarning = metadata?.pinWarning === true;
    const isError = metadata?.isError === true;

    for (const part of parts) {
      const partType = typeof part.type === "string" ? part.type : "";
      if (partType === "text" && typeof part.text === "string") {
        texts.push(part.text);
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

        const isRunning = state === "input-streaming" || state === "input-available";
        const output = part.output;
        const errorCode =
          state === "output-error"
            ? typeof part.errorText === "string"
              ? part.errorText
              : "ERROR"
            : output && typeof output === "object"
              ? (output as { error?: { code?: string } }).error?.code
              : undefined;
        budgetError = extractBudgetError(output) ?? budgetError;
        steps.push({
          id: callId,
          tool: toolName,
          label: toolStepLabel(toolName, part.input),
          status: isRunning ? "running" : errorCode ? "error" : "done",
          ...(errorCode ? { detail: errorCode } : {}),
        });
      }
    }

    turns.push({
      id,
      role,
      content: texts
        .map((text) => text.trim())
        .filter(Boolean)
        .join("\n\n"),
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
