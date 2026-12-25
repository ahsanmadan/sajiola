import type { Metadata } from "next";
import { DraftOrderForm } from "./draft-order-form";

export const metadata: Metadata = {
  title: "Buat draf pesanan | Sajiola",
  description: "Pratinjau form penyusunan draf pesanan Sajiola.",
};

export default function BuatDrafPesananPage() {
  return <DraftOrderForm />;
}
