import type { Metadata } from "next";
import { MenuCollectionForm } from "../../menu-collection-form";

export const metadata: Metadata = {
  title: "Tambah koleksi | Sajiola",
  description: "Tambahkan koleksi menu Sajiola.",
};

export default function TambahKoleksiPage() {
  return <MenuCollectionForm />;
}
