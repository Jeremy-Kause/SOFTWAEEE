import { budgetSuggestions } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const nights = { kind: "NIGHTS" as const, label: "Kurangi 1 malam", total: 3_500_000 };
const otherNights = { kind: "NIGHTS" as const, label: "Kurangi 1 malam lain", total: 3_600_000 };
const mode = { kind: "MODE" as const, label: "Ganti moda ke bus", total: 3_800_000 };
const dates = { kind: "DATES" as const, label: "Berangkat hari Kamis", total: 4_300_000 };

describe("budgetSuggestions", () => {
    it("menulis total dan apakah masuk budget, dari yang termurah", () => {
        const suggestions = budgetSuggestions([mode, nights], 4_300_000, 3_500_000);

        expect(suggestions).toEqual([
            "Kurangi 1 malam: total Rp3.500.000, masuk budget",
            "Ganti moda ke bus: total Rp3.800.000, masih Rp300.000 di atas budget",
        ]);
    });

    it("membuang perubahan yang tidak lebih murah", () => {
        const suggestions = budgetSuggestions([dates, { ...mode, total: 5_000_000 }], 4_300_000, 3_000_000);

        expect(suggestions).toEqual([]);
    });

    it("memakai satu saran per jenis kalau sudah ada 2 jenis", () => {
        const suggestions = budgetSuggestions([otherNights, nights, mode], 4_300_000, 4_000_000);

        expect(suggestions).toEqual([
            "Kurangi 1 malam: total Rp3.500.000, masuk budget",
            "Ganti moda ke bus: total Rp3.800.000, masuk budget",
        ]);
    });

    it("menambah saran sejenis kalau hanya ada 1 jenis", () => {
        const suggestions = budgetSuggestions([nights, otherNights, dates], 4_300_000, 4_000_000);

        expect(suggestions).toEqual([
            "Kurangi 1 malam: total Rp3.500.000, masuk budget",
            "Kurangi 1 malam lain: total Rp3.600.000, masuk budget",
        ]);
    });
});
