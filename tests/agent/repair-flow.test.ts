import { streamAgent } from "@buywaee/agent";
import type { Plan } from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import { describe, expect, it, vi } from "vitest";
import { mockModel } from "./helpers/mock-model";
import { rinaPlan } from "./helpers/plan";
import { mockPlans, readAll } from "./helpers/run-agent";

vi.mock("@buywaee/db", () => ({ db: {} }));

const disruptedPlan: Plan = {
  ...rinaPlan,
  status: "DISRUPTED",
  items: rinaPlan.items.map((item) => {
    if (item.id === "i1") return { ...item, status: "DISRUPTED", statusReason: "Kereta dibatalkan" };
    if (item.id === "i2") return { ...item, status: "AFFECTED", statusReason: "Menunggu transportasi pergi" };
    if (item.id === "i3") return { ...item, status: "AFFECTED", statusReason: "Jadwal berangkat bergeser" };
    return item;
  }),
  disruption: {
    id: "d1",
    itemId: "i1",
    type: "CANCELED",
    delayMinutes: null,
    reason: "Banjir di jalur Jakarta",
  },
};

const planWithThreeOptions: Plan = {
  ...disruptedPlan,
  repairOptions: [
    {
      id: "o1",
      label: "CHEAPEST",
      isRecommended: true,
      reason: "Wisata hari Sabtu tetap jalan dan biayanya lebih hemat.",
      notes: ["Check-in hotel mundur ke malam"],
      priceDiff: -200_000,
      newTotal: 4_500_000,
      expiresAt: "2027-02-05T06:45:00+07:00",
      changes: [
        {
          itemId: "i1",
          action: "REPLACE",
          before: "KN 72, 08.00–15.00",
          after: "Bus SL 72, 11.00–20.00",
          newPrice: 1_200_000,
          fee: 0,
        },
      ],
    },
    {
      id: "o2",
      label: "FASTEST",
      isRecommended: false,
      reason: "Tiba paling cepat tanpa mengubah jadwal lain.",
      notes: [],
      priceDiff: 1_800_000,
      newTotal: 6_500_000,
      expiresAt: "2027-02-05T06:45:00+07:00",
      changes: [
        {
          itemId: "i1",
          action: "REPLACE",
          before: "KN 72, 08.00–15.00",
          after: "Pesawat AS 72, 12.30–13.45",
          newPrice: 3_200_000,
          fee: 0,
        },
      ],
    },
    {
      id: "o3",
      label: "COMFORTABLE",
      isRecommended: false,
      reason: "Kereta sekelas keesokan paginya.",
      notes: ["Menginap berkurang 1 malam"],
      priceDiff: 250_000,
      newTotal: 4_950_000,
      expiresAt: "2027-02-05T06:45:00+07:00",
      changes: [
        {
          itemId: "i1",
          action: "REPLACE",
          before: "KN 72, Jumat 08.00",
          after: "KN 72, Sabtu 08.00",
          newPrice: 1_400_000,
          fee: 0,
        },
      ],
    },
  ],
};

const runRepairTurn = async (model: ReturnType<typeof mockModel>, plans = mockPlans(), message = "Tolong cek.") => {
  const chunks = await readAll(
    streamAgent({ model, userId: "u1", messages: [{ role: "user", content: message }], plans }),
  );
  const outputs = chunks.flatMap((chunk) => (chunk.type === "tool-output-available" ? [chunk.output] : []));
  return { chunks, outputs, types: chunks.map((chunk) => chunk.type) };
};

describe("alur perbaikan gangguan lewat streamAgent", () => {
  it("membaca dampak gangguan lalu menyusun 1 rekomendasi dan 2 alternatif lewat create_repairs", async () => {
    const plans = mockPlans();
    plans.getPlan.mockResolvedValueOnce(disruptedPlan);
    plans.createRepairs.mockResolvedValueOnce(planWithThreeOptions);
    const model = mockModel(
      { calls: [{ tool: "get_plan", input: { planId: "p1" } }] },
      { calls: [{ tool: "create_repairs", input: { planId: "p1" } }] },
      { text: ["Rekomendasi: Bus SL 72 (kembali Rp200.000). Alternatif lain tersedia dan ditahan 15 menit."] },
    );

    const { chunks, outputs } = await runRepairTurn(model, plans, "Keretaku dibatalkan, bagaimana perbaikannya?");

    expect(plans.getPlan).toHaveBeenCalledWith("u1", "p1");
    expect(plans.createRepairs).toHaveBeenCalledWith("u1", "p1", {});
    expect(outputs[1]).toMatchObject({
      status: "DISRUPTED",
      repairOptions: expect.arrayContaining([
        expect.objectContaining({ label: "CHEAPEST", isRecommended: true, priceDiff: -200_000 }),
      ]),
    });
    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([
      { type: "data-plan", data: { planId: "p1" } },
    ]);
  });

  it("menyampaikan opsi KEEP ketika kereta terlambat tidak memengaruhi pesanan lain", async () => {
    const plans = mockPlans();
    const delayedKeepPlan: Plan = {
      ...rinaPlan,
      status: "DISRUPTED",
      disruption: { id: "d2", itemId: "i1", type: "DELAYED", delayMinutes: 120, reason: "Antrean jalur" },
      repairOptions: [
        {
          id: "o-keep",
          label: "KEEP",
          isRecommended: true,
          reason: "Pesanan lain tetap sesuai jadwal.",
          notes: [],
          priceDiff: 0,
          newTotal: 4_700_000,
          expiresAt: "2027-02-05T08:15:00+07:00",
          changes: [],
        },
      ],
    };
    plans.createRepairs.mockResolvedValueOnce(delayedKeepPlan);
    const model = mockModel(
      { calls: [{ tool: "create_repairs", input: { planId: "p1" } }] },
      { text: ["Hotel, wisata, dan kereta pulang tetap aman. Total tetap Rp4.700.000."] },
    );

    const { outputs } = await runRepairTurn(model, plans, "Kereta terlambat 2 jam.");

    expect(outputs[0]).toMatchObject({
      repairOptions: [{ label: "KEEP", isRecommended: true, priceDiff: 0, newTotal: 4_700_000 }],
    });
  });

  it("meneruskan avoidModes ke create_repairs saat pengguna menolak bus", async () => {
    const plans = mockPlans();
    const noBusPlan: Plan = {
      ...disruptedPlan,
      repairOptions: planWithThreeOptions.repairOptions.slice(1).map((option, idx) => ({
        ...option,
        label: idx === 1 ? "CHEAPEST" : option.label,
        isRecommended: idx === 1,
      })),
    };
    plans.createRepairs.mockResolvedValueOnce(noBusPlan);
    const model = mockModel(
      { calls: [{ tool: "create_repairs", input: { planId: "p1", avoidModes: ["BUS"] } }] },
      { text: ["Tanpa bus, tersisa 2 pilihan perbaikan."] },
    );

    const { outputs } = await runRepairTurn(model, plans, "Jangan naik bus, cari pilihan lain.");

    expect(plans.createRepairs).toHaveBeenCalledWith("u1", "p1", { avoidModes: ["BUS"] });
    expect((outputs[0] as Plan).repairOptions).toHaveLength(2);
  });

  it("mengembalikan error NO_OPTION sebagai data agar agen menawarkan refund tanpa mengirim data-plan", async () => {
    const plans = mockPlans();
    plans.createRepairs.mockRejectedValueOnce(
      new AppError("NO_OPTION", "Tidak ada transportasi pengganti yang kursinya cukup dan jadwalnya cocok."),
    );
    const model = mockModel(
      { calls: [{ tool: "create_repairs", input: { planId: "p1" } }] },
      { text: ["Tidak ada pengganti yang layak. Kamu bisa mengajukan refund di halaman Konfirmasi."] },
    );

    const { outputs, types } = await runRepairTurn(model, plans, "Tolong carikan pengganti.");

    expect(outputs).toEqual([
      {
        error: {
          code: "NO_OPTION",
          message: "Tidak ada transportasi pengganti yang kursinya cukup dan jadwalnya cocok.",
        },
      },
    ]);
    expect(types).not.toContain("data-plan");
  });
});
