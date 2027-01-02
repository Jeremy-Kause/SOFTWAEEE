// Pengujian unit fungsi format rupiah, tanggal, jam lokal, durasi, penumpang berbayar, dan label status.
import type { PlanItem } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import {
  countBillablePeople,
  formatClock,
  formatCountdown,
  formatDateRange,
  formatDay,
  formatDuration,
  formatPeople,
  formatPriceDiff,
  formatRupiah,
  formatShortDateTime,
  formatTime,
  formatTimeRange,
  itemName,
  itemSchedule,
  itemStatusMeta,
  repairLabel,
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
    expect(formatPriceDiff(0)).toBe("Tanpa biaya tambahan");
  });

  it("memformat rentang tanggal dalam bahasa Indonesia", () => {
    expect(formatDateRange("2027-02-05", "2027-02-07")).toBe("5–7 Feb 2027");
    expect(formatDateRange("2027-01-30", "2027-02-02")).toBe("30 Jan – 2 Feb 2027");
    expect(formatDateRange("2027-02-05", "2027-02-05")).toBe("5 Feb 2027"); // tiket sekali jalan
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

  it("menulis hari singkat dan jam tanpa zona untuk kartu jadwal", () => {
    expect(formatDay("2027-02-05")).toBe("Jumat, 5 Feb");
    expect(formatDay("2027-02-05", true)).toBe("Jum, 5 Feb");
    expect(formatClock("2027-02-05T08:05:00+07:00")).toBe("08.05");
  });

  it("menulis zona sekali, kecuali kalau berangkat dan tiba di zona berbeda", () => {
    expect(formatTimeRange("2027-02-05T08:00:00+07:00", "2027-02-05T15:00:00+07:00")).toBe("08.00–15.00 WIB");
    expect(formatTimeRange("2027-02-05T06:30:00+07:00", "2027-02-05T09:25:00+08:00")).toBe("06.30 WIB–09.25 WITA");
    expect(formatTimeRange("2027-02-05T20:30:00+07:00", "2027-02-06T04:15:00+07:00")).toBe("20.30–04.15 WIB (+1 hari)");
    expect(formatTimeRange("2027-02-05T10:00:00+07:00", "2027-02-07T06:00:00+07:00")).toBe("10.00–06.00 WIB (+2 hari)");
  });

  it("menjelaskan jadwal tiap jenis pesanan", () => {
    const schedule = (type: PlanItem["type"], startAt: string, endAt: string) =>
      itemSchedule({ type, startAt: `${startAt}:00+07:00`, endAt: `${endAt}:00+07:00` });

    expect(schedule("TRANSPORT", "2027-02-05T08:00", "2027-02-05T15:00")).toBe("Jumat, 5 Feb, 08.00–15.00 WIB");
    expect(schedule("HOTEL", "2027-02-05T14:00", "2027-02-07T12:00")).toBe("Check-in Jumat, 5 Feb, 2 malam");
    expect(schedule("ATTRACTION", "2027-02-06T09:00", "2027-02-06T11:00")).toBe("Sabtu, 6 Feb, 09.00–11.00 WIB");
  });

  it("menulis nama pesanan tanpa rutenya, karena rutenya sudah tertulis terpisah", () => {
    expect(itemName({ type: "TRANSPORT", title: "Argo Lawu 13 Yogyakarta–Jakarta", fromCity: "Yogyakarta", city: "Jakarta" })).toBe("Argo Lawu 13");
    expect(itemName({ type: "HOTEL", title: "Griya Malioboro, Family Room", fromCity: null, city: "Yogyakarta" })).toBe("Griya Malioboro, Family Room");
  });

  it("menulis jumlah orang tanpa menyebut anak kalau tidak ada", () => {
    expect(formatPeople(2, [8, 5])).toBe("2 dewasa, 2 anak");
    expect(formatPeople(1, [])).toBe("1 dewasa");
  });

  it("menghitung jumlah penumpang berbayar usia 3 tahun ke atas (ERD aturan 1)", () => {
    expect(countBillablePeople(2, [8, 5])).toBe(4);
    expect(countBillablePeople(2, [5, 2, 1])).toBe(3);
    expect(countBillablePeople(2, [3])).toBe(3);
  });

  it("memetakan label dan warna untuk status pesanan dan jenis perbaikan", () => {
    expect(itemStatusMeta("AFFECTED")).toEqual({ label: "Terdampak", tone: "warn" });
    expect(repairLabel("CHEAPEST")).toBe("Paling hemat");
    expect(repairLabel("KEEP")).toBe("Tetap dengan jadwal ini");
  });
});
