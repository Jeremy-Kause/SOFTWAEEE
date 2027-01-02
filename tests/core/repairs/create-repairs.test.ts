import { repairOptionSchema } from "@buywaee/contracts";
import { AppError, createRepairs, type RepairRequest } from "@buywaee/core";
import { db } from "@buywaee/db";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generateCatalog } from "../../../packages/db/scripts/generate";

vi.mock("@buywaee/db", () => {
    const db = {
        plan: { findFirst: vi.fn(), update: vi.fn() },
        planItem: { update: vi.fn(), updateMany: vi.fn() },
        transport: { findMany: vi.fn(), findUnique: vi.fn() },
        repairChange: { findMany: vi.fn() },
        disruption: { updateMany: vi.fn() },
        repairOption: { updateMany: vi.fn(), create: vi.fn() },
        $transaction: vi.fn(),
    };
    return { db };
});

const wib = (value: string) => new Date(`${value}:00+07:00`);
const catalog = generateCatalog();
const withCity = <T extends { cityId: string }>(row: T) => ({ ...row, city: catalog.cities.find(({ id }) => id === row.cityId)! });
const station = new Map(catalog.stations.map((row) => [row.id, withCity(row)]));
const transports = catalog.transports.map((row) => ({
    ...row,
    id: row.id as string,
    departAt: row.departAt as Date,
    arriveAt: row.arriveAt as Date,
    origin: station.get(row.originId)!,
    destination: station.get(row.destinationId)!,
}));
const transport = (id: string) => transports.find((row) => row.id === id)!;

const base = { status: "ACTIVE", dependsOnItemId: "i1", transportId: null, transport: null, room: null, attraction: null, disruptions: [] as object[] };
const trip = (id: string, transportId: string) => {
    const row = transport(transportId);
    return { ...base, id, type: "TRANSPORT", transportId, transport: row, startAt: row.departAt, endAt: row.arriveAt, quantity: 4, price: row.price * 4 };
};

// Rencana keluarga Rina di Docs/ERD.md
const PLAN_ID = "00000000-0000-4000-8000-000000000001";

function rinaPlan() {
    return {
        id: PLAN_ID,
        status: "DISRUPTED",
        originCityId: "jakarta",
        endDate: new Date("2027-02-07"),
        items: [
            { ...trip("i1", "trn-kn72-20270205"), dependsOnItemId: null as string | null },
            {
                ...base,
                id: "i2",
                type: "HOTEL",
                room: { hotel: withCity(catalog.hotels.find((row) => row.id === "hotel-griya")!) },
                startAt: wib("2027-02-05T14:00"),
                endAt: wib("2027-02-07T12:00"),
                quantity: 1,
                price: 1_500_000,
            },
            {
                ...base,
                id: "i3",
                type: "ATTRACTION",
                attraction: withCity(catalog.attractions.find((row) => row.id === "atr-taman-sari")!),
                startAt: wib("2027-02-06T09:00"),
                endAt: wib("2027-02-06T11:00"),
                quantity: 4,
                price: 400_000,
            },
            trip("i4", "trn-kn73-20270207"),
        ],
    };
}

type Plan = ReturnType<typeof rinaPlan>;
let plan: Plan;

function disrupt(itemId: string, type: "CANCELED" | "DELAYED", delayMinutes: number | null = null) {
    plan.items.find((item) => item.id === itemId)!.disruptions = [{ id: "d1", type, delayMinutes, status: "OPEN" }];
}
const repair = (request?: RepairRequest) => createRepairs("user-1", PLAN_ID, request);
const errorCode = (request?: RepairRequest) =>
    repair(request).then(
        () => "berhasil",
        (error) => (error instanceof AppError ? error.code : Promise.reject(error)),
    );
const saved = () => vi.mocked(db.repairOption.create).mock.calls.map(([args]) => args.data);
const summary = (options: Awaited<ReturnType<typeof repair>>) =>
    options.map(({ label, priceDiff, isRecommended }) => [label, priceDiff, isRecommended]);

type FindArgs = { where: { mode?: string; origin: { cityId: string }; destination: { cityId: string }; departAt: { gte: Date; lt: Date } } };

beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ now: new Date("2026-12-30T10:00:00+07:00") }); // jam server
    vi.stubEnv("DEMO_NOW", "2027-02-05T06:00:00+07:00");
    plan = rinaPlan();

    vi.mocked(db.plan.findFirst).mockImplementation((async () => plan) as never);
    vi.mocked(db.transport.findUnique).mockImplementation((async ({ where }: { where: { id: string } }) =>
        transport(where.id) ?? null) as never);
    vi.mocked(db.transport.findMany).mockImplementation((async ({ where }: FindArgs) =>
        transports.filter(
            (row) =>
                row.origin.cityId === where.origin.cityId &&
                row.destination.cityId === where.destination.cityId &&
                row.departAt >= where.departAt.gte &&
                row.departAt < where.departAt.lt,
        )) as never);
    vi.mocked(db.repairChange.findMany).mockResolvedValue([]);
    vi.mocked(db.$transaction).mockImplementation((async (run: (tx: typeof db) => unknown) => run(db)) as never);
    vi.mocked(db.disruption.updateMany).mockResolvedValue({ count: 1 });
    type Change = { planItemId: string; transportId: string | null };
    vi.mocked(db.repairOption.create).mockImplementation((async ({ data }: { data: { label: string; changes: { create: Change[] } } }) => ({
        ...data,
        id: `o-${data.label}`,
        changes: data.changes.create.map((change) => ({
            ...change,
            transport: change.transportId ? transport(change.transportId) : null,
            planItem: plan.items.find((item) => item.id === change.planItemId),
        })),
    })) as never);
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
});

describe("createRepairs", () => {
    describe("kereta pergi Rina dibatalkan", () => {
        beforeEach(() => disrupt("i1", "CANCELED"));

        it("menyusun tiga pilihan sesuai ERD.md dan merekomendasikan bus", async () => {
            const options = await repair();

            for (const option of options) expect(repairOptionSchema.parse(option)).toEqual(option);
            expect(summary(options)).toEqual([
                ["CHEAPEST", -200_000, true],
                ["FASTEST", 1_800_000, false],
                ["COMFORTABLE", 250_000, false],
            ]);
            expect(options.map((option) => option.newTotal)).toEqual([4_500_000, 6_500_000, 4_950_000]);
            expect(options[0].changes).toEqual([
                {
                    itemId: "i1",
                    action: "REPLACE",
                    mode: "BUS",
                    before: "KN 72, 08.00–15.00",
                    after: "Bus Sinar Lintas, 11.00–20.00",
                    newPrice: 1_200_000,
                    fee: 0,
                },
            ]);
            expect(options[0].notes).toEqual(["Check-in hotel mundur ke malam"]);
            expect(options[1].changes).toMatchObject([{ itemId: "i1", after: "Angkasa Satu, 12.30–13.45", newPrice: 3_200_000 }]);
        });

        it("pilihan nyaman memindahkan kereta, hotel, dan wisata", async () => {
            const comfortable = (await repair())[2];

            expect(comfortable.changes).toEqual([
                { itemId: "i1", action: "REPLACE", mode: "TRAIN", before: "KN 72, Jumat 08.00", after: "KN 72, Sabtu 08.00", newPrice: 1_400_000, fee: 0 },
                { itemId: "i2", action: "UPDATE", mode: null, before: "Check-in Jumat", after: "Check-in Sabtu", newPrice: 1_500_000, fee: 250_000 },
                { itemId: "i3", action: "UPDATE", mode: null, before: "Sabtu 09.00", after: "Minggu 09.00", newPrice: 400_000, fee: 0 },
            ]);
            expect(comfortable.notes).toEqual(["Menginap berkurang 1 malam"]);
        });

        it("menyimpan pilihan PROPOSED 15 menit memakai jam server dan membatalkan yang lama", async () => {
            const options = await repair();

            expect(db.repairOption.updateMany).toHaveBeenCalledWith({
                where: { disruptionId: "d1", status: "PROPOSED" },
                data: { status: "REJECTED" },
            });
            expect(vi.mocked(db.repairOption.updateMany).mock.invocationCallOrder[0]).toBeLessThan(
                vi.mocked(db.repairOption.create).mock.invocationCallOrder[0],
            );
            expect(saved()).toHaveLength(3);
            for (const data of saved()) {
                expect(data).toMatchObject({ disruptionId: "d1", status: "PROPOSED", expiresAt: wib("2026-12-30T10:15") });
            }
            expect(saved()[2].changes?.create).toMatchObject([
                { planItemId: "i1", transportId: "trn-kn72-20270206" },
                { planItemId: "i2", transportId: null, startAt: wib("2027-02-06T14:00"), endAt: wib("2027-02-07T12:00") },
                { planItemId: "i3", transportId: null, startAt: wib("2027-02-07T09:00"), endAt: wib("2027-02-07T11:00") },
            ]);
            expect(options[0].expiresAt).toBe("2026-12-30T10:15:00+07:00");
        });

        it("tidak mengubah pesanan atau rencana", async () => {
            await repair();

            expect(db.plan.update).not.toHaveBeenCalled();
            expect(db.planItem.update).not.toHaveBeenCalled();
            expect(db.planItem.updateMany).not.toHaveBeenCalled();
        });

        it("avoidModes menyusun ulang tanpa bus", async () => {
            const options = await repair({ avoidModes: ["BUS"] });

            expect(summary(options)).toEqual([
                ["CHEAPEST", 250_000, true],
                ["FASTEST", 1_800_000, false],
            ]);
        });

        it("departAfter tepat di jam berangkat masih boleh", async () => {
            const atNoon = await repair({ departAfter: "2027-02-05T12:30:00+07:00" });
            const nextDay = await repair({ departAfter: "2027-02-05T18:01:00+07:00" });

            expect(atNoon.find(({ label }) => label === "FASTEST")?.priceDiff).toBe(1_800_000);
            // Bus Sabtu: -200.000 + biaya ubah hotel 250.000
            expect(summary(nextDay)[0]).toEqual(["CHEAPEST", 50_000, true]);
        });

        it("tidak menawarkan yang sudah berangkat menurut DEMO_NOW", async () => {
            vi.stubEnv("DEMO_NOW", "2027-02-05T11:00:00+07:00");

            expect(summary(await repair())[0]).toEqual(["CHEAPEST", 50_000, true]);
        });

        it("melewati keberangkatan yang kursinya ditahan gangguan lain", async () => {
            const bus = transport("trn-sl72-20270205");
            vi.mocked(db.repairChange.findMany).mockImplementation((async ({ where }: { where: { transportId: { in: string[] } } }) =>
                where.transportId.in.includes(bus.id)
                    ? [
                          {
                              transportId: bus.id,
                              option: { disruptionId: "d2", expiresAt: wib("2026-12-30T10:05") },
                              planItem: { quantity: bus.seatsLeft - 3 },
                          },
                      ]
                    : []) as never);

            expect(summary(await repair())[0]).toEqual(["CHEAPEST", 50_000, true]);
            expect(vi.mocked(db.repairChange.findMany).mock.calls[0][0]?.where).toMatchObject({
                option: { disruptionId: { not: "d1" } },
            });
        });

        it("transportId menghasilkan satu pilihan MANUAL", async () => {
            const options = await repair({ transportId: "trn-sl72-20270206" });

            expect(summary(options)).toEqual([["MANUAL", 50_000, true]]);
            expect(options[0].changes.map((change) => change.itemId)).toEqual(["i1", "i2", "i3"]);
        });

        it.each([
            ["tidak ada", "trn-x", "NOT_FOUND"],
            ["rutenya terbalik", "trn-kn73-20270206", "NO_OPTION"],
            ["yang sedang terganggu", "trn-kn72-20270205", "NO_OPTION"],
            ["jadwalnya bentrok", "trn-kn72-20270207", "NO_OPTION"],
        ])("menolak transportId yang %s", async (_, transportId, code) => {
            expect(await errorCode({ transportId })).toBe(code);
            expect(db.$transaction).not.toHaveBeenCalled();
        });

        it("NOT_AVAILABLE kalau kursi transportId tidak cukup", async () => {
            vi.mocked(db.transport.findMany).mockResolvedValue([
                { ...transport("trn-sl72-20270205"), seatsLeft: 3 },
            ] as never);

            expect(await errorCode({ transportId: "trn-sl72-20270205" })).toBe("NOT_AVAILABLE");
        });

        it("NO_OPTION tanpa menyentuh pilihan lama kalau tidak ada yang layak", async () => {
            expect(await errorCode({ avoidModes: ["TRAIN", "BUS", "PLANE"] })).toBe("NO_OPTION");
            expect(db.repairOption.updateMany).not.toHaveBeenCalled();
        });

        it("tidak menawarkan keberangkatan yang pernah terganggu di rencana ini", async () => {
            const old = { ...trip("i0", "trn-sl72-20270205"), status: "REPLACED", disruptions: [{ id: "d0", status: "RESOLVED" }] };
            plan.items.push(old);

            expect(summary(await repair())[0]).toEqual(["CHEAPEST", 50_000, true]);
        });

        it("INVALID_STATUS kalau gangguannya selesai lebih dulu", async () => {
            vi.mocked(db.disruption.updateMany).mockResolvedValue({ count: 0 });

            expect(await errorCode()).toBe("INVALID_STATUS");
            expect(db.repairOption.create).not.toHaveBeenCalled();
        });
    });

    describe("kereta pergi terlambat", () => {
        it("satu pilihan KEEP kalau tidak ada pesanan yang terdampak", async () => {
            disrupt("i1", "DELAYED", 180);
            const options = await repair();

            expect(summary(options)).toEqual([["KEEP", 0, true]]);
            expect(options[0]).toMatchObject({ changes: [], newTotal: 4_700_000 });
        });

        it("tetap naik kereta yang sama direkomendasikan kalau hotel hanya mundur ke malam", async () => {
            disrupt("i1", "DELAYED", 240);
            const options = await repair();

            expect(summary(options)).toEqual([
                ["KEEP", 0, true],
                ["CHEAPEST", -200_000, false],
                ["FASTEST", 1_800_000, false],
            ]);
            expect(options[0].notes).toEqual(["Check-in hotel mundur ke malam"]);
        });

        it("tetap naik kereta yang terlambat sampai besok hanya mengubah hotel", async () => {
            disrupt("i1", "DELAYED", 1020); // tiba Sabtu 08.00, wisata 09.00 masih sempat
            const comfortable = (await repair()).find(({ label }) => label === "COMFORTABLE");

            expect(comfortable).toMatchObject({ priceDiff: 250_000, changes: [{ itemId: "i2", action: "UPDATE", fee: 250_000 }] });
            expect(comfortable?.changes).toHaveLength(1);
        });
    });

    it("kereta pulang dibatalkan: hanya kereta pulang yang diganti", async () => {
        disrupt("i4", "CANCELED");
        const options = await repair();

        // Bus pulang 09.00 tidak bentrok dengan wisata Sabtu
        expect(options[0]).toMatchObject({ label: "CHEAPEST", priceDiff: -200_000, isRecommended: true });
        expect(options.flatMap((option) => option.changes.map((change) => change.itemId))).toEqual(options.map(() => "i4"));
    });

    describe("ruas tengah pada rencana beberapa kota", () => {
        const stay = (id: string, hotelId: string, dependsOnItemId: string, checkIn: string, checkOut: string) => ({
            ...base,
            id,
            type: "HOTEL",
            dependsOnItemId,
            room: { hotel: withCity(catalog.hotels.find((row) => row.id === hotelId)!) },
            startAt: new Date(checkIn),
            endAt: new Date(checkOut),
            quantity: 1,
            price: 500_000,
        });

        // Jakarta, Surabaya 2 malam, Denpasar 2 malam, lalu pulang; pesawat Surabaya–Denpasar dibatalkan
        beforeEach(() => {
            vi.stubEnv("DEMO_NOW", "2027-02-07T04:00:00+07:00");
            plan.endDate = new Date("2027-02-09");
            plan.items = [
                { ...trip("t1", "trn-qg202-20270205"), dependsOnItemId: null },
                stay("h1", "hotel-inap-gubeng", "t1", "2027-02-05T14:00:00+07:00", "2027-02-07T12:00:00+07:00"),
                { ...trip("t2", "trn-qg230-20270207"), dependsOnItemId: "t1" },
                stay("h2", "hotel-aston-denpasar", "t2", "2027-02-07T14:00:00+08:00", "2027-02-09T12:00:00+08:00"),
                { ...trip("t3", "trn-qg201-20270209"), dependsOnItemId: "t2" },
            ] as never;
            disrupt("t2", "CANCELED");
        });

        it("hanya menawarkan pengganti di tanggal check-out kota sebelumnya", async () => {
            const options = await repair();

            expect(options.length).toBeGreaterThan(0);
            const replaced = saved().flatMap(({ changes }) => changes!.create as { planItemId: string; transportId: string }[]);
            expect(replaced.every(({ planItemId, transportId }) => planItemId === "t2" && transportId.endsWith("20270207"))).toBe(true);
            for (const option of options) expect(repairOptionSchema.parse(option)).toEqual(option);
        });

        it("menulis jam berangkat WIB dan jam tiba WITA", async () => {
            const changes = (await repair()).map((option) => option.changes[0]);

            expect(changes).toMatchObject([
                { mode: "BUS", before: "Citilink, 07.45–09.45", after: "Gunung Harta, 05.30–18.30" },
                { mode: "PLANE", before: "Citilink, 07.45–09.45", after: "Lion Air, 12.45–14.45" },
            ]);
        });
    });

    it("NOT_FOUND untuk rencana yang bukan milik pengguna", async () => {
        vi.mocked(db.plan.findFirst).mockResolvedValue(null);

        expect(await errorCode()).toBe("NOT_FOUND");
        expect(vi.mocked(db.plan.findFirst).mock.calls[0][0]?.where).toEqual({ id: PLAN_ID, userId: "user-1" });
    });

    it("NOT_FOUND tanpa query database kalau planId bukan UUID", async () => {
        await expect(createRepairs("user-1", "bukan-uuid")).rejects.toMatchObject({ code: "NOT_FOUND" });
        expect(db.plan.findFirst).not.toHaveBeenCalled();
    });

    it("INVALID_STATUS kalau rencana tidak sedang terganggu", async () => {
        plan.status = "ACTIVE";

        expect(await errorCode()).toBe("INVALID_STATUS");
    });
});
