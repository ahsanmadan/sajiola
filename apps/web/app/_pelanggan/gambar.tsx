"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";
import { ID_USAHA } from "../_usaha/pengaturan-usaha";
import type { HasilGambar, PesananGambar } from "./olah-gambar.worker";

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

let pekerja: Worker | null | undefined;
let nomorPesanan = 0;
const ditunggu = new Map<number, (isi: HasilGambar | undefined) => void>();

/** Hasil dari pekerja latar belakang, atau `undefined` bila browser tidak sanggup. */
function kecilkanDiLatar(berkas: Blob, sisi: number): Promise<HasilGambar | undefined> {
  if (pekerja === undefined) {
    pekerja =
      typeof Worker === "function" && typeof OffscreenCanvas === "function"
        ? new Worker(new URL("./olah-gambar.worker.ts", import.meta.url), { type: "module" })
        : null;
    pekerja?.addEventListener("message", ({ data }: MessageEvent<{ id: number; isi?: HasilGambar }>) => {
      ditunggu.get(data.id)?.(data.isi);
      ditunggu.delete(data.id);
    });
    pekerja?.addEventListener("error", () => {
      pekerja = null;
      for (const jadi of ditunggu.values()) jadi(undefined);
      ditunggu.clear();
    });
  }
  const tujuan = pekerja;
  if (!tujuan) return Promise.resolve(undefined);
  return new Promise((jadi) => {
    nomorPesanan += 1;
    ditunggu.set(nomorPesanan, jadi);
    tujuan.postMessage({ id: nomorPesanan, berkas, sisi } satisfies PesananGambar);
  });
}

/** Mengecilkan gambar di perangkat, sekaligus membuang metadatanya. */
export async function kecilkanGambar(berkas: Blob, sisi: number): Promise<HasilGambar> {
  if (!jenisGambar.includes(berkas.type) || berkas.size > BERKAS_MAKSIMAL) {
    throw new Error("Jenis atau ukuran berkas ditolak");
  }
  const dariLatar = await kecilkanDiLatar(berkas, sisi);
  if (dariLatar) return dariLatar;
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

/* Galeri usaha: semua gambar yang pernah diunggah, di lemari yang sama. */

export interface BerkasGambar {
  /** Alamat `idb:` atau `data:`. */
  src: string;
  /** Alamat lain untuk gambar yang sama, karena menu dan toko menyimpannya berbeda. */
  salinan?: string[];
  nama: string;
  /** Waktu diunggah, atau 0 bila tidak diketahui. */
  dibuat: number;
  /** Versi kecil untuk petak galeri. */
  kecil?: Blob;
  /** Sidik isi gambar, untuk mengenali unggahan yang sama. */
  sidik?: string;
  /** Album buatan pemilik usaha yang memuatnya. */
  album?: string[];
  /** Waktu masuk tempat sampah. */
  dibuang?: number;
}
export type BerkasTersimpan = BerkasGambar & { kunci: string };

// Dulu hanya untuk foto menu. Awalannya tetap supaya unggahan lama ikut terbaca.
const AWALAN_GALERI = `pustaka-menu:${ID_USAHA}:`;

export async function muatGaleri(): Promise<BerkasTersimpan[]> {
  const rentang = IDBKeyRange.bound(AWALAN_GALERI, `${AWALAN_GALERI}\uffff`);
  let kunci: IDBRequest<IDBValidKey[]> | undefined;
  const isi = await jalankan<BerkasGambar[]>("readonly", (lemari) => {
    kunci = lemari.getAllKeys(rentang);
    return lemari.getAll(rentang);
  });
  return isi.map((b, i) => ({ ...b, kunci: String(kunci!.result[i]) }));
}

/** Kunci tetap untuk gambar lama, supaya tidak tercatat dua kali. */
export const kunciLama = (src: string) =>
  `${AWALAN_GALERI}lama:${src.length}:${src.slice(-80)}`;

export async function simpanKeGaleri(
  isi: BerkasGambar,
  kunci = `${AWALAN_GALERI}${crypto.randomUUID()}`,
): Promise<BerkasTersimpan> {
  await jalankan("readwrite", (lemari) => lemari.put(isi, kunci));
  return { ...isi, kunci };
}

/** Mengubah catatan dari isinya yang terbaru, semuanya atau tidak sama sekali. */
export async function ubahDiGaleri(
  kunci: readonly string[],
  ubah: (isi: BerkasGambar) => BerkasGambar,
): Promise<BerkasTersimpan[]> {
  if (kunci.length === 0) return [];
  const hasil: BerkasTersimpan[] = [];
  await jalankan("readwrite", (lemari) => {
    const minta = kunci.map((k) => {
      const m: IDBRequest<BerkasGambar | undefined> = lemari.get(k);
      m.onsuccess = () => {
        if (!m.result) return;
        const baru = ubah(m.result);
        lemari.put(baru, k);
        hasil.push({ ...baru, kunci: k });
      };
      return m;
    });
    return minta[0]!;
  });
  return hasil;
}

export const hapusDariGaleri = (kunci: string) =>
  jalankan("readwrite", (lemari) => lemari.delete(kunci));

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
