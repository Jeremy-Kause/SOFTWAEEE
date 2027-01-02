import { bundleRequestSchema, budgetNotMetSchema, planSchema } from "@buywaee/contracts";
import { AppError, createBundle } from "@buywaee/core";
import { db } from "@buywaee/db";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generateCatalog } from "../../../packages/db/scripts/generate";

vi.mock("@buywaee/db", () => ({
    db: {
        city: { findMany: vi.fn() },
        transport: { findMany: vi.fn() },
        room: { findMany: vi.fn() },
        attraction: { findMany: vi.fn() },
        repairChange: { findMany: vi.fn() },
        plan: { create: vi.fn() },
    },
}));

// Katalog yang sama dengan seed, dibaca lewat database tiruan
const catalog = generateCatalog();
const city = new Map(catalog.cities.map((row) => [row.id, row]));
const station = new Map(catalog.stations.map((row) => [row.id, { ...row, city: city.get(row.cityId)! }]));
const hotel = new Map(catalog.hotels.map((row) => [row.id, row]));

type Range = { gte: Date; lt: Date };
type TransportArgs = { where: { origin: { cityId: string }; destination: { cityId: string }; departAt: Range } };
type RoomArgs = { where: { hotel: { cityId: string } }; include: { nights: { where: { date: Range } } } };
const within = (value: unknown, range: Range) => (value as Date) >= range.gte && (value as Date) < range.lt;

const findTransports = ({ where }: TransportArgs) =>
    catalog.transports
        .map((row) => ({ ...row, origin: station.get(row.originId)!, destination: station.get(row.destinationId)! }))
        .filter(
            (row) =>
                row.origin.cityId === where.origin.cityId &&
                row.destination.cityId === where.destination.cityId &&
                within(row.departAt, where.departAt),
        );
const findRooms = ({ where, include }: RoomArgs) =>
    catalog.rooms
        .map((row) => ({ ...row, hotel: hotel.get(row.hotelId)! }))
        .filter((row) => row.hotel.cityId === where.hotel.cityId)
        .map((row) => ({
            ...row,
            nights: catalog.roomNights.filter(
                (night) => night.roomId === row.id && within(night.date, include.nights.where.date),
            ),
        }));

const rina = {
    from: "jakarta",
    to: "yogyakarta",
    startDate: "2027-02-05",
    endDate: "2027-02-07",
    adults: 2,
    childAges: [8, 5],
    budget: 6_000_000,
    hotelArea: "Malioboro",
};
const savedPlan = () => vi.mocked(db.plan.create).mock.calls[0][0].data;
const refs = (plan: { items: { refId: string }[] }) => plan.items.map((item) => item.refId);

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("DEMO_NOW", "2027-01-10T09:00:00+07:00");
    vi.mocked(db.city.findMany).mockResolvedValue(catalog.cities as never);
    vi.mocked(db.transport.findMany).mockImplementation((async (args: TransportArgs) => findTransports(args)) as never);
    vi.mocked(db.room.findMany).mockImplementation((async (args: RoomArgs) => findRooms(args)) as never);
    vi.mocked(db.attraction.findMany).mockImplementation((async (args: { where: { cityId: string } }) =>
        catalog.attractions.filter((row) => row.cityId === args.where.cityId)) as never);
    vi.mocked(db.repairChange.findMany).mockResolvedValue([]);
});

afterEach(() => vi.unstubAllEnvs());

describe("createBundle", () => {
    it("menyusun bundle kereta Rp4.700.000 untuk permintaan Rina", async () => {
        const plan = await createBundle("user-1", { ...rina, modes: ["TRAIN"] });

        expect(planSchema.parse(plan)).toEqual(plan);
        expect(plan).toMatchObject({
            title: "Jakarta–Yogyakarta, 5–7 Februari",
            status: "DRAFT",
            from: "Jakarta",
            to: "Yogyakarta",
            budget: 6_000_000,
            total: 4_700_000,
            passengers: [],
            disruption: null,
        });
        expect(plan.items).toMatchObject([
            {
                type: "TRANSPORT",
                refId: "trn-kn72-20270205",
                title: "KN 72 Jakarta–Yogyakarta",
                quantity: 4,
                price: 1_400_000,
                dependsOnItemId: null,
                bookingCode: null,
            },
            {
                type: "HOTEL",
                refId: "room-griya-family",
                title: "Griya Malioboro, Family Room",
                startAt: "2027-02-05T14:00:00+07:00",
                endAt: "2027-02-07T12:00:00+07:00",
                quantity: 1,
                price: 1_500_000,
                dependsOnItemId: plan.items[0].id,
            },
            {
                type: "ATTRACTION",
                refId: "atr-taman-sari",
                title: "Taman Sari",
                startAt: "2027-02-06T09:00:00+07:00",
                endAt: "2027-02-06T11:00:00+07:00",
                quantity: 4,
                price: 400_000,
                dependsOnItemId: plan.items[0].id,
            },
            {
                type: "TRANSPORT",
                refId: "trn-kn73-20270207",
                title: "KN 73 Yogyakarta–Jakarta",
                price: 1_400_000,
                dependsOnItemId: plan.items[0].id,
            },
        ]);
    });

    it("memilih bus Rp4.300.000 kalau moda tidak dibatasi", async () => {
        const plan = await createBundle("user-1", rina);

        expect(plan.total).toBe(4_300_000);
        expect(refs(plan)).toEqual([
            "trn-sl72-20270205",
            "room-griya-family",
            "atr-taman-sari",
            "trn-sl73-20270207",
        ]);
    });

    it("menyimpan rencana DRAFT milik pengguna, sama dengan yang dikembalikan", async () => {
        const plan = await createBundle("user-1", rina);
        const saved = savedPlan();

        expect(db.plan.create).toHaveBeenCalledTimes(1);
        expect(saved).toMatchObject({
            id: plan.id,
            userId: "user-1",
            originCityId: "jakarta",
            destinationCityId: "yogyakarta",
            startDate: new Date("2027-02-05"),
            endDate: new Date("2027-02-07"),
            status: "DRAFT",
        });
        const items = saved.items!.create as Record<string, unknown>[];
        expect(items.map((item) => item.id)).toEqual(plan.items.map((item) => item.id));
        expect(items[0]).toMatchObject({ transportId: "trn-sl72-20270205", roomId: null, attractionId: null });
        expect(items[1]).toMatchObject({ transportId: null, roomId: "room-griya-family", attractionId: null });
        expect(items[2]).toMatchObject({
            transportId: null,
            roomId: null,
            attractionId: "atr-taman-sari",
            startAt: new Date("2027-02-06T09:00:00+07:00"),
        });
    });

    it("menerima total yang tepat sama dengan budget", async () => {
        const plan = await createBundle("user-1", { ...rina, budget: 4_300_000 });

        expect(plan.total).toBe(4_300_000);
    });

    it("menolak dengan total termurah kalau budget kurang, tanpa menyimpan rencana", async () => {
        const error = await createBundle("user-1", { ...rina, budget: 4_299_999 }).catch((e) => e);

        expect(error).toBeInstanceOf(AppError);
        expect(error.code).toBe("BUDGET_NOT_MET");
        expect(error.details.cheapestTotal).toBe(4_300_000);
        expect(budgetNotMetSchema.safeParse({ ...error.details, code: error.code }).success).toBe(true);
        expect(db.plan.create).not.toHaveBeenCalled();
    });

    it.each([
        [
            "moda dan area dibatasi",
            { modes: ["TRAIN" as const], budget: 4_000_000 },
            [
                "Kurangi 1 malam menginap jadi 5–6 Februari: total Rp3.950.000, masuk budget",
                "Menginap di luar area Malioboro: total Rp4.100.000, masih Rp100.000 di atas budget",
                "Ganti moda ke bus: total Rp4.300.000, masih Rp300.000 di atas budget",
            ],
        ],
        [
            "area dibatasi, kereta atau bus",
            { modes: ["TRAIN" as const, "BUS" as const], budget: 3_000_000 },
            [
                // Pulang naik kereta: bus pulang pukul 09.00 bentrok dengan wisata di hari yang sama
                "Menginap di luar area Malioboro: total Rp3.700.000, masih Rp700.000 di atas budget",
                "Kurangi 1 malam menginap jadi 5–6 Februari: total Rp3.750.000, masih Rp750.000 di atas budget",
            ],
        ],
        [
            "moda dan area bebas",
            { hotelArea: undefined, budget: 3_500_000 },
            [
                "Kurangi 1 malam menginap jadi 5–6 Februari: total Rp3.450.000, masuk budget",
                "Kurangi 1 malam menginap jadi 6–7 Februari: total Rp3.450.000, masuk budget",
            ],
        ],
    ])("memberi minimal 2 saran yang lebih murah dari katalog: %s", async (_, change, suggestions) => {
        const error = await createBundle("user-1", { ...rina, ...change }).catch((e) => e);

        expect(error.code).toBe("BUDGET_NOT_MET");
        expect(error.details.suggestions).toEqual(suggestions);
        expect(db.plan.create).not.toHaveBeenCalled();
    });

    it("menyarankan geser tanggal kalau hari lain lebih murah", async () => {
        // Bus hari Kamis didiskon; di katalog seed harga semua hari sama
        vi.mocked(db.transport.findMany).mockImplementation((async (args: TransportArgs) =>
            findTransports(args).map((row) =>
                row.id === "trn-sl72-20270204" ? { ...row, price: 200_000 } : row,
            )) as never);

        const error = await createBundle("user-1", { ...rina, budget: 4_000_000 }).catch((e) => e);

        expect(error.details.suggestions).toContain(
            "Berangkat hari Kamis, 4–6 Februari: total Rp3.900.000, masuk budget",
        );
    });

    it("tetap memberi 2 saran kalau tidak ada yang lebih murah", async () => {
        const request = { ...rina, hotelArea: undefined, endDate: "2027-02-06", budget: 1_000_000 };

        const error = await createBundle("user-1", request).catch((e) => e);

        expect(error.details).toEqual({
            cheapestTotal: 3_450_000,
            suggestions: [
                "Naikkan budget menjadi Rp3.450.000",
                "Berangkat hari Kamis, 4–5 Februari: total Rp3.450.000, masih Rp2.450.000 di atas budget",
            ],
        });
    });

    it("tidak menghitung anak di bawah 3 tahun", async () => {
        const plan = await createBundle("user-1", { ...rina, childAges: [8, 2] });

        expect(plan.items.map((item) => item.quantity)).toEqual([3, 1, 3, 3]);
        expect(plan.total).toBe(3_600_000);
    });

    it("tidak memakai kursi yang sedang ditahan", async () => {
        vi.mocked(db.repairChange.findMany).mockResolvedValue([
            {
                transportId: "trn-sl72-20270205",
                option: { disruptionId: "d1", expiresAt: new Date(Date.now() + 60_000) },
                planItem: { quantity: 100 },
            },
        ] as never);

        const plan = await createBundle("user-1", rina);

        expect(refs(plan)[0]).toBe("trn-kn72-20270205");
        expect(plan.total).toBe(4_500_000);
    });

    it("mencocokkan area hotel tanpa membedakan huruf besar", async () => {
        const plan = await createBundle("user-1", { ...rina, hotelArea: " malioboro " });

        expect(refs(plan)[1]).toBe("room-griya-family");
    });

    it("memilih kamar termurah di semua area kalau area tidak disebut", async () => {
        const plan = await createBundle("user-1", { ...rina, hotelArea: undefined });

        expect(refs(plan)[1]).toBe("room-wisma-kaliurang-family");
    });

    it.each([
        ["moda tidak ada di rute itu", { to: "bandung", hotelArea: undefined, modes: ["PLANE" as const] }, /transportasi pergi/],
        ["area hotel tidak ada", { hotelArea: "Ubud" }, /kamar.*Ubud/],
        ["pulang di hari yang sama", { endDate: "2027-02-05" }, /1 malam/],
    ])("menjelaskan penyebabnya kalau %s", async (_, change, message) => {
        const request = { ...rina, ...change };
        expect(bundleRequestSchema.safeParse(request).success).toBe(true);

        const error = await createBundle("user-1", request).catch((e) => e);

        expect(error.code).toBe("VALIDATION_ERROR");
        expect(error.message).toMatch(message);
        expect(db.plan.create).not.toHaveBeenCalled();
    });
});
