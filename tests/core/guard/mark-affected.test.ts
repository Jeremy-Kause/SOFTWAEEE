import { AppError, type GuardDisruption, type GuardItem, markAffected } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const wib = (value: string) => new Date(`${value}:00+07:00`);

function item(id: string, type: GuardItem["type"], startAt: string, endAt: string, dependsOnItemId: string | null = "i1") {
    return { id, type, status: "ACTIVE", dependsOnItemId, startAt: wib(startAt), endAt: wib(endAt) } satisfies GuardItem;
}

// Rencana keluarga Rina (Docs/ERD.md): kereta pergi tiba Jumat 5 Februari 2027 pukul 15.00.
const outbound = item("i1", "TRANSPORT", "2027-02-05T08:00", "2027-02-05T15:00", null);
const hotel = item("i2", "HOTEL", "2027-02-05T14:00", "2027-02-07T12:00");
const visit = item("i3", "ATTRACTION", "2027-02-06T09:00", "2027-02-06T11:00");
const inbound = item("i4", "TRANSPORT", "2027-02-07T16:00", "2027-02-07T23:00");
const rina = [outbound, hotel, visit, inbound];

const canceled: GuardDisruption = { itemId: "i1", type: "CANCELED", delayMinutes: null };
const delayed = (delayMinutes: number): GuardDisruption => ({ itemId: "i1", type: "DELAYED", delayMinutes });
const statuses = (items: GuardItem[], disruption: GuardDisruption) =>
    markAffected(items, disruption).map((mark) => mark.status);

function errorOf(items: GuardItem[], disruption: GuardDisruption) {
    try {
        markAffected(items, disruption);
    } catch (error) {
        if (error instanceof AppError) return { code: error.code, message: error.message };
        throw error;
    }
}

describe("markAffected", () => {
    describe("transportasi pergi dibatalkan", () => {
        it("menandai kereta, hotel, dan wisata Rina, sedangkan kereta pulang tetap aman", () => {
            expect(markAffected(rina, canceled)).toEqual([
                { id: "i1", status: "DISRUPTED", statusReason: "Transportasi ini dibatalkan." },
                {
                    id: "i2",
                    status: "AFFECTED",
                    statusReason: "Transportasi pergi dibatalkan, jadi jadwal check-in belum pasti.",
                },
                {
                    id: "i3",
                    status: "AFFECTED",
                    statusReason: "Transportasi pergi dibatalkan, jadi jadwal kunjungan belum pasti.",
                },
                { id: "i4", status: "ACTIVE", statusReason: null },
            ]);
        });

        it("aman kalau mulai tepat 24 jam setelah jam tiba lama", () => {
            const atLimit = item("i3", "ATTRACTION", "2027-02-06T15:00", "2027-02-06T17:00");

            expect(statuses([outbound, atLimit], canceled)).toEqual(["DISRUPTED", "ACTIVE"]);
        });

        it("terdampak kalau mulai 1 menit sebelum batas 24 jam, termasuk transportasi pulang", () => {
            const early = item("i4", "TRANSPORT", "2027-02-06T14:59", "2027-02-06T22:00");

            expect(markAffected([outbound, early], canceled)[1]).toEqual({
                id: "i4",
                status: "AFFECTED",
                statusReason: "Transportasi pergi dibatalkan, jadi jadwal pulang belum pasti.",
            });
        });

        it("tidak menandai pesanan yang tidak bergantung padanya", () => {
            expect(statuses([outbound, { ...hotel, dependsOnItemId: null }], canceled)).toEqual(["DISRUPTED", "ACTIVE"]);
        });
    });

    describe("transportasi pergi terlambat", () => {
        it("hotel aman kalau tiba tepat pukul 18.00 di hari check-in", () => {
            expect(markAffected(rina, delayed(180))).toEqual([
                {
                    id: "i1",
                    status: "DISRUPTED",
                    statusReason: "Transportasi ini terlambat 180 menit, diperkirakan tiba 5 Februari pukul 18.00 WIB.",
                },
                { id: "i2", status: "ACTIVE", statusReason: null },
                { id: "i3", status: "ACTIVE", statusReason: null },
                { id: "i4", status: "ACTIVE", statusReason: null },
            ]);
        });

        it("hanya hotel yang terdampak kalau tiba pukul 18.01", () => {
            const marks = markAffected(rina, delayed(181));

            expect(marks.map((mark) => mark.status)).toEqual(["DISRUPTED", "AFFECTED", "ACTIVE", "ACTIVE"]);
            expect(marks[1].statusReason).toBe(
                "Transportasi pergi diperkirakan tiba 5 Februari pukul 18.01 WIB, lewat pukul 18.00 di hari check-in.",
            );
        });

        it("hotel terdampak kalau tiba lewat tengah malam, walaupun jamnya sebelum 18.00", () => {
            expect(statuses([outbound, hotel], delayed(600))).toEqual(["DISRUPTED", "AFFECTED"]);
        });

        it("wisata aman kalau mulai tepat 60 menit setelah jam tiba baru", () => {
            // Tiba Sabtu 08.00, kunjungan 09.00
            expect(statuses([outbound, visit], delayed(1020))).toEqual(["DISRUPTED", "ACTIVE"]);
        });

        it("wisata terdampak kalau jaraknya 59 menit", () => {
            expect(markAffected([outbound, visit], delayed(1021))[1]).toEqual({
                id: "i3",
                status: "AFFECTED",
                statusReason:
                    "Transportasi pergi diperkirakan tiba 6 Februari pukul 08.01 WIB, jadi tidak ada jeda 60 menit sebelum kunjungan dimulai.",
            });
        });

        it("transportasi pulang memakai batas 60 menit yang sama", () => {
            const sameDay = item("i4", "TRANSPORT", "2027-02-05T18:00", "2027-02-05T23:00");

            expect(statuses([outbound, sameDay], delayed(120))).toEqual(["DISRUPTED", "ACTIVE"]);
            expect(markAffected([outbound, sameDay], delayed(121))[1]).toEqual({
                id: "i4",
                status: "AFFECTED",
                statusReason:
                    "Transportasi pergi diperkirakan tiba 5 Februari pukul 17.01 WIB, jadi tidak ada jeda 60 menit sebelum transportasi pulang berangkat.",
            });
        });
    });

    it.each([
        { itemId: "i4", type: "CANCELED", delayMinutes: null },
        { itemId: "i4", type: "DELAYED", delayMinutes: 600 },
    ] as const)("gangguan $type pada transportasi pulang tidak menandai pesanan lain", (disruption) => {
        expect(statuses(rina, disruption)).toEqual(["ACTIVE", "ACTIVE", "ACTIVE", "DISRUPTED"]);
    });

    it("melewati pesanan yang sudah diganti atau dibatalkan", () => {
        const items: GuardItem[] = [
            { ...outbound, id: "i0", status: "REPLACED" },
            outbound,
            { ...visit, status: "CANCELED" },
            hotel,
        ];

        expect(markAffected(items, canceled).map((mark) => mark.id)).toEqual(["i1", "i2"]);
    });

    it("menolak gangguan yang tidak menunjuk transportasi yang masih berlaku", () => {
        const expected = {
            code: "VALIDATION_ERROR",
            message: "Gangguan harus menunjuk transportasi yang masih berlaku.",
        };

        expect(errorOf(rina, { ...canceled, itemId: "i2" })).toEqual(expected);
        expect(errorOf(rina, { ...canceled, itemId: "x" })).toEqual(expected);
        expect(errorOf([{ ...outbound, status: "REPLACED" }], canceled)).toEqual(expected);
    });

    it.each([null, 0, -5])("menolak keterlambatan tanpa menit yang benar (%s)", (delayMinutes) => {
        expect(errorOf(rina, { itemId: "i1", type: "DELAYED", delayMinutes })).toEqual({
            code: "VALIDATION_ERROR",
            message: "delayMinutes wajib lebih dari 0 untuk DELAYED.",
        });
    });

    describe("rencana beberapa kota", () => {
        // Surabaya hanya transit; kereta ke Malang 90 menit setelah pesawat tiba, lalu bus ke Denpasar 2 hari kemudian
        const flight = { ...item("t1", "TRANSPORT", "2027-02-05T07:00", "2027-02-05T08:30", null) };
        const train = item("t2", "TRANSPORT", "2027-02-05T10:00", "2027-02-05T12:00", "t1");
        const malang = item("h2", "HOTEL", "2027-02-05T14:00", "2027-02-07T12:00", "t2");
        const bus = item("t3", "TRANSPORT", "2027-02-07T05:00", "2027-02-07T17:30", "t2");
        const trip = [flight, train, malang, bus];

        it("pembatalan merambat ke ruas berikutnya dalam 24 jam", () => {
            expect(markAffected(trip, { itemId: "t1", type: "CANCELED", delayMinutes: null })).toEqual([
                { id: "t1", status: "DISRUPTED", statusReason: "Transportasi ini dibatalkan." },
                { id: "t2", status: "AFFECTED", statusReason: "Transportasi sebelumnya dibatalkan, jadi jadwal berikutnya belum pasti." },
                { id: "h2", status: "AFFECTED", statusReason: "Transportasi sebelumnya dibatalkan, jadi jadwal check-in belum pasti." },
                { id: "t3", status: "ACTIVE", statusReason: null },
            ]);
        });

        it.each([
            [30, ["DISRUPTED", "ACTIVE", "ACTIVE", "ACTIVE"]],
            [31, ["DISRUPTED", "AFFECTED", "ACTIVE", "ACTIVE"]],
        ])("terlambat %i menit dinilai dari jeda ke ruas berikutnya", (delayMinutes, expected) => {
            expect(statuses(trip, { itemId: "t1", type: "DELAYED", delayMinutes })).toEqual(expected);
        });

        it("gangguan di ruas tengah tidak menyentuh kota sebelumnya", () => {
            expect(statuses(trip, { itemId: "t3", type: "CANCELED", delayMinutes: null })).toEqual([
                "ACTIVE",
                "ACTIVE",
                "ACTIVE",
                "DISRUPTED",
            ]);
        });
    });

    it("menilai batas 18.00 dan menulis jam menurut zona kota hotel", () => {
        const toBali = { ...item("t1", "TRANSPORT", "2027-02-05T14:00", "2027-02-05T16:00", null), utcOffset: 8 };
        const inBali = { ...item("h1", "HOTEL", "2027-02-05T13:00", "2027-02-07T11:00", "t1"), utcOffset: 8 };

        const [, late] = markAffected([toBali, inBali], { itemId: "t1", type: "DELAYED", delayMinutes: 61 });

        expect(statuses([toBali, inBali], { itemId: "t1", type: "DELAYED", delayMinutes: 60 })).toEqual(["DISRUPTED", "ACTIVE"]);
        expect(late.statusReason).toBe(
            "Transportasi pergi diperkirakan tiba 5 Februari pukul 18.01 WITA, lewat pukul 18.00 di hari check-in.",
        );
    });
});
