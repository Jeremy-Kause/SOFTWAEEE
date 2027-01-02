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

type DisruptionRow = {
  id: string;
  planItemId?: string;
  type: string;
  delayMinutes: number | null;
  reason: string;
  status?: string;
  createdAt?: Date;
  options: object[];
};
type RepairChangeRow = {
  id: string;
  optionId: string;
  planItemId: string;
  action: string;
  transportId: string | null;
  startAt: Date | null;
  endAt: Date | null;
  newPrice: number;
  fee: number;
};
type RepairOptionRow = {
  id: string;
  disruptionId: string;
  label: string;
  isRecommended: boolean;
  reason: string;
  notes: string[];
  priceDiff: number;
  status: string;
  expiresAt: Date;
  changes: RepairChangeRow[];
};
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
  disruptions: DisruptionRow[];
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
  payments: { type: string; amount: number; repairOptionId?: string | null }[];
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

/** Isi tabel repair_options; test boleh membaca dan mengubahnya langsung */
export const repairOptions: RepairOptionRow[] = [];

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
const tables: object[][] = [plans, repairOptions, chats, profiles, transports, roomNights];
const cloneRow = (row: object) => {
  if ("items" in row && Array.isArray((row as PlanRow).items)) {
    const plan = row as PlanRow;
    return {
      ...plan,
      items: plan.items.map((item) => ({
        ...item,
        disruptions: item.disruptions.map((d) => ({ ...d, options: [...d.options] })),
      })),
      events: [...plan.events],
      passengers: [...plan.passengers],
      payments: [...plan.payments],
    };
  }
  if ("changes" in row && Array.isArray((row as RepairOptionRow).changes)) {
    const option = row as RepairOptionRow;
    return { ...option, notes: [...option.notes], changes: option.changes.map((c) => ({ ...c })) };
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

const findItemWithPlan = (itemId: string) => {
  for (const plan of plans) {
    const item = plan.items.find((entry) => entry.id === itemId);
    if (item) return { plan, item };
  }
  return null;
};

const hydrateItem = (item: ItemRow) => {
  const room = rooms.get(item.roomId ?? "");
  return {
    ...item,
    transport: transports.find((row) => row.id === item.transportId) ?? null,
    room: room ? { ...room, hotel: hotels.get(room.hotelId) } : null,
    attraction: attractions.get(item.attractionId ?? "") ?? null,
  };
};

const hydrateOption = (option: RepairOptionRow) => {
  const disruptionEntry = plans
    .flatMap((plan) =>
      plan.items.flatMap((item) =>
        item.disruptions.map((disruption) => ({ plan, item, disruption })),
      ),
    )
    .find(({ disruption }) => disruption.id === option.disruptionId);
  return {
    ...option,
    changes: option.changes.map((change) => {
      const target = findItemWithPlan(change.planItemId);
      return {
        ...change,
        transport: change.transportId ? (transports.find((row) => row.id === change.transportId) ?? null) : null,
        planItem: target ? hydrateItem(target.item) : null,
      };
    }),
    ...(disruptionEntry
      ? {
          disruption: {
            ...disruptionEntry.disruption,
            planItem: {
              ...hydrateItem(disruptionEntry.item),
              plan: {
                id: disruptionEntry.plan.id,
                userId: disruptionEntry.plan.userId,
                status: disruptionEntry.plan.status,
              },
            },
          },
        }
      : {}),
  };
};

type IncludeOpt = { items?: { include?: { disruptions?: boolean | { where?: Where; include?: { options?: { where?: Where } } } } } };

const withRelations = (plan: PlanRow, include?: IncludeOpt) => {
  const discCfg = include?.items?.include?.disruptions;
  const discWhere = discCfg && typeof discCfg === "object" ? discCfg.where : undefined;
  const optWhere = discCfg && typeof discCfg === "object" ? discCfg.include?.options?.where : undefined;
  return {
    ...plan,
    originCity: cities.get(plan.originCityId),
    destinationCity: cities.get(plan.destinationCityId),
    items: [...plan.items]
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
      .map((item) => ({
        ...hydrateItem(item),
        disruptions: item.disruptions
          // Test lama menempelkan gangguan/opsi langsung tanpa kolom status (dianggap sudah tersaring)
          .filter((d) => !discWhere || d.status === undefined || matches(d, discWhere))
          .map((d) => {
            const linked = repairOptions
              .filter((o) => o.disruptionId === d.id && (!optWhere || matches(o, optWhere)))
              .map(hydrateOption);
            const inline = d.options.filter(
              (o) => !optWhere || (o as { status?: string }).status === undefined || matches(o, optWhere),
            );
            return { ...d, options: linked.length > 0 || d.options.length === 0 ? linked : inline };
          }),
      })),
  };
};

// Syarat where: nilai yang sama, Date, { in }, { some }, { gt, gte, lt }, { not }, atau relasi bersarang
type Where = Record<string, unknown>;
const OPERATORS = new Set(["gte", "gt", "lt", "in", "some", "not"]);
const sameValue = (a: unknown, b: unknown) =>
  a instanceof Date && b instanceof Date ? a.getTime() === b.getTime() : a === b;
const matches = (row: object, where: Where): boolean =>
  Object.entries(where).every(([key, wanted]) => {
    if (wanted === undefined) return true;
    const value = (row as Where)[key];
    if (!wanted || typeof wanted !== "object" || wanted instanceof Date) return sameValue(value, wanted);
    const cond = wanted as { gte?: number; gt?: number; lt?: number; in?: unknown[]; some?: Where; not?: unknown };
    const keys = Object.keys(cond);
    if (keys.length > 0 && keys.every((k) => !OPERATORS.has(k))) {
      return Boolean(value && typeof value === "object" && matches(value as object, wanted as Where));
    }
    if ("in" in cond && cond.in) return cond.in.some((candidate) => sameValue(value, candidate));
    if ("some" in cond && cond.some) {
      return Array.isArray(value) && value.some((entry) => matches(entry as object, cond.some!));
    }
    if ("not" in cond && cond.not !== undefined && sameValue(value, cond.not)) return false;
    return (
      (cond.gte === undefined || (value as number) >= cond.gte) &&
      (cond.gt === undefined || (value as number) > cond.gt) &&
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
  repairChange: {
    findMany: vi.fn(async ({ where }: { where: Where }): Promise<
      { transportId: string | null; option: Pick<RepairOptionRow, "disruptionId" | "expiresAt">; planItem: { quantity: number } }[]
    > =>
      repairOptions.flatMap((option) =>
        option.changes
          .map((change) => {
            const target = findItemWithPlan(change.planItemId);
            return { ...change, option, planItem: target ? target.item : { quantity: 0 } };
          })
          .filter((row) => matches(row, where)),
      ),
    ),
  },
  repairOption: {
    findFirst: vi.fn(async ({ where }: { where: Where }) => {
      const found = repairOptions.map(hydrateOption).find((option) => matches(option, where));
      return found ?? null;
    }),
    findUnique: vi.fn(async ({ where }: { where: Where }) => {
      const found = repairOptions.find((option) => matches(option, where));
      return found ? hydrateOption(found) : null;
    }),
    updateMany: updateMany(repairOptions),
    create: vi.fn(async ({ data }: { data: { disruptionId: string; label: string; isRecommended: boolean; reason: string; notes: string[]; priceDiff: number; status: string; expiresAt: Date; changes?: { create: Omit<RepairChangeRow, "id" | "optionId">[] } } }) => {
      const id = randomUUID();
      const option: RepairOptionRow = {
        id,
        disruptionId: data.disruptionId,
        label: data.label,
        isRecommended: data.isRecommended,
        reason: data.reason,
        notes: [...data.notes],
        priceDiff: data.priceDiff,
        status: data.status,
        expiresAt: data.expiresAt,
        changes: (data.changes?.create ?? []).map((change) => ({
          id: randomUUID(),
          optionId: id,
          ...change,
          startAt: change.startAt ?? null,
          endAt: change.endAt ?? null,
          transportId: change.transportId ?? null,
          fee: change.fee ?? 0,
        })),
      };
      repairOptions.push(option);
      return hydrateOption(option);
    }),
  },
  plan: {
    findFirst: vi.fn(async ({ where, include }: { where: Where; include?: IncludeOpt }) => {
      const plan = plans.find((row) => matches(row, where));
      return plan ? withRelations(plan, include) : null;
    }),
    findMany: vi.fn(async ({ where, include }: { where: Where; include?: IncludeOpt }) =>
      plans.filter((row) => matches(row, where)).map((plan) => withRelations(plan, include)),
    ),
    findUniqueOrThrow: vi.fn(async ({ where, include }: { where: Where; include?: IncludeOpt }) =>
      withRelations(plans.find((row) => matches(row, where))!, include),
    ),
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
    update: vi.fn(async ({ where, data, include }: { where: Where; data: Writes; include?: IncludeOpt }) => {
      const plan = plans.find((row) => matches(row, where))!;
      Object.assign(plan, {
        status: data.status ?? plan.status,
        items: [...plan.items, ...newItems(data)],
        events: [...plan.events, ...newEvents(data)],
        passengers: [...plan.passengers, ...(data.passengers?.create ?? [])],
        payments: [...plan.payments, ...(data.payments ? [data.payments.create] : [])],
      });
      return withRelations(plan, include);
    }),
  },
  planItem: {
    create: vi.fn(async ({ data }: { data: Partial<ItemRow> & { planId: string } }) => {
      const plan = plans.find((row) => row.id === data.planId)!;
      const item: ItemRow = {
        id: randomUUID(),
        dependsOnItemId: null,
        type: data.type!,
        transportId: null,
        roomId: null,
        attractionId: null,
        startAt: data.startAt!,
        endAt: data.endAt!,
        quantity: data.quantity!,
        price: data.price!,
        status: "ACTIVE",
        statusReason: null,
        bookingCode: null,
        disruptions: [],
        ...data,
      };
      plan.items = [...plan.items, item];
      return item;
    }),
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
        plan.items = plan.items.map((item) => {
          if (!matches({ ...item, planId: plan.id }, where)) return item;
          count += 1;
          return { ...assign({ ...item }, data) } as ItemRow;
        });
      }
      return { count };
    }),
  },
  disruption: {
    create: vi.fn(async ({ data }) => {
      const item = plans.flatMap((plan) => plan.items).find((entry) => entry.id === data.planItemId)!;
      const disruption: DisruptionRow = { id: randomUUID(), ...data, createdAt: new Date(), options: [] };
      item.disruptions = [...item.disruptions, disruption];
      return disruption;
    }),
    updateMany: vi.fn(async ({ where, data }: { where: Where; data: Where }) => {
      let count = 0;
      for (const plan of plans) {
        for (const item of plan.items) {
          for (const disruption of item.disruptions) {
            if (!matches(disruption, where)) continue;
            assign(disruption, data);
            count += 1;
          }
        }
      }
      return { count };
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
    create: vi.fn(async ({ data }: { data: { planId: string; type: string; amount: number; repairOptionId?: string | null } }) => {
      const plan = plans.find((row) => row.id === data.planId)!;
      plan.payments = [...plan.payments, { type: data.type, amount: data.amount, repairOptionId: data.repairOptionId ?? null }];
      return data;
    }),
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
