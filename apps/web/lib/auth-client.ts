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
    const rawMessage = result.error.message ?? "";
    const status = result.error.status;
    if (status === 401 || /invalid|credential|password|email/i.test(rawMessage)) {
      throw new Error("Email atau kata sandi akun demo tidak cocok.");
    }
    throw new Error(rawMessage || "Gagal masuk ke akun demo. Pastikan database sudah terhubung dan di-seed.");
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
  await authClient.signOut();
}
