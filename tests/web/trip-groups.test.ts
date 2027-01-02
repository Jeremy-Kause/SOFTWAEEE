// Pengujian pengelompokan Perjalanan saya: draf, disetujui, dan selesai.
import type { PlanSummary } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { canDelete, groupTrips } from "@/lib/trip-groups";

const plan = (id: string, status: PlanSummary["status"], isFinished = false, startDate = "2027-02-05") =>
  ({ id, status, isFinished, startDate }) as PlanSummary;
const ids = (plans: PlanSummary[]) => plans.map(({ id }) => id);

describe("groupTrips", () => {
  it("menaruh tiap rencana di satu kelompok", () => {
    const groups = groupTrips([plan("draf", "DRAFT"), plan("aktif", "ACTIVE"), plan("lama", "ACTIVE", true)]);

    expect([ids(groups.DRAFT), ids(groups.APPROVED), ids(groups.FINISHED)]).toEqual([["draf"], ["aktif"], ["lama"]]);
  });

  it("mendahulukan yang terganggu, lalu yang paling dekat berangkat", () => {
    const { APPROVED } = groupTrips([
      plan("maret", "ACTIVE", false, "2027-03-01"),
      plan("februari", "ACTIVE", false, "2027-02-05"),
      plan("terganggu", "DISRUPTED", false, "2027-03-20"),
    ]);

    expect(ids(APPROVED)).toEqual(["terganggu", "februari", "maret"]);
  });
});

describe("canDelete", () => {
  it("hanya untuk draf dan yang sudah selesai, sama dengan aturan server", () => {
    expect(canDelete(plan("a", "DRAFT"))).toBe(true);
    expect(canDelete(plan("b", "DISRUPTED", true))).toBe(true);
    expect(canDelete(plan("c", "ACTIVE"))).toBe(false);
  });
});
