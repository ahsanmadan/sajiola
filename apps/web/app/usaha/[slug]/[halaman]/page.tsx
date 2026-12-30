import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { tokoUntuk } from "../../../toko/components/data-toko";
import { Etalase } from "../../../toko/components/etalase";

type Props = { params: Promise<{ slug: string; halaman: string }> };

// Judulnya disimpan di browser pemilik, jadi baru dipasang di sana.
export const metadata: Metadata = { title: "Halaman toko | Sajiola" };

export default async function HalamanLainToko({ params }: Props) {
  const { slug, halaman } = await params;
  const toko = tokoUntuk(slug);
  if (!toko) notFound();
  return (
    <Etalase
      contoh={toko}
      key={`${slug}/${halaman}`}
      slug={slug}
      slugHalaman={halaman}
    />
  );
}
