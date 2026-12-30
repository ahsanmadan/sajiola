"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { fokus } from "../../_pelanggan/gaya";
import {
  alamatToko,
  daftarToko,
  type Toko,
} from "../../toko/components/data-toko";
import { useToko } from "../../toko/components/pakai-toko";

function Tautan({
  contoh,
  className,
  children,
}: {
  contoh: Toko;
  className: string;
  children?: ReactNode;
}) {
  const { toko, halaman } = useToko(contoh);
  return (
    <Link className={className} href={alamatToko(toko.slug)}>
      {children ?? halaman.kepala.atur.nama}
    </Link>
  );
}

/** Tautan ke toko, mengikuti alamat yang sedang dipakai pemiliknya. */
export function TautanToko({
  idToko,
  className,
  children,
}: {
  idToko: string;
  className: string;
  children?: ReactNode;
}) {
  const contoh = daftarToko.find((t) => t.id === idToko);
  return contoh ? (
    <Tautan className={className} contoh={contoh}>
      {children}
    </Tautan>
  ) : null;
}

/** Akun berlaku untuk semua toko, jadi tiap pesanan menyebut asal tokonya. */
export function NamaToko({ slug }: { slug: string }) {
  return daftarToko.some((t) => t.id === slug) ? (
    <TautanToko
      className={`rounded-sm font-semibold text-inherit underline decoration-2 underline-offset-4 ${fokus}`}
      idToko={slug}
    />
  ) : (
    <>toko yang sudah tutup</>
  );
}
