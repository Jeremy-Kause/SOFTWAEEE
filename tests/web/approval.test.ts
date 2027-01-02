// Pengujian apa yang disetujui di halaman Konfirmasi, jumlah uangnya, dan kekurangan saldonya.
import type { Plan } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { amountOf, findApproval, shortageOf } from "@/lib/approval";

const train = { id: "i1", type: "TRANSPORT", price: 1_400_000 };
const option = { id: "o1", priceDiff: -200_000 };
const plan = (status: Plan["status"]) =>
  ({
    status,
    total: 4_700_000,
    items: [train, { id: "i2", type: "HOTEL", price: 1_500_000 }],
    disruption: status === "DISRUPTED" ? { itemId: "i1" } : null,
    repairOptions: status === "DISRUPTED" ? [option] : [],
  }) as unknown as Plan;

describe("findApproval", () => {
  it("membayar rencana draf, apa pun alamatnya", () => {
    expect(findApproval(plan("DRAFT"), null, null)).toEqual({ kind: "PAY" });
    expect(findApproval(plan("DRAFT"), "refund", null)).toEqual({ kind: "PAY" });
  });

  it("menyetujui pilihan pengganti atau mengembalikan dana saat ada gangguan", () => {
    expect(findApproval(plan("DISRUPTED"), "repair", "o1")).toEqual({ kind: "REPAIR", option });
    expect(findApproval(plan("DISRUPTED"), "refund", null)).toEqual({ kind: "REFUND", canceled: train });
  });

  it("tidak menyetujui apa pun kalau sudah dibayar atau pilihannya sudah tidak ada", () => {
    expect(findApproval(plan("ACTIVE"), "refund", null)).toBeNull();
    expect(findApproval(plan("DISRUPTED"), "repair", "pilihan-lama")).toBeNull();
  });
});

describe("amountOf", () => {
  it("menghitung yang dipotong dari saldo, minus kalau uangnya kembali", () => {
    expect(amountOf(plan("DRAFT"), { kind: "PAY" })).toBe(4_700_000);
    expect(amountOf(plan("DISRUPTED"), findApproval(plan("DISRUPTED"), "repair", "o1")!)).toBe(-200_000);
    expect(amountOf(plan("DISRUPTED"), findApproval(plan("DISRUPTED"), "refund", null)!)).toBe(-1_400_000);
  });
});

describe("shortageOf", () => {
  it("menghitung kekurangan saldo, nol kalau cukup atau uangnya kembali", () => {
    expect(shortageOf(4_700_000, 1_000_000)).toBe(3_700_000);
    expect(shortageOf(4_700_000, 4_700_000)).toBe(0);
    expect(shortageOf(-1_400_000, 0)).toBe(0);
  });

  it("tidak menuduh saldo kurang selama saldonya belum dimuat", () => {
    expect(shortageOf(4_700_000, undefined)).toBe(0);
  });
});
