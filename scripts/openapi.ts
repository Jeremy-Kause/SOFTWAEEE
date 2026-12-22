import { writeFileSync } from "node:fs";
import { buildOpenApi } from "../packages/contracts/src/openapi";

const PATH = "Docs/openapi.yml";

// String selalu dikutip gaya JSON, yang juga sah di YAML, jadi tidak perlu library
function toYaml(value: unknown, indent = ""): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  const entries = Array.isArray(value)
    ? value.map((item) => ["-", item] as const)
    : Object.entries(value).map(([key, item]) => [/^[A-Za-z_$][\w.$-]*$/.test(key) ? `${key}:` : `${JSON.stringify(key)}:`, item] as const);
  if (!entries.length) return Array.isArray(value) ? "[]" : "{}";

  return entries
    .map(([prefix, item]) => {
      const nested = item !== null && typeof item === "object" && Object.keys(item).length > 0;
      return nested ? `${indent}${prefix}\n${toYaml(item, `${indent}  `)}` : `${indent}${prefix} ${toYaml(item)}`;
    })
    .join("\n");
}

export function renderOpenApi(): string {
  return `# Dibuat oleh \`npm run openapi\` dari packages/contracts. Jangan diedit dengan tangan.\n${toYaml(buildOpenApi())}\n`;
}

if (process.argv[1] === import.meta.filename) {
  writeFileSync(PATH, renderOpenApi());
  console.log(`${PATH} diperbarui`);
}
