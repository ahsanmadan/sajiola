import type { Metadata } from "next";
import { MenuCategories } from "../menu-categories";

export const metadata: Metadata = {
  title: "Kategori menu | Sajiola",
  description: "Kelompokkan menu katering Sajiola.",
};

export default function KategoriMenuPage() {
  return <MenuCategories />;
}
