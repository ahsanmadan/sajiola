import type { Metadata } from "next";
import { CustomerList } from "./customer-list";

export const metadata: Metadata = {
  title: "Pelanggan | Sajiola",
  description: "Kelola pelanggan toko Sajiola ini.",
};

export default function CustomerPage() {
  return <CustomerList />;
}
