import type { Metadata } from "next";
import { DaftarHalaman } from "./daftar-halaman";

export const metadata: Metadata = { title: "Halaman toko | Sajiola" };

export default function Page() {
  return <DaftarHalaman />;
}
