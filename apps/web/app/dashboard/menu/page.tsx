import type { Metadata } from "next";
import { MenuList } from "./menu-list";

export const metadata: Metadata = {
  title: "Menu | Sajiola",
  description: "Kelola menu dan hidangan katering Sajiola.",
};

export default function MenuPage() {
  return <MenuList />;
}
