import type { Metadata } from "next";
import { MenuForm } from "../menu-form";

export const metadata: Metadata = {
  title: "Tambah menu | Sajiola",
  description: "Tambahkan menu katering ke katalog Sajiola.",
};

export default function TambahMenuPage() {
  return <MenuForm />;
}
