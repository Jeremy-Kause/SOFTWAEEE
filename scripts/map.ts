import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { posix } from "node:path";
import ts from "typescript";

const MAP_PATH = "Docs/MAP.md";

const HEADER = `# Peta kode

Dibuat oleh \`npm run map\`, jangan diedit dengan tangan. Cari di sini sebelum menambah komponen, hook, atau fungsi ([RULE.md](../RULE.md) bagian 4).

- **Isi:** nama yang diekspor file itu.
- **Kegunaan:** baris pertama komentar di tingkat atas file.
`;

function exportedNames(file: ts.SourceFile): string[] {
  const names: string[] = [];
  const addBinding = (name: ts.BindingName) => {
    if (ts.isIdentifier(name)) names.push(name.text);
    else name.elements.forEach((el) => ts.isBindingElement(el) && addBinding(el.name));
  };

  for (const node of file.statements) {
    if (ts.isExportDeclaration(node)) {
      // Export terusan (`from "./x"`) sudah tercatat di file asalnya
      if (node.moduleSpecifier || !node.exportClause || !ts.isNamedExports(node.exportClause)) continue;
      names.push(...node.exportClause.elements.map((el) => el.name.text));
    } else if (ts.isExportAssignment(node)) {
      names.push(ts.isIdentifier(node.expression) ? node.expression.text : "default");
    } else if (
      ts.canHaveModifiers(node) &&
      ts.getModifiers(node)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      if (ts.isVariableStatement(node)) {
        node.declarationList.declarations.forEach((declaration) => addBinding(declaration.name));
      } else {
        const { name } = node as ts.DeclarationStatement;
        names.push(name && ts.isIdentifier(name) ? name.text : "default");
      }
    }
  }
  return names;
}

// Komentar di dalam fungsi dilewati karena menjelaskan langkahnya, bukan filenya
function firstComment(file: ts.SourceFile): string {
  for (const node of [...file.statements, file.endOfFileToken]) {
    const [range] = ts.getLeadingCommentRanges(file.text, node.pos) ?? [];
    if (!range) continue;
    const lines = file.text.slice(range.pos, range.end).split(/\r?\n/);
    return lines.map((line) => line.replace(/^\s*(\/\/|\/\*+|\*(?!\/))|\*+\/\s*$/g, "").trim()).find(Boolean) ?? "";
  }
  return "";
}

export function renderMap(paths: string[], read: (path: string) => string): string {
  const groups = new Map<string, string[]>();
  const sources = paths.filter((path) => /\.tsx?$/.test(path) && !/\.(test|config|d)\.tsx?$/.test(path));

  for (const path of sources.sort()) {
    const file = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest);
    const names = exportedNames(file).map((name) => `\`${name}\``).join(", ");
    const purpose = firstComment(file).replaceAll("|", "\\|");
    if (!names && !purpose) continue;

    const group = posix.dirname(path).split("/").slice(0, 3).join("/");
    const row = `| \`${path.slice(group.length + 1)}\` | ${names || "–"} | ${purpose || "–"} |`;
    groups.set(group, [...(groups.get(group) ?? []), row]);
  }

  const tables = [...groups].map(
    ([group, rows]) => `## ${group}\n\n| File | Isi | Kegunaan |\n|---|---|---|\n${rows.join("\n")}\n`,
  );
  return [HEADER, ...tables].join("\n");
}

export function currentMap(): string {
  const paths = execFileSync("git", ["ls-files", "-coz", "--exclude-standard", "apps", "packages"], {
    encoding: "utf8",
  }).split("\0");
  // Git masih mencatat file yang baru dihapus sampai penghapusannya di-stage
  return renderMap(paths.filter((path) => path && existsSync(path)), (path) => readFileSync(path, "utf8"));
}

if (process.argv[1] === import.meta.filename) {
  writeFileSync(MAP_PATH, currentMap());
  console.log(`${MAP_PATH} diperbarui`);
}
