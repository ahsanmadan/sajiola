import type { Metadata } from "next";
import { MenuForm } from "../menu-form";

export const metadata: Metadata = {
  title: "Edit menu | Sajiola",
  description: "Ubah detail menu katering Sajiola.",
};

export default async function EditMenuPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MenuForm menuId={id} />;
}
