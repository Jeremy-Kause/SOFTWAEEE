import { readFileSync } from "node:fs";
import * as c from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";

const doc = readFileSync("Docs/API.md", "utf8").replace(/\r\n/g, "\n");

// Blok ```json di bawah satu judul "###" atau "##", sampai judul berikutnya
function examples(heading: string): unknown[] {
  const section = doc.split(/^(?=#{2,3} )/m).find((part) => part.startsWith(heading));
  if (!section) throw new Error(`Judul tidak ada di API.md: ${heading}`);
  return [...section.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));
}

const cases: [string, number, z.ZodType][] = [
  ["### 1.", 0, c.healthSchema],
  ["### 2.", 0, c.meSchema],
  ["### 3.", 0, c.citiesSchema],
  ["### 4.", 0, c.transportsSchema],
  ["### 5.", 0, c.roomsSchema],
  ["### 6.", 0, c.attractionsSchema],
  ["### Bentuk `Plan`", 0, c.planSchema],
  ["### 7.", 0, c.bundleRequestSchema],
  ["### 7.", 1, c.budgetNotMetSchema],
  ["### 7.", 2, c.bundleRequestSchema],
  ["### 8.", 0, c.createPlanRequestSchema],
  ["### 9.", 0, c.planSummariesSchema],
  ["### 11.", 0, c.updatePlanRequestSchema],
  ["### 12.", 0, c.payRequestSchema],
  ["## Penjaga rencana", 0, c.planSchema.pick({ disruption: true, repairOptions: true })],
  ["### 13.", 0, c.repairRequestSchema],
  ["### 14.", 0, c.pinRequestSchema],
  ["### 16.", 0, c.pinRequestSchema],
  ["### 17.", 0, c.chatRequestSchema],
  ["### 18.", 0, c.chatSchema],
  ["### 19.", 0, c.disruptRequestSchema],
  ["### 20.", 0, c.planRefSchema],
  ["### 21.", 0, c.planRefSchema],
];

describe("contoh di Docs/API.md", () => {
  // toEqual juga menangkap kolom yang ada di dokumen tetapi tidak ada di skema
  it.each(cases)("%s blok %i lolos skemanya", (heading, index, schema) => {
    const example = examples(heading)[index];

    expect(schema.parse(example)).toEqual(example);
  });

  it("bentuk jawaban sukses dan error lolos skemanya", () => {
    const [success, error] = examples("## Aturan umum");

    expect(c.apiSuccessSchema(c.healthSchema.partial()).parse(success)).toEqual(success);
    expect(c.apiErrorSchema.parse(error)).toEqual(error);
  });

  it("tabel kode error sama dengan errorStatus", () => {
    const rows = [...doc.matchAll(/^\| (\d{3}) \| `([A-Z_]+)` \|/gm)].map(([, status, code]) => [code, Number(status)]);

    expect(c.errorStatus).toEqual(Object.fromEntries(rows));
  });
});
