// Pembuat rencana contoh aktif untuk akun demo, dipakai bersama oleh seed dan reset demo.
import { randomUUID } from "node:crypto";
import type { db } from "./index";

type Tx = Parameters<Parameters<typeof db.$transaction>[0]>[0];
type Db = typeof db | Tx;

export const DEMO_BALANCE = 10_000_000; // sisa setelah rencana contoh dibayar

export const DEMO_FAMILIES: readonly (readonly string[])[] = [
  ["Rina Wulandari", "Budi Santoso", "Dimas Santoso", "Sari Santoso"],
  ["Maya Puspita", "Andi Wibowo", "Raka Wibowo", "Nisa Wibowo"],
  ["Dewi Lestari", "Hendra Gunawan", "Bagas Gunawan", "Citra Gunawan"],
  ["Sinta Pramesti", "Yoga Saputra", "Arif Saputra", "Laras Saputra"],
];

const CHILD_AGES = [8, 5];
// Rencana contoh: keluarga Rina di ERD.md, total Rp4.700.000
const OUTBOUND = "trn-kn72-20270205";
const INBOUND = "trn-kn73-20270207";
const ROOM = "room-griya-family";
const ATTRACTION = "atr-taman-sari";
const NIGHTS = [new Date("2027-02-05"), new Date("2027-02-06")];
const wib = (value: string) => new Date(`${value}:00+07:00`);

export function sampleFamilyFor(fullName: string): { family: readonly string[]; index: number } {
  const index = DEMO_FAMILIES.findIndex((members) => members[0] === fullName);
  if (index >= 0) return { family: DEMO_FAMILIES[index], index };
  return { family: [fullName, "Pasangan", "Anak 1", "Anak 2"], index: 0 };
}

export async function createSamplePlan(
  tx: Db,
  userId: string,
  family: readonly string[],
  index: number,
): Promise<string> {
  const outbound = await tx.transport.findUniqueOrThrow({ where: { id: OUTBOUND } });
  const inbound = await tx.transport.findUniqueOrThrow({ where: { id: INBOUND } });
  const nights = await tx.roomNight.findMany({ where: { roomId: ROOM, date: { in: NIGHTS } } });
  const attraction = await tx.attraction.findUniqueOrThrow({ where: { id: ATTRACTION } });
  const hotelPrice = nights.reduce((sum, night) => sum + night.price, 0);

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

  const plan = await tx.plan.create({
    data: {
      userId,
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
      passengers: { create: family.map((name, i) => ({ fullName: name, age: ages[i] })) },
      items: { create: items },
      payments: { create: { type: "PAYMENT", amount: total } },
      events: { create: { actor: "USER", message: "Bundle disetujui dan dibayar" } },
    },
    select: { id: true },
  });

  await tx.transport.updateMany({
    where: { id: { in: [OUTBOUND, INBOUND] } },
    data: { seatsLeft: { decrement: people } },
  });
  await tx.roomNight.updateMany({
    where: { roomId: ROOM, date: { in: NIGHTS } },
    data: { roomsLeft: { decrement: 1 } },
  });

  return plan.id;
}
