// Halaman Masuk dengan akun demo.
import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoLoginView } from "@/components/auth/demo-login-view";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <Suspense>
      <DemoLoginView />
    </Suspense>
  );
}
