// Pengujian penguraian jawaban agen: tebal, daftar bernomor, dan butir, tanpa menampilkan tanda Markdown.
import { describe, expect, it } from "vitest";
import { parseRichText } from "@/lib/rich-text";

const plain = (text: string) => ({ text, bold: false });
const bold = (text: string) => ({ text, bold: true });

describe("parseRichText", () => {
  it("memisahkan paragraf di baris kosong dan menebalkan teks di antara dua bintang", () => {
    expect(parseRichText("Rencana berstatus **draf** (belum dibayar).\n\nAda yang diubah?")).toEqual([
      { type: "paragraph", lines: [[plain("Rencana berstatus "), bold("draf"), plain(" (belum dibayar).")]] },
      { type: "paragraph", lines: [[plain("Ada yang diubah?")]] },
    ]);
  });

  it("membaca daftar bernomor dan butir", () => {
    expect(parseRichText("Ringkasan:\n1. **Kereta Pergi**: KN 72\n2. Hotel\n- Saran: geser tanggal\n* Kurangi malam")).toEqual([
      { type: "paragraph", lines: [[plain("Ringkasan:")]] },
      { type: "numbers", start: 1, lines: [[bold("Kereta Pergi"), plain(": KN 72")], [plain("Hotel")]] },
      { type: "bullets", lines: [[plain("Saran: geser tanggal")], [plain("Kurangi malam")]] },
    ]);
  });

  it("melanjutkan nomor yang terpotong butir", () => {
    const blocks = parseRichText("1. Jumat\n   - Kereta\n2. Sabtu");

    expect(blocks.map((block) => [block.type, "start" in block ? block.start : null])).toEqual([
      ["numbers", 1],
      ["bullets", null],
      ["numbers", 2],
    ]);
  });

  it("menebalkan judul dan membuang tanda kode", () => {
    expect(parseRichText("### Pilihan hemat\nStatusnya `DRAFT`.")).toEqual([
      { type: "paragraph", lines: [[bold("Pilihan hemat")], [plain("Statusnya DRAFT.")]] },
    ]);
  });

  it("menampilkan apa adanya kalau tanda tebalnya belum ditutup saat masih mengalir", () => {
    expect(parseRichText("Total **Rp4.700")).toEqual([{ type: "paragraph", lines: [[plain("Total "), plain("Rp4.700")]] }]);
  });

  it("kosong untuk teks kosong", () => {
    expect(parseRichText("  \n ")).toEqual([]);
  });
});
