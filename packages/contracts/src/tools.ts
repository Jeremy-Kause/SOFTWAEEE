import { z } from "zod";

// Masukan 19 tool agen. Endpoint yang setara memakai skema yang sama untuk query atau body-nya.
// Teks di .describe() ikut dikirim ke Gemini sebagai penjelasan kolom (Docs/API.md).

const Id = z.string();
const DateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Time = z.string().regex(/^\d{2}:\d{2}$/);

const passengers = {
  adults: z.number().int().min(1).describe("Jumlah penumpang dewasa"),
  childAges: z
    .array(z.number().int().min(0).max(17))
    .default([])
    .describe("Usia setiap anak dalam tahun, mis. [8, 5]"),
  infants: z.number().int().min(0).default(0).describe("Jumlah bayi yang dipangku"),
};

// 1
export const findLocation = z.object({
  query: z.string().min(2).describe("Nama tempat sesuai ucapan user, mis. 'Jogja' atau 'Gambir'"),
  types: z.array(z.enum(["city", "hub", "area"])).optional().describe("Batasi jenis lokasi"),
});

// 2
export const getAreaRecommendations = z.object({
  cityId: Id.describe("ID kota dari find_location, mis. 'cty_yogyakarta'"),
});

// 3
export const searchRoutes = z.object({
  from: Id.describe("ID kota atau simpul asal"),
  to: Id.describe("ID kota atau simpul tujuan"),
  date: DateStr.describe("Tanggal berangkat"),
  ...passengers,
  modes: z.array(z.enum(["pesawat", "kereta", "bus"])).optional().describe("Kosongkan untuk semua moda"),
  class: z.enum(["ekonomi", "bisnis", "eksekutif"]).optional(),
  directOnly: z.boolean().optional().describe("true = tanpa transit"),
  departAfter: Time.optional().describe("Jam berangkat paling awal"),
  departBefore: Time.optional().describe("Jam berangkat paling akhir"),
  sort: z.enum(["termurah", "tercepat", "paling_pagi"]).optional(),
});

// 4
export const getRouteDetail = z.object({
  optionId: Id.describe("optionId dari hasil search_routes"),
  ...passengers,
});

// 5
export const searchHotels = z
  .object({
    cityId: Id.optional().describe("Isi cityId atau areaId"),
    areaId: Id.optional().describe("Isi cityId atau areaId"),
    checkIn: DateStr,
    checkOut: DateStr.describe("Harus setelah checkIn"),
    ...passengers,
    rooms: z.number().int().min(1).optional().describe("Kosongkan agar dihitung otomatis"),
    minStar: z.number().int().min(1).max(5).optional(),
    maxPricePerNight: z.number().int().optional().describe("Rupiah per kamar per malam"),
    facilities: z.array(z.string()).optional().describe("Mis. ['kolam_renang', 'parkir']"),
    breakfast: z.boolean().optional().describe("true = hanya paket dengan sarapan"),
    near: Id.optional().describe("ID simpul atau tempat wisata untuk menghitung jarak"),
    sort: z.enum(["termurah", "rating", "terdekat"]).optional(),
  })
  .refine((v) => v.cityId || v.areaId, "Isi cityId atau areaId");

// 6
export const getHotelDetail = z.object({
  hotelId: Id,
  checkIn: DateStr,
  checkOut: DateStr,
  ...passengers,
});

// 7 (P1)
export const searchAttractions = z.object({
  cityId: Id,
  date: DateStr.describe("Tanggal kunjungan"),
  ...passengers,
  category: z.enum(["sejarah", "alam", "taman_bermain", "museum", "kuliner"]).optional(),
  near: Id.optional().describe("ID hotel untuk menghitung jarak"),
});

// 8 (P1)
export const getAttractionDetail = z.object({
  attractionId: Id,
  date: DateStr,
});

// 9
export const listTravelers = z.object({});

// 10
export const getWalletSummary = z.object({
  amount: z.number().int().min(0).optional().describe("Jumlah yang ingin dicek, mis. total bundle"),
});

// 11
export const saveTripBrief = z.object({
  purpose: z.enum(["liburan", "pekerjaan", "pulang_kampung"]).nullable(),
  originId: Id.nullable().describe("ID kota asal dari find_location"),
  destinationId: Id.nullable().describe("ID kota tujuan dari find_location"),
  tripType: z.enum(["pulang_pergi", "sekali_jalan"]).nullable(),
  departDate: DateStr.nullable(),
  returnDate: DateStr.nullable().describe("Kosongkan bila sekali jalan"),
  adults: z.number().int().min(1).nullable(),
  childAges: z.array(z.number().int().min(0).max(17)).default([]),
  infants: z.number().int().min(0).default(0),
  modes: z.array(z.enum(["pesawat", "kereta", "bus"])).default([]).describe("Kosong = semua moda"),
  needHotel: z.boolean().nullable(),
  areaId: Id.nullable().describe("Area menginap pilihan user"),
  requiredFacilities: z.array(z.string()).default([]),
  budget: z.number().int().min(0).nullable().describe("Total budget dalam rupiah untuk semua orang"),
  priority: z.enum(["hemat", "seimbang", "cepat"]).nullable(),
});

// 12
export const buildBundles = z.object({
  briefId: Id.describe("briefId dari save_trip_brief yang missingFields-nya kosong"),
});

// 13
export const getPlan = z.object({ planId: Id });

// 14
export const modifyBundle = z.object({
  planId: Id,
  itemId: Id.describe("Item yang diganti, dari get_plan"),
  constraints: z
    .object({
      departAfter: Time.optional(),
      departBefore: Time.optional(),
      modes: z.array(z.enum(["pesawat", "kereta", "bus"])).optional(),
      class: z.enum(["ekonomi", "bisnis", "eksekutif"]).optional(),
      minStar: z.number().int().min(1).max(5).optional(),
      facilities: z.array(z.string()).optional(),
      breakfast: z.boolean().optional(),
      maxPrice: z.number().int().optional().describe("Batas harga item pengganti"),
      areaId: Id.optional(),
    })
    .describe("Batasan baru dari user. Isi hanya yang disebut user"),
});

// 15
export const setPlanPassengers = z.object({
  planId: Id,
  passengers: z
    .array(
      z.union([
        z.object({ travelerId: Id.describe("ID dari list_travelers") }),
        z.object({
          title: z.enum(["Tn", "Ny", "Nn", "An"]),
          fullName: z.string().min(2),
          birthDate: DateStr,
        }),
      ]),
    )
    .min(1),
});

// 16
export const requestPlanApproval = z.object({ planId: Id });

// 17
export const holdPlan = z.object({
  planId: Id,
  approvalId: Id.describe("approvalId yang sudah disetujui user"),
});

// 18
export const requestPayment = z.object({ planId: Id });

// 19
export const getBooking = z.object({ bookingId: Id });

// Nama tool dipakai di packages/agent. Keputusan persetujuan dan konfirmasi PIN sengaja tidak ada di sini.
export const toolInputSchemas = {
  find_location: findLocation,
  get_area_recommendations: getAreaRecommendations,
  search_routes: searchRoutes,
  get_route_detail: getRouteDetail,
  search_hotels: searchHotels,
  get_hotel_detail: getHotelDetail,
  search_attractions: searchAttractions,
  get_attraction_detail: getAttractionDetail,
  list_travelers: listTravelers,
  get_wallet_summary: getWalletSummary,
  save_trip_brief: saveTripBrief,
  build_bundles: buildBundles,
  get_plan: getPlan,
  modify_bundle: modifyBundle,
  set_plan_passengers: setPlanPassengers,
  request_plan_approval: requestPlanApproval,
  hold_plan: holdPlan,
  request_payment: requestPayment,
  get_booking: getBooking,
} as const;
