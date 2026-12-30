import type { Metadata } from "next";
import { CustomerForm } from "../customer-form";

export const metadata: Metadata = {
  title: "Edit pelanggan | Sajiola",
  description: "Ubah profil pelanggan toko Sajiola ini.",
};

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CustomerForm customerId={id} />;
}
