"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";
import { ID_USAHA } from "../_usaha/pengaturan-usaha";
import type { BerkasFoto } from "../dashboard/menu/pustaka-foto";

const NAMA_BASIS = "sajiola-gambar-toko";
const LEMARI = "gambar";

function bukaBasis(): Promise<IDBDatabase> {
  return new Promise((jadi, gagal) => {
    const minta = window.indexedDB.open(NAMA_BASIS, 1);
    minta.onupgradeneeded = () => minta.result.createObjectStore(LEMARI);
    minta.onsuccess = () => jadi(minta.result);
    minta.onerror = () => gagal(minta.error);
    minta.onblocked = () => gagal(new Error("Penyimpanan gambar terkunci"));
  });
}

async function jalankan<T>(
  mode: IDBTransactionMode,
  kerja: (lemari: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const basis = await bukaBasis();
  try {
    return await new Promise<T>((jadi, gagal) => {
      const transaksi = basis.transaction(LEMARI, mode);
      const minta = kerja(transaksi.objectStore(LEMARI));
      // Ditunggu sampai transaksi tuntas, karena kuota penuh baru ketahuan di situ.
      transaksi.oncomplete = () => jadi(minta.result);
      transaksi.onabort = () => gagal(transaksi.error);
      transaksi.onerror = () => gagal(transaksi.error);
    });
  } finally {
    basis.close();
  }
}

export const jenisGambar = ["image/png", "image/jpeg", "image/webp"];
export const BERKAS_MAKSIMAL = 10_000_000;

/** Mengecilkan gambar di perangkat, sekaligus membuang metadatanya. */
export async function kecilkanGambar(berkas: File, sisi: number) {
  if (!jenisGambar.includes(berkas.type) || berkas.size > BERKAS_MAKSIMAL) {
    throw new Error("Jenis atau ukuran berkas ditolak");
  }
  const gambar = await createImageBitmap(berkas);
  const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.max(1, Math.round(gambar.width * skala));
  kanvas.height = Math.max(1, Math.round(gambar.height * skala));
  kanvas.getContext("2d")?.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  gambar.close();
  // WebP menyimpan latar transparan, jadi logo dan foto memakai jalur yang sama.
  const hasil = await new Promise<Blob | null>((jadi) =>
    kanvas.toBlob(jadi, "image/webp", 0.82),
  );
  if (!hasil) throw new Error("Gambar tidak bisa diolah");
  return { hasil, lebar: kanvas.width, tinggi: kanvas.height };
}

/** Hasilnya alamat `idb:` untuk isian halaman. */
export async function simpanBlob(hasil: Blob): Promise<string> {
  const id = crypto.randomUUID();
  await jalankan("readwrite", (lemari) => lemari.put(hasil, id));
  return `idb:${id}`;
}

export const ambilBlob = (nilai: string) =>
  jalankan<Blob | undefined>("readonly", (lemari) => lemari.get(nilai.slice(4)));

export const hapusBlob = (nilai: string) =>
  jalankan("readwrite", (lemari) => lemari.delete(nilai.slice(4)));

/* Pustaka foto menu, di lemari yang sama dengan awalan nama sendiri. */
const AWALAN_PUSTAKA = `pustaka-menu:${ID_USAHA}:`;

export const muatPustaka = () =>
  jalankan<BerkasFoto[]>("readonly", (lemari) =>
    lemari.getAll(IDBKeyRange.bound(AWALAN_PUSTAKA, `${AWALAN_PUSTAKA}\uffff`)),
  );

export async function simpanKePustaka(daftar: BerkasFoto[]) {
  for (const b of daftar) {
    await jalankan("readwrite", (lemari) =>
      lemari.put(b, `${AWALAN_PUSTAKA}${crypto.randomUUID()}`),
    );
  }
}

// shortcut: gambar yang tidak dipakai lagi belum dibersihkan, tambahkan saat
// pindah ke penyimpanan server.
export const simpanGambar = async (berkas: File, sisi = 1800) =>
  simpanBlob((await kecilkanGambar(berkas, sisi)).hasil);

/** Alamat yang bisa dipakai `<img>`, atau `null` selama dimuat atau hilang. */
export function useGambar(nilai: string | undefined): string | null {
  const [muat, setMuat] = useState<{ nilai: string; alamat: string } | null>(
    null,
  );
  const id = nilai?.startsWith("idb:") ? nilai.slice(4) : null;

  useEffect(() => {
    if (!id) return;
    let alamat: string | null = null;
    let batal = false;
    jalankan<Blob | undefined>("readonly", (lemari) => lemari.get(id))
      .then((blob) => {
        if (batal || !blob) return;
        alamat = URL.createObjectURL(blob);
        setMuat({ nilai: `idb:${id}`, alamat });
      })
      .catch(() => {
        // Gambar hilang atau penyimpanan diblokir: tempatnya memakai cadangan.
      });
    return () => {
      batal = true;
      if (alamat) URL.revokeObjectURL(alamat);
    };
  }, [id]);

  if (!nilai) return null;
  return id ? (muat?.nilai === nilai ? muat.alamat : null) : nilai;
}

/** `next/image` yang mengerti gambar dari simpanan perangkat. */
export function GambarToko({
  src,
  ...props
}: Omit<ImageProps, "src"> & { src: string }) {
  const alamat = useGambar(src);
  return alamat ? (
    <Image {...props} src={alamat} unoptimized={!alamat.startsWith("/")} />
  ) : null;
}
