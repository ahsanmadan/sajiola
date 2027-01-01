"use client";

import { useEffect, useRef, useState } from "react";
import {
  ambilBlob,
  hapusBlob,
  hapusDariGaleri,
  kembalikanBlob,
  kunciLama,
  muatGaleri,
  simpanBlob,
  simpanGambar,
  simpanKeGaleri,
  type BerkasGambar,
  type BerkasTersimpan,
} from "../../_pelanggan/gambar";
import { definisiBagian, type Halaman } from "../../_pelanggan/halaman";
import { muatHalamanLain } from "../../_pelanggan/halaman-lain";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { muatPreferensi } from "../../_usaha/preferensi-toko";
import { readCatalog } from "../menu/menu-catalog";
import { readPhotos } from "../menu/menu-photos";
import { muatToko } from "../toko-online/data";
import {
  alamatGambar,
  cariGambar,
  catatPakai,
  gabungGaleri,
  type DaftarPakai,
  type GambarGaleri,
} from "./galeri";

/** Foto menu disimpan langsung (`data`), gambar toko lewat alamatnya (`idb`). */
export type BentukGambar = "data" | "idb";

let belumDisimpan: unknown = null;
/**
 * Editor melaporkan isi yang belum disimpan beserta riwayatnya, supaya gambar
 * di dalamnya tidak bisa dihapus dari galeri.
 */
export const jagaGambar = (isi: unknown) => {
  belumDisimpan = isi;
};

function kumpulkanPakai(): DaftarPakai {
  const daftar: DaftarPakai = new Map();
  const { menus, collectionRecords } = readCatalog().catalog;
  for (const m of menus) {
    const pakai = { tempat: "Menu", nama: m.name } as const;
    if (m.imageDataUrl) catatPakai(daftar, m.imageDataUrl, { ...pakai, gambar: m.imageName });
    for (const f of m.extraImages ?? []) catatPakai(daftar, f.src, { ...pakai, gambar: f.name });
  }
  for (const k of collectionRecords) {
    for (const src of cariGambar(k.imageDataUrl)) {
      catatPakai(daftar, src, { tempat: "Menu", nama: `Koleksi ${k.title}` });
    }
  }
  const catatBagian = (bagian: Halaman["bagian"], judul = "") => {
    for (const b of bagian) {
      const nama = `${definisiBagian[b.jenis].label}${judul && ` di ${judul}`}`;
      for (const src of cariGambar(b)) catatPakai(daftar, src, { tempat: "Toko online", nama });
    }
  };
  const { draf, terbit } = muatToko();
  for (const h of [draf, terbit]) {
    if (!h) continue;
    for (const src of cariGambar(h.kepala)) {
      catatPakai(daftar, src, { tempat: "Merek", nama: "Logo usaha" });
    }
    catatBagian(h.bagian);
  }
  for (const h of muatHalamanLain(ID_USAHA)) {
    catatBagian(h.draf ?? [], h.judul);
    catatBagian(h.terbit ?? [], h.judul);
  }
  for (const src of cariGambar(muatPreferensi(ID_USAHA).gambarBagikan)) {
    catatPakai(daftar, src, { tempat: "Toko online", nama: "Pratinjau tautan" });
  }
  return daftar;
}

const pesanGagal = (galat: unknown) =>
  galat instanceof DOMException && galat.name === "QuotaExceededError"
    ? "Penyimpanan browser penuh. Hapus gambar yang tidak dipakai, lalu coba lagi."
    : "Gambar belum tersimpan. Pakai PNG, JPG, atau WebP sampai 10 MB.";

/** Alamat gambar dalam bentuk yang dibutuhkan pemakainya. Salinannya ikut dicatat. */
export async function siapkanGambar(g: GambarGaleri, bentuk: BentukGambar): Promise<string> {
  const ada = alamatGambar(g).find((a) => a.startsWith(`${bentuk}:`));
  if (ada) return ada;
  let baru: string;
  if (bentuk === "idb") {
    baru = await simpanBlob(await (await fetch(g.src)).blob());
  } else {
    const isi = await ambilBlob(g.src);
    if (!isi) throw new Error("Gambar tidak ditemukan");
    const { photos } = await readPhotos([new File([isi], g.nama, { type: isi.type })]);
    if (!photos[0]) throw new Error("Gambar tidak bisa diolah");
    baru = photos[0].src;
  }
  await simpanKeGaleri({ ...g, salinan: [...g.salinan, baru] }, g.kunci[0]);
  return baru;
}

/** `terpasang`: gambar di formulir yang sedang dibuka, jadi tidak boleh dihapus. */
export function useGaleri(terpasang: readonly string[] = []) {
  const [berkas, setBerkas] = useState<BerkasTersimpan[] | null>(null);
  const [pakai, setPakai] = useState<DaftarPakai>(new Map());
  const [sibuk, setSibuk] = useState(0);
  const [galat, setGalat] = useState("");
  const hidup = useRef(true);

  useEffect(() => {
    hidup.current = true;
    void (async () => {
      const dipakai = kumpulkanPakai();
      let isi: BerkasTersimpan[] = [];
      try {
        isi = await muatGaleri();
        // Gambar lama yang sudah dipakai ikut dicatat, supaya tetap ada setelah dilepas.
        const tercatat = new Set(isi.flatMap(alamatGambar));
        for (const [src, [p]] of dipakai) {
          if (tercatat.has(src)) continue;
          isi.push(
            await simpanKeGaleri({ src, nama: p!.gambar ?? p!.nama, dibuat: 0 }, kunciLama(src)),
          );
        }
      } catch {
        if (hidup.current) setGalat("Galeri tidak bisa dibaca penuh. Penyimpanan browser penuh atau diblokir.");
      }
      if (!hidup.current) return;
      setPakai(dipakai);
      setBerkas(isi);
    })();
    return () => {
      hidup.current = false;
    };
  }, []);

  async function unggah(files: File[]): Promise<BerkasTersimpan[]> {
    if (files.length === 0) return [];
    setGalat("");
    setSibuk((n) => n + files.length);
    const baru: BerkasTersimpan[] = [];
    for (const file of files) {
      try {
        const src = await simpanGambar(file);
        const nama = file.name.replace(/\.[^.]+$/, "").slice(0, 120) || "Gambar";
        // Jarak waktu kecil menjaga urutan saat beberapa gambar diunggah sekaligus.
        const b = await simpanKeGaleri({ src, nama, dibuat: Date.now() + baru.length });
        baru.push(b);
        setBerkas((kini) => [b, ...(kini ?? [])]);
      } catch (e) {
        setGalat(pesanGagal(e));
      }
      setSibuk((n) => n - 1);
    }
    return baru;
  }

  /** Gambar yang masih dipakai dilewati. Hasilnya bisa diurungkan. */
  async function hapus(pilihan: GambarGaleri[]) {
    // Dibaca ulang: gambarnya bisa baru dipasang dari tab lain.
    const dipakai = kumpulkanPakai();
    const dijaga = new Set([...dipakai.keys(), ...terpasang, ...cariGambar(belumDisimpan)]);
    const ditahan = pilihan.filter((g) => alamatGambar(g).some((a) => dijaga.has(a)));
    const dihapus = pilihan.filter((g) => !ditahan.includes(g));
    setPakai(dipakai);
    const kunci = new Set(dihapus.flatMap((g) => g.kunci));
    const catatan = (berkas ?? []).filter((b) => kunci.has(b.kunci));
    const isi: [string, Blob][] = [];
    for (const a of dihapus.flatMap(alamatGambar).filter((a) => a.startsWith("idb:"))) {
      const blob = await ambilBlob(a);
      if (blob) isi.push([a, blob]);
    }
    for (const b of catatan) await hapusDariGaleri(b.kunci);
    for (const [a] of isi) await hapusBlob(a);
    setBerkas((kini) => (kini ?? []).filter((b) => !kunci.has(b.kunci)));
    return {
      dihapus,
      ditahan,
      async urungkan() {
        for (const [a, blob] of isi) await kembalikanBlob(a, blob);
        for (const b of catatan) await simpanKeGaleri(b, b.kunci);
        setBerkas((kini) => [...(kini ?? []), ...catatan]);
      },
    };
  }

  async function gantiNama(g: GambarGaleri, nama: string) {
    const [kunci] = g.kunci;
    const lama = berkas?.find((b) => b.kunci === kunci);
    if (!lama) return;
    const baru: BerkasGambar = { ...lama, nama };
    setBerkas((kini) => (kini ?? []).map((b) => (b.kunci === kunci ? { ...b, nama } : b)));
    try {
      await simpanKeGaleri(baru, kunci);
    } catch (e) {
      setGalat(pesanGagal(e));
    }
  }

  return {
    /** `null` selama galeri dibaca. */
    gambar: berkas && gabungGaleri(berkas, pakai),
    sibuk,
    galat,
    unggah,
    hapus,
    gantiNama,
  };
}
