import type { Metadata } from "next";
import { RincianHalaman } from "./rincian-halaman";

export const metadata: Metadata = { title: "Rincian halaman | Sajiola" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RincianHalaman id={id} key={id} />;
}
