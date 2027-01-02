// Uji rejectRepairs (Docs/API.md, endpoint 15): kosongkan pilihan, lepas tahanan kursi, tanpa mengubah pesanan.
import { createPlan, createRepairs, disruptPlan, payPlan, rejectRepairs, searchTransports } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { repairOptions, resetDb, transports } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, UNKNOWN_PLAN, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

async function setupDisruptedWithOptions() {
  const active = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);
  const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
  const disrupted = await disruptPlan(USER, { itemId: outbound.id, type: "CANCELED" });
  await createRepairs(USER, disrupted.id);
  return disrupted;
}

beforeEach(() => {
  resetDb();
  vi.clearAllMocks();
  vi.useFakeTimers({ now: new Date("2026-12-30T10:00:00+07:00") });
  vi.stubEnv("DEMO_NOW", "2027-02-05T06:00:00+07:00");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("rejectRepairs", () => {
  it("menolak semua pilihan tanpa mengubah pesanan dan langsung melepas tahanan kursi", async () => {
    const bus = transports.find((row) => row.id === "trn-sl72-20270205")!;
    bus.seatsLeft = 6;
    const before = await setupDisruptedWithOptions();

    const duringHold = await searchTransports({ from: "jakarta", to: "yogyakarta", date: "2027-02-05", people: 4 });
    expect(duringHold.some((row) => row.id === bus.id)).toBe(false);

    const rejected = await rejectRepairs(USER, before.id);

    expect(rejected.status).toBe("DISRUPTED");
    expect(rejected.repairOptions).toEqual([]);
    expect(rejected.items.map((item) => [item.id, item.status])).toEqual(before.items.map((item) => [item.id, item.status]));
    expect(rejected.history.at(-1)?.actor).toBe("USER");
    expect(repairOptions.every((row) => row.status === "REJECTED")).toBe(true);

    const afterRelease = await searchTransports({ from: "jakarta", to: "yogyakarta", date: "2027-02-05", people: 4 });
    expect(afterRelease.some((row) => row.id === bus.id)).toBe(true);
  });

  it("menolak INVALID_STATUS untuk rencana ACTIVE dan DRAFT", async () => {
    const draft = await createPlan(USER, manualPlan);
    await expect(rejectRepairs(USER, draft.id)).rejects.toMatchObject({ code: "INVALID_STATUS" });

    const active = await payPlan(USER, draft.id, payment);
    await expect(rejectRepairs(USER, active.id)).rejects.toMatchObject({ code: "INVALID_STATUS" });
  });

  it("menjawab NOT_FOUND untuk rencana akun lain atau ID bukan UUID", async () => {
    const disrupted = await setupDisruptedWithOptions();

    await expect(rejectRepairs(OTHER_USER, disrupted.id)).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(rejectRepairs(USER, "bukan-uuid")).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(rejectRepairs(USER, UNKNOWN_PLAN)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
