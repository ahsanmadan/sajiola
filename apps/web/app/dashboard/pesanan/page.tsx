import type { Metadata } from "next";
import { OrdersView } from "./orders-view";

export const metadata: Metadata = {
  title: "Pesanan | Sajiola",
  description: "Kelola pesanan Langganan dan Katering Acara di Sajiola.",
};

export default function PesananPage() {
  return <OrdersView />;
}
