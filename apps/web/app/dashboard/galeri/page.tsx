import type { Metadata } from "next";
import { Galeri } from "./galeri-gambar";

export const metadata: Metadata = {
  title: "Galeri | Sajiola",
  description: "Semua gambar yang pernah diunggah untuk usaha ini.",
};

export default function HalamanGaleri() {
  return <Galeri />;
}
