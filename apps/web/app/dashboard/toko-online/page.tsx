import type { Metadata } from "next";
import { TokoOnline } from "./toko-online";

export const metadata: Metadata = { title: "Toko online | Sajiola" };

export default function Page() {
  return <TokoOnline />;
}
