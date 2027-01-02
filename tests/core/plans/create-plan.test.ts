import { planSchema } from "@buywaee/contracts";
import { createPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { planDb, plans } from "../../helpers/plan-db";
import { attraction, hotel, inbound, manualPlan, outbound, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const create = (change: Partial<Parameters<typeof createPlan>[1]> = {}) => createPlan(USER, { ...manualPlan, ...change });
const refusal = (change: Parameters<typeof create>[0]) =>
  create(change).then(
    () => "berhasil",
    ({ code, message }) => ({ code, message }),
  );

beforeEach(() => {
  plans.length = 0;
});

describe("createPlan", () => {
  it("menghitung jam, jumlah, dan harga pilihan sendiri di backend", async () => {
    const plan = await create();

    expect(planSchema.parse(plan)).toEqual(plan);
    expect(plan).toMatchObject({
      title: "Jakarta–Yogyakarta, 5–7 Februari",
      status: "DRAFT",
      from: "Jakarta",
      to: "Yogyakarta",
      budget: null,
      summary: null,
      total: 4_700_000,
      history: [{ actor: "USER", message: "Rencana dibuat" }],
    });
    expect(plan.items).toMatchObject([
      { title: "KN 72 Jakarta–Yogyakarta", startAt: "2027-02-05T08:00:00+07:00", quantity: 4, price: 1_400_000 },
      {
        title: "Griya Malioboro, Family Room",
        startAt: "2027-02-05T14:00:00+07:00",
        endAt: "2027-02-07T12:00:00+07:00",
        quantity: 1,
        price: 1_500_000,
      },
      {
        title: "Taman Sari",
        startAt: "2027-02-06T09:00:00+07:00",
        endAt: "2027-02-06T11:00:00+07:00",
        quantity: 4,
        price: 400_000,
      },
      { title: "KN 73 Yogyakarta–Jakarta", quantity: 4, price: 1_400_000 },
    ]);
  });

  it("membuat pesanan lain bergantung pada transportasi pergi, apa pun urutan pilihannya", async () => {
    const plan = await create({ items: [inbound, attraction, hotel, outbound] });

    const [first, ...others] = plan.items;
    expect(first).toMatchObject({ refId: outbound.refId, dependsOnItemId: null });
    expect(others.map((item) => item.dependsOnItemId)).toEqual([first.id, first.id, first.id]);
    // Baris induk disimpan dulu supaya foreign key-nya terpenuhi
    expect(planDb.plan.create.mock.lastCall![0].data.items.create[0].transportId).toBe(outbound.refId);
  });

  it("mengosongkan ketergantungan kalau tidak ada transportasi pergi", async () => {
    const plan = await create({ items: [hotel, inbound] });

    expect(plan.items.map((item) => item.dependsOnItemId)).toEqual([null, null]);
  });

  it("tidak menghitung anak di bawah 3 tahun", async () => {
    const plan = await create({ childAges: [8, 2] });

    expect(plan.items.map((item) => item.quantity)).toEqual([3, 1, 3, 3]);
  });

  it.each([
    ["wisata sebelum transportasi tiba", { items: [outbound, { ...attraction, date: "2027-02-05" }] }, /60 menit setelah transportasi pergi tiba/],
    ["pulang bukan di tanggal check-out", { items: [{ ...hotel, checkOut: "2027-02-06" }, inbound] }, /tanggal check-out/],
    ["dua kunjungan di jam yang sama", { items: [attraction, { ...attraction, refId: "atr-prambanan" }] }, /Taman Sari dan Candi Prambanan/],
    ["pesanan di luar tanggal perjalanan", { items: [{ ...inbound, refId: "trn-kn73-20270208" }] }, /tanggal pergi dan pulang/],
    ["check-out tidak setelah check-in", { items: [{ ...hotel, checkOut: "2027-02-05" }] }, /check-out/],
    ["dua transportasi pergi", { items: [outbound, { ...outbound, refId: "trn-sl72-20270205" }] }, /satu transportasi pergi/],
    ["dua hotel", { items: [hotel, hotel] }, /satu hotel/],
    ["rute transportasi berbeda", { items: [{ ...outbound, refId: "trn-kn30-20270205" }] }, /[Rr]ute/],
    ["keberangkatan tidak dikenal", { items: [{ ...outbound, refId: "trn-palsu" }] }, /tidak ditemukan/],
    ["kamar tidak dikenal", { items: [{ ...hotel, refId: "room-palsu" }] }, /tidak ditemukan/],
    ["kamar di kota lain", { items: [{ ...hotel, refId: "room-grha-thamrin-standard" }] }, /kota tujuan/],
    ["wisata di kota lain", { items: [{ ...attraction, refId: "atr-monas" }] }, /tidak ada di kota tujuan/],
    ["kota tidak dikenal", { to: "atlantis" }, /[Kk]ota/],
  ])("menolak %s tanpa menyimpan rencana", async (_case, change, message) => {
    expect(await refusal(change)).toEqual({ code: "VALIDATION_ERROR", message: expect.stringMatching(message) });
    expect(plans).toEqual([]);
  });

  it("menerima dua kunjungan di hari yang sama kalau jamnya tidak bertumpuk", async () => {
    // Jatim Park 2 pukul 09.00–11.00, Museum Angkut mulai pukul 12.00
    const items = ["atr-jatim-park-2", "atr-museum-angkut"].map((refId) => ({ ...attraction, refId }));

    const plan = await create({ to: "malang", items });

    expect(plan.items.map((item) => item.startAt.slice(11, 16))).toEqual(["09:00", "12:00"]);
  });

  it("menjawab NOT_AVAILABLE kalau kursinya sedang ditahan", async () => {
    planDb.repairChange.findMany.mockResolvedValueOnce([
      {
        transportId: outbound.refId,
        option: { disruptionId: "d1", expiresAt: new Date(Date.now() + 60_000) },
        planItem: { quantity: 100 },
      },
    ]);

    expect(await refusal({ items: [outbound] })).toMatchObject({ code: "NOT_AVAILABLE" });
  });

  it("menjawab NOT_AVAILABLE kalau kamarnya tidak cukup", async () => {
    expect(await refusal({ adults: 200, items: [hotel] })).toMatchObject({ code: "NOT_AVAILABLE" });
  });
});
