import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sajiola — Pengelolaan katering Langganan dan Acara",
  description:
    "Kenali rancangan Sajiola untuk membantu usaha katering mengelola layanan Langganan dan Katering Acara. Sajiola sedang dalam pengembangan.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
