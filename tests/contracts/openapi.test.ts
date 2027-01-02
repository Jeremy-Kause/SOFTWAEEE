import { readFileSync } from "node:fs";
import { endpoints } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { buildOpenApi } from "../../packages/contracts/src/openapi";
import { renderOpenApi } from "../../scripts/openapi";

const doc = buildOpenApi();
const operations = Object.entries(doc.paths).flatMap(([path, methods]) =>
  Object.entries(methods).map(([method, operation]) => ({ path, method, operation })),
);

describe("openapi.yml", () => {
  it("memuat endpoint yang sama dengan tabel di Docs/API.md", () => {
    const table = readFileSync("Docs/API.md", "utf8").matchAll(/^\| \d+ \| `(GET|POST|PUT|DELETE) ([^`]+)` \|/gm);
    // API.md menulis :planId, OpenAPI menulis {planId}
    const expected = [...table].map(([, method, path]) => `${method} ${path.replace(/:(\w+)/g, "{$1}")}`);

    const actual = endpoints.map((e) => `${e.method.toUpperCase()} ${e.path}`);

    expect(expected).toHaveLength(21);
    expect(actual).toEqual(expected);
  });

  it("setiap $ref menunjuk skema yang ada", () => {
    const names = Object.keys(doc.components.schemas);
    const refs = [...JSON.stringify(doc).matchAll(/"\$ref":"([^"]+)"/g)].map(([, ref]) => ref);

    expect(refs.length).toBeGreaterThan(0);
    expect(refs.filter((ref) => !names.includes(ref.replace("#/components/schemas/", "")))).toEqual([]);
  });

  it("mendeklarasikan setiap parameter di path", () => {
    for (const { path, operation } of operations) {
      const inPath = [...path.matchAll(/\{(\w+)\}/g)].map(([, name]) => name);
      const declared = (operation.parameters ?? []).filter((p) => p.in === "path").map((p) => p.name);

      expect(declared, path).toEqual(inPath);
    }
  });

  it("endpoint yang butuh login menyebut 401", () => {
    for (const { path, operation } of operations) {
      if (operation.security?.length === 0) continue;
      expect(Object.keys(operation.responses), path).toContain("401");
    }
  });

  it("sama dengan isi Docs/openapi.yml", () => {
    const saved = readFileSync("Docs/openapi.yml", "utf8").replace(/\r\n/g, "\n");

    expect(saved, "Docs/openapi.yml tertinggal dari skema. Jalankan: npm run openapi").toBe(renderOpenApi());
  });
});
