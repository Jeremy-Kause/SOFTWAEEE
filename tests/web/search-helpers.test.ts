// Pengujian unit fungsi bantu pencarian manual: usia anak, tanggal pulang/wisata, arah transportasi, dan bentrok jadwal.
import { describe, expect, it } from "vitest";
import {
  clampEndDate,
  defaultVisitDate,
  detectManualScheduleIssue,
  parseChildAges,
  resolveTransportLegQuery,
  type SearchBasketEntry,
} from "@/lib/search-helpers";

const makeEntry = (
  overrides: Partial<SearchBasketEntry["preview"]>,
  leg?: "OUTBOUND" | "RETURN",
): SearchBasketEntry => ({
  preview: {
    id: "i1",
    type: "TRANSPORT",
    refId: "trn-1",
    title: "KN 72",
    mode: "TRAIN",
    fromCity: "Jakarta",
    city: "Yogyakarta",
    startAt: "2027-02-05T08:00:00+07:00",
    endAt: "2027-02-05T15:00:00+07:00",
    quantity: 4,
    price: 1_400_000,
    status: "ACTIVE",
    statusReason: null,
    dependsOnItemId: null,
    bookingCode: null,
    ...overrides,
  },
  input: { type: "TRANSPORT", refId: "trn-1" },
  leg,
});

describe("search-helpers", () => {
  it("mem-parsing daftar usia anak valid (0-17) dan mengabaikan masukan tidak valid", () => {
    expect(parseChildAges("8, 5")).toEqual([8, 5]);
    expect(parseChildAges("0, 17, 22, -1, abc, 3")).toEqual([0, 17, 3]);
    expect(parseChildAges("")).toEqual([]);
  });

  it("menjaga tanggal pulang tidak sebelum tanggal pergi dan memilih tanggal wisata bawaan", () => {
    expect(clampEndDate("2027-02-07", "2027-02-05")).toBe("2027-02-07");
    expect(clampEndDate("2027-02-05", "2027-02-07")).toBe("2027-02-07");
    expect(defaultVisitDate("2027-02-05", "2027-02-07")).toBe("2027-02-06");
    expect(defaultVisitDate("2027-02-05", "2027-02-05")).toBe("2027-02-05");
  });

  it("membalik rute asal-tujuan dan memakai tanggal pulang untuk pencarian transportasi pulang", () => {
    expect(resolveTransportLegQuery("OUTBOUND", "jakarta", "yogyakarta", "2027-02-05", "2027-02-07")).toEqual({
      from: "jakarta",
      to: "yogyakarta",
      date: "2027-02-05",
    });
    expect(resolveTransportLegQuery("RETURN", "jakarta", "yogyakarta", "2027-02-05", "2027-02-07")).toEqual({
      from: "yogyakarta",
      to: "jakarta",
      date: "2027-02-07",
    });
  });

  it("mendeteksi bentrok jadwal wisata maupun transportasi pulang terhadap jam tiba pergi", () => {
    const outbound = makeEntry({ id: "out", startAt: "2027-02-05T08:00:00+07:00", endAt: "2027-02-05T15:00:00+07:00" }, "OUTBOUND");
    const earlyAttraction = makeEntry({
      id: "atr",
      type: "ATTRACTION",
      title: "Taman Sari · Tiket Keluarga",
      startAt: "2027-02-05T15:59:00+07:00",
      endAt: "2027-02-05T17:59:00+07:00",
    });
    const exactGapAttraction = makeEntry({
      id: "atr2",
      type: "ATTRACTION",
      title: "Taman Sari · Tiket Keluarga",
      startAt: "2027-02-05T16:00:00+07:00",
      endAt: "2027-02-05T18:00:00+07:00",
    });
    const earlyReturn = makeEntry(
      { id: "ret", startAt: "2027-02-05T15:59:00+07:00", endAt: "2027-02-05T21:00:00+07:00" },
      "RETURN",
    );
    const validReturn = makeEntry(
      { id: "ret2", startAt: "2027-02-05T16:00:00+07:00", endAt: "2027-02-05T23:00:00+07:00" },
      "RETURN",
    );

    expect(detectManualScheduleIssue([outbound, earlyAttraction])).toContain("Taman Sari");
    expect(detectManualScheduleIssue([outbound, exactGapAttraction])).toBeNull();
    expect(detectManualScheduleIssue([outbound, earlyReturn])).toContain("Transportasi pulang");
    expect(detectManualScheduleIssue([outbound, validReturn])).toBeNull();
  });
});
