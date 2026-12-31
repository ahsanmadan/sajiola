import type { Metadata } from "next";
import { LanggananView } from "./langganan-view";

export const metadata: Metadata = {
  title: "Langganan | Sajiola",
  description: "Atur porsi, kiriman, dan jatah pelanggan langganan.",
};

// Tanpa Suspense: isi yang menyusul membuat React menjalankan transisi sebelum
// hydration dan menghapus style PageTransition. useSearchParams aman di sini
// karena layout dashboard membaca cookie, jadi halamannya selalu dinamis.
export default function LanggananPage() {
  return <LanggananView />;
}
