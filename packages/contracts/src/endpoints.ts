import type { z } from "zod";
import { healthSchema, meSchema } from "./account";
import {
  attractionQuerySchema,
  attractionsSchema,
  citiesSchema,
  hotelQuerySchema,
  roomsSchema,
  transportQuerySchema,
  transportsSchema,
} from "./catalog";
import { chatRequestSchema, chatSchema } from "./chat";
import { disruptRequestSchema } from "./demo";
import {
  bundleRequestSchema,
  createPlanRequestSchema,
  payRequestSchema,
  planRefSchema,
  planSchema,
  planSummariesSchema,
  updatePlanRequestSchema,
} from "./plan";
import { pinRequestSchema, repairRequestSchema } from "./repair";
import type { ErrorCode } from "./response";

export type Endpoint = {
  id: string;
  method: "get" | "post" | "put" | "delete";
  path: string;
  summary: string;
  public?: true;
  query?: z.ZodObject;
  body?: z.ZodType;
  /** Tidak ada untuk endpoint streaming */
  data?: z.ZodType;
  status?: 201;
  /** Selain UNAUTHORIZED dan INTERNAL_ERROR, yang ditambahkan otomatis */
  errors?: ErrorCode[];
};

const invalid = "VALIDATION_ERROR";
const missing = "NOT_FOUND";
const pinErrors: ErrorCode[] = ["PIN_WRONG", "PIN_LOCKED"];

// Urutannya sama dengan tabel di Docs/API.md; openapi.yml dibuat dari daftar ini
export const endpoints: Endpoint[] = [
  { id: "getHealth", method: "get", path: "/api/health", summary: "Cek aplikasi berjalan", public: true, data: healthSchema },
  { id: "getMe", method: "get", path: "/api/me", summary: "Nama dan saldo", data: meSchema },
  { id: "listCities", method: "get", path: "/api/cities", summary: "Daftar kota", data: citiesSchema },
  { id: "searchTransports", method: "get", path: "/api/transports", summary: "Cari kereta, bus, pesawat", query: transportQuerySchema, data: transportsSchema, errors: [invalid] },
  { id: "searchHotels", method: "get", path: "/api/hotels", summary: "Cari kamar hotel", query: hotelQuerySchema, data: roomsSchema, errors: [invalid] },
  { id: "searchAttractions", method: "get", path: "/api/attractions", summary: "Cari tempat wisata", query: attractionQuerySchema, data: attractionsSchema, errors: [invalid] },
  { id: "createBundle", method: "post", path: "/api/plans/bundle", summary: "Susun 1 bundle dari kebutuhan", body: bundleRequestSchema, data: planSchema, status: 201, errors: [invalid, "BUDGET_NOT_MET"] },
  { id: "createPlan", method: "post", path: "/api/plans", summary: "Buat rencana dari pilihan sendiri", body: createPlanRequestSchema, data: planSchema, status: 201, errors: [invalid, "NOT_AVAILABLE"] },
  { id: "listPlans", method: "get", path: "/api/plans", summary: "Daftar rencana", data: planSummariesSchema },
  { id: "getPlan", method: "get", path: "/api/plans/{planId}", summary: "Isi rencana, gangguan, dan pilihan perbaikan", data: planSchema, errors: [missing] },
  { id: "updatePlan", method: "put", path: "/api/plans/{planId}", summary: "Ubah isi rencana yang belum dibayar", body: updatePlanRequestSchema, data: planSchema, errors: [invalid, missing, "INVALID_STATUS", "NOT_AVAILABLE"] },
  { id: "payPlan", method: "post", path: "/api/plans/{planId}/pay", summary: "Setujui dan bayar bundle", body: payRequestSchema, data: planSchema, errors: [invalid, missing, ...pinErrors, "INVALID_STATUS", "PRICE_CHANGED", "NOT_AVAILABLE", "INSUFFICIENT_BALANCE"] },
  { id: "createRepairs", method: "post", path: "/api/plans/{planId}/repairs", summary: "Susun pilihan perbaikan", body: repairRequestSchema, data: planSchema, status: 201, errors: [invalid, missing, "INVALID_STATUS", "NOT_AVAILABLE", "NO_OPTION"] },
  { id: "approveRepair", method: "post", path: "/api/repairs/{optionId}/approve", summary: "Setujui satu perbaikan", body: pinRequestSchema, data: planSchema, errors: [invalid, missing, ...pinErrors, "INVALID_STATUS", "OPTION_EXPIRED", "NOT_AVAILABLE", "INSUFFICIENT_BALANCE"] },
  { id: "rejectRepairs", method: "post", path: "/api/plans/{planId}/repairs/reject", summary: "Tolak semua pilihan", data: planSchema, errors: [missing, "INVALID_STATUS"] },
  { id: "refundPlan", method: "post", path: "/api/plans/{planId}/refund", summary: "Kembalikan dana pesanan yang terganggu", body: pinRequestSchema, data: planSchema, errors: [invalid, missing, ...pinErrors, "INVALID_STATUS"] },
  { id: "sendChatMessage", method: "post", path: "/api/chat", summary: "Kirim pesan ke agen", body: chatRequestSchema, errors: [invalid, missing] },
  { id: "getChat", method: "get", path: "/api/chats/{chatId}", summary: "Riwayat percakapan", data: chatSchema, errors: [missing] },
  { id: "disrupt", method: "post", path: "/api/demo/disrupt", summary: "Simulasikan gangguan", body: disruptRequestSchema, data: planSchema, errors: [invalid, missing, "INVALID_STATUS"] },
  { id: "resetDemo", method: "post", path: "/api/demo/reset", summary: "Ulangi demo dari awal", data: planRefSchema },
  { id: "deletePlan", method: "delete", path: "/api/plans/{planId}", summary: "Hapus draf atau perjalanan yang sudah selesai", data: planRefSchema, errors: [missing, "INVALID_STATUS"] },
];
