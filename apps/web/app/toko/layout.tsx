import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pilih toko katering | Sajiola",
  description:
    "Toko katering di Sajiola untuk langganan harian dan pesanan acara. Data contoh.",
};

export default function TataLetakToko({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
