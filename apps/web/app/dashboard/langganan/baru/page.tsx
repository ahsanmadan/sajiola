import type { Metadata } from "next";
import { FormulirLangganan } from "./formulir-langganan";

export const metadata: Metadata = {
  title: "Tambah langganan | Sajiola",
  description: "Tambahkan langganan pelanggan ke toko Sajiola ini.",
};

export default function TambahLanggananPage() {
  return <FormulirLangganan />;
}
