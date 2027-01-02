// Konfigurasi Better Auth sisi server untuk login akun demo tanpa pendaftaran luar.
import { db } from "@buywaee/db";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  // Hanya akun demo yang dibuat seed (SPEC.md); pendaftaran dari luar ditutup.
  emailAndPassword: { enabled: true, disableSignUp: true },
  // UUID supaya cocok dengan kolom userId di skema (Docs/ERD.md).
  advanced: { database: { generateId: "uuid" } },
});
