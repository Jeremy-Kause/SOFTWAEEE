import { checkSchedule, type Schedule } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const wib = (value: string) => new Date(`${value}:00+07:00`);

// Rencana keluarga Rina (Docs/ERD.md): Jumat 5 sampai Minggu 7 Februari 2027.
const rina = {
    outbound: { departAt: wib("2027-02-05T08:00"), arriveAt: wib("2027-02-05T15:00") },
    hotel: { checkIn: "2027-02-05", checkOut: "2027-02-07" },
    attractions: [
        { name: "Taman Sari", date: "2027-02-06", openTime: "09:00", closeTime: "15:00", closedDays: [] as number[] },
    ],
    inbound: { departAt: wib("2027-02-07T16:00"), arriveAt: wib("2027-02-07T23:00") },
};
const visit = rina.attractions[0];
const arriving = (time: string) => ({ departAt: wib("2027-02-05T05:00"), arriveAt: wib(time) });
const leaving = (time: string) => ({ departAt: wib(time), arriveAt: wib("2027-02-08T12:00") });
const codes = (schedule: Schedule) => checkSchedule(schedule).clashes.map((clash) => clash.code);

describe("checkSchedule", () => {
    it("meloloskan rencana keluarga Rina", () => {
        expect(checkSchedule(rina)).toEqual({ ok: true, clashes: [] });
    });

    it("hanya memeriksa pesanan yang ada", () => {
        expect(checkSchedule({}).ok).toBe(true);
        expect(checkSchedule({ inbound: rina.inbound }).ok).toBe(true);
        expect(checkSchedule({ hotel: rina.hotel, attractions: [visit] }).ok).toBe(true);
    });

    describe("pergi ke hotel", () => {
        it("cocok kalau tiba 23.59 di tanggal check-in", () => {
            expect(codes({ ...rina, outbound: arriving("2027-02-05T23:59") })).toEqual([]);
        });

        it("cocok kalau tiba sebelum jam check-in", () => {
            expect(codes({ ...rina, outbound: arriving("2027-02-05T06:30") })).toEqual([]);
        });

        it("bentrok kalau tiba lewat tengah malam WIB", () => {
            const result = checkSchedule({ ...rina, outbound: arriving("2027-02-06T00:00") });

            expect(result).toEqual({
                ok: false,
                clashes: [
                    { code: "ARRIVES_AFTER_CHECK_IN", message: "Transportasi pergi tiba setelah tanggal check-in hotel." },
                ],
            });
        });
    });

    describe("pergi ke wisata", () => {
        const sameDay = { attractions: [{ ...visit, date: "2027-02-05" }] };

        it("cocok kalau kunjungan mulai tepat 60 menit setelah tiba", () => {
            expect(codes({ ...sameDay, outbound: arriving("2027-02-05T08:00") })).toEqual([]);
        });

        it("bentrok kalau jaraknya 59 menit", () => {
            const result = checkSchedule({ ...sameDay, outbound: arriving("2027-02-05T08:01") });

            expect(result.clashes).toEqual([
                {
                    code: "VISIT_TOO_SOON",
                    message: "Kunjungan ke Taman Sari harus mulai minimal 60 menit setelah transportasi pergi tiba.",
                },
            ]);
        });
    });

    describe("jam wisata", () => {
        it("cocok kalau kunjungan selesai tepat saat tutup", () => {
            expect(codes({ attractions: [{ ...visit, closeTime: "11:00" }] })).toEqual([]);
        });

        it("bentrok kalau tutup sebelum kunjungan selesai", () => {
            const result = checkSchedule({ attractions: [{ ...visit, closeTime: "10:59" }] });

            expect(result.clashes).toEqual([
                { code: "VISIT_AFTER_CLOSING", message: "Taman Sari tutup sebelum kunjungan 2 jam selesai." },
            ]);
        });

        it("bentrok di hari tutup, dengan 0 berarti Minggu", () => {
            const sunday = { ...visit, date: "2027-02-07", closedDays: [0] };

            expect(checkSchedule({ attractions: [sunday] }).clashes).toEqual([
                { code: "ATTRACTION_CLOSED", message: "Taman Sari tutup di hari kunjungan." },
            ]);
            expect(codes({ attractions: [{ ...sunday, date: "2027-02-06" }] })).toEqual([]);
        });
    });

    describe("wisata ke pulang", () => {
        const lastDay = { attractions: [{ ...visit, date: "2027-02-07" }] };

        it("cocok kalau pulang tepat 60 menit setelah kunjungan selesai", () => {
            expect(codes({ ...lastDay, inbound: leaving("2027-02-07T12:00") })).toEqual([]);
        });

        it("bentrok kalau jaraknya 59 menit", () => {
            const result = checkSchedule({ ...lastDay, inbound: leaving("2027-02-07T11:59") });

            expect(result.clashes).toEqual([
                {
                    code: "RETURN_TOO_SOON_AFTER_VISIT",
                    message: "Transportasi pulang harus berangkat minimal 60 menit setelah kunjungan ke Taman Sari selesai.",
                },
            ]);
        });
    });

    describe("hotel ke pulang", () => {
        it("cocok kalau pulang pagi sebelum jam check-out", () => {
            expect(codes({ ...rina, inbound: leaving("2027-02-07T00:00") })).toEqual([]);
        });

        it.each(["2027-02-06T23:59", "2027-02-08T00:00"])("bentrok kalau pulang di luar tanggal check-out (%s)", (time) => {
            const result = checkSchedule({ hotel: rina.hotel, inbound: leaving(time) });

            expect(result.clashes).toEqual([
                {
                    code: "RETURN_NOT_ON_CHECK_OUT",
                    message: "Transportasi pulang harus berangkat di tanggal check-out hotel.",
                },
            ]);
        });
    });

    describe("pergi ke pulang", () => {
        it("cocok kalau pulang tepat 60 menit setelah tiba", () => {
            expect(codes({ outbound: rina.outbound, inbound: leaving("2027-02-05T16:00") })).toEqual([]);
        });

        it("bentrok kalau jaraknya 59 menit", () => {
            const result = checkSchedule({ outbound: rina.outbound, inbound: leaving("2027-02-05T15:59") });

            expect(result.clashes).toEqual([
                {
                    code: "RETURN_TOO_SOON_AFTER_ARRIVAL",
                    message: "Transportasi pulang harus berangkat minimal 60 menit setelah transportasi pergi tiba.",
                },
            ]);
        });
    });

    it("mengembalikan semua pelanggaran sekaligus, dan memeriksa setiap wisata", () => {
        const schedule = {
            ...rina,
            outbound: arriving("2027-02-06T10:00"),
            attractions: [visit, { ...visit, name: "Prambanan", date: "2027-02-07", closedDays: [0] }],
            inbound: leaving("2027-02-07T11:30"),
        };

        expect(codes(schedule)).toEqual([
            "ARRIVES_AFTER_CHECK_IN",
            "VISIT_TOO_SOON",
            "ATTRACTION_CLOSED",
            "RETURN_TOO_SOON_AFTER_VISIT",
        ]);
    });
});
