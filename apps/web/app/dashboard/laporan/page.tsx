import type { Metadata } from "next";
import { LaporanView } from "./laporan-view";

export const metadata: Metadata = {
  title: "Laporan | Sajiola",
  description: "Nilai pesanan, porsi, menu terlaris, dan pengiriman usaha katering.",
};

// Tanpa Suspense, alasannya sama dengan halaman Langganan.
export default function LaporanPage() {
  return <LaporanView />;
}
