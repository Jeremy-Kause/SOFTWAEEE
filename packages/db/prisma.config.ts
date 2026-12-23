import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile("../../.env");
} catch {
  // di Vercel variabelnya sudah ada di environment
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx scripts/seed.ts" },
  // Migrasi memakai koneksi langsung. Boleh kosong saat hanya `prisma generate`.
  datasource: { url: process.env.DIRECT_URL ?? "" },
});
