import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ID_USAHA, periksaSlug } from "../../_usaha/pengaturan-usaha";
import { cariToko, daftarToko } from "../../toko/components/data-toko";
import { Etalase } from "../../toko/components/etalase";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () =>
  daftarToko.map(({ slug }) => ({ slug }));

/**
 * Alamat pilihan pemilik hanya tersimpan di browsernya. Alamat yang tidak
 * dikenal server dicocokkan di browser, dan ditolak di sana bila berbeda.
 */
const tokoUntuk = (slug: string) =>
  cariToko(slug) ?? (periksaSlug(slug) ? undefined : cariToko(ID_USAHA));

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
