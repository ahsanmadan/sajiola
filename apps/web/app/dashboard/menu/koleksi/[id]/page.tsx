import type { Metadata } from "next";
import { MenuCollectionForm } from "../../menu-collection-form";

export const metadata: Metadata = {
  title: "Edit koleksi | Sajiola",
  description: "Edit koleksi menu Sajiola.",
};

export default async function EditKoleksiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MenuCollectionForm collectionId={id} />;
}
