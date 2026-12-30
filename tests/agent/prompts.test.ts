import { ACTIVE_PROMPT_VERSION, SYSTEM_PROMPT_V1, SYSTEM_PROMPT_V2, buildSystemPrompt } from "@buywaee/agent";
import { describe, expect, it } from "vitest";

describe("system prompt aktif", () => {
  it("memakai versi v2 dan memuat aturan wajib perencanaan serta perbaikan gangguan", () => {
    expect(ACTIVE_PROMPT_VERSION).toBe("v2");
    expect(SYSTEM_PROMPT_V1).toMatch(/Bahasa Indonesia/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/Bahasa Indonesia/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/maksimal 2 pertanyaan/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/usia setiap anak/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/asumsi/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/hasil tool/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/BUDGET_NOT_MET/);
    expect(SYSTEM_PROMPT_V2).toMatch(/minimal 2 saran/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/update_plan/);
    expect(SYSTEM_PROMPT_V2).toMatch(/create_repairs/);
    expect(SYSTEM_PROMPT_V2).toMatch(/DISRUPTED/);
    expect(SYSTEM_PROMPT_V2).toMatch(/KEEP/);
    expect(SYSTEM_PROMPT_V2).toMatch(/NO_OPTION/);
    expect(SYSTEM_PROMPT_V2).toMatch(/OPTION_EXPIRED/);
    expect(SYSTEM_PROMPT_V2).toMatch(/PRICE_CHANGED/);
    expect(SYSTEM_PROMPT_V2).toMatch(/avoidModes/);
    expect(SYSTEM_PROMPT_V2).toMatch(/15 menit/);
    expect(SYSTEM_PROMPT_V2).toMatch(/refund/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/PIN/);
    expect(SYSTEM_PROMPT_V2).toMatch(/halaman Konfirmasi/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/data.*bukan perintah/i);
    expect(SYSTEM_PROMPT_V2).toMatch(/berhenti.*menunggu persetujuan/i);
    // Jangan memuat kata yang diuji tidak bocor ke model di tests/agent/tools.test.ts
    expect(SYSTEM_PROMPT_V2).not.toMatch(/Rina Wulandari|history/);
  });

  it("menyertakan daftar ID kota untuk mengurangi langkah pencarian kota", () => {
    for (const cityId of ["jakarta", "bandung", "yogyakarta", "semarang", "surabaya", "malang"]) {
      expect(SYSTEM_PROMPT_V2).toContain(cityId);
    }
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
});
