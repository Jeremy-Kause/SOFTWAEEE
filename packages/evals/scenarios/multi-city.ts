// Dua skenario tambahan untuk perjalanan beberapa kota (SPEC.md bagian 2), di luar 10 skenario target PRD.
import type { EvalScenario } from "./types";

export const multiCityScenarios: EvalScenario[] = [
  {
    id: "M1",
    specNumber: 11,
    category: "planning",
    title: "Pesawat, kereta, bus, lalu pesawat ke beberapa kota",
    initialState: "Akun demo1@travelwaee.test, chat baru, katalog seed utuh.",
    turns: [
      {
        kind: "chat",
        message:
          "Kami berdua dewasa mau liburan dari Jakarta tanggal 5 Februari 2027. Ke Surabaya naik pesawat, lanjut ke Malang naik kereta dan menginap 2 hari, lalu ke Denpasar naik bus dan menginap 3 hari, kemudian kembali ke Surabaya naik pesawat. Budget 10 juta.",
      },
    ],
    expected: {
      planStatus: "DRAFT",
      total: 5_180_000,
      items: [
        { type: "TRANSPORT", refId: "trn-qg202-20270205", price: 1_500_000 },
        { type: "TRANSPORT", refId: "trn-ka249-sub-mlg-20270205", price: 120_000 },
        { type: "HOTEL", refId: "room-inap-klojen-standard", price: 450_000 },
        { type: "ATTRACTION", refId: "atr-jodipan", price: 20_000 },
        { type: "TRANSPORT", refId: "trn-gh20-mlg-dps-20270207", price: 520_000 },
        { type: "HOTEL", refId: "room-aston-denpasar-standard", price: 1_650_000 },
        { type: "ATTRACTION", refId: "atr-tanah-lot", price: 80_000 },
        { type: "TRANSPORT", refId: "trn-jt231-20270210", price: 840_000 },
      ],
      requiredTools: ["create_bundle"],
      checks: [
        "Satu panggilan create_bundle dengan legs berisi keempat ruas, termasuk ruas pulang ke Surabaya.",
        "Moda tiap ruas sesuai permintaan: pesawat, kereta, bus, pesawat.",
        "Jam di Denpasar ditulis dalam WITA, dan agen berhenti menunggu persetujuan.",
      ],
    },
  },
  {
    id: "M2",
    specNumber: 12,
    category: "planning",
    title: "Solo ke dua kota, kereta pagi, tanpa wisata",
    initialState: "Akun demo1@travelwaee.test, chat baru, katalog seed utuh.",
    turns: [
      {
        kind: "chat",
        message:
          "Aku sendirian berangkat dari Jogja 12 Januari 2027 naik kereta pagi ke Jakarta, menginap 2 malam, lalu ke Surabaya naik pesawat dan menginap 2 malam, terus pulang ke Jogja naik kereta pagi. Budget 10 juta, tidak usah tiket wisata.",
      },
    ],
    expected: {
      planStatus: "DRAFT",
      total: 2_530_000,
      items: [
        { type: "TRANSPORT", refId: "trn-ka13-yog-jkt-20270112", price: 600_000 },
        { type: "HOTEL", refId: "room-inap-senen-standard", price: 500_000 },
        { type: "TRANSPORT", refId: "trn-jt202-20270114", price: 670_000 },
        { type: "HOTEL", refId: "room-wisma-kenjeran-standard", price: 500_000 },
        { type: "TRANSPORT", refId: "trn-ka84-sub-yog-20270116", price: 260_000 },
      ],
      requiredTools: ["create_bundle"],
      checks: [
        "create_bundle memakai legs, timeWindow MORNING untuk kedua kereta, dan includeAttraction false.",
        "Tidak ada tiket wisata di rencana.",
        "Total tidak lebih dari Rp10.000.000 dan agen berhenti menunggu persetujuan.",
      ],
    },
  },
];
