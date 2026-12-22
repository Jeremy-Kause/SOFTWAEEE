import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { currentMap, renderMap } from "../../scripts/map";

const rowFor = (...source: string[]) =>
  renderMap(["apps/web/lib/contoh.ts"], () => source.join("\n"))
    .split("\n")
    .find((line) => line.startsWith("| `contoh.ts`"));

describe("peta kode", () => {
  it("mencatat semua bentuk export", () => {
    const row = rowFor(
      "export function formatRupiah() {}",
      "export const { GET, POST } = handlers;",
      "export type Plan = { id: string };",
      "export interface Item { id: string }",
      "const Button = () => null;",
      "export { Button };",
      "export default function Halaman() {}",
    );

    expect(row).toBe(
      "| `contoh.ts` | `formatRupiah`, `GET`, `POST`, `Plan`, `Item`, `Button`, `Halaman` | – |",
    );
  });

  it("tidak mencatat fungsi internal dan export terusan dari file lain", () => {
    const row = rowFor(
      'export * from "./tools";',
      'export { auth } from "./auth";',
      "function internal() {}",
      "export const planTotal = () => internal();",
    );

    expect(row).toBe("| `contoh.ts` | `planTotal` | – |");
  });

  it("memakai baris pertama komentar di tingkat atas sebagai kegunaan", () => {
    const row = rowFor(
      "export function first() {",
      "  // langkah di dalam fungsi",
      "}",
      "",
      "// Hitung total | dalam rupiah.",
      "// Baris kedua tidak ikut.",
      "export function second() {}",
    );

    expect(row).toBe("| `contoh.ts` | `first`, `second` | Hitung total \\| dalam rupiah. |");
  });

  it("membaca komentar blok dari file dengan akhir baris Windows", () => {
    const row = rowFor("/**\r", " * Kartu satu pesanan.\r", " */\r", "export const card = 1;\r");

    expect(row).toBe("| `contoh.ts` | `card` | Kartu satu pesanan. |");
  });

  it("mengelompokkan file per folder dan melewati test, config, serta file kosong", () => {
    const files: Record<string, string> = {
      "packages/core/src/pricing/total.ts": "export const total = 1;",
      "apps/web/hooks/use-plan.ts": "export const usePlan = 1;",
      "apps/web/hooks/use-plan.test.ts": "export const skipped = 1;",
      "apps/web/app/globals.css": "body {}",
      "apps/web/next.config.ts": "export default {};",
      "packages/agent/src/index.ts": 'export * from "./tools";',
    };

    const lines = renderMap(Object.keys(files), (path) => files[path]).split("\n");

    expect(lines.filter((line) => /^(## |\| `)/.test(line))).toEqual([
      "## apps/web/hooks",
      "| `use-plan.ts` | `usePlan` | – |",
      "## packages/core/src",
      "| `pricing/total.ts` | `total` | – |",
    ]);
  });

  it("sama dengan isi Docs/MAP.md", () => {
    const saved = readFileSync("Docs/MAP.md", "utf8").replace(/\r\n/g, "\n");

    expect(saved, "Docs/MAP.md tertinggal dari kode. Jalankan: npm run map").toBe(currentMap());
  });
});
