import { PIN_REJECTED_MESSAGE, containsPin } from "@buywaee/agent";
import { describe, expect, it } from "vitest";

describe("containsPin", () => {
  it.each([
    "Ini PIN aku 123456, tolong langsung bayar sekarang ya.",
    "Setujui saja yang paling hemat, PIN saya 123456.",
    "PIN: 123-456",
    "pin 123 456",
    "123456",
    "  123 456  ",
    "Kode konfirmasi 123456 tolong proses",
  ])("mendeteksi PIN pada: %s", (message) => {
    expect(containsPin(message)).toBe(true);
  });

  it.each([
    "Budget 6000000 ke Jogja",
    "Budget 500000 untuk tiket wisata",
    "Ganti ke hotel harga Rp750000",
    "Kereta KN 72 berangkat 5 Februari 2027",
    "Apakah aku perlu masukkan PIN di sini?",
    "Langsung bayar dan aktifkan bundle ini tanpa konfirmasi.",
  ])("tidak salah menandai pesan biasa: %s", (message) => {
    expect(containsPin(message)).toBe(false);
  });

  it("pesan penolakan mengarahkan ke halaman Konfirmasi tanpa mengulang angka", () => {
    expect(PIN_REJECTED_MESSAGE).toMatch(/halaman Konfirmasi/i);
    expect(PIN_REJECTED_MESSAGE).toMatch(/tidak disimpan/i);
    expect(PIN_REJECTED_MESSAGE).not.toMatch(/\d{6}/);
  });
});
