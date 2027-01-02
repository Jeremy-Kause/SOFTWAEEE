// Uji refundPlan (Docs/ERD.md, aturan 9): refund 100% hanya item terganggu, refund ganda, non-disrupted, rollback, dan PIN.
import { createPlan, createRepairs, disruptPlan, payPlan, refundPlan, searchTransports } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { planDb, plans, profiles, repairOptions, resetDb, transports } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, PIN, UNKNOWN_PLAN, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

async function setupDisrupted(withOptions = true) {
  const active = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);
  const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
  const inbound = active.items.find((item) => item.type === "TRANSPORT" && item.id !== outbound.id)!;
  const disrupted = await disruptPlan(USER, { itemId: outbound.id, type: "CANCELED" });
  if (withOptions) await createRepairs(USER, disrupted.id);
  return { planId: disrupted.id, outbound, inbound };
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

describe("refundPlan", () => {
  it("membatalkan pesanan terganggu saja, mengembalikan dana 100%, dan melepas tahanan kursi", async () => {
    const bus = transports.find((row) => row.id === "trn-sl72-20270205")!;
    bus.seatsLeft = 6;
    const { planId, outbound, inbound } = await setupDisrupted(true);
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;

    const refunded = await refundPlan(USER, planId, { pin: PIN });

    expect(refunded).toMatchObject({ id: planId, status: "ACTIVE", disruption: null, repairOptions: [], total: 3_300_000 });
    expect(refunded.items.find((item) => item.id === outbound.id)).toMatchObject({ status: "CANCELED", statusReason: null });
    expect(refunded.items.find((item) => item.type === "HOTEL")).toMatchObject({ status: "ACTIVE", statusReason: null });
    expect(refunded.items.find((item) => item.type === "ATTRACTION")).toMatchObject({ status: "ACTIVE", statusReason: null });
    expect(refunded.items.find((item) => item.id === inbound.id)).toMatchObject({
      status: "ACTIVE",
      bookingCode: inbound.bookingCode,
      price: inbound.price,
    });
    expect(profiles.find((row) => row.id === USER)!.balance).toBe(balanceBefore + outbound.price);
    expect(plans[0].payments).toContainEqual({ type: "REFUND", amount: outbound.price, repairOptionId: null });
    expect(repairOptions.every((row) => row.status === "REJECTED")).toBe(true);
    expect(refunded.history.at(-1)?.actor).toBe("USER");

    const available = await searchTransports({ from: "jakarta", to: "yogyakarta", date: "2027-02-05", people: 4 });
    expect(available.some((row) => row.id === bus.id)).toBe(true);
  });

  it("menolak refund ganda secara berurutan maupun bersamaan", async () => {
    const { planId, outbound } = await setupDisrupted(false);
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;

    const results = await Promise.allSettled([
      refundPlan(USER, planId, { pin: PIN }),
      refundPlan(USER, planId, { pin: PIN }),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toMatchObject([
      { reason: { code: "INVALID_STATUS" } },
    ]);
    await expect(refundPlan(USER, planId, { pin: PIN })).rejects.toMatchObject({ code: "INVALID_STATUS" });
    expect(profiles.find((row) => row.id === USER)!.balance).toBe(balanceBefore + outbound.price);
  });

  it("menolak refund saat rencana ACTIVE atau DRAFT tanpa menyentuh saldo atau hitungan PIN", async () => {
    const draft = await createPlan(USER, manualPlan);
    await expect(refundPlan(USER, draft.id, { pin: "000000" })).rejects.toMatchObject({ code: "INVALID_STATUS" });

    const active = await payPlan(USER, draft.id, payment);
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;
    await expect(refundPlan(USER, active.id, { pin: "000000" })).rejects.toMatchObject({ code: "INVALID_STATUS" });
    expect(profiles.find((row) => row.id === USER)).toMatchObject({ balance: balanceBefore, pinAttempts: 0 });
  });

  it("membatalkan seluruh transaksi kalau gagal di tengah jalan", async () => {
    const { planId, outbound } = await setupDisrupted(false);
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;
    planDb.plan.update.mockRejectedValueOnce(new Error("koneksi putus"));

    await expect(refundPlan(USER, planId, { pin: PIN })).rejects.toThrow("koneksi putus");
    expect(plans[0].status).toBe("DISRUPTED");
    expect(plans[0].items.find((item) => item.id === outbound.id)?.status).toBe("DISRUPTED");
    expect(plans[0].payments).toHaveLength(1);
    expect(profiles.find((row) => row.id === USER)!.balance).toBe(balanceBefore);
  });

  it("menolak PIN salah hingga terkunci dan menjawab NOT_FOUND untuk akun lain atau ID bukan UUID", async () => {
    const { planId } = await setupDisrupted(false);

    await expect(refundPlan(OTHER_USER, planId, { pin: PIN })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(refundPlan(USER, "bukan-uuid", { pin: PIN })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(refundPlan(USER, UNKNOWN_PLAN, { pin: PIN })).rejects.toMatchObject({ code: "NOT_FOUND" });

    await expect(refundPlan(USER, planId, { pin: "000000" })).rejects.toMatchObject({ code: "PIN_WRONG" });
    await expect(refundPlan(USER, planId, { pin: "000000" })).rejects.toMatchObject({ code: "PIN_WRONG" });
    await expect(refundPlan(USER, planId, { pin: "000000" })).rejects.toMatchObject({ code: "PIN_LOCKED" });
  });
});
