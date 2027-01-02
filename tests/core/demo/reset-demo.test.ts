// Uji resetDemo: pengulangan idempoten, pemulihan stok hanya rencana berbayar, dan isolasi akun lain.
import { createPlan, disruptPlan, getPlan, payPlan, resetDemo } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chats, plans, profiles, resetDb, roomNights, transports } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const OUTBOUND_ID = "trn-kn72-20270205";
const INBOUND_ID = "trn-kn73-20270207";
const NIGHT_DATES = [Date.parse("2027-02-05"), Date.parse("2027-02-06")];

const stockSnapshot = () => ({
  outbound: transports.find((row) => row.id === OUTBOUND_ID)!.seatsLeft,
  inbound: transports.find((row) => row.id === INBOUND_ID)!.seatsLeft,
  nights: roomNights
    .filter((row) => row.roomId === "room-griya-family" && NIGHT_DATES.includes(row.date.getTime()))
    .map((row) => row.roomsLeft),
});

beforeEach(() => {
  resetDb();
  vi.clearAllMocks();
});

describe("resetDemo", () => {
  it("menjaga stok dan saldo awal tetap sama walau diulang berkali-kali", async () => {
    const first = await resetDemo(USER);
    const baselineStock = stockSnapshot();

    const second = await resetDemo(USER);
    const third = await resetDemo(USER);

    expect(third.planId).not.toBe(second.planId);
    expect(second.planId).not.toBe(first.planId);
    expect(stockSnapshot()).toEqual(baselineStock);
    expect(profiles.find((row) => row.id === USER)?.balance).toBe(10_000_000);
    expect(plans.filter((row) => row.userId === USER)).toHaveLength(1);

    const sample = await getPlan(USER, third.planId);
    expect(sample).toMatchObject({ status: "ACTIVE", total: 4_700_000 });
    expect(sample.passengers).toHaveLength(4);
    expect(sample.items.every((item) => Boolean(item.bookingCode))).toBe(true);
  });

  it("menghapus rencana dan chat akun ini, mengembalikan stok rencana berbayar saja, dan membuka kunci PIN", async () => {
    const initialStock = stockSnapshot();

    // Buat 1 rencana aktif (mengurangi stok) lalu ganggu, dan 1 rencana DRAFT (tidak mengurangi stok)
    const paid = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);
    await disruptPlan(USER, {
      itemId: paid.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!.id,
      type: "CANCELED",
    });
    await createPlan(USER, manualPlan);
    chats.push({ id: "chat-user", userId: USER, planId: paid.id });

    const userProfile = profiles.find((row) => row.id === USER)!;
    userProfile.pinAttempts = 3;
    userProfile.pinLockedUntil = new Date(Date.now() + 60_000);

    const { planId } = await resetDemo(USER);

    expect(chats.filter((row) => row.userId === USER)).toHaveLength(0);
    expect(plans.filter((row) => row.userId === USER)).toHaveLength(1);
    expect(plans[0].id).toBe(planId);
    expect(userProfile).toMatchObject({ balance: 10_000_000, pinAttempts: 0, pinLockedUntil: null });
    // Rencana contoh baru mengurangi 4 kursi & 1 kamar dari stok awal
    expect(stockSnapshot()).toEqual({
      outbound: initialStock.outbound - 4,
      inbound: initialStock.inbound - 4,
      nights: initialStock.nights.map((n) => n - 1),
    });
  });

  it("tidak menyentuh rencana, chat, saldo, atau status akun lain", async () => {
    const otherPlan = await payPlan(OTHER_USER, (await createPlan(OTHER_USER, manualPlan)).id, payment);
    const otherOutbound = otherPlan.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
    await disruptPlan(OTHER_USER, { itemId: otherOutbound.id, type: "CANCELED" });
    chats.push({ id: "chat-other", userId: OTHER_USER, planId: otherPlan.id });
    const otherBalanceBefore = profiles.find((row) => row.id === OTHER_USER)!.balance;

    await resetDemo(USER);

    expect(profiles.find((row) => row.id === OTHER_USER)!.balance).toBe(otherBalanceBefore);
    expect(chats.some((row) => row.id === "chat-other")).toBe(true);
    expect(await getPlan(OTHER_USER, otherPlan.id)).toMatchObject({ id: otherPlan.id, status: "DISRUPTED" });
  });
});
