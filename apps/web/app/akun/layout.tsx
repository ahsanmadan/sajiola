import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Akun pelanggan | Sajiola",
  description:
    "Lihat jadwal kiriman, sisa porsi, pesanan, dan alamat. Akun contoh.",
};

export default function TataLetakAkun({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
