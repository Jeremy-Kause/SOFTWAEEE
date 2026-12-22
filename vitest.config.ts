import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // Alias `@/` dibaca dari tsconfig supaya tidak ditulis dua kali
  resolve: { tsconfigPaths: true },
  // Worktree Claude Code berisi salinan repo; test-nya dijalankan dari worktree itu sendiri
  test: { exclude: [...configDefaults.exclude, ".claude/**"] },
});
