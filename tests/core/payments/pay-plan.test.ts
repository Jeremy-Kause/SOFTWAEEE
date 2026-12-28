import { planSchema } from "@buywaee/contracts";
import { createPlan, getPlan, payPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { planDb, plans, profiles, resetDb, roomNights, transports } from "../../helpers/plan-db";
import { hotel, inbound, manualPlan, OTHER_USER, outbound, payment, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const train = transports.find((row) => row.id === outbound.refId)!;
const lastTrain = transports.find((row) => row.id === inbound.refId)!;
const nights = roomNights.filter(({ roomId, date }) => {
  const day = date.toISOString().slice(0, 10);
  return roomId === hotel.refId && day >= hotel.checkIn && day < hotel.checkOut;
});
const stock = () => [train.seatsLeft, lastTrain.seatsLeft, ...nights.map((night) => night.roomsLeft)];

let planId: string;
const pay = (change: Partial<typeof payment> = {}, userId = USER) => payPlan(userId, planId, { ...payment, ...change });
const refusal = (change?: Partial<typeof payment>, userId?: string) =>
  pay(change, userId).then(
    () => "berhasil",
    ({ code, message, details }) => ({ code, message, details }),
  );

beforeEach(async () => {
  resetDb();
  planId = (await createPlan(USER, manualPlan)).id;
});

// Dipakai semua penolakan: tidak ada yang berubah selain hitungan PIN
async function expectUnpaid(before: number[], balance = 10_000_000) {
  expect(await getPlan(USER, planId)).toMatchObject({ status: "DRAFT", passengers: [], history: [{ actor: "USER" }] });
  expect(plans[0].items.map((item) => item.bookingCode)).toEqual([null, null, null, null]);
  expect(plans[0].payments).toEqual([]);
  expect(profiles[0].balance).toBe(balance);
  expect(stock()).toEqual(before);
}

describe("payPlan", () => {
  it("mengaktifkan rencana beserta penumpang, kode pesanan, dan riwayat", async () => {
    const plan = await pay();

    expect(planSchema.parse(plan)).toEqual(plan);
    expect(plan).toMatchObject({ status: "ACTIVE", total: 4_700_000, passengers: payment.passengers });
    expect(plan.history.at(-1)).toMatchObject({ actor: "USER", message: "Bundle disetujui dan dibayar" });
    const codes = plan.items.map((item) => item.bookingCode);
    for (const code of codes) expect(code).toMatch(/^TW[A-Z2-9]{4}$/);
    expect(new Set(codes).size).toBe(4);
    expect(await getPlan(USER, planId)).toEqual(plan);
  });

  it("memotong saldo dan mengurangi kursi serta kamar di setiap malam", async () => {
    const [out, back, ...rooms] = stock();

    await pay();

    expect(profiles[0].balance).toBe(5_300_000);
    expect(plans[0].payments).toEqual([{ type: "PAYMENT", amount: 4_700_000 }]);
    expect(rooms).toHaveLength(2);
    expect(stock()).toEqual([out - 4, back - 4, rooms[0] - 1, rooms[1] - 1]);
  });

  it("hanya membayar sekali kalau tombol diklik dua kali", async () => {
    const results = await Promise.allSettled([pay(), pay()]);

    expect(results.map(({ status }) => status)).toEqual(["fulfilled", "rejected"]);
    expect(results[1]).toMatchObject({ reason: { code: "INVALID_STATUS" } });
    expect(profiles[0].balance).toBe(5_300_000);
    expect(plans[0].payments).toHaveLength(1);
  });

  it("menolak PIN salah dan tetap menghitungnya", async () => {
    const before = stock();

    expect(await refusal({ pin: "000000" })).toMatchObject({ code: "PIN_WRONG", details: { attemptsLeft: 2 } });
    await expectUnpaid(before);
    expect(profiles[0].pinAttempts).toBe(1);
  });

  it("menolak PIN benar selama terkunci", async () => {
    const before = stock();
    for (let i = 0; i < 3; i++) await refusal({ pin: "000000" });

    expect(await refusal()).toMatchObject({ code: "PIN_LOCKED" });
    await expectUnpaid(before);
  });

  it("menolak total yang berbeda dari yang dilihat pengguna", async () => {
    const before = stock();

    expect(await refusal({ expectedTotal: 4_699_999 })).toMatchObject({ code: "PRICE_CHANGED" });
    await expectUnpaid(before);
  });

  it("memperbarui harga rencana saat harga katalog berubah, supaya pengguna bisa menyetujui total baru", async () => {
    const before = stock();
    train.price = 400_000;

    expect(await refusal()).toMatchObject({ code: "PRICE_CHANGED" });
    await expectUnpaid(before);
    expect((await getPlan(USER, planId)).total).toBe(4_900_000);

    expect((await pay({ expectedTotal: 4_900_000 })).status).toBe("ACTIVE");
    expect(profiles[0].balance).toBe(5_100_000);
  });

  it("menyebut kekurangan saldo dan membatalkan semua langkah", async () => {
    const before = stock();
    profiles[0].balance = 3_900_000;

    const error = await refusal();

    expect(error).toMatchObject({ code: "INSUFFICIENT_BALANCE", details: { shortage: 800_000 } });
    expect(error).toMatchObject({ message: expect.stringContaining("Rp800.000") });
    await expectUnpaid(before, 3_900_000);
  });

  it("menerima saldo dan kursi yang tepat habis", async () => {
    profiles[0].balance = 4_700_000;
    train.seatsLeft = 4;

    await pay();

    expect([profiles[0].balance, train.seatsLeft]).toEqual([0, 0]);
  });

  it.each([
    ["kursi pulang", () => (lastTrain.seatsLeft = 3)],
    ["kamar di malam kedua", () => (nights[1].roomsLeft = 0)],
  ])("membatalkan semua langkah kalau %s habis", async (_case, sellOut) => {
    sellOut();
    const before = stock();

    expect(await refusal()).toMatchObject({ code: "NOT_AVAILABLE" });
    await expectUnpaid(before);
  });

  it("tidak menjual kursi yang sedang ditahan pilihan perbaikan", async () => {
    train.seatsLeft = 7;
    planDb.repairChange.findMany.mockResolvedValueOnce([
      {
        transportId: outbound.refId,
        option: { disruptionId: "d1", expiresAt: new Date(Date.now() + 60_000) },
        planItem: { quantity: 4 },
      },
    ]);

    expect(await refusal()).toMatchObject({ code: "NOT_AVAILABLE" });
  });

  it.each([
    ["jumlahnya kurang", payment.passengers.slice(1)],
    ["usia anak berbeda", payment.passengers.map((person) => (person.age === 5 ? { ...person, age: 2 } : person))],
  ])("menolak penumpang yang %s sebelum memeriksa PIN", async (_case, passengers) => {
    expect(await refusal({ passengers, pin: "000000" })).toMatchObject({ code: "VALIDATION_ERROR" });
    expect(profiles[0].pinAttempts).toBe(0);
  });

  it("menjawab NOT_FOUND untuk rencana milik akun lain", async () => {
    expect(await refusal({}, OTHER_USER)).toMatchObject({ code: "NOT_FOUND" });
  });
});
