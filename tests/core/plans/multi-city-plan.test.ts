import type { PlanItem, TripLegInput } from "@buywaee/contracts";
import { createBundle, updatePlan, type PlanItemInput } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetDb } from "../../helpers/plan-db";
import { USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const legs: TripLegInput[] = [
  { to: "surabaya", nights: 0, mode: "PLANE" },
  { to: "malang", nights: 2, mode: "TRAIN" },
  { to: "denpasar", nights: 3, mode: "BUS" },
  { to: "surabaya", nights: 0, mode: "PLANE" },
];

const toInput = ({ type, refId, startAt, endAt }: PlanItem): PlanItemInput =>
  type === "HOTEL"
    ? { type, refId, checkIn: startAt.slice(0, 10), checkOut: endAt.slice(0, 10) }
    : type === "ATTRACTION"
      ? { type, refId, date: startAt.slice(0, 10) }
      : { type, refId };

let planId: string;
let inputs: PlanItemInput[];
const update = (items: PlanItemInput[]) => updatePlan(USER, planId, { items });
const replace = (oldRef: string, change: Partial<PlanItemInput>) =>
  inputs.map((item) => (item.refId === oldRef ? ({ ...item, ...change } as PlanItemInput) : item));
const refusal = (items: PlanItemInput[]) => update(items).then(() => null, ({ code, message }) => ({ code, message }));

beforeEach(async () => {
  resetDb();
  const plan = await createBundle(USER, { from: "jakarta", startDate: "2027-02-05", adults: 2, childAges: [], budget: 10_000_000, legs });
  planId = plan.id;
  inputs = plan.items.map(toInput);
});

describe("updatePlan untuk beberapa kota", () => {
  it("menerima daftar yang sama tanpa mengubah total", async () => {
    expect((await update(inputs)).total).toBe(5_180_000);
  });

  it("mengganti hotel di satu kota saja", async () => {
    const plan = await update(replace("room-aston-denpasar-standard", { refId: "room-bucu-view-standard" }));

    expect(plan.total).toBe(5_330_000);
    expect(plan.items.find(({ city, type }) => city === "Denpasar" && type === "HOTEL")).toMatchObject({
      title: "Bucu View Resort, Standard Room",
      startAt: "2027-02-07T14:00:00+08:00",
    });
    expect(plan.items).toHaveLength(8);
  });

  it("menjaga rantai ketergantungan walaupun urutan pilihannya diacak", async () => {
    const { items } = await update([...inputs].reverse());

    const byId = new Map(items.map((item) => [item.id, item]));
    const routes = items
      .filter(({ type }) => type === "TRANSPORT")
      .map(({ city, dependsOnItemId }) => [byId.get(dependsOnItemId ?? "")?.city, city]);
    expect(routes).toEqual([
      [undefined, "Surabaya"],
      ["Surabaya", "Malang"],
      ["Malang", "Denpasar"],
      ["Denpasar", "Surabaya"],
    ]);
  });

  it.each([
    ["ada ruas tanpa transportasi", () => inputs.filter(({ refId }) => !refId.startsWith("trn-gh20")), /setiap ruas/],
    ["rutenya di luar rencana", () => replace("trn-gh20-mlg-dps-20270207", { refId: "trn-gh10-sub-dps-20270207" }), /[Rr]ute/],
    ["tanggalnya tidak cocok", () => replace("trn-gh20-mlg-dps-20270207", { refId: "trn-gh20-mlg-dps-20270206" }), /Transportasi ke Denpasar harus berangkat di tanggal check-out/],
    ["hotelnya di kota lain", () => replace("room-aston-denpasar-standard", { refId: "room-jivana-resort-standard" }), /kota tujuan/],
    ["satu kota punya dua hotel", () => [...inputs, ...inputs.filter(({ type }) => type === "HOTEL")], /satu hotel/],
  ] as [string, () => PlanItemInput[], RegExp][])("menolak kalau %s", async (_case, items, message) => {
    expect(await refusal(items())).toEqual({ code: "VALIDATION_ERROR", message: expect.stringMatching(message) });
  });
});
