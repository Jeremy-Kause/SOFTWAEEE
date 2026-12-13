import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BUYWAEE",
  description: "Asisten belanja berbasis AI",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
