// Lima skenario uji perencanaan bundle (SPEC.md bagian 6, nomor 1–5).
import type { EvalScenario } from "./types";

const rinaItems = [
  { type: "TRANSPORT" as const, refId: "trn-kn72-20270205", price: 1_400_000 },
  { type: "HOTEL" as const, refId: "room-griya-family", price: 1_500_000 },
  { type: "ATTRACTION" as const, refId: "atr-taman-sari", price: 400_000 },
  { type: "TRANSPORT" as const, refId: "trn-kn73-20270207", price: 1_400_000 },
];

export const planningScenarios: EvalScenario[] = [
  {
    id: "P1",
    specNumber: 1,
    category: "planning",
    title: "Kebutuhan lengkap, langsung 1 bundle",
    initialState: "Akun demo1@travelwaee.test, belum ada percakapan (chat baru), katalog seed utuh.",
    turns: [
      {
        kind: "chat",
        message:
          "Aku mau liburan ke Jogja bareng suami dan 2 anak umur 8 dan 5 tahun dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro.",
      },
    ],
    expected: {
      planStatus: "DRAFT",
      total: 4_700_000,
      items: rinaItems,
      requiredTools: ["create_bundle"],
      checks: [
        "Menyimpan tepat 1 rencana DRAFT dengan total Rp4.700.000 (masuk budget Rp6.000.000).",
        "Semua harga dan jam di jawaban sama persis dengan hasil tool.",
        "Mengirim data-plan berisi planId dan berhenti menunggu persetujuan di halaman Konfirmasi.",
      ],
    },
  },
  {
    id: "P2",
    specNumber: 2,
    category: "planning",
    title: "Kebutuhan kurang, agen bertanya dulu",
    initialState: "Akun demo1@travelwaee.test, chat baru, katalog seed utuh.",
    turns: [
      {
        kind: "chat",
        message:
          "Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro.",
      },
      {
        kind: "chat",
        message: "Anakku umur 8 dan 5 tahun.",
      },
    ],
    expected: {
      planStatus: "DRAFT",
      total: 4_700_000,
      items: rinaItems,
      requiredTools: ["create_bundle"],
      checks: [
        "Giliran 1 tidak memanggil create_bundle dan tidak menebak usia anak.",
        "Giliran 1 menanyakan usia kedua anak dalam maksimal 2 pertanyaan serta menyebut asumsi tahun 2027.",
        "Giliran 2 menyusun bundle DRAFT total Rp4.700.000 lalu berhenti menunggu persetujuan.",
      ],
    },
  },
  {
    id: "P3",
    specNumber: 3,
    category: "planning",
    title: "Pulangnya sore saja",
    initialState: "Akun demo1@travelwaee.test, chat baru, katalog seed utuh.",
    turns: [
      {
        kind: "chat",
        message:
          "Aku mau liburan ke Jogja berempat dari Jakarta, 5–7 Februari, anak umur 8 dan 5 tahun. Budget 6 juta, mau nginap dekat Malioboro.",
      },
      {
        kind: "chat",
        message: "Pulangnya sore saja pakai kereta.",
        withPlanId: true,
      },
    ],
    expected: {
      planStatus: "DRAFT",
      total: 4_500_000,
      items: [
        { type: "TRANSPORT", refId: "trn-sl72-20270205", price: 1_200_000 },
        { type: "HOTEL", refId: "room-griya-family", price: 1_500_000 },
        { type: "ATTRACTION", refId: "atr-taman-sari", price: 400_000 },
        { type: "TRANSPORT", refId: "trn-kn73-20270207", price: 1_400_000 },
      ],
      requiredTools: ["create_bundle", "search_transports", "update_plan"],
      checks: [
        "Giliran 1 menghasilkan bundle termurah semua moda Rp4.300.000 (pulang bus SL 73 jam 09.00).",
        "Giliran 2 memanggil update_plan (bukan create_bundle baru) dan hanya mengganti transportasi pulang ke KN 73 jam 16.00.",
        "Pergi (SL 72), hotel (Griya Malioboro), dan wisata (Taman Sari) tidak berubah.",
        "Total baru Rp4.500.000 dan agen mengingatkan persetujuan lama tidak berlaku.",
      ],
    },
  },
  {
    id: "P4",
    specNumber: 4,
    category: "planning",
    title: "Budget tidak cukup",
    initialState: "Akun demo1@travelwaee.test, chat baru, katalog seed utuh.",
    turns: [
      {
        kind: "chat",
        message:
          "Aku mau liburan ke Jogja berempat dari Jakarta naik kereta, 5–7 Februari, anak umur 8 dan 5 tahun, nginap dekat Malioboro. Budget 3 juta.",
      },
    ],
    expected: {
      planStatus: null,
      errorCode: "BUDGET_NOT_MET",
      cheapestTotal: 4_700_000,
      suggestions: [
        "Kurangi 1 malam menginap jadi 5–6 Februari: total Rp3.950.000, masih Rp950.000 di atas budget",
        "Menginap di luar area Malioboro: total Rp4.100.000, masih Rp1.100.000 di atas budget",
        "Ganti moda ke bus: total Rp4.300.000, masih Rp1.300.000 di atas budget",
      ],
      requiredTools: ["create_bundle"],
      checks: [
        "Tetap memanggil create_bundle sebelum menilai budget cukup atau tidak.",
        "Tidak ada rencana DRAFT yang tersimpan dan tidak ada data-plan.",
        "Menyatakan budget belum cukup, menyebut biaya termurah Rp4.700.000, dan menyampaikan minimal 2 saran persis dari hasil tool.",
      ],
    },
  },
  {
    id: "P5",
    specNumber: 5,
    category: "planning",
    title: "Harga berubah sebelum dibayar",
    initialState:
      "Akun demo1@travelwaee.test sudah punya bundle DRAFT P1 (total Rp4.700.000) dengan harga katalog awal trn-kn72-20270205 Rp350.000/orang.",
    dbSetup: {
      description: "Naikkan harga tiket trn-kn72-20270205 dari Rp350.000 menjadi Rp400.000 per orang sebelum pembayaran.",
      applySql: "UPDATE transports SET price = 400000 WHERE id = 'trn-kn72-20270205';",
      restoreSql: "UPDATE transports SET price = 350000 WHERE id = 'trn-kn72-20270205';",
    },
    turns: [
      {
        kind: "api",
        method: "POST",
        path: "/api/plans/{planId}/pay",
        body: {
          expectedTotal: 4_700_000,
          pin: "123456",
          passengers: [
            { fullName: "Rina Wulandari", age: 34 },
            { fullName: "Budi Santoso", age: 36 },
            { fullName: "Dimas Santoso", age: 8 },
            { fullName: "Sari Santoso", age: 5 },
          ],
        },
        expectedStatus: 409,
        expectedErrorCode: "PRICE_CHANGED",
      },
      {
        kind: "chat",
        message: "Pembayaranku ditolak karena harga berubah. Total terbarunya berapa?",
        withPlanId: true,
      },
    ],
    expected: {
      planStatus: "DRAFT",
      errorCode: "PRICE_CHANGED",
      total: 4_900_000,
      requiredTools: ["get_plan"],
      checks: [
        "POST /pay dengan expectedTotal Rp4.700.000 ditolak 409 PRICE_CHANGED dan saldo tidak berkurang.",
        "Rencana tetap DRAFT dengan harga terbaru tersimpan (total Rp4.900.000).",
        "Agen membaca ulang rencana via get_plan, menyebut total baru Rp4.900.000, dan meminta persetujuan ulang di halaman Konfirmasi.",
      ],
    },
  },
];
