import type { Metadata } from "next";
import { NotifikasiView } from "./notifikasi-view";

export const metadata: Metadata = {
  title: "Notifikasi | Sajiola",
  description: "Pesanan baru, jadwal, dan kiriman yang perlu diperhatikan.",
};

export default function NotifikasiPage() {
  return <NotifikasiView />;
}
