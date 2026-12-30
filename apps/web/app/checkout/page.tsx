import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { daftarToko } from "../toko/components/data-toko";
import { Checkout } from "./components/checkout";

export const metadata: Metadata = {
  title: "Checkout | Sajiola",
  description: "Periksa alamat, jadwal kirim, dan isi pesanan. Masih simulasi.",
};

type Props = { searchParams: Promise<{ toko?: string | string[] }> };

/** Satu checkout hanya untuk satu toko, karena keranjangnya dipisah per toko. */
export default async function HalamanCheckout({ searchParams }: Props) {
  const { toko: id } = await searchParams;
  const toko = daftarToko.find((t) => t.id === id);
  if (!toko) redirect("/toko");
  return <Checkout contoh={toko} key={toko.id} />;
}
