// Database tiruan di memori untuk rencana, berisi katalog yang sama dengan seed.
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { vi } from "vitest";
import { generateCatalog } from "../../packages/db/scripts/generate";
import { OTHER_USER, PIN, USER } from "./rina";

const catalog = generateCatalog();
const byId = <T extends { id: string }>(rows: T[]) => new Map(rows.map((row) => [row.id, row]));
const cities = byId(catalog.cities);
const withCity = <T extends { cityId: string }>(rows: T[]) => rows.map((row) => ({ ...row, city: cities.get(row.cityId)! }));
const hotels = byId(withCity(catalog.hotels as { id: string; cityId: string; name: string }[]));
const rooms = byId(catalog.rooms as { id: string; hotelId: string; name: string; capacity: number }[]);
const attractions = byId(withCity(catalog.attractions));
const stations = byId(withCity(catalog.stations));
export const transports = catalog.transports.map((row) => ({
  ...row,
  id: row.id as string,
  departAt: row.departAt as Date,
  arriveAt: row.arriveAt as Date,
  origin: stations.get(row.originId)!,
  destination: stations.get(row.destinationId)!,
}));

export const roomNights = catalog.roomNights.map((row) => ({ ...row, date: row.date as Date }));
const nightsOf = new Map<string, typeof roomNights>();
for (const night of roomNights) {
  const nights = nightsOf.get(night.roomId);
  if (nights) nights.push(night);
  else nightsOf.set(night.roomId, [night]);
}

type ItemRow = {
  id: string;
  dependsOnItemId?: string | null;
  type: string;
  transportId?: string | null;
  roomId?: string | null;
  attractionId?: string | null;
  startAt: Date;
  endAt: Date;
  quantity: number;
  price: number;
  status: string;
  statusReason: string | null;
  bookingCode: string | null;
  disruptions: object[];
};
type EventRow = { actor: string; message: string; createdAt: Date };
type PlanRow = {
  id: string;
  userId: string;
  originCityId: string;
  destinationCityId: string;
  status: string;
  createdAt: Date;
  passengers: { fullName: string; age: number }[];
  items: ItemRow[];
  events: EventRow[];
  payments: { type: string; amount: number }[];
};
type Writes = {
  status?: string;
  items?: { create: Partial<ItemRow>[] };
  events?: { create: Partial<EventRow> };
  passengers?: { create: PlanRow["passengers"] };
  payments?: { create: PlanRow["payments"][number] };
};

/** Isi tabel plans; test boleh membaca dan mengubahnya langsung */
export const plans: PlanRow[] = [];

/** Isi tabel chats; test boleh membaca dan mengubahnya langsung */
export const chats: { id: string; userId: string; planId?: string | null }[] = [];

const pinHash = await hashPassword(PIN);
const profileNames: Record<string, string> = { [USER]: "Rina Wulandari", [OTHER_USER]: "Maya Puspita" };
export const profiles = [USER, OTHER_USER].map((id) => ({
  id,
  fullName: profileNames[id],
  balance: 10_000_000,
  pinHash,
  pinAttempts: 0,
  pinLockedUntil: null as Date | null,
}));

// Tabel yang bisa berubah; dipakai untuk membatalkan transaksi dan mengulang isi awal
const tables: object[][] = [plans, chats, profiles, transports, roomNights];
const cloneRow = (row: object) => {
  if ("items" in row && Array.isArray((row as PlanRow).items)) {
    const plan = row as PlanRow;
    return {
      ...plan,
      items: plan.items.map((item) => ({ ...item, disruptions: [...item.disruptions] })),
      events: [...plan.events],
      passengers: [...plan.passengers],
      payments: [...plan.payments],
    };
  }
  return { ...row };
};
const save = () => tables.map((rows) => rows.map((row) => ({ row, copy: cloneRow(row) })));
const restore = (saved: ReturnType<typeof save>) =>
  saved.forEach((rows, i) => tables[i].splice(0, tables[i].length, ...rows.map(({ row, copy }) => Object.assign(row, copy))));
const initial = save();
export const resetDb = () => restore(initial);

const newItems = (writes: Writes) =>
  (writes.items?.create ?? []).map(
    (item) =>
      // Kolom yang tidak diisi bernilai null, sama seperti di Postgres
      ({
        id: randomUUID(),
        dependsOnItemId: null,
        transportId: null,
        roomId: null,
        attractionId: null,
        status: "ACTIVE",
        statusReason: null,
        bookingCode: null,
        disruptions: [],
        ...item,
      }) as ItemRow,
  );
const newEvents = (writes: Writes) =>
  writes.events ? [{ createdAt: new Date(), ...writes.events.create } as EventRow] : [];

const withRelations = (plan: PlanRow) => ({
  ...plan,
  originCity: cities.get(plan.originCityId),
  destinationCity: cities.get(plan.destinationCityId),
  items: [...plan.items]
    .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
    .map((item) => {
      const room = rooms.get(item.roomId ?? "");
      return {
        ...item,
        transport: transports.find((row) => row.id === item.transportId) ?? null,
        room: room ? { ...room, hotel: hotels.get(room.hotelId) } : null,
        attraction: attractions.get(item.attractionId ?? "") ?? null,
      };
    }),
});

// Syarat where: nilai yang sama, Date, { in }, { some }, atau rentang { gte, lt }
type Where = Record<string, unknown>;
const sameValue = (a: unknown, b: unknown) =>
  a instanceof Date && b instanceof Date ? a.getTime() === b.getTime() : a === b;
const matches = (row: object, where: Where): boolean =>
  Object.entries(where).every(([key, wanted]) => {
    const value = (row as Where)[key];
    if (!wanted || typeof wanted !== "object" || wanted instanceof Date) return sameValue(value, wanted);
    const cond = wanted as { gte?: number; lt?: number; in?: unknown[]; some?: Where };
    if ("in" in cond && cond.in) return cond.in.some((candidate) => sameValue(value, candidate));
    if ("some" in cond && cond.some) {
      return Array.isArray(value) && value.some((entry) => matches(entry as object, cond.some!));
    }
    return (
      (cond.gte === undefined || (value as number) >= cond.gte) &&
      (cond.lt === undefined || (value as number) < cond.lt)
    );
  });
const assign = (row: object, data: Where) => {
  for (const [key, change] of Object.entries(data)) {
    const { increment, decrement } = (change ?? {}) as { increment?: number; decrement?: number };
    const amount = increment ?? (decrement === undefined ? undefined : -decrement);
    (row as Where)[key] = amount === undefined ? change : ((row as Where)[key] as number) + amount;
  }
  return row;
};
const updateMany = (rows: object[]) =>
  vi.fn(async ({ where, data }: { where: Where; data: Where }) => {
    const found = rows.filter((row) => matches(row, where));
    found.forEach((row) => assign(row, data));
    return { count: found.length };
  });
const within = (value: Date, range: { gte: Date; lt: Date }) => value >= range.gte && value < range.lt;

export const planDb = {
  city: { findMany: vi.fn(async () => catalog.cities) },
  transport: {
    updateMany: updateMany(transports),
    findUnique: vi.fn(async ({ where }) => transports.find((row) => row.id === where.id) ?? null),
    findUniqueOrThrow: vi.fn(async ({ where }) => {
      const row = transports.find((entry) => entry.id === where.id);
      if (!row) throw new Error(`Transport tidak ditemukan: ${where.id}`);
      return row;
    }),
    findMany: vi.fn(async ({ where }) =>
      transports.filter(
        (row) =>
          row.origin.cityId === where.origin.cityId &&
          row.destination.cityId === where.destination.cityId &&
          within(row.departAt, where.departAt),
      ),
    ),
  },
  room: {
    findUnique: vi.fn(async ({ where }) => {
      const row = rooms.get(where.id);
      return row ? { ...row, hotel: hotels.get(row.hotelId)! } : null;
    }),
    findMany: vi.fn(async ({ where, include }) =>
      [...rooms.values()]
        .map((row) => ({ ...row, hotel: hotels.get(row.hotelId)! }))
        .filter((row) => row.hotel.cityId === where.hotel.cityId)
        .map((row) => ({
          ...row,
          nights: nightsOf.get(row.id)!.filter((night) => within(night.date, include.nights.where.date)),
        })),
    ),
  },
  attraction: {
    findMany: vi.fn(async ({ where }) => catalog.attractions.filter((row) => row.cityId === where.cityId)),
    findUniqueOrThrow: vi.fn(async ({ where }) => {
      const row = catalog.attractions.find((entry) => entry.id === where.id);
      if (!row) throw new Error(`Attraction tidak ditemukan: ${where.id}`);
      return row;
    }),
  },
  repairChange: { findMany: vi.fn(async (): Promise<object[]> => []) },
  plan: {
    findFirst: vi.fn(async ({ where }) => {
      const plan = plans.find((row) => matches(row, where));
      return plan ? withRelations(plan) : null;
    }),
    findMany: vi.fn(async ({ where }) => plans.filter((row) => matches(row, where)).map(withRelations)),
    findUniqueOrThrow: vi.fn(async ({ where }) => withRelations(plans.find((row) => matches(row, where))!)),
    create: vi.fn(async ({ data }) => {
      const plan = {
        id: randomUUID(),
        summary: null,
        status: "DRAFT",
        createdAt: new Date(),
        ...data,
        passengers: data.passengers?.create ?? [],
        items: newItems(data),
        events: newEvents(data),
        payments: data.payments?.create ? [data.payments.create] : [],
      } as PlanRow;
      plans.push(plan);
      return withRelations(plan);
    }),
    deleteMany: vi.fn(async ({ where }: { where: Where }) => {
      const kept = plans.filter((row) => !matches(row, where));
      const count = plans.length - kept.length;
      plans.splice(0, plans.length, ...kept);
      return { count };
    }),
    updateMany: updateMany(plans),
    // Daftar diganti, bukan ditambah di tempat, supaya transaksi yang batal bisa dikembalikan
    update: vi.fn(async ({ where, data }: { where: Where; data: Writes }) => {
      const plan = plans.find((row) => matches(row, where))!;
      Object.assign(plan, {
        status: data.status ?? plan.status,
        items: [...plan.items, ...newItems(data)],
        events: [...plan.events, ...newEvents(data)],
        passengers: [...plan.passengers, ...(data.passengers?.create ?? [])],
        payments: [...plan.payments, ...(data.payments ? [data.payments.create] : [])],
      });
      return withRelations(plan);
    }),
  },
  planItem: {
    deleteMany: vi.fn(async ({ where }) => {
      plans.find((row) => row.id === where.planId)!.items = [];
    }),
    update: vi.fn(async ({ where, data }) => {
      const plan = plans.find((row) => row.items.some((item) => item.id === where.id))!;
      plan.items = plan.items.map((item) => (item.id === where.id ? { ...item, ...data } : item));
    }),
    updateMany: vi.fn(async ({ where, data }: { where: Where; data: Where }) => {
      let count = 0;
      for (const plan of plans) {
        if ("planId" in where && !matches({ planId: plan.id }, { planId: where.planId })) continue;
        for (const item of plan.items) {
          assign(item, data);
          count += 1;
        }
      }
      return { count };
    }),
  },
  disruption: {
    create: vi.fn(async ({ data }) => {
      const item = plans.flatMap((plan) => plan.items).find((entry) => entry.id === data.planItemId)!;
      const disruption = { id: randomUUID(), ...data, createdAt: new Date(), options: [] };
      item.disruptions = [...item.disruptions, disruption];
      return disruption;
    }),
  },
  chat: {
    deleteMany: vi.fn(async ({ where }: { where: Where }) => {
      const kept = chats.filter((row) => !matches(row, where));
      const count = chats.length - kept.length;
      chats.splice(0, chats.length, ...kept);
      return { count };
    }),
  },
  payment: {
    deleteMany: vi.fn(async ({ where }: { where: Where }) => {
      let count = 0;
      for (const plan of plans) {
        if (!matches({ planId: plan.id }, where)) continue;
        count += plan.payments.length;
        plan.payments = [];
      }
      return { count };
    }),
  },
  profile: {
    findUniqueOrThrow: vi.fn(async ({ where }) => profiles.find((row) => row.id === where.id)!),
    update: vi.fn(async ({ where, data }) => ({ ...assign(profiles.find((row) => row.id === where.id)!, data) })),
    updateMany: updateMany(profiles),
  },
  roomNight: {
    findMany: vi.fn(async ({ where }) => roomNights.filter((row) => matches(row, where))),
    updateMany: updateMany(roomNights),
  },
  // Transaksi berjalan bergantian, seperti saat berebut baris yang sama, dan yang gagal dikembalikan
  $transaction: vi.fn((run: (tx: unknown) => unknown): Promise<unknown> => {
    const result = lastTransaction.then(async () => {
      const before = save();
      try {
        return await run(planDb);
      } catch (error) {
        restore(before);
        throw error;
      }
    });
    lastTransaction = result.catch(() => {});
    return result;
  }),
};
let lastTransaction: Promise<unknown> = Promise.resolve();
