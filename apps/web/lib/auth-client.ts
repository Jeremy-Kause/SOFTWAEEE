// Klien Better Auth sisi browser untuk login akun demo, baca sesi, dan logout lewat /api/auth.
"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  basePath: "/api/auth",
});

export interface AuthSessionUser {
  id: string;
  email: string;
  name: string;
}

export function formatAuthErrorMessage(error: { status?: number; code?: string; message?: string }): string {
  const rawMessage = error.message ?? "";
  const status = error.status;
  const code = error.code ?? "";

  if (status === 403 || code === "INVALID_ORIGIN" || /origin/i.test(rawMessage)) {
    return "Asal alamat aplikasi tidak cocok dengan BETTER_AUTH_URL di .env (gunakan http://localhost:3000 untuk pengembangan lokal).";
  }

  if (
    status === 401 ||
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    /invalid email|invalid password|credential/i.test(rawMessage)
  ) {
    return "Email atau kata sandi akun demo tidak cocok.";
  }

  return rawMessage || "Gagal masuk ke akun demo. Pastikan database sudah terhubung dan di-seed.";
}

export async function readAuthSession(): Promise<AuthSessionUser | null> {
  const result = await authClient.getSession();
  const user = result.data?.user;
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
  };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthSessionUser> {
  const result = await authClient.signIn.email({
    email: email.trim(),
    password,
  });

  if (result.error) {
    throw new Error(
      formatAuthErrorMessage({
        status: result.error.status,
        code: result.error.code,
        message: result.error.message,
      }),
    );
  }

  const user = result.data?.user;
  if (!user) {
    throw new Error("Sesi tidak terbentuk setelah login. Coba ulangi beberapa saat lagi.");
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
  };
}

export async function signOutSession(): Promise<void> {
  const { error } = await authClient.signOut();
  if (error) throw new Error("Belum bisa keluar. Coba lagi.");
}
