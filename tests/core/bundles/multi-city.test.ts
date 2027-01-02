import { planSchema, type TripLegInput } from "@buywaee/contracts";
import { createBundle, getPlan } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { plans, resetDb } from "../../helpers/plan-db";
import { USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

// Ke kota A naik pesawat, kota B naik kereta 2 malam, kota C naik bus 3 malam, lalu kembali ke kota A naik pesawat
const eastJava: TripLegInput[] = [
  { to: "surabaya", nights: 0, mode: "PLANE" },
  { to: "malang", nights: 2, mode: "TRAIN" },
  { to: "denpasar", nights: 3, mode: "BUS" },
  { to: "surabaya", nights: 0, mode: "PLANE" },
];
const request = { from: "jakarta", startDate: "2027-02-05", adults: 2, childAges: [], budget: 10_000_000 };
const compose = (legs: TripLegInput[], change = {}) => createBundle(USER, { ...request, legs, ...change });
const failure = (legs: TripLegInput[], change = {}) => compose(legs, change).then(() => null, (error) => error);

beforeEach(() => {
  resetDb();
  vi.stubEnv("DEMO_NOW", "2027-01-10T09:00:00+07:00");
});
afterEach(() => vi.unstubAllEnvs());

describe("createBundle untuk beberapa kota", () => {
  it("menyusun pesawat, kereta, bus, lalu pesawat dengan hotel di tiap kota singgah", async () => {
    const plan = await compose(eastJava);

    expect(planSchema.parse(plan)).toEqual(plan);
    expect(plan).toMatchObject({
      title: "Jakarta–Surabaya–Malang–Denpasar–Surabaya, 5–10 Februari",
      from: "Jakarta",
      to: "Denpasar",
      startDate: "2027-02-05",
      endDate: "2027-02-10",
      total: 5_180_000,
    });
    expect(plan.items.map(({ type, mode, fromCity, city }) => [type, mode, fromCity, city])).toEqual([
      ["TRANSPORT", "PLANE", "Jakarta", "Surabaya"],
      ["TRANSPORT", "TRAIN", "Surabaya", "Malang"],
      ["HOTEL", null, null, "Malang"],
      ["ATTRACTION", null, null, "Malang"],
      ["TRANSPORT", "BUS", "Malang", "Denpasar"],
      ["HOTEL", null, null, "Denpasar"],
      ["ATTRACTION", null, null, "Denpasar"],
      ["TRANSPORT", "PLANE", "Denpasar", "Surabaya"],
    ]);
  });

  it("menulis jam lokal: WIB di Jawa, WITA di Bali", async () => {
    const { items } = await compose(eastJava);
    const [bus, hotel, visit] = items.slice(4, 7);

    expect([bus.startAt, bus.endAt]).toEqual(["2027-02-07T05:00:00+07:00", "2027-02-07T18:30:00+08:00"]);
    expect([hotel.startAt, hotel.endAt]).toEqual(["2027-02-07T14:00:00+08:00", "2027-02-10T12:00:00+08:00"]);
    expect(visit.startAt).toBe("2027-02-08T09:00:00+08:00");
  });

  it("merantai pesanan: isi kota pada transportasinya, dan transportasi pada ruas sebelumnya", async () => {
    const { items } = await compose(eastJava);
    const [flight, train, hotel, visit, bus] = items;

    expect(flight.dependsOnItemId).toBeNull();
    expect(train.dependsOnItemId).toBe(flight.id);
    expect([hotel, visit, bus].map((item) => item.dependsOnItemId)).toEqual([train.id, train.id, train.id]);
  });

  it("sama dengan rencana yang dibaca kembali dari database", async () => {
    const plan = await compose(eastJava);

    expect(await getPlan(USER, plan.id)).toEqual(plan);
  });

  it("mengikuti waktu berangkat dan tidak memasukkan wisata kalau ditolak (SPEC.md bagian 2)", async () => {
    const legs: TripLegInput[] = [
      { to: "jakarta", nights: 2, mode: "TRAIN", timeWindow: "MORNING" },
      { to: "surabaya", nights: 2, mode: "PLANE" },
      { to: "yogyakarta", nights: 0, mode: "TRAIN", timeWindow: "MORNING" },
    ];

    const plan = await compose(legs, { from: "yogyakarta", startDate: "2027-01-12", adults: 1, includeAttraction: false });

    expect(plan.total).toBeLessThanOrEqual(10_000_000);
    expect(plan.items.map(({ type }) => type)).not.toContain("ATTRACTION");
    const trains = plan.items.filter(({ mode }) => mode === "TRAIN").map(({ title, startAt }) => [title, startAt.slice(11, 16)]);
    expect(trains).toEqual([
      ["Argo Lawu 13 Yogyakarta–Jakarta", "09:20"],
      ["Sancaka 84 Surabaya–Yogyakarta", "07:30"],
    ]);
  });

  it("memakai kereta di Sumatra", async () => {
    const plan = await compose([
      { to: "bandar-lampung", nights: 2, mode: "BUS" },
      { to: "palembang", nights: 1, mode: "TRAIN" },
      { to: "jakarta", nights: 0, mode: "PLANE" },
    ]);

    expect(plan.items.find(({ mode }) => mode === "TRAIN")?.title).toBe("Rajabasa 302 Bandar Lampung–Palembang");
  });

  it("memberi saran per kota kalau budget kurang, tanpa menyimpan rencana", async () => {
    const error = await failure(eastJava, { budget: 4_000_000 });

    expect(error.code).toBe("BUDGET_NOT_MET");
    expect(error.details.cheapestTotal).toBe(5_180_000);
    expect(error.details.suggestions).toContain(
      "Kurangi 1 malam di Denpasar: total Rp4.630.000, masih Rp630.000 di atas budget",
    );
    expect(error.details.suggestions.length).toBeGreaterThanOrEqual(2);
    expect(plans).toEqual([]);
  });

  it.each([
    ["moda tidak ada", [{ to: "makassar", nights: 2, mode: "TRAIN" }, { to: "jakarta", nights: 0 }], /dari Jakarta ke Makassar yang sesuai pada 5 Februari/],
    ["area hotel tidak ada", [{ to: "denpasar", nights: 2, hotelArea: "Malioboro" }, { to: "jakarta", nights: 0 }], /area Malioboro di Denpasar/],
    ["tidak sempat berwisata", [{ to: "bandar-lampung", nights: 1, mode: "BUS" }, { to: "palembang", nights: 1, mode: "TRAIN" }, { to: "jakarta", nights: 0 }], /tanpa tiket wisata masih bisa/],
    ["kereta berangkat sebelum pesawat tiba", [{ to: "palembang", nights: 0, mode: "PLANE" }, { to: "bandar-lampung", nights: 2, mode: "TRAIN" }, { to: "jakarta", nights: 0 }], /dari Palembang ke Bandar Lampung yang berangkat minimal 60 menit.*menginap dulu di Palembang/],
    ["baru tiba esok harinya", [{ to: "yogyakarta", nights: 2, mode: "TRAIN", timeWindow: "EVENING" }, { to: "surabaya", nights: 0 }], /ke Yogyakarta pada 5 Februari tiba setelah tanggal check-in/],
  ] as [string, TripLegInput[], RegExp][])("menjelaskan penyebabnya kalau %s", async (_case, legs, message) => {
    expect(await failure(legs)).toMatchObject({ code: "VALIDATION_ERROR", message: expect.stringMatching(message) });
  });
});
