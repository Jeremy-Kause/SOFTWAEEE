// Database tiruan di memori untuk rencana, berisi katalog yang sama dengan seed.
import { randomUUID } from "node:crypto";
import { vi } from "vitest";
import { generateCatalog } from "../../packages/db/scripts/generate";

const catalog = generateCatalog();
const byId = <T extends { id: string }>(rows: T[]) => new Map(rows.map((row) => [row.id, row]));
const cities = byId(catalog.cities);
const hotels = byId(catalog.hotels as { id: string; cityId: string; name: string }[]);
const rooms = byId(catalog.rooms as { id: string; hotelId: string; name: string; capacity: number }[]);
const attractions = byId(catalog.attractions);
const stations = byId([...catalog.stations].map((row) => ({ ...row, id: row.id as string, city: cities.get(row.cityId)! })));
const transports = catalog.transports.map((row) => ({
  ...row,
  id: row.id as string,
  departAt: row.departAt as Date,
  arriveAt: row.arriveAt as Date,
  origin: stations.get(row.originId)!,
  destination: stations.get(row.destinationId)!,
}));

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
};
type Writes = { items?: { create: Partial<ItemRow>[] }; events?: { create: Partial<EventRow> } };

/** Isi tabel plans; test boleh membaca dan mengubahnya langsung */
export const plans: PlanRow[] = [];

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

const matches = (plan: PlanRow, where: { id?: string; userId?: string; status?: string }) =>
  Object.entries(where).every(([key, value]) => plan[key as keyof PlanRow] === value);
const within = (value: Date, range: { gte: Date; lt: Date }) => value >= range.gte && value < range.lt;

export const planDb = {
  city: { findMany: vi.fn(async () => catalog.cities) },
  transport: {
    findUnique: vi.fn(async ({ where }) => transports.find((row) => row.id === where.id) ?? null),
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
    findMany: vi.fn(async ({ where, include }) =>
      [...rooms.values()]
        .map((row) => ({
          ...row,
          hotel: hotels.get(row.hotelId)!,
          nights: catalog.roomNights.filter(
            (night) => night.roomId === row.id && within(night.date as Date, include.nights.where.date),
          ),
        }))
        .filter((row) => row.hotel.cityId === where.hotel.cityId),
    ),
  },
  attraction: {
    findMany: vi.fn(async ({ where }) => catalog.attractions.filter((row) => row.cityId === where.cityId)),
  },
  repairChange: { findMany: vi.fn(async (): Promise<object[]> => []) },
  plan: {
    findFirst: vi.fn(async ({ where }) => {
      const plan = plans.find((row) => matches(row, where));
      return plan ? withRelations(plan) : null;
    }),
    findMany: vi.fn(async ({ where }) => plans.filter((row) => matches(row, where)).map(withRelations)),
    create: vi.fn(async ({ data }) => {
      const plan = {
        id: randomUUID(),
        summary: null,
        status: "DRAFT",
        createdAt: new Date(),
        ...data,
        passengers: [],
        items: newItems(data),
        events: newEvents(data),
      } as PlanRow;
      plans.push(plan);
      return withRelations(plan);
    }),
    updateMany: vi.fn(async ({ where }) => ({ count: plans.filter((row) => matches(row, where)).length })),
    update: vi.fn(async ({ where, data }) => {
      const plan = plans.find((row) => matches(row, where))!;
      plan.items.push(...newItems(data));
      plan.events.push(...newEvents(data));
      return withRelations(plan);
    }),
  },
  planItem: {
    deleteMany: vi.fn(async ({ where }) => {
      plans.find((row) => row.id === where.planId)!.items = [];
    }),
  },
  $transaction: vi.fn(async (run: (tx: unknown) => unknown): Promise<unknown> => run(planDb)),
};
