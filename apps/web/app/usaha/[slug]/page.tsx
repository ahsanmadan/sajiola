import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cariToko, daftarToko, tokoUntuk } from "../../toko/components/data-toko";
import { Etalase } from "../../toko/components/etalase";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () =>
  daftarToko.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const toko = cariToko((await params).slug);
  if (!toko) return { title: "Toko katering | Sajiola" };
  const { nama } = toko.halaman.kepala.atur;
  return {
    title: `${nama} | Sajiola`,
    description: `Menu dan harga ${nama}. Data contoh.`,
  };
}

export default async function HalamanToko({ params }: Props) {
  const { slug } = await params;
  const toko = tokoUntuk(slug);
  if (!toko) notFound();
  return <Etalase contoh={toko} key={slug} slug={slug} />;
}
