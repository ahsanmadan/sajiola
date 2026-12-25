import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "Sajiola | Pengelolaan katering Langganan dan Acara",
  description:
    "Kenali rancangan Sajiola untuk membantu usaha katering mengelola layanan Langganan dan Katering Acara. Sajiola sedang dalam pengembangan.",
  icons: {
    icon: "/assets/sajiola-inisial-hijau-muda.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html className={`${geist.variable} scheme-light scroll-smooth scroll-pt-24 max-[680px]:scroll-pt-20 motion-reduce:scroll-auto`} lang="id">
      <body className="m-0 bg-page font-sans text-base leading-relaxed text-ink antialiased selection:bg-accent-soft selection:text-ink">
        {children}
      </body>
    </html>
  );
}
