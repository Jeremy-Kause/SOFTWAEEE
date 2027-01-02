// Pengujian unit fungsi format rupiah, tanggal, jam lokal, durasi, penumpang berbayar, dan label status.
import { describe, expect, it } from "vitest";
import {
  countBillablePeople,
  formatCountdown,
  formatDateId,
  formatDateRange,
  formatDuration,
  formatPriceDiff,
  formatRupiah,
  formatShortDateTime,
  formatTime,
  itemStatusMeta,
  planStatusMeta,
  repairLabelMeta,
} from "@/lib/format";

describe("format tampilan TRAVELWAEEE", () => {
  it("memformat rupiah bulat dengan pemisah titik dan tanda minus", () => {
    expect(formatRupiah(4_700_000)).toBe("Rp4.700.000");
    expect(formatRupiah(0)).toBe("Rp0");
    expect(formatRupiah(-200_000)).toBe("-Rp200.000");
  });

  it("memformat selisih biaya perbaikan untuk kembali, tambah, dan nol", () => {
    expect(formatPriceDiff(-200_000)).toBe("Kembali Rp200.000");
    expect(formatPriceDiff(1_800_000)).toBe("Tambah Rp1.800.000");
    expect(formatPriceDiff(0)).toBe("Tidak ada selisih biaya");
  });

  it("memformat tanggal dan rentang tanggal dalam bahasa Indonesia", () => {
    expect(formatDateId("2027-02-05", true)).toBe("Jumat, 5 Februari 2027");
    expect(formatDateRange("2027-02-05", "2027-02-07")).toBe("5–7 Feb 2027");
    expect(formatDateRange("2027-01-30", "2027-02-02")).toBe("30 Jan – 2 Feb 2027");
  });

  it("memformat jam lokal beserta zonanya, durasi perjalanan, dan hitung mundur tahan kursi", () => {
    expect(formatTime("2027-02-05T08:00:00+07:00")).toBe("08.00 WIB");
    expect(formatTime("2027-02-05T18:30:00+08:00")).toBe("18.30 WITA");
    expect(formatShortDateTime("2027-02-05T14:55:00+09:00")).toBe("5 Feb, 14.55 WIT");
    // Terbang Jakarta–Jayapura melewati dua zona
    expect(formatDuration("2027-02-05T07:20:00+07:00", "2027-02-05T14:55:00+09:00")).toBe("5 jam 35 mnt");
    expect(formatDuration("2027-02-05T08:00:00+07:00", "2027-02-05T15:00:00+07:00")).toBe("7 jam");
    expect(formatDuration("2027-02-05T12:30:00+07:00", "2027-02-05T13:45:00+07:00")).toBe("1 jam 15 mnt");
    expect(formatCountdown(900)).toBe("15:00");
    expect(formatCountdown(-5)).toBe("00:00");
  });

  it("menghitung jumlah penumpang berbayar usia 3 tahun ke atas (ERD aturan 1)", () => {
    expect(countBillablePeople(2, [8, 5])).toBe(4);
    expect(countBillablePeople(2, [5, 2, 1])).toBe(3);
    expect(countBillablePeople(2, [3])).toBe(3);
  });

  it("memetakan label dan warna semantik untuk status rencana, pesanan, dan perbaikan", () => {
    expect(planStatusMeta("DISRUPTED")).toEqual({ label: "Ada Gangguan", tone: "danger" });
    expect(itemStatusMeta("AFFECTED")).toEqual({ label: "Terdampak", tone: "warn" });
    expect(repairLabelMeta("CHEAPEST").title).toBe("Paling Hemat");
    expect(repairLabelMeta("KEEP").title).toBe("Lanjutkan Jadwal");
  });
});
