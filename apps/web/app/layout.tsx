import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TRAVELWAEEE",
  description: "Agen AI yang menyusun dan memesan perjalanan keluarga",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
