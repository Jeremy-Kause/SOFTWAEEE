import { planTotal, priceDiff } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("planTotal", () => {
    it("menjumlahkan pesanan yang masih berlaku", () => {
        const items = [
            { price: 1_400_000, status: "DISRUPTED" },
            { price: 1_500_000, status: "AFFECTED" },
            { price: 400_000, status: "ACTIVE" },
        ];

        expect(planTotal(items)).toBe(3_300_000);
    });

    it("tidak menghitung pesanan yang diganti atau dibatalkan", () => {
        const items = [
            { price: 1_400_000, status: "REPLACED" },
            { price: 400_000, status: "CANCELED" },
            { price: 1_200_000, status: "ACTIVE" },
        ];

        expect(planTotal(items)).toBe(1_200_000);
    });
});

describe("priceDiff", () => {
    it("bernilai minus kalau pengganti lebih murah", () => {
        const changes = [{ oldPrice: 1_400_000, newPrice: 1_200_000, fee: 0 }];

        expect(priceDiff(changes)).toBe(-200_000);
    });

    it("menambahkan biaya ubah dari semua perubahan", () => {
        const changes = [
            { oldPrice: 1_400_000, newPrice: 1_400_000, fee: 0 },
            { oldPrice: 1_500_000, newPrice: 1_500_000, fee: 250_000 },
            { oldPrice: 400_000, newPrice: 400_000, fee: 0 },
        ];

        expect(priceDiff(changes)).toBe(250_000);
    });
});