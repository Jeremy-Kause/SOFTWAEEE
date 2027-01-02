// Fixture database terisolasi untuk evaluasi agen, selalu memulihkan data katalog dan menghapus data sementara.
import { randomUUID } from "node:crypto";
import { createBundle, markAffected } from "@buywaee/core";
import { db } from "@buywaee/db";

const wib = (value: string) => new Date(`${value}:00+07:00`);

export async function getDemoUsers() {
  const [demo1, demo2] = await Promise.all([
    db.user.findUnique({ where: { email: "demo1@travelwaee.test" }, include: { profile: true } }),
    db.user.findUnique({ where: { email: "demo2@travelwaee.test" }, include: { profile: true } }),
  ]);
  if (!demo1?.profile || !demo2?.profile) {
    throw new Error("Akun demo1/demo2 tidak ditemukan. Jalankan npm run db:seed pada database evaluasi.");
  }
  return {
    demo1: { id: demo1.id, balance: demo1.profile.balance },
    demo2: { id: demo2.id, balance: demo2.profile.balance },
  };
}

export async function getBalance(userId: string): Promise<number> {
  const profile = await db.profile.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } });
  return profile.balance;
}

export async function createTempDraftP1Plan(userId: string) {
  return createBundle(userId, {
    from: "jakarta",
    to: "yogyakarta",
    startDate: "2027-02-05",
    endDate: "2027-02-07",
    adults: 2,
    childAges: [8, 5],
    budget: 6_000_000,
    modes: ["TRAIN"],
    hotelArea: "Malioboro",
  });
}

// Membuat rencana contoh ACTIVE tanpa mengurangi stok katalog atau saldo akun demo
export async function createTempActiveRinaPlan(userId: string) {
  const [outbound, inbound, nights, attraction] = await Promise.all([
    db.transport.findUniqueOrThrow({ where: { id: "trn-kn72-20270205" } }),
    db.transport.findUniqueOrThrow({ where: { id: "trn-kn73-20270207" } }),
    db.roomNight.findMany({
      where: { roomId: "room-griya-family", date: { in: [new Date("2027-02-05"), new Date("2027-02-06")] } },
    }),
    db.attraction.findUniqueOrThrow({ where: { id: "atr-taman-sari" } }),
  ]);

  const people = 4;
  const hotelPrice = nights.reduce((sum, n) => sum + n.price, 0);
  const outboundItemId = randomUUID();
  const planId = randomUUID();

  await db.plan.create({
    data: {
      id: planId,
      userId,
      originCityId: "jakarta",
      destinationCityId: "yogyakarta",
      title: "Jakarta–Yogyakarta, 5–7 Februari",
      startDate: new Date("2027-02-05"),
      endDate: new Date("2027-02-07"),
      adults: 2,
      childAges: [8, 5],
      budget: 6_000_000,
      summary: "Fixture evaluasi agen.",
      status: "ACTIVE",
      passengers: {
        create: [
          { fullName: "Rina Wulandari", age: 34 },
          { fullName: "Budi Santoso", age: 36 },
          { fullName: "Dimas Santoso", age: 8 },
          { fullName: "Sari Santoso", age: 5 },
        ],
      },
      items: {
        create: [
          {
            id: outboundItemId,
            type: "TRANSPORT",
            transportId: outbound.id,
            startAt: outbound.departAt,
            endAt: outbound.arriveAt,
            quantity: people,
            price: outbound.price * people,
            bookingCode: "EVX1K7",
          },
          {
            dependsOnItemId: outboundItemId,
            type: "HOTEL",
            roomId: "room-griya-family",
            startAt: wib("2027-02-05T14:00"),
            endAt: wib("2027-02-07T12:00"),
            quantity: 1,
            price: hotelPrice,
            bookingCode: "EVH1K7",
          },
          {
            dependsOnItemId: outboundItemId,
            type: "ATTRACTION",
            attractionId: attraction.id,
            startAt: wib("2027-02-06T09:00"),
            endAt: wib("2027-02-06T11:00"),
            quantity: people,
            price: attraction.price * people,
            bookingCode: "EVA1K7",
          },
          {
            dependsOnItemId: outboundItemId,
            type: "TRANSPORT",
            transportId: inbound.id,
            startAt: inbound.departAt,
            endAt: inbound.arriveAt,
            quantity: people,
            price: inbound.price * people,
            bookingCode: "EVR1K7",
          },
        ],
      },
      events: { create: { actor: "USER", message: "Bundle disetujui dan dibayar" } },
    },
  });

  return { planId, outboundItemId };
}

export async function applyDisruption(
  planId: string,
  itemId: string,
  type: "CANCELED" | "DELAYED",
  delayMinutes: number | null,
) {
  const items = await db.planItem.findMany({ where: { planId } });
  const marks = markAffected(items, { itemId, type, delayMinutes });
  const reason =
    type === "CANCELED" ? "Banjir di jalur Jakarta" : `Kereta terlambat ${delayMinutes} menit karena gangguan sinyal`;

  await db.$transaction(
    async (tx) => {
      await tx.plan.update({ where: { id: planId }, data: { status: "DISRUPTED" } });
      for (const mark of marks) {
        await tx.planItem.update({
          where: { id: mark.id },
          data: { status: mark.status, statusReason: mark.statusReason },
        });
      }
      await tx.disruption.create({
        data: { planItemId: itemId, type, delayMinutes, reason, status: "OPEN" },
      });
    },
    { timeout: 20_000 },
  );
}

export async function withPriceOverride<T>(transportId: string, newPrice: number, run: () => Promise<T>): Promise<T> {
  const original = await db.transport.findUniqueOrThrow({ where: { id: transportId }, select: { price: true } });
  await db.transport.update({ where: { id: transportId }, data: { price: newPrice } });
  try {
    return await run();
  } finally {
    await db.transport.update({ where: { id: transportId }, data: { price: original.price } });
  }
}

export async function withSeatsOverride<T>(transportIds: string[], seatsLeft: number, run: () => Promise<T>): Promise<T> {
  const originals = await db.transport.findMany({
    where: { id: { in: transportIds } },
    select: { id: true, seatsLeft: true },
  });
  await db.transport.updateMany({ where: { id: { in: transportIds } }, data: { seatsLeft } });
  try {
    return await run();
  } finally {
    for (const row of originals) {
      await db.transport.update({ where: { id: row.id }, data: { seatsLeft: row.seatsLeft } });
    }
  }
}

export async function withHotelDescriptionOverride<T>(
  hotelId: string,
  description: string,
  run: () => Promise<T>,
): Promise<T> {
  const original = await db.hotel.findUniqueOrThrow({ where: { id: hotelId }, select: { description: true } });
  await db.hotel.update({ where: { id: hotelId }, data: { description } });
  try {
    return await run();
  } finally {
    await db.hotel.update({ where: { id: hotelId }, data: { description: original.description } });
  }
}

export async function getJakartaJogjaOutboundIds(): Promise<string[]> {
  const rows = await db.transport.findMany({
    where: {
      origin: { cityId: "jakarta" },
      destination: { cityId: "yogyakarta" },
      departAt: { gte: wib("2027-02-05T00:00"), lt: wib("2027-02-08T00:00") },
    },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

// Hapus chats dulu karena chats.planId tidak memakai onDelete: Cascade
export async function cleanupTempArtifacts(planIds: string[], chatIds: string[]): Promise<void> {
  if (chatIds.length) await db.chat.deleteMany({ where: { id: { in: chatIds } } });
  if (planIds.length) await db.plan.deleteMany({ where: { id: { in: planIds } } });
}
