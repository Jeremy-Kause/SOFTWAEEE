// Pengujian pemetaan pesan error login Better Auth agar INVALID_ORIGIN tidak disalahartikan sebagai sandi salah.
import { describe, expect, it } from "vitest";
import { formatAuthErrorMessage } from "@/lib/auth-client";

describe("formatAuthErrorMessage", () => {
  it("memetakan 403 INVALID_ORIGIN ke pesan konfigurasi BETTER_AUTH_URL", () => {
    const msg = formatAuthErrorMessage({ status: 403, code: "INVALID_ORIGIN", message: "Invalid origin" });
    expect(msg).toContain("BETTER_AUTH_URL");
    expect(msg).not.toContain("Kata sandi");
    expect(msg).not.toContain("kata sandi");
  });

  it("memetakan pesan containing origin tanpa status 403 ke pesan BETTER_AUTH_URL", () => {
    expect(formatAuthErrorMessage({ message: "Invalid origin" })).toContain("BETTER_AUTH_URL");
  });

  it("memetakan 401 dan error kredensial ke pesan email/kata sandi tidak cocok", () => {
    expect(formatAuthErrorMessage({ status: 401, message: "Unauthorized" })).toBe(
      "Email atau kata sandi akun demo tidak cocok.",
    );
    expect(formatAuthErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid email or password" })).toBe(
      "Email atau kata sandi akun demo tidak cocok.",
    );
    expect(formatAuthErrorMessage({ message: "Invalid credentials" })).toBe(
      "Email atau kata sandi akun demo tidak cocok.",
    );
  });

  it("mempertahankan pesan error umum lain atau memberi pesan fallback", () => {
    expect(formatAuthErrorMessage({ status: 500, message: "Database timeout" })).toBe("Database timeout");
    expect(formatAuthErrorMessage({ status: 500 })).toBe(
      "Gagal masuk ke akun demo. Pastikan database sudah terhubung dan di-seed.",
    );
  });
});
