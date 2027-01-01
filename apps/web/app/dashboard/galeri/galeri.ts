// Aturan galeri usaha: menggabungkan unggahan dengan tempat gambarnya dipakai.
import type { BerkasGambar, BerkasTersimpan } from "../../_pelanggan/gambar";

export const albumGaleri = ["Menu", "Toko online", "Merek", "Belum dipakai"] as const;
/** Album buatan pemilik usaha beridentitas `#...`, supaya tidak tertukar dengan yang bawaan. */
export type IdAlbum = `#${string}`;
export type Album = (typeof albumGaleri)[number] | "Semua" | "Tempat sampah" | IdAlbum;
export interface AlbumBuatan {
  id: IdAlbum;
  nama: string;
}
export const NAMA_ALBUM_MAKSIMAL = 40;
export const albumBuatan = (album: Album | null): album is IdAlbum =>
  album !== null && album.startsWith("#");

/** Gambar di tempat sampah terhapus selamanya sesudah sekian hari. */
export const HARI_SAMPAH = 30;
const SEHARI = 86_400_000;
export const sisaHari = (dibuang: number, kini = Date.now()) =>
  Math.max(0, Math.ceil((dibuang + HARI_SAMPAH * SEHARI - kini) / SEHARI));

export type Urutan = "baru" | "lama" | "nama";

export interface Pemakaian {
  tempat: "Menu" | "Toko online" | "Merek";
  /** Nama menu, bagian toko, atau bagian merek. */
  nama: string;
  /** Nama gambar menurut pemakainya, untuk unggahan lama yang belum tercatat. */
  gambar?: string;
}
export type DaftarPakai = Map<string, Pemakaian[]>;

export interface GambarGaleri extends BerkasGambar {
  salinan: string[];
  album: string[];
  /** Isi gambarnya sudah tidak ada di penyimpanan. */
  hilang?: boolean;
  /** Kosong bila gambarnya dipakai tetapi belum tercatat di galeri. */
  kunci: string[];
  pakai: Pemakaian[];
}

export const alamatGambar = (g: Pick<BerkasGambar, "src" | "salinan">) => [
  g.src,
  ...(g.salinan ?? []),
];

/** Semua gambar unggahan di dalam sebuah data. Gambar bawaan tema tidak ikut. */
export function cariGambar(nilai: unknown): string[] {
  if (typeof nilai === "string") {
    return /^(idb:|data:image\/)/.test(nilai) ? [nilai] : [];
  }
  return typeof nilai === "object" && nilai !== null
    ? Object.values(nilai).flatMap(cariGambar)
    : [];
}

export function catatPakai(daftar: DaftarPakai, src: string, pakai: Pemakaian) {
  const ada = daftar.get(src) ?? [];
  if (!ada.some((p) => p.tempat === pakai.tempat && p.nama === pakai.nama)) {
    daftar.set(src, [...ada, pakai]);
  }
}

/** Terbaru lebih dulu. Gambar yang sama hanya muncul sekali. */
export function gabungGaleri(
  berkas: readonly (BerkasTersimpan & { hilang?: boolean })[],
  pakai: DaftarPakai,
): GambarGaleri[] {
  const hasil: GambarGaleri[] = [];
  const indeks = new Map<string, GambarGaleri>();
  const tambah = (b: BerkasGambar & { hilang?: boolean }, kunci?: string) => {
    const alamat = alamatGambar(b);
    let g = alamat.map((a) => indeks.get(a)).find(Boolean);
    if (!g) {
      g = { src: b.src, nama: b.nama, dibuat: b.dibuat, salinan: [], album: [], kunci: [], pakai: [] };
      hasil.push(g);
    }
    if (kunci) g.kunci.push(kunci);
    g.kecil ??= b.kecil;
    g.dibuang ??= b.dibuang;
    g.hilang ??= b.hilang;
    for (const a of b.album ?? []) if (!g.album.includes(a)) g.album.push(a);
    for (const a of alamat) {
      if (a !== g.src && !g.salinan.includes(a)) g.salinan.push(a);
      indeks.set(a, g);
    }
  };
  for (const b of berkas) tambah(b, b.kunci);
  for (const [src, [p]] of pakai) {
    if (!indeks.has(src)) tambah({ src, nama: p!.gambar ?? p!.nama, dibuat: 0 });
  }
  for (const g of hasil) {
    for (const p of alamatGambar(g).flatMap((a) => pakai.get(a) ?? [])) {
      if (!g.pakai.some((x) => x.tempat === p.tempat && x.nama === p.nama)) g.pakai.push(p);
    }
  }
  return hasil.sort((a, b) => b.dibuat - a.dibuat);
}

/** Dicari dari nama gambar dan tempatnya dipakai. */
export function saringGaleri(gambar: readonly GambarGaleri[], album: Album, cari = "") {
  const kata = cari.toLocaleLowerCase("id-ID").split(/\s+/).filter(Boolean);
  return gambar.filter((g) => {
    if (album === "Belum dipakai" && g.pakai.length > 0) return false;
    if (albumBuatan(album) && !g.album.includes(album)) return false;
    if (
      (album === "Menu" || album === "Toko online" || album === "Merek") &&
      !g.pakai.some((p) => p.tempat === album)
    ) {
      return false;
    }
    if (kata.length === 0) return true;
    const teks = [g.nama, ...g.pakai.flatMap((p) => [p.tempat, p.nama])]
      .join(" ")
      .toLocaleLowerCase("id-ID");
    return kata.every((k) => teks.includes(k));
  });
}

// Dibuat sekali, karena menyiapkannya untuk tiap gambar terasa berat di galeri besar.
const abjad = new Intl.Collator("id-ID", { numeric: true });
const bulan = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });

/** Gambar tanpa tanggal selalu di belakang. */
export function urutGaleri(gambar: readonly GambarGaleri[], urutan: Urutan) {
  return [...gambar].sort((a, b) => {
    if (urutan === "nama") return abjad.compare(a.nama, b.nama);
    if (!a.dibuat || !b.dibuat) return Number(!a.dibuat) - Number(!b.dibuat);
    return urutan === "baru" ? b.dibuat - a.dibuat : a.dibuat - b.dibuat;
  });
}

/** Hari ini, kemarin, lalu per bulan. Urutan gambarnya tidak diubah. */
export function kelompokTanggal(gambar: readonly GambarGaleri[], kini = new Date()) {
  const hasil: { judul: string; isi: GambarGaleri[] }[] = [];
  for (const g of gambar) {
    const t = new Date(g.dibuat);
    const selisih = selisihHari(t, kini);
    const judul = !g.dibuat
      ? "Tanpa tanggal"
      : selisih === 0
        ? "Hari ini"
        : selisih === 1
          ? "Kemarin"
          : bulan.format(t);
    const akhir = hasil.at(-1);
    if (akhir?.judul === judul) akhir.isi.push(g);
    else hasil.push({ judul, isi: [g] });
  }
  return hasil;
}

/** Daftar album dari simpanan browser. Isi yang rusak dilewati. */
export function bacaAlbum(teks: string | null): AlbumBuatan[] {
  let data: unknown;
  try {
    data = JSON.parse(teks ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data.flatMap((a: Partial<AlbumBuatan> | null) =>
    typeof a?.id === "string" && a.id.startsWith("#") && typeof a.nama === "string" && a.nama.trim()
      ? [{ id: a.id, nama: a.nama.slice(0, NAMA_ALBUM_MAKSIMAL) }]
      : [],
  );
}

/** Nama yang belum dipakai album lain: "Acara", lalu "Acara 2". */
export function namaAlbumBebas(daftar: readonly AlbumBuatan[], nama: string) {
  const dasar = nama.trim().slice(0, NAMA_ALBUM_MAKSIMAL) || "Album baru";
  const ada = new Set<string>([
    ...albumGaleri.map((a) => a.toLowerCase()),
    ...daftar.map((a) => a.nama.toLowerCase()),
  ]);
  let hasil = dasar;
  for (let n = 2; ada.has(hasil.toLowerCase()); n += 1) {
    hasil = `${dasar.slice(0, NAMA_ALBUM_MAKSIMAL - 4)} ${n}`;
  }
  return hasil;
}

function selisihHari(tanggal: Date, kini: Date) {
  const awalHari = (t: Date) => new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  return Math.round((awalHari(kini) - awalHari(tanggal)) / SEHARI);
}

export function tanggalUnggah(dibuat: number, kini = new Date()) {
  const tanggal = new Date(dibuat);
  const selisih = selisihHari(tanggal, kini);
  if (selisih === 0) return "hari ini";
  if (selisih === 1) return "kemarin";
  return tanggal.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}
