"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ambilBlob,
  hapusBlob,
  hapusDariGaleri,
  kecilkanGambar,
  kunciLama,
  muatGaleri,
  simpanBlob,
  simpanKeGaleri,
  ubahDiGaleri,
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
  bacaAlbum,
  cariGambar,
  catatPakai,
  gabungGaleri,
  namaAlbumBebas,
  sisaHari,
  type AlbumBuatan,
  type DaftarPakai,
  type GambarGaleri,
  type IdAlbum,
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
    ? "Penyimpanan browser penuh. Kosongkan tempat sampah, lalu coba lagi."
    : "Gambar belum tersimpan. Pakai PNG, JPG, atau WebP sampai 10 MB.";

type Berkas = BerkasTersimpan & { hilang?: boolean };

const SISI_KECIL = 480;
const KUNCI_ALBUM = `sajiola_album_galeri_v1:${ID_USAHA}`;
const keluarkan = (b: BerkasGambar): BerkasGambar => ({ ...b, dibuang: undefined });
const masukAlbum = (album: string[] | undefined, id: string) => [...new Set([...(album ?? []), id])];

/** Isi gambar dari alamatnya, atau `undefined` bila sudah tidak ada. */
export const isiGambar = async (src: string): Promise<Blob | undefined> =>
  src.startsWith("idb:") ? ambilBlob(src) : (await fetch(src)).blob();

async function sidikGambar(isi: Blob) {
  const sidik = await crypto.subtle.digest("SHA-256", await isi.arrayBuffer());
  return Array.from(new Uint8Array(sidik), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function catatGambar(
  hasil: Blob,
  sidik: string,
  isi: Pick<BerkasGambar, "nama" | "dibuat" | "album">,
) {
  const src = await simpanBlob(hasil);
  try {
    const { hasil: kecil } = await kecilkanGambar(hasil, SISI_KECIL);
    return await simpanKeGaleri({ ...isi, src, sidik, kecil });
  } catch (e) {
    // Tanpa catatan, gambarnya tidak akan pernah bisa dihapus.
    await hapusBlob(src).catch(() => {});
    throw e;
  }
}

/** `masih`: alamat yang tetap dibutuhkan gambar lain. */
async function musnahkanBerkas(daftar: readonly Berkas[], masih: ReadonlySet<string>) {
  for (const b of daftar) await hapusDariGaleri(b.kunci);
  for (const a of new Set(daftar.flatMap(alamatGambar))) {
    if (a.startsWith("idb:") && !masih.has(a)) await hapusBlob(a);
  }
}

/** `terpasang`: gambar di formulir yang sedang dibuka, jadi tidak boleh dihapus. */
export function useGaleri(terpasang: readonly string[] = []) {
  const [berkas, setBerkas] = useState<Berkas[] | null>(null);
  const [album, setAlbum] = useState<AlbumBuatan[]>([]);
  const [pakai, setPakai] = useState<DaftarPakai>(new Map());
  const [sibuk, setSibuk] = useState(0);
  const [galat, setGalat] = useState("");
  // Pekerjaan panjang membaca daftar terbaru, bukan daftar saat pekerjaannya dimulai.
  const terkini = useRef<Berkas[]>([]);

  function ubahBerkas(ubah: (kini: Berkas[]) => Berkas[]) {
    terkini.current = ubah(terkini.current);
    setBerkas(terkini.current);
  }
  function ganti(baru: readonly BerkasTersimpan[]) {
    const peta = new Map(baru.map((b) => [b.kunci, b]));
    ubahBerkas((kini) =>
      kini.map((b) => {
        const isi = peta.get(b.kunci);
        return isi ? { ...b, ...isi } : b;
      }),
    );
  }

  useEffect(() => {
    let batal = false;

    /** Gambar lama belum punya versi kecil dan sidik. Dibuat sekali di belakang layar. */
    async function lengkapi() {
      let siap: BerkasTersimpan[] = [];
      let akhir = 0;
      for (const b of terkini.current.filter((x) => !x.kecil)) {
        if (batal) return;
        try {
          const isi = await isiGambar(b.src);
          if (!isi) {
            ubahBerkas((kini) =>
              kini.map((x) => (x.kunci === b.kunci ? { ...x, hilang: true } : x)),
            );
            continue;
          }
          const { hasil: kecil } = await kecilkanGambar(isi, SISI_KECIL);
          const sidik = await sidikGambar(isi);
          siap.push(...(await ubahDiGaleri([b.kunci], (x) => ({ ...x, kecil, sidik }))));
        } catch {
          // Petaknya tetap memakai gambar ukuran penuh.
        }
        // Paling sering sekali sedetik, karena tiap perubahan menyusun ulang seluruh galeri.
        if (siap.length > 0 && performance.now() - akhir > 1000 && !batal) {
          ganti(siap);
          siap = [];
          akhir = performance.now();
        }
      }
      if (siap.length > 0 && !batal) ganti(siap);
    }

    void (async () => {
      const dipakai = kumpulkanPakai();
      let isi: Berkas[] = [];
      try {
        setAlbum(bacaAlbum(window.localStorage.getItem(KUNCI_ALBUM)));
        isi = await muatGaleri();
        // Gambar lama yang sudah dipakai ikut dicatat, supaya tetap ada setelah dilepas.
        const tercatat = new Set(isi.flatMap(alamatGambar));
        for (const [src, [p]] of dipakai) {
          if (tercatat.has(src)) continue;
          isi.push(
            await simpanKeGaleri({ src, nama: p!.gambar ?? p!.nama, dibuat: 0 }, kunciLama(src)),
          );
        }
        // Yang ternyata dipakai lagi keluar sendiri dari tempat sampah.
        const dijaga = new Set([...dipakai.keys(), ...terpasang, ...cariGambar(belumDisimpan)]);
        const diselamatkan = new Map(
          (
            await ubahDiGaleri(
              isi
                .filter((b) => b.dibuang && alamatGambar(b).some((a) => dijaga.has(a)))
                .map((b) => b.kunci),
              keluarkan,
            )
          ).map((b) => [b.kunci, b]),
        );
        isi = isi.map((b) => diselamatkan.get(b.kunci) ?? b);
        const lewat = isi.filter((b) => b.dibuang && sisaHari(b.dibuang) === 0);
        if (lewat.length > 0) {
          isi = isi.filter((b) => !b.dibuang || sisaHari(b.dibuang) > 0);
          await musnahkanBerkas(lewat, new Set([...dijaga, ...isi.flatMap(alamatGambar)]));
        }
      } catch {
        if (!batal) setGalat("Galeri tidak bisa dibaca penuh. Penyimpanan browser penuh atau diblokir.");
      }
      if (batal) return;
      setPakai(dipakai);
      ubahBerkas(() => isi);
      await lengkapi();
    })();
    return () => {
      batal = true;
    };
    // Hanya sekali saat galeri dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Gambar yang isinya sama persis tidak disimpan dua kali, termasuk yang ada di tempat sampah. */
  async function unggah(files: File[], keAlbum?: IdAlbum) {
    const hasil: BerkasTersimpan[] = [];
    let kembar = 0;
    if (files.length === 0) return { hasil, kembar };
    setGalat("");
    setSibuk((n) => n + files.length);
    for (const file of files) {
      try {
        const { hasil: isi } = await kecilkanGambar(file, 1800);
        const sidik = await sidikGambar(isi);
        const ada = terkini.current.find((b) => b.sidik === sidik && !b.hilang);
        if (ada) {
          const alamat = new Set(alamatGambar(ada));
          const serumpun = terkini.current.filter((b) => alamatGambar(b).some((a) => alamat.has(a)));
          ganti(
            await ubahDiGaleri(
              serumpun.map((b) => b.kunci),
              (b) => ({ ...keluarkan(b), album: keAlbum ? masukAlbum(b.album, keAlbum) : b.album }),
            ),
          );
          kembar += 1;
          hasil.push(ada);
        } else {
          const b = await catatGambar(isi, sidik, {
            nama: file.name.replace(/\.[^.]+$/, "").slice(0, 120) || "Gambar",
            // Jarak waktu kecil menjaga urutan saat beberapa gambar diunggah sekaligus.
            dibuat: Date.now() + hasil.length,
            album: keAlbum && [keAlbum],
          });
          hasil.push(b);
          ubahBerkas((kini) => [b, ...kini]);
        }
      } catch (e) {
        setGalat(pesanGagal(e));
      }
      setSibuk((n) => n - 1);
    }
    return { hasil, kembar };
  }

  /** Hasil potongan menjadi gambar baru, karena yang lama bisa sedang dipakai. */
  async function simpanPotongan(asal: GambarGaleri, isi: Blob) {
    const b = await catatGambar(isi, await sidikGambar(isi), {
      nama: asal.nama,
      dibuat: Date.now(),
      album: asal.album,
    });
    ubahBerkas((kini) => [b, ...kini]);
    return b;
  }

  /** Dibaca ulang: gambarnya bisa baru dipasang dari tab lain. */
  function yangDijaga() {
    const dipakai = kumpulkanPakai();
    setPakai(dipakai);
    return new Set([...dipakai.keys(), ...terpasang, ...cariGambar(belumDisimpan)]);
  }

  async function pulihkan(pilihan: readonly GambarGaleri[]) {
    ganti(await ubahDiGaleri(pilihan.flatMap((g) => g.kunci), keluarkan));
  }

  /** Ke tempat sampah. Gambar yang masih dipakai dilewati. */
  async function buang(pilihan: readonly GambarGaleri[]) {
    const dijaga = yangDijaga();
    const dipakai = (g: GambarGaleri) => alamatGambar(g).some((a) => dijaga.has(a));
    const ditahan = pilihan.filter(dipakai);
    const dihapus = pilihan.filter((g) => !dipakai(g));
    const dibuang = Date.now();
    ganti(await ubahDiGaleri(dihapus.flatMap((g) => g.kunci), (b) => ({ ...b, dibuang })));
    return { dihapus, ditahan, urungkan: () => pulihkan(dihapus) };
  }

  /** Dari tempat sampah, tidak bisa dikembalikan. */
  async function musnahkan(pilihan: readonly GambarGaleri[]) {
    const kunci = new Set(pilihan.flatMap((g) => g.kunci));
    const target = terkini.current.filter((b) => b.dibuang && kunci.has(b.kunci));
    const sisa = terkini.current.filter((b) => !b.dibuang || !kunci.has(b.kunci));
    await musnahkanBerkas(target, new Set([...yangDijaga(), ...sisa.flatMap(alamatGambar)]));
    ubahBerkas((kini) => kini.filter((b) => !kunci.has(b.kunci)));
  }

  async function gantiNama(g: GambarGaleri, nama: string) {
    try {
      ganti(await ubahDiGaleri(g.kunci, (b) => ({ ...b, nama })));
    } catch (e) {
      setGalat(pesanGagal(e));
    }
  }

  async function aturAlbum(pilihan: readonly GambarGaleri[], id: IdAlbum, masuk: boolean) {
    try {
      ganti(
        await ubahDiGaleri(
          pilihan.flatMap((g) => g.kunci),
          (b) => ({
            ...b,
            album: masuk ? masukAlbum(b.album, id) : b.album?.filter((a) => a !== id),
          }),
        ),
      );
    } catch (e) {
      setGalat(pesanGagal(e));
    }
  }

  /** `false` bila penyimpanan browser penuh atau diblokir. */
  function simpanAlbum(daftar: AlbumBuatan[]) {
    try {
      window.localStorage.setItem(KUNCI_ALBUM, JSON.stringify(daftar));
    } catch {
      setGalat("Album belum tersimpan. Penyimpanan browser penuh atau diblokir.");
      return false;
    }
    setAlbum(daftar);
    return true;
  }

  /** Dibaca ulang dari simpanan, supaya album dari tab lain tidak tertimpa. */
  const albumTerkini = () => bacaAlbum(window.localStorage.getItem(KUNCI_ALBUM));

  function buatAlbum(nama: string): IdAlbum | null {
    const daftar = albumTerkini();
    const id: IdAlbum = `#${crypto.randomUUID()}`;
    return simpanAlbum([...daftar, { id, nama: namaAlbumBebas(daftar, nama) }]) ? id : null;
  }

  function namaiAlbum(id: IdAlbum, nama: string) {
    const daftar = albumTerkini();
    const bebas = namaAlbumBebas(daftar.filter((a) => a.id !== id), nama);
    simpanAlbum(daftar.map((a) => (a.id === id ? { id, nama: bebas } : a)));
  }

  /** Gambarnya tetap di galeri. Hasilnya cara mengurungkan. */
  function hapusAlbum(id: IdAlbum) {
    const daftar = albumTerkini();
    const letak = daftar.findIndex((a) => a.id === id);
    if (letak < 0 || !simpanAlbum(daftar.filter((a) => a.id !== id))) return null;
    return () => simpanAlbum(albumTerkini().toSpliced(letak, 0, daftar[letak]!));
  }

  /** Alamat gambar dalam bentuk yang dibutuhkan pemakainya. Salinannya ikut dicatat. */
  async function siapkan(g: GambarGaleri, bentuk: BentukGambar): Promise<string> {
    const ada = alamatGambar(g).find((a) => a.startsWith(`${bentuk}:`));
    if (ada) return ada;
    const isi = await isiGambar(g.src);
    if (!isi) throw new Error("Gambar tidak ditemukan");
    let baru: string;
    if (bentuk === "idb") {
      baru = await simpanBlob(isi);
    } else {
      const { photos } = await readPhotos([new File([isi], g.nama, { type: isi.type })]);
      if (!photos[0]) throw new Error("Gambar tidak bisa diolah");
      baru = photos[0].src;
    }
    ganti(
      await ubahDiGaleri(g.kunci.slice(0, 1), (b) => ({
        ...b,
        salinan: [...(b.salinan ?? []), baru],
      })),
    );
    return baru;
  }

  const gambar = useMemo(
    () => berkas && gabungGaleri(berkas.filter((b) => !b.dibuang), pakai),
    [berkas, pakai],
  );
  const sampah = useMemo(
    () =>
      gabungGaleri((berkas ?? []).filter((b) => b.dibuang), new Map()).sort(
        (a, b) => b.dibuang! - a.dibuang!,
      ),
    [berkas],
  );

  return {
    /** `null` selama galeri dibaca. */
    gambar,
    sampah,
    album,
    sibuk,
    galat,
    unggah,
    simpanPotongan,
    buang,
    pulihkan,
    musnahkan,
    gantiNama,
    aturAlbum,
    buatAlbum,
    namaiAlbum,
    hapusAlbum,
    siapkan,
    segarkanPakai: () => setPakai(kumpulkanPakai()),
  };
}
