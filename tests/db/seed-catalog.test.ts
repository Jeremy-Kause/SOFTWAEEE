// Uji pemecahan batch addCatalog dan penghindaran update berlebihan pada fillNewColumns.
import { describe, expect, it, vi } from "vitest";
import { addCatalog, fillNewColumns } from "../../packages/db/scripts/seed-catalog";

type CatalogArg = Parameters<typeof addCatalog>[1];
type ClientArg = Parameters<typeof addCatalog>[0];

function makeFakeClient(legacy: {
  cities?: { id: string }[];
  stations?: { id: string }[];
  hotels?: { id: string }[];
  attractions?: { id: string }[];
  transports?: { id: string }[];
} = {}) {
  const createMany = (countPerRow = 1) =>
    vi.fn(async ({ data }: { data: unknown[] }) => ({ count: data.length * countPerRow }));

  const client = {
    city: {
      createMany: createMany(),
      findMany: vi.fn(async () => legacy.cities ?? []),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    station: {
      createMany: createMany(),
      findMany: vi.fn(async () => legacy.stations ?? []),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    transport: {
      createMany: createMany(),
      findMany: vi.fn(async () => legacy.transports ?? []),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    hotel: {
      createMany: createMany(),
      findMany: vi.fn(async () => legacy.hotels ?? []),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    room: { createMany: createMany() },
    roomNight: { createMany: createMany() },
    attraction: {
      createMany: createMany(),
      findMany: vi.fn(async () => legacy.attractions ?? []),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
  };
  return client;
}

describe("addCatalog", () => {
  it("memecah batch transports dan roomNights maksimal 1.000 baris dan menjumlahkan count", async () => {
    const client = makeFakeClient();
    const catalog = {
      cities: [{ id: "jakarta" }],
      stations: [{ id: "sta-1" }],
      hotels: [{ id: "hotel-1" }],
      rooms: [{ id: "room-1" }],
      attractions: [{ id: "atr-1" }],
      transports: Array.from({ length: 2_350 }, (_, i) => ({ id: `t-${i}` })),
      roomNights: Array.from({ length: 1_500 }, (_, i) => ({ roomId: `r-${i}` })),
    } as unknown as CatalogArg;

    const total = await addCatalog(client as unknown as ClientArg, catalog);

    expect(total).toBe(5 + 2_350 + 1_500);
    expect(client.transport.createMany.mock.calls.map(([arg]) => arg.data.length)).toEqual([1_000, 1_000, 350]);
    expect(client.roomNight.createMany.mock.calls.map(([arg]) => arg.data.length)).toEqual([1_000, 500]);
    for (const [arg] of client.transport.createMany.mock.calls) {
      expect(arg.data.length).toBeLessThanOrEqual(1_000);
    }
  });
});

describe("fillNewColumns", () => {
  const minimalCatalog = {
    cities: [{ id: "jakarta", name: "Jakarta", code: "JKT" }],
    stations: [{ id: "sta-pasar-senen", code: "PSE", latitude: -6.17444, longitude: 106.84444 }],
    hotels: [{ id: "hotel-griya", type: "Hotel", rating: 4.5, latitude: -7.7932, longitude: 110.3658 }],
    attractions: [{ id: "atr-taman-sari", latitude: -7.8101, longitude: 110.3592 }],
    transports: [],
    rooms: [],
    roomNights: [],
  } as unknown as CatalogArg;

  it("tidak menjalankan updateMany kalau tidak ada baris lama", async () => {
    const client = makeFakeClient();

    await fillNewColumns(client as unknown as ClientArg, minimalCatalog);

    expect(client.city.updateMany).not.toHaveBeenCalled();
    expect(client.station.updateMany).not.toHaveBeenCalled();
    expect(client.hotel.updateMany).not.toHaveBeenCalled();
    expect(client.attraction.updateMany).not.toHaveBeenCalled();
    expect(client.transport.updateMany).not.toHaveBeenCalled();
  });

  it("hanya memperbarui baris dan awalan transportasi lama yang cocok", async () => {
    const client = makeFakeClient({
      cities: [{ id: "jakarta" }],
      stations: [{ id: "sta-pasar-senen" }],
      hotels: [{ id: "hotel-griya" }],
      attractions: [{ id: "atr-taman-sari" }],
      transports: [{ id: "trn-kn72-20270205" }, { id: "trn-kn72-20270206" }],
    });

    await fillNewColumns(client as unknown as ClientArg, minimalCatalog);

    expect(client.city.updateMany).toHaveBeenCalledTimes(1);
    expect(client.station.updateMany).toHaveBeenCalledWith({
      where: { id: "sta-pasar-senen", latitude: null },
      data: { code: "PSE", latitude: -6.17444, longitude: 106.84444 },
    });
    expect(client.hotel.updateMany).toHaveBeenCalledWith({
      where: { id: "hotel-griya", OR: [{ rating: null }, { latitude: null }] },
      data: { type: "Hotel", rating: 4.5, latitude: -7.7932, longitude: 110.3658 },
    });
    expect(client.attraction.updateMany).toHaveBeenCalledWith({
      where: { id: "atr-taman-sari", latitude: null },
      data: { latitude: -7.8101, longitude: 110.3592 },
    });
    expect(client.transport.updateMany).toHaveBeenCalledTimes(1);
    expect(client.transport.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { startsWith: "trn-kn72-" }, facilities: { isEmpty: true } },
      }),
    );
  });
});
