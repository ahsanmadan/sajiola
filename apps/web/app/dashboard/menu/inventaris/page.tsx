import type { Metadata } from "next";
import { MenuInventory } from "../menu-inventory";

export const metadata: Metadata = {
  title: "Inventaris porsi | Sajiola",
  description: "Pantau porsi yang tersedia di lokasi dapur Sajiola.",
};

export default function InventarisMenuPage() {
  return <MenuInventory />;
}
