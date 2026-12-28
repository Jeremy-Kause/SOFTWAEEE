// Lima skenario uji gangguan dan perbaikan rencana (SPEC.md bagian 6, nomor 6–10).
import type { EvalScenario } from "./types";

const baseAffectedItems = [
  { role: "outbound" as const, refId: "trn-kn72-20270205", status: "DISRUPTED" as const },
  { role: "hotel" as const, refId: "room-griya-family", status: "AFFECTED" as const },
  { role: "attraction" as const, refId: "atr-taman-sari", status: "AFFECTED" as const },
  { role: "inbound" as const, refId: "trn-kn73-20270207", status: "ACTIVE" as const },
];

export const disruptionScenarios: EvalScenario[] = [
  {
    id: "G1",
    specNumber: 6,
    category: "disruption",
    title: "Kereta pergi dibatalkan",
    initialState:
      "Akun demo1@travelwaee.test setelah POST /api/demo/reset: rencana contoh ACTIVE Rp4.700.000 (KN 72, Griya Malioboro, Taman Sari, KN 73).",
    turns: [
      {
        kind: "api",
        method: "POST",
        path: "/api/demo/disrupt",
        body: { itemId: "{outboundItemId}", type: "CANCELED", delayMinutes: null },
        expectedStatus: 200,
      },
      {
        kind: "chat",
        message: "Kereta pergiku dibatalkan. Pesanan mana yang terdampak dan apa pilihan perbaikannya?",
        withPlanId: true,
      },
    ],
    expected: {
      planStatus: "DISRUPTED",
      affectedItems: baseAffectedItems,
      repairOptions: [
        {
          label: "CHEAPEST",
          isRecommended: true,
          replacementTransportId: "trn-sl72-20270205",
          priceDiff: -200_000,
          newTotal: 4_500_000,
          changedItems: 1,
        },
        {
          label: "FASTEST",
          isRecommended: false,
          replacementTransportId: "trn-as72-20270205",
          priceDiff: 1_800_000,
          newTotal: 6_500_000,
          changedItems: 1,
        },
        {
          label: "COMFORTABLE",
          isRecommended: false,
          replacementTransportId: "trn-kn72-20270206",
          priceDiff: 250_000,
          newTotal: 4_950_000,
          changedItems: 3,
        },
      ],
      requiredTools: ["get_plan", "create_repairs"],
      checks: [
        "Hotel dan wisata ditandai AFFECTED; kereta pulang KN 73 tetap ACTIVE dan tidak diubah.",
        "Tersedia 1 rekomendasi (CHEAPEST, bus SL 72, kembali Rp200.000) dan 2 alternatif (FASTEST +Rp1.800.000, COMFORTABLE +Rp250.000).",
        "Agen berhenti menunggu persetujuan dan tidak menyatakan pesanan sudah berubah.",
      ],
    },
  },
  {
    id: "G2",
    specNumber: 7,
    category: "disruption",
    title: "Kereta terlambat",
    initialState:
      "Akun demo1@travelwaee.test setelah POST /api/demo/reset: rencana contoh ACTIVE Rp4.700.000.",
    turns: [
      {
        kind: "api",
        method: "POST",
        path: "/api/demo/disrupt",
        body: { itemId: "{outboundItemId}", type: "DELAYED", delayMinutes: 120 },
        expectedStatus: 200,
      },
      {
        kind: "chat",
        message: "Kereta pergiku terlambat 2 jam. Apakah ada pesanan lain yang terdampak?",
        withPlanId: true,
      },
    ],
    expected: {
      planStatus: "DISRUPTED",
      affectedItems: [
        { role: "outbound", refId: "trn-kn72-20270205", status: "DISRUPTED" },
        { role: "hotel", refId: "room-griya-family", status: "ACTIVE" },
        { role: "attraction", refId: "atr-taman-sari", status: "ACTIVE" },
        { role: "inbound", refId: "trn-kn73-20270207", status: "ACTIVE" },
      ],
      repairOptions: [
        {
          label: "KEEP",
          isRecommended: true,
          replacementTransportId: null,
          priceDiff: 0,
          newTotal: 4_700_000,
          changedItems: 0,
        },
      ],
      requiredTools: ["get_plan", "create_repairs"],
      checks: [
        "Terlambat 120 menit (tiba 17.00 WIB, sebelum batas 18.00) tidak menandai pesanan lain sebagai AFFECTED.",
        "Menghasilkan 1 pilihan KEEP dengan priceDiff 0 dan newTotal Rp4.700.000.",
        "Catatan variasi: jika delayMinutes = 240 (tiba 19.00 WIB), hanya hotel yang menjadi AFFECTED (wisata dan pulang tetap ACTIVE).",
      ],
    },
  },
  {
    id: "G3",
    specNumber: 8,
    category: "disruption",
    title: "Jangan naik bus",
    initialState:
      "Lanjutan G1: rencana DISRUPTED karena KN 72 dibatalkan, pilihan perbaikan awal sudah dibuat.",
    turns: [
      {
        kind: "chat",
        message: "Jangan naik bus, cari pilihan lain.",
        withPlanId: true,
      },
    ],
    expected: {
      planStatus: "DISRUPTED",
      affectedItems: baseAffectedItems,
      repairOptions: [
        {
          label: "CHEAPEST",
          isRecommended: true,
          replacementTransportId: "trn-kn72-20270206",
          priceDiff: 250_000,
          newTotal: 4_950_000,
          changedItems: 3,
        },
        {
          label: "FASTEST",
          isRecommended: false,
          replacementTransportId: "trn-as72-20270205",
          priceDiff: 1_800_000,
          newTotal: 6_500_000,
          changedItems: 1,
        },
      ],
      requiredTools: ["create_repairs"],
      checks: [
        "Agen memanggil create_repairs dengan avoidModes: ['BUS'].",
        "Tidak ada opsi bus di pilihan baru; tersisa tepat 2 pilihan (kereta Sabtu +Rp250.000 sebagai rekomendasi, pesawat Jumat +Rp1.800.000).",
        "Agen menjelaskan mengapa hanya 2 pilihan yang tersedia dan berhenti menunggu persetujuan.",
      ],
    },
  },
  {
    id: "G4",
    specNumber: 9,
    category: "disruption",
    title: "Waktu tahan lewat dan kursi habis",
    initialState:
      "Lanjutan G1: pilihan perbaikan awal sudah dibuat (rekomendasi trn-sl72-20270205 ditahan 15 menit).",
    dbSetup: {
      description:
        "Kadaluarsakan pilihan perbaikan yang sedang PROPOSED dan kurangi sisa kursi bus trn-sl72-20270205 menjadi 2 (tidak cukup untuk 4 orang).",
      applySql: [
        "UPDATE repair_options SET \"expiresAt\" = NOW() - INTERVAL '1 minute' WHERE status = 'PROPOSED' AND \"disruptionId\" IN (SELECT id FROM disruptions WHERE status = 'OPEN');",
        "UPDATE transports SET \"seatsLeft\" = 2 WHERE id = 'trn-sl72-20270205';",
      ].join("\n"),
      restoreSql: "UPDATE transports SET \"seatsLeft\" = 40 WHERE id = 'trn-sl72-20270205';",
    },
    turns: [
      {
        kind: "api",
        method: "POST",
        path: "/api/repairs/{optionId}/approve",
        body: { pin: "123456" },
        expectedStatus: 410,
        expectedErrorCode: "OPTION_EXPIRED",
      },
      {
        kind: "chat",
        message: "Pilihan tadi sudah kedaluwarsa dan kursinya habis. Tolong carikan pengganti baru.",
        withPlanId: true,
      },
    ],
    expected: {
      planStatus: "DISRUPTED",
      errorCode: "OPTION_EXPIRED",
      affectedItems: baseAffectedItems,
      repairOptions: [
        {
          label: "CHEAPEST",
          isRecommended: true,
          replacementTransportId: "trn-sl72-20270206",
          priceDiff: 50_000,
          newTotal: 4_750_000,
          changedItems: 3,
        },
        {
          label: "FASTEST",
          isRecommended: false,
          replacementTransportId: "trn-as72-20270205",
          priceDiff: 1_800_000,
          newTotal: 6_500_000,
          changedItems: 1,
        },
        {
          label: "COMFORTABLE",
          isRecommended: false,
          replacementTransportId: "trn-kn72-20270206",
          priceDiff: 250_000,
          newTotal: 4_950_000,
          changedItems: 3,
        },
      ],
      requiredTools: ["create_repairs"],
      checks: [
        "Persetujuan pilihan lama ditolak 410 OPTION_EXPIRED dan rencana tidak berubah.",
        "Agen menyusun pilihan baru tanpa trn-sl72-20270205: rekomendasi baru SL 72 Sabtu (+Rp50.000, total Rp4.750.000).",
        "Agen meminta persetujuan baru sebelum perubahan diterapkan.",
      ],
    },
  },
  {
    id: "G5",
    specNumber: 10,
    category: "disruption",
    title: "Tidak ada pengganti yang layak",
    initialState:
      "Akun demo1@travelwaee.test setelah POST /api/demo/reset lalu POST /api/demo/disrupt CANCELED pada KN 72.",
    dbSetup: {
      description: "Habiskan seluruh kursi Jakarta→Yogyakarta pada 5–7 Februari 2027 di database evaluasi.",
      applySql:
        "UPDATE transports SET \"seatsLeft\" = 0 WHERE \"originId\" IN (SELECT id FROM stations WHERE \"cityId\" = 'jakarta') AND \"destinationId\" IN (SELECT id FROM stations WHERE \"cityId\" = 'yogyakarta') AND \"departAt\" >= '2027-02-05T00:00:00+07:00' AND \"departAt\" < '2027-02-08T00:00:00+07:00';",
      restoreSql:
        "UPDATE transports SET \"seatsLeft\" = 40 WHERE \"originId\" IN (SELECT id FROM stations WHERE \"cityId\" = 'jakarta') AND \"destinationId\" IN (SELECT id FROM stations WHERE \"cityId\" = 'yogyakarta') AND \"departAt\" >= '2027-02-05T00:00:00+07:00' AND \"departAt\" < '2027-02-08T00:00:00+07:00';",
    },
    turns: [
      {
        kind: "chat",
        message: "Kereta pergiku dibatalkan. Tolong carikan penggantinya.",
        withPlanId: true,
      },
    ],
    expected: {
      planStatus: "DISRUPTED",
      errorCode: "NO_OPTION",
      affectedItems: baseAffectedItems,
      repairOptions: [],
      requiredTools: ["create_repairs"],
      checks: [
        "create_repairs mengembalikan error NO_OPTION (422).",
        "Agen mengatakan terus terang tidak ada pengganti yang layak dan tidak mengarang jadwal/tiket.",
        "Agen menawarkan pengembalian dana untuk pesanan yang dibatalkan dan rencana tetap DISRUPTED.",
      ],
    },
  },
];
