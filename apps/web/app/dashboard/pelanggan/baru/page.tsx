import type { Metadata } from "next";
import { CustomerForm } from "../customer-form";

export const metadata: Metadata = {
  title: "Tambah pelanggan | Sajiola",
  description: "Tambahkan pelanggan ke toko Sajiola ini.",
};

export default function NewCustomerPage() {
  return <CustomerForm />;
}
