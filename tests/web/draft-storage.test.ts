// Pengujian penyimpanan draf di browser: tujuan dari tautan, data rusak, dan penyimpanan yang ditolak.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearDraft, readDraft, saveDraft } from "@/lib/draft-storage";
import type { TripDraft } from "@/lib/trip-draft";

const stored = new Map<string, string>();
beforeEach(() => {
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
    removeItem: (key: string) => stored.delete(key),
  });
});
afterEach(() => {
  stored.clear();
  vi.unstubAllGlobals();
});

const picked: TripDraft = {
  ...readDefault(),
  to: "bandung",
  picks: [{ kind: "ATTRACTION", date: "2027-02-06", people: 4, item: { id: "atr-saung-udjo" } as never }],
};
function readDefault(): TripDraft {
  vi.stubGlobal("sessionStorage", undefined);
  return readDraft(null);
}

describe("readDraft", () => {
  it("mulai dari perjalanan contoh kalau belum ada yang disimpan", () => {
    expect(readDraft(null)).toEqual({
      from: "jakarta",
      to: "yogyakarta",
      roundTrip: true,
      startDate: "2027-02-05",
      endDate: "2027-02-07",
      adults: 2,
      childAges: [8, 5],
      picks: [],
    });
  });

  it("melanjutkan draf yang disimpan", () => {
    saveDraft(picked);

    expect(readDraft(null)).toEqual(picked);
    expect(readDraft("bandung")).toEqual(picked);
  });

  it("melepas pilihan kota lama kalau tautannya menuju kota lain", () => {
    saveDraft(picked);

    expect(readDraft("denpasar")).toEqual({ ...picked, to: "denpasar", picks: [] });
  });

  it("memindahkan kota asal kalau sama dengan tujuan", () => {
    expect(readDraft("jakarta")).toMatchObject({ from: "yogyakarta", to: "jakarta" });
  });

  it("mengabaikan kota yang tidak dikenal dan data yang rusak", () => {
    stored.set("tw-draft", "{rusak");

    expect(readDraft("ambon").to).toBe("yogyakarta");
  });

  it("tidak gagal kalau browser menolak penyimpanan", () => {
    vi.stubGlobal("sessionStorage", undefined);

    expect(() => saveDraft(picked)).not.toThrow();
    expect(() => clearDraft()).not.toThrow();
  });
});
