// Isi database kosong dengan katalog sintetis dan akun demo. Jalankan: npm run db:seed
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { db } from "../src";
import { generateCatalog } from "./generate";

// Kredensial akun demo memang untuk dibagikan ke juri (SPEC.md bagian 5), bukan rahasia.
const PASSWORD = "demo12345";
const PIN = "123456";
const BALANCE = 10_000_000; // sisa setelah rencana contoh dibayar
const CHILD_AGES = [8, 5];

const FAMILIES = [
  ["Rina Wulandari", "Budi Santoso", "Dimas Santoso", "Sari Santoso"],
  ["Maya Puspita", "Andi Wibowo", "Raka Wibowo", "Nisa Wibowo"],
  ["Dewi Lestari", "Hendra Gunawan", "Bagas Gunawan", "Citra Gunawan"],
  ["Sinta Pramesti", "Yoga Saputra", "Arif Saputra", "Laras Saputra"],
];

// Rencana contoh: keluarga Rina di ERD.md, total Rp4.700.000
const OUTBOUND = "trn-kn72-20270205";
const INBOUND = "trn-kn73-20270207";
const ROOM = "room-griya-family";
const ATTRACTION = "atr-taman-sari";
const NIGHTS = [new Date("2027-02-05"), new Date("2027-02-06")];
const wib = (value: string) => new Date(`${value}:00+07:00`);

async function main() {
  if (await db.city.count()) {
    throw new Error("Database sudah berisi data, seed tidak menimpanya. Seed hanya untuk database kosong.");
  }

  const catalog = generateCatalog();
  const accounts = await Promise.all(
    FAMILIES.map(async (family, i) => ({
      id: randomUUID(),
      email: `demo${i + 1}@travelwaee.test`,
      family,
      passwordHash: await hashPassword(PASSWORD),
      pinHash: await hashPassword(PIN),
    })),
  );

  await db.$transaction(
    async (tx) => {
      await tx.city.createMany({ data: catalog.cities });
      await tx.station.createMany({ data: catalog.stations });
      await tx.transport.createMany({ data: catalog.transports });
      await tx.hotel.createMany({ data: catalog.hotels });
      await tx.room.createMany({ data: catalog.rooms });
      await tx.roomNight.createMany({ data: catalog.roomNights });
      await tx.attraction.createMany({ data: catalog.attractions });

      const outbound = await tx.transport.findUniqueOrThrow({ where: { id: OUTBOUND } });
      const inbound = await tx.transport.findUniqueOrThrow({ where: { id: INBOUND } });
      const nights = await tx.roomNight.findMany({ where: { roomId: ROOM, date: { in: NIGHTS } } });
      const attraction = await tx.attraction.findUniqueOrThrow({ where: { id: ATTRACTION } });
      const hotelPrice = nights.reduce((sum, night) => sum + night.price, 0);

      for (const [index, account] of accounts.entries()) {
        const [fullName] = account.family;
        const ages = [34, 36, ...CHILD_AGES];
        const people = ages.length;
        const outboundId = randomUUID();
        const code = (letter: string) => `TW${letter}${index + 1}K7`;
        const items = [
          {
            id: outboundId,
            type: "TRANSPORT" as const,
            transportId: outbound.id,
            startAt: outbound.departAt,
            endAt: outbound.arriveAt,
            quantity: people,
            price: outbound.price * people,
            bookingCode: code("X"),
          },
          {
            dependsOnItemId: outboundId,
            type: "HOTEL" as const,
            roomId: ROOM,
            startAt: wib("2027-02-05T14:00"),
            endAt: wib("2027-02-07T12:00"),
            quantity: 1,
            price: hotelPrice,
            bookingCode: code("H"),
          },
          {
            dependsOnItemId: outboundId,
            type: "ATTRACTION" as const,
            attractionId: attraction.id,
            startAt: wib("2027-02-06T09:00"),
            endAt: wib("2027-02-06T11:00"),
            quantity: people,
            price: attraction.price * people,
            bookingCode: code("A"),
          },
          {
            dependsOnItemId: outboundId,
            type: "TRANSPORT" as const,
            transportId: inbound.id,
            startAt: inbound.departAt,
            endAt: inbound.arriveAt,
            quantity: people,
            price: inbound.price * people,
            bookingCode: code("R"),
          },
        ];
        const total = items.reduce((sum, item) => sum + item.price, 0);

        await tx.user.create({
          data: {
            id: account.id,
            name: fullName,
            email: account.email,
            emailVerified: true,
            accounts: {
              create: { accountId: account.id, providerId: "credential", password: account.passwordHash },
            },
            profile: { create: { fullName, balance: BALANCE, pinHash: account.pinHash } },
          },
        });
        await tx.plan.create({
          data: {
            userId: account.id,
            originCityId: "jakarta",
            destinationCityId: "yogyakarta",
            title: "Jakarta–Yogyakarta, 5–7 Februari",
            startDate: NIGHTS[0],
            endDate: new Date("2027-02-07"),
            adults: people - CHILD_AGES.length,
            childAges: CHILD_AGES,
            budget: 6_000_000,
            summary: "Kereta pagi dipilih supaya anak tidak tiba terlalu malam.",
            status: "ACTIVE",
            passengers: { create: account.family.map((name, i) => ({ fullName: name, age: ages[i] })) },
            items: { create: items },
            payments: { create: { type: "PAYMENT", amount: total } },
            events: { create: { actor: "USER", message: "Bundle disetujui dan dibayar" } },
          },
        });

        await tx.transport.updateMany({
          where: { id: { in: [OUTBOUND, INBOUND] } },
          data: { seatsLeft: { decrement: people } },
        });
        await tx.roomNight.updateMany({
          where: { roomId: ROOM, date: { in: NIGHTS } },
          data: { roomsLeft: { decrement: 1 } },
        });
      }
    },
    { timeout: 120_000 }, // ribuan baris; ke Neon bisa lambat
  );

  console.log(`Seed selesai: ${catalog.transports.length} keberangkatan, ${accounts.length} akun demo`);
  console.log(accounts.map((a) => a.email).join(", "), `— password ${PASSWORD}, PIN ${PIN}`);
}

await main();
await db.$disconnect();
