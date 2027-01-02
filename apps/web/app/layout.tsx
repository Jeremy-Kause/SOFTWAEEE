// Root layout: font Geist, sesi akun, dan kerangka semua halaman.
import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { SessionProvider } from "@/lib/session-context";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: { default: "TRAVELWAEEE", template: "%s, TRAVELWAEEE" },
  description: "Satu rencana untuk seluruh liburan: kereta, pesawat, bus, hotel, dan wisata, dijaga sampai pulang.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0064e0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${geist.variable} scroll-pt-(--header-height)`}>
      <body>
        <SessionProvider>
          <AppShell>{children}</AppShell>
        </SessionProvider>
      </body>
    </html>
  );
}
