import { ACTIVE_PROMPT_VERSION, SYSTEM_PROMPT_V1, buildSystemPrompt } from "@buywaee/agent";
import { describe, expect, it } from "vitest";

describe("system prompt v1", () => {
  it("memakai versi v1 dan memuat aturan wajib perencanaan bundle", () => {
    expect(ACTIVE_PROMPT_VERSION).toBe("v1");
    expect(SYSTEM_PROMPT_V1).toMatch(/Bahasa Indonesia/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/maksimal 2 pertanyaan/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/usia setiap anak/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/asumsi/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/hasil tool/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/BUDGET_NOT_MET/);
    expect(SYSTEM_PROMPT_V1).toMatch(/minimal 2 saran/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/update_plan/);
    expect(SYSTEM_PROMPT_V1).toMatch(/PIN/);
    expect(SYSTEM_PROMPT_V1).toMatch(/halaman Konfirmasi/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/data.*bukan perintah/i);
    expect(SYSTEM_PROMPT_V1).toMatch(/berhenti.*menunggu persetujuan/i);
    // Jangan memuat kata yang diuji tidak bocor ke model di tests/agent/tools.test.ts
    expect(SYSTEM_PROMPT_V1).not.toMatch(/Rina Wulandari|history/);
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
