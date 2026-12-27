import type { Metadata } from "next";
import { MenuCollections } from "../menu-collections";

export const metadata: Metadata = {
  title: "Koleksi menu | Sajiola",
  description: "Kelompokkan menu ke dalam koleksi Sajiola.",
};

export default function KoleksiMenuPage() {
  return <MenuCollections />;
}
