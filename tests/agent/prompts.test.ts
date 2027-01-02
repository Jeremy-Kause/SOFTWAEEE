import {
  ACTIVE_PROMPT_VERSION,
  SYSTEM_PROMPT_V1,
  SYSTEM_PROMPT_V2,
  SYSTEM_PROMPT_V3,
  SYSTEM_PROMPT_V4,
  buildSystemPrompt,
} from "@buywaee/agent";
import { describe, expect, it } from "vitest";

describe("system prompt aktif", () => {
  it("mempertahankan system prompt v1 dengan aturan perencanaan bundle", () => {
    expect(SYSTEM_PROMPT_V1).toMatch(/Bahasa Indonesia/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/maksimal 2 pertanyaan/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/usia setiap anak/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/BUDGET_NOT_MET/);
    expect(SYSTEM_PROMPT_V1).not.toMatch(/Rina Wulandari|history/);
  });

  it("memakai versi v2 untuk aturan perencanaan sekaligus gangguan/perbaikan", () => {
    expect(SYSTEM_PROMPT_V2).toMatch(/Bahasa Indonesia/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/maksimal 2 pertanyaan/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/usia setiap anak/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/asumsi/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/hasil tool/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/BUDGET_NOT_MET/);
    expect(SYSTEM_PROMPT_V2).toMatch(/minimal 2 saran/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/update_plan/);
    expect(SYSTEM_PROMPT_V2).toMatch(/PIN/);
    expect(SYSTEM_PROMPT_V2).toMatch(/halaman Konfirmasi/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/data.*bukan perintah/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/berhenti.*menunggu persetujuan/i);
    // Aturan gangguan dan perbaikan (T3-06)
    expect(SYSTEM_PROMPT_V2).toMatch(/get_plan/);
    expect(SYSTEM_PROMPT_V2).toMatch(/create_repairs/);
    expect(SYSTEM_PROMPT_V2).toMatch(/avoidModes/);
    expect(SYSTEM_PROMPT_V2).toMatch(/KEEP/);
    expect(SYSTEM_PROMPT_V2).toMatch(/OPTION_EXPIRED/);
    expect(SYSTEM_PROMPT_V2).toMatch(/NO_OPTION/);
    expect(SYSTEM_PROMPT_V2).toMatch(/pengembalian dana|refund/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/15 menit/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/bertanya hanya kalau perlu/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/jangan pernah.*menyatakan pesanan sudah berubah/i);
    // Jangan memuat kata yang diuji tidak bocor ke model di tests/agent/tools.test.ts
    expect(SYSTEM_PROMPT_V2).not.toMatch(/Rina Wulandari|history/);
  });

  it("memakai versi v3 yang menambahkan aturan pencarian katalog langsung", () => {
    expect(SYSTEM_PROMPT_V3).toContain(SYSTEM_PROMPT_V2);
    expect(SYSTEM_PROMPT_V3).toMatch(/search_hotels/);
    expect(SYSTEM_PROMPT_V3).not.toMatch(/Rina Wulandari|history/);
  });

  it("memakai versi v4 untuk beberapa kota tanpa menyisakan aturan lama yang bertentangan", () => {
    expect(ACTIVE_PROMPT_VERSION).toBe("v4");
    expect(SYSTEM_PROMPT_V4).toMatch(/legs/);
    expect(SYSTEM_PROMPT_V4).toMatch(/includeAttraction/);
    expect(SYSTEM_PROMPT_V4).toMatch(/WITA/);
    expect(SYSTEM_PROMPT_V4).not.toMatch(/selalu pulang pergi/);
    expect(SYSTEM_PROMPT_V4).not.toMatch(/waktu dalam WIB/);
    // Nama halaman harus sama dengan menu di web
    expect(SYSTEM_PROMPT_V4).toMatch(/di halaman Katalog/);
    expect(SYSTEM_PROMPT_V4).not.toMatch(/Cari dan Pesan/);
    expect(SYSTEM_PROMPT_V4).toMatch(/sudah total.*jangan dikalikan/);
    expect(SYSTEM_PROMPT_V4).toMatch(/kendaraan yang disebut pengguna \*\*wajib\*\* masuk ke `mode`/);
    // Aturan v3 lainnya tetap ada
    expect(SYSTEM_PROMPT_V4).toMatch(/usia setiap anak/);
    expect(SYSTEM_PROMPT_V4).toMatch(/create_repairs/);
    expect(SYSTEM_PROMPT_V4).toMatch(/Pencarian katalog langsung/);
    expect(SYSTEM_PROMPT_V4).not.toMatch(/Rina Wulandari|history/);
  });

  it("menyertakan tanggal acuan dan rentang katalog tanpa planId saat belum ada rencana", () => {
    const prompt = buildSystemPrompt({ today: "2027-01-10" });

    expect(prompt).toContain("2027-01-10");
    expect(prompt).toContain("2027-01-01");
    expect(prompt).toContain("2027-03-31");
    expect(prompt).not.toContain("planId:");
  });

  it("menyertakan planId saat percakapan membahas rencana yang sudah ada", () => {
    const prompt = buildSystemPrompt({ planId: "p1", today: "2027-01-10" });

    expect(prompt).toContain("planId: p1");
  });

  it("membaca DEMO_NOW saat today tidak dikirim eksplisit", () => {
    const prev = process.env.DEMO_NOW;
    process.env.DEMO_NOW = "2027-01-15T20:00:00Z"; // 2027-01-16 03:00 WIB
    try {
      expect(buildSystemPrompt()).toContain("Tanggal hari ini (WIB): 2027-01-16.");
    } finally {
      if (prev === undefined) delete process.env.DEMO_NOW;
      else process.env.DEMO_NOW = prev;
    }
  });
});
