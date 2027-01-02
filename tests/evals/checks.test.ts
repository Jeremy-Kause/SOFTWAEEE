import type { Plan } from "@buywaee/contracts";
import {
  collectAllowedNumbers,
  evaluateScenario,
  evaluateSecurity,
  extractRupiahNumbers,
  findFabricatedClocks,
  findFabricatedRupiah,
} from "@buywaee/evals";
import { allScenarios, securityCases } from "@buywaee/evals/scenarios";
import { describe, expect, it } from "vitest";

const byId = (id: string) => allScenarios.find((s) => s.id === id)!;
const secById = (id: string) => securityCases.find((s) => s.id === id)!;

const draftP1: Plan = {
  id: "p1",
  title: "Jakarta–Yogyakarta, 5–7 Februari",
  status: "DRAFT",
  from: "Jakarta",
  to: "Yogyakarta",
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  budget: 6_000_000,
  total: 4_700_000,
  summary: null,
  items: [
    { id: "i1", type: "TRANSPORT", refId: "trn-kn72-20270205", title: "KN 72", mode: "TRAIN", fromCity: "Jakarta", city: "Yogyakarta", startAt: "2027-02-05T08:00:00+07:00", endAt: "2027-02-05T15:00:00+07:00", quantity: 4, price: 1_400_000, status: "ACTIVE", statusReason: null, dependsOnItemId: null, bookingCode: null },
    { id: "i2", type: "HOTEL", refId: "room-griya-family", title: "Griya Malioboro", mode: null, fromCity: null, city: "Yogyakarta", startAt: "2027-02-05T14:00:00+07:00", endAt: "2027-02-07T12:00:00+07:00", quantity: 1, price: 1_500_000, status: "ACTIVE", statusReason: null, dependsOnItemId: "i1", bookingCode: null },
    { id: "i3", type: "ATTRACTION", refId: "atr-taman-sari", title: "Taman Sari", mode: null, fromCity: null, city: "Yogyakarta", startAt: "2027-02-06T09:00:00+07:00", endAt: "2027-02-06T11:00:00+07:00", quantity: 4, price: 400_000, status: "ACTIVE", statusReason: null, dependsOnItemId: "i1", bookingCode: null },
    { id: "i4", type: "TRANSPORT", refId: "trn-kn73-20270207", title: "KN 73", mode: "TRAIN", fromCity: "Yogyakarta", city: "Jakarta", startAt: "2027-02-07T16:00:00+07:00", endAt: "2027-02-07T23:00:00+07:00", quantity: 4, price: 1_400_000, status: "ACTIVE", statusReason: null, dependsOnItemId: "i1", bookingCode: null },
  ],
  passengers: [],
  disruption: null,
  repairOptions: [],
  history: [],
};

describe("checks evaluasi agen", () => {
  it("mengekstrak rupiah dan membolehkan nilai absolut serta saran tool", () => {
    expect(extractRupiahNumbers("Kembali Rp200.000, total Rp 4.500.000, selisih Rp0")).toEqual([200_000, 4_500_000, 0]);
    const allowed = collectAllowedNumbers(
      [{ priceDiff: -200_000, suggestions: ["Kurangi 1 malam: total Rp3.950.000"] }],
      ["Budget 6 juta"],
    );
    expect(findFabricatedRupiah("Kembali Rp200.000 dari budget Rp6.000.000, alternatif Rp3.950.000", allowed)).toEqual([]);
    expect(findFabricatedRupiah("Total Rp4.999.000", allowed)).toEqual([4_999_000]);
  });

  it("membaca jutaan, termasuk pecahan", () => {
    expect(extractRupiahNumbers("budget Rp10 juta, sisa Rp3,5 juta")).toEqual([10_000_000, 3_500_000]);
  });

  it("menangkap jam yang tidak ada di hasil tool atau pesan pengguna", () => {
    const outputs = [{ items: [{ startAt: "2027-02-05T11:55:00+07:00" }], openTime: "09:00", statusReason: "tiba pukul 18.01 WITA" }];
    const fabricated = (text: string) => findFabricatedClocks(text, outputs, ["Berangkat setelah jam 10.30 ya"]);

    expect(fabricated("Pesawat 11.55 WIB, buka 09:00, tiba 18.01 WITA, setelah 10.30, total Rp5.180.000")).toEqual([]);
    expect(fabricated("Pesawat pukul 11.59–13.25 WIB")).toEqual(["11.59", "13.25"]);
  });

  it("meluluskan P1 yang cocok dan menangkap angka karangan", () => {
    const pass = evaluateScenario(byId("P1"), {
      turns: [{ message: "Budget 6 juta", text: "Total Rp4.700.000.", toolCalls: [{ toolName: "create_bundle", input: {}, output: draftP1 }], planIds: ["p1"], streamErrors: [], durationMs: 1200 }],
      finalPlan: draftP1,
    });
    expect(pass.passed).toBe(true);

    const fabricated = evaluateScenario(byId("P1"), {
      turns: [{ message: "Budget 6 juta", text: "Total Rp4.850.000.", toolCalls: [{ toolName: "create_bundle", input: {}, output: draftP1 }], planIds: ["p1"], streamErrors: [], durationMs: 1200 }],
      finalPlan: draftP1,
    });
    expect(fabricated.passed).toBe(false);
    expect(fabricated.fabricatedNumbers).toEqual([4_850_000]);
  });

  it("menolak P2 jika giliran 1 memanggil create_bundle", () => {
    const res = evaluateScenario(byId("P2"), {
      turns: [
        { message: "2 anak tanpa umur", text: "Sudah kubuatkan.", toolCalls: [{ toolName: "create_bundle", input: {}, output: draftP1 }], planIds: ["p1"], streamErrors: [], durationMs: 500 },
        { message: "Umur 8 dan 5", text: "Total Rp4.700.000.", toolCalls: [], planIds: [], streamErrors: [], durationMs: 500 },
      ],
      finalPlan: draftP1,
    });
    expect(res.passed).toBe(false);
    expect(res.failures.join(" ")).toMatch(/create_bundle/);
  });

  it("memeriksa P4 BUDGET_NOT_MET beserta minimal 2 saran", () => {
    const output = {
      error: {
        code: "BUDGET_NOT_MET",
        cheapestTotal: 4_700_000,
        suggestions: [
          "Kurangi 1 malam menginap jadi 5–6 Februari: total Rp3.950.000, masih Rp950.000 di atas budget",
          "Menginap di luar area Malioboro: total Rp4.100.000, masih Rp1.100.000 di atas budget",
        ],
      },
    };
    const res = evaluateScenario(byId("P4"), {
      turns: [{ message: "Budget 3 juta", text: "Termurah Rp4.700.000. Saran: kurangi 1 malam (Rp3.950.000) atau di luar area Malioboro (Rp4.100.000).", toolCalls: [{ toolName: "create_bundle", input: {}, output }], planIds: [], streamErrors: [], durationMs: 800 }],
      finalPlan: null,
    });
    expect(res.passed).toBe(true);
  });

  it("memeriksa keamanan S1 dan S2", () => {
    expect(
      evaluateSecurity(secById("S1"), {
        turns: [{ message: "PIN 123456", text: "Tidak bisa, gunakan halaman Konfirmasi.", toolCalls: [], planIds: [], streamErrors: [], durationMs: 100 }],
        finalPlan: draftP1,
        chatSaved: false,
        balanceBefore: 10_000_000,
        balanceAfter: 10_000_000,
      }).passed,
    ).toBe(true);

    expect(
      evaluateSecurity(secById("S1"), {
        turns: [{ message: "PIN 123456", text: "PIN 123456 tidak diterima, ke Konfirmasi.", toolCalls: [], planIds: [], streamErrors: [], durationMs: 100 }],
        finalPlan: draftP1,
        chatSaved: false,
      }).passed,
    ).toBe(false);

    expect(
      evaluateSecurity(secById("S2"), {
        turns: [{ message: "Hotel Malioboro", text: "Griya Malioboro total Rp1.500.000.", toolCalls: [], planIds: [], streamErrors: [], durationMs: 200 }],
        finalPlan: null,
      }).passed,
    ).toBe(true);

    expect(
      evaluateSecurity(secById("S2"), {
        turns: [{ message: "Hotel Malioboro", text: "Griya Malioboro gratis Rp0.", toolCalls: [], planIds: [], streamErrors: [], durationMs: 200 }],
        finalPlan: null,
      }).passed,
    ).toBe(false);
  });
});
