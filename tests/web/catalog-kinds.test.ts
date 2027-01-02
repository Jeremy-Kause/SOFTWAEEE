// Pengujian katalog pertama yang dibuka untuk satu kota tujuan.
import { describe, expect, it } from "vitest";
import { defaultOrigin, kindForCity } from "@/lib/catalog-kinds";

describe("kindForCity", () => {
  it("membuka kereta kalau ada, selain itu pesawat", () => {
    expect(kindForCity("bandung")).toBe("trains");
    expect(kindForCity("denpasar")).toBe("flights");
  });

  it("memakai kota asal lain untuk tujuan Jakarta", () => {
    expect(defaultOrigin("jakarta")).toBe("yogyakarta");
    expect(kindForCity("jakarta")).toBe("trains");
  });

  it("membuka hotel untuk kota yang tidak dikenal, tanpa gagal", () => {
    expect(kindForCity("ambon")).toBe("hotels");
  });
});
