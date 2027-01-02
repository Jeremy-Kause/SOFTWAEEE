// Uji simulasi gangguan (disruptPlan): pembatalan, keterlambatan, validasi, zona waktu, dan isolasi akun.
import { createBundle, createPlan, disruptPlan, payPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { planDb, plans, resetDb } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, PIN, UNKNOWN_PLAN, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

async function createActivePlan(userId = USER) {
  const draft = await createPlan(userId, manualPlan);
  return payPlan(userId, draft.id, payment);
}

beforeEach(() => {
  resetDb();
  vi.clearAllMocks();
});

describe("disruptPlan", () => {
  it("menandai rencana DISRUPTED dan pesanan terdampak saat transportasi pergi dibatalkan", async () => {
    const active = await createActivePlan();
    const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;

    const disrupted = await disruptPlan(USER, { itemId: outbound.id, type: "CANCELED", delayMinutes: null });

    expect(disrupted.status).toBe("DISRUPTED");
    expect(disrupted.disruption).toMatchObject({ itemId: outbound.id, type: "CANCELED", delayMinutes: null });
    expect(disrupted.items.find((item) => item.id === outbound.id)?.status).toBe("DISRUPTED");
    expect(disrupted.items.filter((item) => item.type === "HOTEL" || item.type === "ATTRACTION").every((item) => item.status === "AFFECTED" && Boolean(item.statusReason))).toBe(true);
    expect(disrupted.items.find((item) => item.type === "TRANSPORT" && item.id !== outbound.id)?.status).toBe("ACTIVE");
    expect(disrupted.history.at(-1)?.actor).toBe("SYSTEM");
  });

  it("hanya menandai hotel saat kereta terlambat 240 menit", async () => {
    const active = await createActivePlan();
    const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;

    const disrupted = await disruptPlan(USER, { itemId: outbound.id, type: "DELAYED", delayMinutes: 240 });

    expect(disrupted.status).toBe("DISRUPTED");
    expect(disrupted.disruption).toMatchObject({ itemId: outbound.id, type: "DELAYED", delayMinutes: 240 });
    expect(disrupted.items.find((item) => item.type === "HOTEL")?.status).toBe("AFFECTED");
    expect(disrupted.items.find((item) => item.type === "ATTRACTION")?.status).toBe("ACTIVE");
    expect(disrupted.items.find((item) => item.type === "TRANSPORT" && item.id !== outbound.id)?.status).toBe("ACTIVE");
  });

  it("tidak menandai pesanan lain saat kereta terlambat 30 menit", async () => {
    const active = await createActivePlan();
    const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;

    const disrupted = await disruptPlan(USER, { itemId: outbound.id, type: "DELAYED", delayMinutes: 30 });

    expect(disrupted.status).toBe("DISRUPTED");
    expect(disrupted.items.filter((item) => item.status === "AFFECTED")).toEqual([]);
  });

  it("menolak DELAYED tanpa delayMinutes", async () => {
    const active = await createActivePlan();
    const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;

    await expect(disruptPlan(USER, { itemId: outbound.id, type: "DELAYED", delayMinutes: null })).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    expect(plans[0].status).toBe("ACTIVE");
  });

  it("menolak pesanan selain transportasi", async () => {
    const active = await createActivePlan();
    const hotel = active.items.find((item) => item.type === "HOTEL")!;

    await expect(disruptPlan(USER, { itemId: hotel.id, type: "CANCELED" })).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });

  it("menolak rencana DRAFT dan rencana yang sudah DISRUPTED", async () => {
    const draft = await createPlan(USER, manualPlan);
    const draftOutbound = draft.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
    await expect(disruptPlan(USER, { itemId: draftOutbound.id, type: "CANCELED" })).rejects.toMatchObject({
      code: "INVALID_STATUS",
    });

    const active = await payPlan(USER, draft.id, payment);
    const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
    await disruptPlan(USER, { itemId: outbound.id, type: "CANCELED" });
    await expect(disruptPlan(USER, { itemId: outbound.id, type: "CANCELED" })).rejects.toMatchObject({
      code: "INVALID_STATUS",
    });
  });

  it("menjawab NOT_FOUND untuk item milik akun lain dan ID bukan UUID", async () => {
    const active = await createActivePlan(USER);
    const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;

    await expect(disruptPlan(OTHER_USER, { itemId: outbound.id, type: "CANCELED" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(disruptPlan(USER, { itemId: "bukan-uuid", type: "CANCELED" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(disruptPlan(USER, { itemId: UNKNOWN_PLAN, type: "CANCELED" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("memakai zona waktu WITA pada statusReason saat tujuan di Denpasar", async () => {
    const draft = await createBundle(USER, {
      from: "jakarta",
      to: "denpasar",
      startDate: "2027-02-05",
      endDate: "2027-02-07",
      adults: 2,
      childAges: [],
      budget: 10_000_000,
    });
    const active = await payPlan(USER, draft.id, {
      expectedTotal: draft.total,
      pin: PIN,
      passengers: [
        { fullName: "Rina Wulandari", age: 34 },
        { fullName: "Budi Santoso", age: 36 },
      ],
    });
    const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
    const arriveMs = Date.parse(outbound.endAt);
    const targetMs = Date.parse("2027-02-05T19:00:00+08:00");
    // Penerbangan termurah bisa sudah tiba malam; pastikan keterlambatan tetap positif
    const delayMinutes = targetMs > arriveMs ? Math.round((targetMs - arriveMs) / 60_000) : 60;

    const disrupted = await disruptPlan(USER, { itemId: outbound.id, type: "DELAYED", delayMinutes });

    expect(disrupted.items.find((item) => item.id === outbound.id)?.statusReason).toContain("WITA");
    expect(disrupted.items.find((item) => item.type === "HOTEL")?.status).toBe("AFFECTED");
    expect(planDb.plan.updateMany).toHaveBeenCalled();
  });
});
