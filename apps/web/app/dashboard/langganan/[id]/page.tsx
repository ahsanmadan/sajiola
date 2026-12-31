import type { Metadata } from "next";
import { RincianLangganan } from "./rincian-langganan";

export const metadata: Metadata = { title: "Rincian langganan | Sajiola" };

export default async function RincianLanggananPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = decodeURIComponent((await params).id);
  return <RincianLangganan id={id} key={id} />;
}
