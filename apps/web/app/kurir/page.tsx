import type { Metadata } from "next";
import { KurirApp } from "./components/kurir-app";

export const metadata: Metadata = {
  title: "Sajiola | Kurir",
  description: "Halaman pengantaran untuk kurir internal Sajiola.",
};

export default function HalamanKurir() {
  return <KurirApp />;
}
