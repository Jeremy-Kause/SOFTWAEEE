// Klien HTTP terketik untuk seluruh endpoint JSON TRAVELWAEEE sesuai Docs/API.md dan @buywaee/contracts.
import type {
  Attraction,
  bundleRequestSchema,
  chatSchema,
  citySchema,
  createPlanRequestSchema,
  disruptRequestSchema,
  ErrorCode,
  Health,
  Me,
  payRequestSchema,
  pinRequestSchema,
  Plan,
  planRefSchema,
  planSummarySchema,
  repairRequestSchema,
  Room,
  Transport,
  updatePlanRequestSchema,
} from "@buywaee/contracts";

export type City = ReturnType<typeof citySchema.parse>;
export type PlanSummary = ReturnType<typeof planSummarySchema.parse>;
export type PlanRef = ReturnType<typeof planRefSchema.parse>;
export type ChatHistory = ReturnType<typeof chatSchema.parse>;
export type BundleRequest = ReturnType<typeof bundleRequestSchema.parse>;
export type CreatePlanRequest = ReturnType<typeof createPlanRequestSchema.parse>;
export type UpdatePlanRequest = ReturnType<typeof updatePlanRequestSchema.parse>;
export type PayPlanRequest = ReturnType<typeof payRequestSchema.parse>;
export type RepairPlanRequest = ReturnType<typeof repairRequestSchema.parse>;
export type PinRequest = ReturnType<typeof pinRequestSchema.parse>;
export type DisruptRequest = ReturnType<typeof disruptRequestSchema.parse>;

export type ClientErrorCode = ErrorCode | "ENDPOINT_UNAVAILABLE" | "NETWORK_ERROR";

const ERROR_CODE_MESSAGES: Record<ErrorCode, string> = {
  VALIDATION_ERROR: "Data yang dikirim belum sesuai. Periksa kembali isianmu.",
  UNAUTHORIZED: "Sesi belum aktif. Silakan masuk dengan akun demo terlebih dahulu.",
  PIN_WRONG: "PIN salah. Belum ada yang berubah. Periksa kembali lalu coba lagi.",
  PIN_LOCKED: "PIN terkunci sementara 15 menit. Rencana dan saldo tidak berubah.",
  NOT_FOUND: "Data yang diminta tidak ditemukan.",
  NOT_AVAILABLE: "Kursi atau kamar baru saja habis. Rencanamu belum berubah. Cari pengganti yang cocok.",
  PRICE_CHANGED: "Harga berubah sejak kamu melihatnya. Belum ada yang dibayar. Periksa lagi lalu masukkan PIN kalau setuju.",
  INSUFFICIENT_BALANCE: "Saldo simulasi tidak cukup. Pilih hotel atau transportasi yang lebih murah.",
  INVALID_STATUS: "Aksi ini tidak sesuai dengan status rencana saat ini.",
  OPTION_EXPIRED: "Waktu tahan 15 menit sudah lewat. Susun pilihan perbaikan baru.",
  BUDGET_NOT_MET: "Belum ada kombinasi bundle yang masuk budget. Coba geser tanggal atau kurangi malam.",
  NO_OPTION: "Tidak ada pengganti yang cocok. Kamu bisa memilih pengembalian dana.",
  INTERNAL_ERROR: "Terjadi gangguan pada server. Coba muat ulang beberapa saat lagi.",
};

export function errorCodeMessage(code: ErrorCode, serverMessage?: string): string {
  const trimmed = serverMessage?.trim();
  return trimmed || ERROR_CODE_MESSAGES[code];
}

export class ApiClientError extends Error {
  readonly code: ClientErrorCode;
  readonly httpStatus: number;
  readonly details?: Record<string, unknown>;

  constructor(code: ClientErrorCode, httpStatus: number, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.httpStatus = httpStatus;
    this.details = details;
  }
}

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

export function isEndpointUnavailable(error: unknown): boolean {
  return isApiClientError(error) && error.code === "ENDPOINT_UNAVAILABLE";
}

export function isUnauthorizedError(error: unknown): boolean {
  return isApiClientError(error) && error.code === "UNAUTHORIZED";
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const payload = (await response.json().catch(() => null)) as {
      status?: string;
      message?: string;
      data?: Record<string, unknown> & { code?: ErrorCode };
    } | null;

    if (payload?.status === "error" && payload.data?.code) {
      return new ApiClientError(
        payload.data.code,
        response.status,
        errorCodeMessage(payload.data.code, payload.message),
        payload.data,
      );
    }
  }

  if (response.status === 404 || response.status === 405 || response.status === 501) {
    return new ApiClientError(
      "ENDPOINT_UNAVAILABLE",
      response.status,
      "Endpoint backend ini belum terpasang di server saat ini. Pastikan seluruh pembaruan backend sudah masuk.",
    );
  }

  if (response.status === 401) {
    return new ApiClientError("UNAUTHORIZED", 401, "Sesi belum aktif. Silakan masuk dengan akun demo terlebih dahulu.");
  }

  return new ApiClientError(
    "INTERNAL_ERROR",
    response.status,
    "Terjadi gangguan pada server. Coba muat ulang beberapa saat lagi.",
  );
}

async function requestApi<T>(
  path: string,
  options: { method?: "GET" | "POST" | "PUT"; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? "GET",
      credentials: "include",
      signal: options.signal,
      headers: {
        Accept: "application/json",
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiClientError(
      "NETWORK_ERROR",
      0,
      "Tidak dapat terhubung ke server. Periksa koneksi atau pastikan aplikasi sedang berjalan.",
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new ApiClientError("INTERNAL_ERROR", response.status, "Respons server tidak berformat JSON.");
  }

  const payload = (await response.json()) as { status?: string; data?: T; message?: string };
  if (payload.status !== "success") {
    throw new ApiClientError("INTERNAL_ERROR", response.status, payload.message || "Respons server tidak sesuai kontrak.");
  }

  return payload.data as T;
}

export const getHealth = (signal?: AbortSignal) => requestApi<Health>("/api/health", { signal });
export const getMe = (signal?: AbortSignal) => requestApi<Me>("/api/me", { signal });
export const getCities = (signal?: AbortSignal) => requestApi<City[]>("/api/cities", { signal });

export const getTransports = (
  params: { from: string; to: string; date: string; people: number; mode?: "TRAIN" | "BUS" | "PLANE" },
  signal?: AbortSignal,
) => requestApi<Transport[]>(`/api/transports${buildQuery(params)}`, { signal });

export const getHotels = (
  params: { city: string; checkIn: string; checkOut: string; people: number },
  signal?: AbortSignal,
) => requestApi<Room[]>(`/api/hotels${buildQuery(params)}`, { signal });

export const getAttractions = (
  params: { city: string; date: string; people: number },
  signal?: AbortSignal,
) => requestApi<Attraction[]>(`/api/attractions${buildQuery(params)}`, { signal });

export const createBundlePlan = (body: BundleRequest) =>
  requestApi<Plan>("/api/plans/bundle", { method: "POST", body });

export const createManualPlan = (body: CreatePlanRequest) =>
  requestApi<Plan>("/api/plans", { method: "POST", body });

export const getPlans = (signal?: AbortSignal) => requestApi<PlanSummary[]>("/api/plans", { signal });

export const getPlan = (planId: string, signal?: AbortSignal) =>
  requestApi<Plan>(`/api/plans/${encodeURIComponent(planId)}`, { signal });

export const updatePlan = (planId: string, body: UpdatePlanRequest) =>
  requestApi<Plan>(`/api/plans/${encodeURIComponent(planId)}`, { method: "PUT", body });

export const payPlan = (planId: string, body: PayPlanRequest) =>
  requestApi<Plan>(`/api/plans/${encodeURIComponent(planId)}/pay`, { method: "POST", body });

export const createPlanRepairs = (planId: string, body: RepairPlanRequest = {}) =>
  requestApi<Plan>(`/api/plans/${encodeURIComponent(planId)}/repairs`, { method: "POST", body });

export const approveRepairOption = (optionId: string, body: PinRequest) =>
  requestApi<Plan>(`/api/repairs/${encodeURIComponent(optionId)}/approve`, { method: "POST", body });

export const rejectPlanRepairs = (planId: string) =>
  requestApi<Plan>(`/api/plans/${encodeURIComponent(planId)}/repairs/reject`, { method: "POST" });

export const refundPlanItem = (planId: string, body: PinRequest) =>
  requestApi<Plan>(`/api/plans/${encodeURIComponent(planId)}/refund`, { method: "POST", body });

export const getChatHistory = (chatId: string, signal?: AbortSignal) =>
  requestApi<ChatHistory>(`/api/chats/${encodeURIComponent(chatId)}`, { signal });

export const triggerDemoDisrupt = (body: DisruptRequest) =>
  requestApi<Plan>("/api/demo/disrupt", { method: "POST", body });

export const resetDemo = () => requestApi<PlanRef>("/api/demo/reset", { method: "POST" });
