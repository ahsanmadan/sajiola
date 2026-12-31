import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jenisKebijakan } from "../../../../_usaha/aturan-usaha";
import { tokoUntuk } from "../../../../toko/components/data-toko";
import { Etalase } from "../../../../toko/components/etalase";

type Props = { params: Promise<{ slug: string; jenis: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jenis } = await params;
  const label = jenisKebijakan.find((k) => k.id === jenis)?.label;
  return { title: `${label ?? "Kebijakan toko"} | Sajiola` };
}

export default async function HalamanKebijakanToko({ params }: Props) {
  const { slug, jenis } = await params;
  const toko = tokoUntuk(slug);
  if (!toko || !jenisKebijakan.some((k) => k.id === jenis)) notFound();
  return (
    <Etalase
      contoh={toko}
      idKebijakan={jenis}
      key={`${slug}/kebijakan/${jenis}`}
      slug={slug}
    />
  );
}
