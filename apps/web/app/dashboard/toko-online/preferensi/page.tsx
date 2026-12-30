import type { Metadata } from "next";
import { Preferensi } from "./preferensi";

export const metadata: Metadata = { title: "Preferensi toko | Sajiola" };

export default function Page() {
  return <Preferensi />;
}
