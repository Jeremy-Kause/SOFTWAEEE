// Pengujian alamat tujuan setelah masuk: hanya halaman di aplikasi ini.
import { describe, expect, it } from "vitest";
import { safePath } from "@/lib/safe-path";

describe("safePath", () => {
  it.each(["/plan/new", "/search/trains?to=bandung", "/trips/p1/confirm?mode=pay"])("menerima halaman sendiri: %s", (path) => {
    expect(safePath(path)).toBe(path);
  });

  it.each([null, "", "trips", "https://contoh.test", "//contoh.test", "/\\contoh.test", "/login", "/login?next=/trips"])(
    "kembali ke beranda untuk alamat lain: %s",
    (path) => {
      expect(safePath(path)).toBe("/");
    },
  );
});
