// Uji approveRepair (Docs/ERD.md, aturan 8): terapkan sekaligus, kedaluwarsa, kursi habis, persetujuan ganda, rollback, dan PIN.
import { approveRepair, createPlan, createRepairs, disruptPlan, payPlan } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { planDb, plans, profiles, repairOptions, resetDb, transports } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, PIN, UNKNOWN_PLAN, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

async function setupDisrupted(
  type: "CANCELED" | "DELAYED" = "CANCELED",
  delayMinutes: number | null = null,
  userId = USER,
) {
  const draft = await createPlan(userId, manualPlan);
  const active = await payPlan(userId, draft.id, payment);
  const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
  const inbound = active.items.find((item) => item.type === "TRANSPORT" && item.id !== outbound.id)!;
  const disrupted = await disruptPlan(userId, { itemId: outbound.id, type, delayMinutes });
  const options = await createRepairs(userId, disrupted.id);
  return { planId: disrupted.id, outbound, inbound, options };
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

describe("approveRepair", () => {
  it("menerapkan pilihan CHEAPEST (bus): ganti pergi, arahkan ulang ketergantungan, kembalikan selisih, dan biarkan pulang aman", async () => {
    const busBefore = transports.find((row) => row.id === "trn-sl72-20270205")!.seatsLeft;
    const { planId, outbound, inbound, options } = await setupDisrupted("CANCELED");
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;
    const cheapest = options.find((option) => option.label === "CHEAPEST")!;

    const updated = await approveRepair(USER, cheapest.id, { pin: PIN });
    const replacement = updated.items.find((item) => item.type === "TRANSPORT" && item.mode === "BUS")!;

    expect(updated).toMatchObject({ id: planId, status: "ACTIVE", disruption: null, repairOptions: [], total: 4_500_000 });
    expect(updated.items.find((item) => item.id === outbound.id)?.status).toBe("REPLACED");
    expect(replacement).toMatchObject({ status: "ACTIVE", quantity: 4, price: 1_200_000 });
    expect(replacement.bookingCode).toBeTruthy();

    for (const dependent of updated.items.filter((item) => item.id !== outbound.id && item.id !== replacement.id)) {
      expect(dependent.status).toBe("ACTIVE");
      expect(dependent.statusReason).toBeNull();
      expect(dependent.dependsOnItemId).toBe(replacement.id);
    }
    expect(updated.items.find((item) => item.id === inbound.id)).toMatchObject({
      bookingCode: inbound.bookingCode,
      startAt: inbound.startAt,
      price: inbound.price,
    });

    expect(transports.find((row) => row.id === "trn-sl72-20270205")!.seatsLeft).toBe(busBefore - 4);
    expect(profiles.find((row) => row.id === USER)!.balance).toBe(balanceBefore + 200_000);
    expect(plans[0].payments).toContainEqual({ type: "REFUND", amount: 200_000, repairOptionId: cheapest.id });
    expect(repairOptions.find((row) => row.id === cheapest.id)?.status).toBe("APPROVED");
    expect(repairOptions.filter((row) => row.id !== cheapest.id).every((row) => row.status === "REJECTED")).toBe(true);
    expect(updated.history.at(-1)?.actor).toBe("USER");
  });

  it("menerapkan pilihan COMFORTABLE: memindahkan kereta, hotel (+changeFee), wisata, dan memotong saldo", async () => {
    const { options } = await setupDisrupted("CANCELED");
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;
    const comfortable = options.find((option) => option.label === "COMFORTABLE")!;

    const updated = await approveRepair(USER, comfortable.id, { pin: PIN });

    expect(updated).toMatchObject({ status: "ACTIVE", total: 4_950_000 });
    expect(updated.items.find((item) => item.type === "HOTEL")).toMatchObject({
      status: "ACTIVE",
      price: 1_750_000,
      startAt: "2027-02-06T14:00:00+07:00",
    });
    expect(updated.items.find((item) => item.type === "ATTRACTION")).toMatchObject({
      status: "ACTIVE",
      startAt: "2027-02-07T09:00:00+07:00",
    });
    expect(profiles.find((row) => row.id === USER)!.balance).toBe(balanceBefore - 250_000);
    expect(plans[0].payments).toContainEqual({ type: "PAYMENT", amount: 250_000, repairOptionId: comfortable.id });
  });

  it("menerapkan pilihan KEEP: menggeser jam kereta terlambat tanpa membuat pembayaran baru", async () => {
    const { outbound, options } = await setupDisrupted("DELAYED", 240);
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;
    const keep = options.find((option) => option.label === "KEEP")!;

    const updated = await approveRepair(USER, keep.id, { pin: PIN });

    expect(updated).toMatchObject({ status: "ACTIVE", total: 4_700_000, disruption: null });
    expect(updated.items.find((item) => item.id === outbound.id)).toMatchObject({
      status: "ACTIVE",
      startAt: "2027-02-05T12:00:00+07:00",
      endAt: "2027-02-05T19:00:00+07:00",
    });
    expect(profiles.find((row) => row.id === USER)!.balance).toBe(balanceBefore);
    expect(plans[0].payments).toHaveLength(1);
  });

  it("menolak OPTION_EXPIRED setelah 15 menit tanpa mengubah rencana atau hitungan PIN", async () => {
    const { options } = await setupDisrupted("CANCELED");
    const cheapest = options[0];
    vi.advanceTimersByTime(15 * 60 * 1000 + 1);

    await expect(approveRepair(USER, cheapest.id, { pin: "000000" })).rejects.toMatchObject({ code: "OPTION_EXPIRED" });
    expect(plans[0].status).toBe("DISRUPTED");
    expect(repairOptions.find((row) => row.id === cheapest.id)?.status).toBe("PROPOSED");
    expect(profiles.find((row) => row.id === USER)?.pinAttempts).toBe(0);
  });

  it("menolak NOT_AVAILABLE saat kursi pengganti habis atau ditahan gangguan akun lain", async () => {
    const { options } = await setupDisrupted("CANCELED");
    const busOption = options.find((option) => option.label === "CHEAPEST")!;
    const bus = transports.find((row) => row.id === "trn-sl72-20270205")!;

    bus.seatsLeft = 3;
    await expect(approveRepair(USER, busOption.id, { pin: PIN })).rejects.toMatchObject({ code: "NOT_AVAILABLE" });
    expect(plans[0].status).toBe("DISRUPTED");
    expect(repairOptions.find((row) => row.id === busOption.id)?.status).toBe("PROPOSED");

    // Kursi cukup secara fisik saat kedua akun menyusun opsi, lalu turun sehingga ditahan akun lain
    bus.seatsLeft = 10;
    await setupDisrupted("CANCELED", null, OTHER_USER);
    bus.seatsLeft = 6;
    await expect(approveRepair(USER, busOption.id, { pin: PIN })).rejects.toMatchObject({ code: "NOT_AVAILABLE" });
    expect(bus.seatsLeft).toBe(6);
  });

  it("menolak persetujuan ganda secara berurutan maupun bersamaan", async () => {
    const busBefore = transports.find((row) => row.id === "trn-sl72-20270205")!.seatsLeft;
    const { options } = await setupDisrupted("CANCELED");
    const balanceBefore = profiles.find((row) => row.id === USER)!.balance;
    const cheapest = options.find((option) => option.label === "CHEAPEST")!;

    const results = await Promise.allSettled([
      approveRepair(USER, cheapest.id, { pin: PIN }),
      approveRepair(USER, cheapest.id, { pin: PIN }),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toMatchObject([
      { reason: { code: "INVALID_STATUS" } },
    ]);
    await expect(approveRepair(USER, cheapest.id, { pin: PIN })).rejects.toMatchObject({ code: "INVALID_STATUS" });
    expect(transports.find((row) => row.id === "trn-sl72-20270205")!.seatsLeft).toBe(busBefore - 4);
    expect(profiles.find((row) => row.id === USER)!.balance).toBe(balanceBefore + 200_000);
  });

  it("membatalkan seluruh transaksi saat saldo kurang atau gagal di tengah jalan", async () => {
    const { options } = await setupDisrupted("CANCELED");
    const comfortable = options.find((option) => option.label === "COMFORTABLE")!;
    const trainBefore = transports.find((row) => row.id === "trn-kn72-20270206")!.seatsLeft;
    const userProfile = profiles.find((row) => row.id === USER)!;
    userProfile.balance = 100_000;

    await expect(approveRepair(USER, comfortable.id, { pin: PIN })).rejects.toMatchObject({
      code: "INSUFFICIENT_BALANCE",
    });
    expect(plans[0].status).toBe("DISRUPTED");
    expect(plans[0].items).toHaveLength(4);
    expect(plans[0].payments).toHaveLength(1);
    expect(repairOptions.find((row) => row.id === comfortable.id)?.status).toBe("PROPOSED");
    expect(transports.find((row) => row.id === "trn-kn72-20270206")!.seatsLeft).toBe(trainBefore);
    expect(userProfile.balance).toBe(100_000);

    // Gagal tak terduga saat langkah terakhir (plan.update) juga membatalkan seluruh perubahan
    userProfile.balance = 10_000_000;
    planDb.plan.update.mockRejectedValueOnce(new Error("koneksi putus"));
    await expect(approveRepair(USER, comfortable.id, { pin: PIN })).rejects.toThrow("koneksi putus");
    expect(plans[0].status).toBe("DISRUPTED");
    expect(plans[0].items).toHaveLength(4);
    expect(plans[0].payments).toHaveLength(1);
    expect(repairOptions.find((row) => row.id === comfortable.id)?.status).toBe("PROPOSED");
    expect(transports.find((row) => row.id === "trn-kn72-20270206")!.seatsLeft).toBe(trainBefore);
    expect(userProfile.balance).toBe(10_000_000);
  });

  it("menolak PIN salah hingga terkunci dan menjawab NOT_FOUND untuk akun lain atau ID bukan UUID", async () => {
    const { options } = await setupDisrupted("CANCELED");
    const cheapest = options[0];

    await expect(approveRepair(OTHER_USER, cheapest.id, { pin: PIN })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(approveRepair(USER, "bukan-uuid", { pin: PIN })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(approveRepair(USER, UNKNOWN_PLAN, { pin: PIN })).rejects.toMatchObject({ code: "NOT_FOUND" });

    await expect(approveRepair(USER, cheapest.id, { pin: "000000" })).rejects.toMatchObject({ code: "PIN_WRONG" });
    await expect(approveRepair(USER, cheapest.id, { pin: "000000" })).rejects.toMatchObject({ code: "PIN_WRONG" });
    await expect(approveRepair(USER, cheapest.id, { pin: "000000" })).rejects.toMatchObject({ code: "PIN_LOCKED" });
    expect(plans[0].status).toBe("DISRUPTED");
  });
});
