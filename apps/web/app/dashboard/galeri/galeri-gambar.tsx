"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  Add01Icon,
  Album02Icon,
  ArrowLeft01Icon,
  ArrowTurnBackwardIcon,
  Cancel01Icon,
  Delete02Icon,
  Download01Icon,
  FolderLibraryIcon,
  ImageUploadIcon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { ikonHapus } from "@/components/ui/sonner";
import { jenisGambar } from "../../_pelanggan/gambar";
import { gayaTombolIkon, gayaTombolLain, gayaTombolUtama } from "../components/bagian-formulir";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { Rangka, Tulang } from "../components/rangka";
import { Segmen } from "../components/segmen";
import {
  alamatGambar,
  albumBuatan,
  albumGaleri,
  HARI_SAMPAH,
  kelompokTanggal,
  NAMA_ALBUM_MAKSIMAL,
  saringGaleri,
  sisaHari,
  urutGaleri,
  type Album,
  type GambarGaleri,
  type IdAlbum,
  type Urutan,
} from "./galeri";
import { IsiGambar } from "./isi-gambar";
import { KipasGambar, type NamaLukisan } from "./kipas-gambar";
import { gayaFokus, ikonTempat, LihatGambar } from "./lihat-gambar";
import { PilihAlbum } from "./pilih-album";
import { isiGambar, useGaleri, type BentukGambar } from "./use-galeri";
import { buatZip, namaBerkas } from "./zip";

export interface ModePilih {
  maks: number;
  bentuk: BentukGambar;
  /** Alamat gambar yang sudah terpasang di formulir. */
  terpasang: string[];
  onSelesai: (gambar: { src: string; nama: string }[]) => void;
  onTutup: () => void;
}

const luncur = { duration: 0.44, ease: [0.22, 1, 0.36, 1] } as const;
const pegas = { type: "spring", stiffness: 380, damping: 22 } as const;
const gayaBilah =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60 max-md:size-10 max-md:justify-center max-md:px-0 motion-reduce:transition-none";
const gayaTautan = `cursor-pointer rounded-full px-2 py-1 text-[13px] font-medium text-[#4a4a4a] hover:text-ink hover:underline ${gayaFokus}`;
const akhiranBerkas: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png" };
const pilihanUrutan = [
  { nilai: "baru", label: "Terbaru" },
  { nilai: "lama", label: "Terlama" },
  { nilai: "nama", label: "Nama" },
] as const;
const lukisanKosong: Record<(typeof albumGaleri)[number], NamaLukisan[]> = {
  Menu: ["teh", "piring", "sup"],
  "Toko online": ["pemandangan", "toko", "halaman"],
  Merek: ["warna", "logo", "rantang"],
  "Belum dipakai": ["sup", "pemandangan", "teh"],
};
const lukisanUnggah: NamaLukisan[] = ["teh", "toko", "piring", "logo", "pemandangan"];
/** Kurang dari ini, sisa barisnya menjadi area unggah. */
const SEDIKIT = 8;
const TERBARU = 24;
/** Petak yang ditambahkan tiap kali guliran mendekati akhir. */
const SEKALI_MUAT = 24;

/** Isi galeri. Tanpa `pilih` menjadi halaman kelola, dengan `pilih` menjadi pemilih gambar. */
export function Galeri({ pilih }: { pilih?: ModePilih }) {
  const galeri = useGaleri(pilih?.terpasang);
  const { gambar, sampah, album: daftarAlbum, sibuk, galat } = galeri;
  const [album, setAlbum] = useState<Album | null>(null);
  const [cari, setCari] = useState("");
  const [urutan, setUrutan] = useState<Urutan>("baru");
  const [batas, setBatas] = useState(SEKALI_MUAT);
  // Album yang sedang diisi dengan gambar dari galeri.
  const [tujuan, setTujuan] = useState<IdAlbum | null>(null);
  const [yakin, setYakin] = useState(false);
  const [modePilih, setModePilih] = useState(false);
  // `null` selama belum diubah: yang dipilih adalah gambar yang sudah terpasang.
  const [pilihan, setPilihan] = useState<string[] | null>(null);
  const [lihat, setLihat] = useState<{ src: string; tepi: CSSProperties } | null>(null);
  const [kabar, setKabar] = useState<{ teks: string; urungkan?: () => void } | null>(null);
  const [menyiapkan, setMenyiapkan] = useState(false);
  const [seret, setSeret] = useState(false);
  const akar = useRef<HTMLDivElement>(null);
  const gulir = useRef<HTMLDivElement>(null);
  const masukan = useRef<HTMLInputElement>(null);
  const rasio = useRef(new Map<string, number>());

  const semua = gambar ?? [];
  const diSampah = album === "Tempat sampah";
  const sumber = diSampah ? sampah : semua;
  const namaAlbum = (id: Album | null) => daftarAlbum.find((a) => a.id === id)?.nama;
  const dipilih =
    pilihan ??
    (pilih?.terpasang ?? []).flatMap(
      (a) => semua.find((g) => alamatGambar(g).includes(a))?.src ?? [],
    );
  const terpilih = sumber.filter((g) => dipilih.includes(g.src));
  const memilih = Boolean(pilih) || modePilih || diSampah || dipilih.length > 0;
  const kosong = gambar !== null && semua.length === 0 && sibuk === 0 && !diSampah;
  const sedikit = semua.length + sibuk < SEDIKIT;
  const diAlbum = album === null && !cari.trim();
  const tampil = diSampah
    ? saringGaleri(sampah, "Semua", cari)
    : urutGaleri(
        saringGaleri(semua, album ?? "Semua", cari).filter(
          (g) => !tujuan || !g.album.includes(tujuan),
        ),
        diAlbum ? "baru" : urutan,
      );
  const terbuka = semua.find((g) => g.src === lihat?.src);

  useEffect(() => {
    if (!kabar) return;
    const jam = window.setTimeout(() => setKabar(null), 5200);
    return () => window.clearTimeout(jam);
  }, [kabar]);

  useEffect(() => {
    if (!yakin) return;
    const jam = window.setTimeout(() => setYakin(false), 4000);
    return () => window.clearTimeout(jam);
  }, [yakin]);

  // Jendela pilih menutup halaman di belakangnya, jadi kabarnya tampil di dalam jendela.
  function beriKabar(teks: string, urungkan?: () => void) {
    if (pilih) setKabar({ teks, urungkan });
    else {
      toast(teks, {
        id: "galeri",
        icon: urungkan ? ikonHapus : undefined,
        action: urungkan ? { label: "Urungkan", onClick: urungkan } : undefined,
      });
    }
  }

  async function tambah(files: File[]) {
    if (files.length === 0) return;
    setCari("");
    const ke = albumBuatan(album) ? album : undefined;
    // Unggahan baru belum dipakai, jadi tidak akan tampak di album bawaan.
    if (album && !ke && album !== "Semua" && album !== "Belum dipakai") bukaAlbum(null);
    const { hasil, kembar } = await galeri.unggah(files, ke);
    if (kembar > 0) {
      beriKabar(kembar > 1 ? `${kembar} gambar sudah ada di galeri` : "Gambar itu sudah ada di galeri");
    }
    const baru = hasil.map((b) => b.src);
    if (!pilih || baru.length === 0) return;
    setPilihan((kini) =>
      pilih.maks === 1
        ? baru.slice(-1)
        : [...(kini ?? dipilih), ...baru].slice(0, pilih.maks),
    );
  }

  const tempel = useRef(tambah);
  useEffect(() => {
    tempel.current = tambah;
  });
  useEffect(() => {
    const saatTempel = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])];
      if (files.length === 0) return;
      e.preventDefault();
      void tempel.current(files);
    };
    window.addEventListener("paste", saatTempel);
    return () => window.removeEventListener("paste", saatTempel);
  }, []);

  function bukaAlbum(ke: Album | null, fokus?: string) {
    const asal = album;
    setAlbum(ke);
    setCari("");
    setBatas(SEKALI_MUAT);
    setTujuan(null);
    // Pilihan boleh dikumpulkan dari beberapa album, tetapi tidak dicampur dengan isi tempat sampah.
    if (diSampah || ke === "Tempat sampah" || tujuan) selesaiMemilih();
    requestAnimationFrame(() => {
      const wadah = gulir.current ?? akar.current?.closest("main");
      wadah?.scrollTo({ top: 0, behavior: "instant" });
      akar.current
        ?.querySelector<HTMLElement>(fokus ?? (ke ? "[data-kembali]" : `[data-album="${asal}"]`))
        ?.focus({ preventScroll: true });
    });
  }

  function ubahPilihan(src: string) {
    const maks = pilih?.maks ?? Infinity;
    if (dipilih.includes(src)) setPilihan(dipilih.filter((x) => x !== src));
    else if (maks === 1) setPilihan([src]);
    else if (dipilih.length < maks) setPilihan([...dipilih, src]);
    else beriKabar(`Paling banyak ${maks} gambar`);
  }

  /** Memilih semuanya, atau melepasnya bila semuanya sudah terpilih. */
  function tandaiSemua(target: readonly GambarGaleri[]) {
    const src = target.map((g) => g.src);
    setModePilih(true);
    setPilihan(
      src.every((x) => dipilih.includes(x))
        ? dipilih.filter((x) => !src.includes(x))
        : [...new Set([...dipilih, ...src])],
    );
  }

  function tekan(g: GambarGaleri) {
    if (memilih) return ubahPilihan(g.src);
    // Menutupi area kerja saja, jadi sidebar tetap terlihat.
    const r = akar.current?.closest("main")?.getBoundingClientRect();
    const lebar = window.matchMedia("(min-width: 768px)").matches;
    setLihat({
      src: g.src,
      tepi:
        r && lebar
          ? {
              left: r.left,
              top: r.top,
              right: document.documentElement.clientWidth - r.right,
              bottom: window.innerHeight - r.bottom,
            }
          : { inset: 0 },
    });
  }

  function selesaiMemilih() {
    setModePilih(false);
    setPilihan(null);
    setYakin(false);
  }

  function albumBaru() {
    const id = galeri.buatAlbum("Album baru");
    if (id) bukaAlbum(id, "[data-nama-album]");
  }

  function hapusAlbum(id: IdAlbum) {
    const urungkan = galeri.hapusAlbum(id);
    if (!urungkan) return;
    bukaAlbum(null);
    beriKabar("Album dihapus, gambarnya tetap ada", () => void urungkan());
  }

  /** Memilih gambar galeri untuk dimasukkan ke album yang sedang dibuka. */
  function isiAlbum(id: IdAlbum) {
    bukaAlbum("Semua");
    setTujuan(id);
    setModePilih(true);
    setPilihan(null);
  }

  async function unduh(target: readonly GambarGaleri[]) {
    setMenyiapkan(true);
    try {
      const isi: { nama: string; blob: Blob }[] = [];
      for (const g of target) {
        const blob = await isiGambar(g.src);
        if (blob) isi.push({ nama: g.nama, blob });
      }
      if (isi.length === 0) throw new Error("Gambar tidak ditemukan");
      const nama = namaBerkas(
        isi.map((b) => b.nama),
        isi.map((b) => akhiranBerkas[b.blob.type] ?? "webp"),
      );
      const berkas =
        isi.length === 1
          ? isi[0]!.blob
          : buatZip(
              await Promise.all(
                isi.map(async (b, i) => ({
                  nama: nama[i]!,
                  isi: new Uint8Array(await b.blob.arrayBuffer()),
                })),
              ),
            );
      const tautan = document.createElement("a");
      tautan.href = URL.createObjectURL(berkas);
      tautan.download = isi.length === 1 ? nama[0]! : "Galeri.zip";
      tautan.click();
      window.setTimeout(() => URL.revokeObjectURL(tautan.href), 60_000);
      if (isi.length < target.length) beriKabar(`${target.length - isi.length} gambar hilang, tidak ikut terunduh`);
    } catch {
      beriKabar("Gambar belum terunduh. Coba lagi.");
    }
    setMenyiapkan(false);
  }

  async function dariSampah(kerja: "pulihkan" | "musnahkan") {
    if (kerja === "musnahkan" && !yakin) return setYakin(true);
    const n = terpilih.length;
    try {
      await galeri[kerja](terpilih);
      selesaiMemilih();
      const apa = n > 1 ? `${n} gambar` : "Gambar";
      beriKabar(kerja === "pulihkan" ? `${apa} kembali ke galeri` : `${apa} terhapus selamanya`);
    } catch {
      beriKabar("Belum berhasil. Coba lagi.");
    }
  }

  async function buang(target: GambarGaleri[]) {
    try {
      const { dihapus, ditahan, urungkan } = await galeri.buang(target);
      if (dihapus.length === 0) {
        beriKabar(
          ditahan.length > 1
            ? `${ditahan.length} gambar masih dipakai`
            : `Masih dipakai di ${ditahan[0]?.pakai[0]?.nama ?? "halaman yang belum disimpan"}`,
        );
        return;
      }
      const hilang = new Set(dihapus.map((g) => g.src));
      const sebelum = pilihan;
      if (!pilih) selesaiMemilih();
      else if (pilihan) setPilihan(pilihan.filter((s) => !hilang.has(s)));
      if (lihat && hilang.has(lihat.src)) setLihat(null);
      beriKabar(
        (dihapus.length > 1 ? `${dihapus.length} gambar masuk tempat sampah` : "Masuk tempat sampah") +
          (ditahan.length ? `, ${ditahan.length} masih dipakai` : ""),
        () => {
          setKabar(null);
          urungkan().then(
            () => pilih && setPilihan(sebelum),
            () => beriKabar("Gambar belum kembali. Penyimpanan browser penuh."),
          );
        },
      );
    } catch {
      beriKabar("Gambar belum terhapus. Coba lagi.");
    }
  }

  async function pakai() {
    if (!pilih) return;
    setMenyiapkan(true);
    try {
      const hasil: { src: string; nama: string }[] = [];
      for (const src of dipilih) {
        const g = semua.find((x) => x.src === src);
        if (g) hasil.push({ src: await galeri.siapkan(g, pilih.bentuk), nama: g.nama });
      }
      pilih.onSelesai(hasil);
    } catch {
      beriKabar("Gambar belum bisa dipakai. Coba gambar lain.");
      setMenyiapkan(false);
    }
  }

  // Letak petak hanya diukur ulang saat susunannya berubah, bukan tiap petak bertambah.
  const susunan = [album, urutan, cari, tampil.length, sibuk, lihat?.src].join("|");
  const ubin = (g: GambarGaleri, i: number, melayang = true) => (
    <Ubin
      g={g}
      i={i}
      key={g.src}
      melayang={melayang}
      memilih={memilih}
      nomor={dipilih.indexOf(g.src) + 1}
      onHapus={() => void buang([g])}
      onRasio={(r) => rasio.current.set(g.src, r)}
      onTandai={() => ubahPilihan(g.src)}
      onTekan={() => tekan(g)}
      pemilih={pilih && { banyak: pilih.maks > 1 }}
      sisa={diSampah ? sisaHari(g.dibuang!) : undefined}
      susunan={susunan}
    />
  );
  const memuat = Array.from({ length: Math.min(sibuk, TERBARU) }, (_, i) => (
    <li aria-hidden="true" className="aspect-square" key={`muat-${i}`}>
      <Tulang className="size-full rounded-[14px]" />
    </li>
  ));
  const areaUnggah = (
    <button
      className={`group/kipas grid size-full cursor-pointer place-content-center justify-items-center gap-1.5 overflow-hidden rounded-[14px] bg-[#f5f5f5] text-center text-[13px] font-medium text-[#4a4a4a] transition-colors hover:bg-[#f0f0f0] hover:text-ink motion-reduce:transition-none ${gayaFokus}`}
      onClick={() => masukan.current?.click()}
      type="button"
    >
      <KipasGambar className="mb-9 hidden w-[84px] @sm:block @xl:w-[112px]" isi={lukisanUnggah} />
      <span className="grid justify-items-center gap-1.5 px-2 @sm:flex @sm:items-center">
        <HugeiconsIcon aria-hidden="true" icon={ImageUploadIcon} size={20} strokeWidth={1.5} />
        Tambah gambar
      </span>
    </button>
  );

  /** Kolom yang masih kosong di baris terakhir, diisi area unggah. */
  const sisa = (kolom: number) => kolom - ((semua.length + sibuk) % kolom);
  const ditumpuk = new Set<string>();
  // Dikelompokkan seluruhnya, baru dibatasi, supaya jumlah tiap tanggalnya benar.
  const kelompok: { judul: string; isi: GambarGaleri[] }[] =
    diSampah || urutan === "nama" ? [{ judul: "", isi: tampil }] : kelompokTanggal(tampil);
  if (kelompok.length === 0) kelompok.push({ judul: "", isi: [] });
  let letak = 0;
  const kolomDaftar =
    tampil.length <= 8 ? "grid-cols-2 @2xl:grid-cols-4" : "grid-cols-3 @2xl:grid-cols-6 @6xl:grid-cols-8";
  const isi =
    gambar === null ? (
      <RangkaGaleri />
    ) : kosong ? (
      <GaleriKosong onUnggah={() => masukan.current?.click()} />
    ) : diAlbum ? (
      <>
        {pilih ? null : (
          <div className="flex items-center justify-between">
            <h2 className="text-sm leading-6 font-semibold text-ink">Album</h2>
            <button
              className={`${gayaTautan} inline-flex items-center gap-1.5 max-md:py-2.5`}
              onClick={albumBaru}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={15} strokeWidth={1.8} />
              Album baru
            </button>
          </div>
        )}
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-5 @2xl:grid-cols-4 @2xl:gap-x-5">
          {[...albumGaleri.map((id) => ({ id, nama: id })), ...daftarAlbum].map(({ id, nama }) => (
            <li key={id}>
              <TumpukanAlbum
                gambar={saringGaleri(semua, id)}
                id={id}
                nama={nama}
                onBuka={() => bukaAlbum(id)}
                sudah={ditumpuk}
              />
            </li>
          ))}
          {!pilih && daftarAlbum.length % 4 > 0 ? (
            <li
              className="@container/unggah col-[span_var(--sempit)] flex pt-3 pb-[34px] @2xl:col-[span_var(--lebar)]"
              style={
                {
                  "--sempit": 2 - (daftarAlbum.length % 2),
                  "--lebar": 4 - (daftarAlbum.length % 4),
                } as CSSProperties
              }
            >
              <button
                className={`group/kipas grid min-h-20 w-full cursor-pointer place-content-center justify-items-center rounded-2xl bg-[#f5f5f5] text-[13px] font-medium text-[#4a4a4a] transition-colors hover:bg-[#f0f0f0] hover:text-ink motion-reduce:transition-none ${gayaFokus}`}
                onClick={albumBaru}
                type="button"
              >
                <KipasGambar className="mb-11 hidden w-[84px] @sm:block" isi={lukisanUnggah} />
                <span className="flex items-center gap-1.5">
                  <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={18} strokeWidth={1.6} />
                  Album baru
                </span>
              </button>
            </li>
          ) : null}
        </ul>
        <div className="mt-7 mb-2.5 flex items-center justify-between">
          <h2 className="text-sm leading-6 font-semibold text-ink">Baru diunggah</h2>
          {semua.length > TERBARU ? (
            <button
              className={`${gayaTautan} max-md:py-2.5`}
              data-album="Semua"
              onClick={() => bukaAlbum("Semua")}
              type="button"
            >
              Lihat semua
            </button>
          ) : null}
        </div>
        <ul
          className={`grid grid-cols-3 gap-1.5 @2xl:gap-2.5 ${
            !sedikit ? "@2xl:grid-cols-6 @6xl:grid-cols-8" : pilih ? "@2xl:grid-cols-6" : "@2xl:grid-cols-4"
          }`}
        >
          {memuat}
          <AnimatePresence mode="popLayout">
            {/* Gambar yang sudah ada di tumpukan terbang dari sana, bukan dari petaknya. */}
            {semua.slice(0, TERBARU).map((g, i) => ubin(g, i + 4, !ditumpuk.has(g.src)))}
          </AnimatePresence>
          {sedikit ? (
            <li
              className="@container/unggah col-[span_var(--sempit)] @2xl:col-[span_var(--lebar)]"
              style={{ "--sempit": sisa(3), "--lebar": sisa(pilih ? 6 : 4) } as CSSProperties}
            >
              {areaUnggah}
            </li>
          ) : null}
        </ul>
      </>
    ) : tampil.length + sibuk > 0 ? (
      <>
        {kelompok.map(({ judul, isi: anggota }, k) => {
          const mulai = letak;
          letak += anggota.length;
          if (mulai >= batas) return null;
          return (
            <section aria-label={judul} className={k ? "mt-7" : ""} key={judul}>
              {judul || (k === 0 && !diSampah) ? (
                <div className="mb-2.5 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-2">
                  <h2 className="text-sm leading-6 font-semibold text-ink">{judul}</h2>
                  {judul && kelompok.length > 1 ? (
                    <span className="text-[13px] text-muted tabular-nums">{anggota.length}</span>
                  ) : null}
                  {memilih && !pilih && judul && kelompok.length > 1 ? (
                    <button
                      className={gayaTautan}
                      onClick={() => tandaiSemua(anggota)}
                      type="button"
                    >
                      {anggota.every((g) => dipilih.includes(g.src)) ? "Lepas" : "Pilih"}
                      <span className="sr-only"> semua dari {judul}</span>
                    </button>
                  ) : null}
                  {k === 0 && tampil.length > 1 && !diSampah ? (
                    <Segmen
                      className="ml-auto"
                      label="Urutkan"
                      nilai={urutan}
                      onUbah={(u) => {
                        setUrutan(u);
                        setBatas(SEKALI_MUAT);
                      }}
                      pilihan={pilihanUrutan}
                    />
                  ) : null}
                </div>
              ) : null}
              <ul className={`grid gap-1.5 @2xl:gap-2.5 ${kolomDaftar}`}>
                {k === 0 ? memuat : null}
                <AnimatePresence mode="popLayout">
                  {anggota.slice(0, batas - mulai).map((g, i) => ubin(g, mulai + i))}
                </AnimatePresence>
                {albumBuatan(album) && !memilih && tampil.length < 8 && k === kelompok.length - 1 ? (
                  <li
                    className="@container/unggah col-[span_var(--sempit)] flex min-h-24 @2xl:col-[span_var(--lebar)]"
                    style={
                      {
                        "--sempit": 2 - (anggota.length % 2),
                        "--lebar": 4 - (anggota.length % 4),
                      } as CSSProperties
                    }
                  >
                    {areaUnggah}
                  </li>
                ) : null}
              </ul>
            </section>
          );
        })}
        {tampil.length > batas ? (
          <MuatLagi key={batas} onTampak={() => setBatas(batas + SEKALI_MUAT)} />
        ) : null}
      </>
    ) : (
      <div className="m-auto grid justify-items-center py-16 text-center">
        {cari.trim() ? null : (
          <KipasGambar
            className="mb-12 block w-[92px]"
            isi={diSampah ? ["pemandangan", "piring", "teh"] : lukisanUnggah}
          />
        )}
        <p className="text-sm leading-6 font-medium text-[#4a4a4a]">
          {cari.trim()
            ? "Tidak ada gambar yang cocok"
            : diSampah
              ? "Tempat sampah kosong"
              : tujuan
                ? "Semua gambar sudah ada di album ini"
                : "Album ini kosong"}
        </p>
        {albumBuatan(album) && !cari.trim() ? (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button className={gayaTombolUtama} onClick={() => isiAlbum(album)} type="button">
              Pilih dari galeri
            </button>
            <button className={gayaTombolLain} onClick={() => masukan.current?.click()} type="button">
              Unggah gambar
            </button>
          </div>
        ) : null}
      </div>
    );

  const jumlah = gambar && !kosong ? tampil.length : null;
  const judulBiasa = tujuan
    ? `Tambah ke ${namaAlbum(tujuan)}`
    : album === "Semua"
      ? "Semua gambar"
      : (namaAlbum(album) ?? album);
  const judulAlbum = album ? (
    <>
      <button
        aria-label={tujuan ? "Kembali ke album" : "Kembali ke galeri"}
        className={`${gayaTombolIkon} -ml-1.5`}
        data-kembali=""
        onClick={() => bukaAlbum(tujuan)}
        type="button"
      >
        <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={18} strokeWidth={1.5} />
      </button>
      {albumBuatan(album) && !pilih ? (
        <NamaAlbum
          key={`${album}-${namaAlbum(album)}`}
          nama={namaAlbum(album) ?? ""}
          onNama={(nama) => galeri.namaiAlbum(album, nama)}
        />
      ) : (
        judulBiasa
      )}
    </>
  ) : null;
  const bilah =
    gambar !== null && (pilih ? dipilih.length > 0 || pilihan !== null : dipilih.length > 0);

  return (
    <MotionConfig reducedMotion="user" transition={luncur}>
      <LayoutGroup>
        <div
          className={`relative flex flex-col ${
            pilih ? "min-h-0 flex-1" : "min-h-[calc(100dvh-57px)] px-5 pt-4 md:min-h-[calc(100dvh-8px)] sm:px-6"
          }`}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSeret(false);
          }}
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes("Files")) return;
            e.preventDefault();
            setSeret(true);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setSeret(false);
            void tambah([...e.dataTransfer.files]);
          }}
          ref={akar}
        >
          <header
            className={`flex min-h-7 shrink-0 flex-wrap items-center gap-2 ${
              pilih ? "px-4 pt-4 pb-3 md:px-6 md:pt-5" : "pb-4"
            }`}
          >
            <div className="mr-auto flex min-w-0 items-center gap-2">
              {pilih ? (
                <Dialog.Title className="flex items-center gap-1.5 text-[17px] leading-7 font-semibold">
                  {judulAlbum ?? "Pilih gambar"}
                </Dialog.Title>
              ) : album ? (
                <h1 className="flex items-center gap-1.5 text-base leading-7 font-semibold tracking-[-0.025em] text-ink">
                  {judulAlbum}
                </h1>
              ) : (
                <DashboardPageHeading
                  icon={
                    <HugeiconsIcon aria-hidden="true" icon={Album02Icon} size={20} strokeWidth={1.5} />
                  }
                  title="Galeri"
                />
              )}
              {jumlah !== null ? (
                <span className="text-[13px] text-muted tabular-nums">{jumlah}</span>
              ) : null}
            </div>
            {sumber.length > 6 ? (
              <label className="relative order-last w-full md:order-none md:w-56">
                <span className="sr-only">Cari gambar</span>
                <HugeiconsIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
                  icon={Search01Icon}
                  size={15}
                  strokeWidth={1.5}
                />
                <input
                  autoComplete="off"
                  className={`h-8 w-full rounded-full border border-[#d8d8d8] bg-white pr-3 pl-9 text-[13px] text-ink placeholder:text-[#707070] max-md:h-10 max-md:text-base [&::-webkit-search-cancel-button]:cursor-pointer ${gayaFokus}`}
                  onChange={(e) => {
                    setCari(e.target.value);
                    setBatas(SEKALI_MUAT);
                  }}
                  placeholder="Cari gambar"
                  type="search"
                  value={cari}
                />
              </label>
            ) : null}
            {memilih && !pilih && tampil.length > 0 ? (
              <button
                // Di ponsel, Kosongkan sudah memilih semuanya.
                className={`${gayaTombolLain} ${diSampah ? "max-md:hidden" : ""}`}
                onClick={() => tandaiSemua(tampil)}
                type="button"
              >
                {tampil.every((g) => dipilih.includes(g.src)) ? "Lepas semua" : "Pilih semua"}
              </button>
            ) : null}
            {diSampah && sampah.length > 0 ? (
              <button
                className={gayaTombolLain}
                onClick={() => {
                  setPilihan(sampah.map((g) => g.src));
                  setYakin(true);
                }}
                type="button"
              >
                Kosongkan
              </button>
            ) : null}
            {albumBuatan(album) && !pilih && !memilih && gambar !== null ? (
              <>
                {tampil.length > 0 && tampil.length < semua.length ? (
                  <button
                    className={`${gayaTombolLain} max-md:size-10! max-md:px-0!`}
                    onClick={() => isiAlbum(album)}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" className="md:hidden" icon={Add01Icon} size={18} strokeWidth={1.6} />
                    <span className="max-md:sr-only">Tambah dari galeri</span>
                  </button>
                ) : null}
                <button
                  className={`${gayaTombolLain} max-md:size-10! max-md:px-0!`}
                  onClick={() => hapusAlbum(album)}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" className="md:hidden" icon={Delete02Icon} size={18} strokeWidth={1.5} />
                  <span className="max-md:sr-only">Hapus album</span>
                </button>
              </>
            ) : null}
            {!pilih && album === null && !memilih && gambar !== null ? (
              <button
                aria-label={`Tempat sampah, ${sampah.length} gambar`}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2 text-[13px] text-[#4a4a4a] tabular-nums transition-colors hover:bg-[#f2f2f2] max-md:h-10 max-md:min-w-10 max-md:justify-center motion-reduce:transition-none ${gayaFokus}`}
                data-album="Tempat sampah"
                onClick={() => bukaAlbum("Tempat sampah")}
                title="Tempat sampah"
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={18} strokeWidth={1.5} />
                {sampah.length || null}
              </button>
            ) : null}
            {semua.length > 0 && !pilih && !diSampah && (memilih || tampil.length > 0) ? (
              <button
                aria-pressed={memilih}
                className={gayaTombolLain}
                onClick={() => {
                  if (tujuan) bukaAlbum(tujuan);
                  else if (memilih) selesaiMemilih();
                  else setModePilih(true);
                }}
                type="button"
              >
                {memilih ? "Batal" : "Pilih"}
              </button>
            ) : null}
            {gambar !== null && !kosong && (pilih || !memilih) ? (
              <button
                aria-label="Unggah gambar"
                className={`${pilih ? gayaTombolLain : gayaTombolUtama} group/unggah w-11 px-0!`}
                onClick={() => masukan.current?.click()}
                title="Unggah gambar"
                type="button"
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover/unggah:-translate-y-0.5 motion-reduce:transition-none"
                  icon={ImageUploadIcon}
                  size={20}
                  strokeWidth={1.6}
                />
              </button>
            ) : null}
            {pilih ? (
              <Dialog.Close aria-label="Tutup" className={`${gayaTombolIkon} size-8!`}>
                <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={18} strokeWidth={1.5} />
              </Dialog.Close>
            ) : null}
          </header>

          {galat ? (
            <p
              className={`shrink-0 pb-3 text-[13px] leading-5 text-[#a33535] ${pilih ? "px-4 md:px-6" : ""}`}
              role="alert"
            >
              {galat}
            </p>
          ) : null}

          {diSampah && sampah.length > 0 ? (
            <p className="shrink-0 pb-3 text-[13px] leading-5 text-muted">
              Terhapus sendiri setelah {HARI_SAMPAH} hari.
            </p>
          ) : null}

          {pilih ? (
            <motion.div
              className="@container flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-1 pb-6 md:px-6"
              layoutScroll
              ref={gulir}
            >
              {isi}
              {bilah ? <div className="h-16 shrink-0" /> : null}
            </motion.div>
          ) : (
            <div className="@container flex flex-1 flex-col pb-6">{isi}</div>
          )}

          <AnimatePresence>
            {bilah ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className={`pointer-events-none z-20 flex justify-center ${
                  pilih ? "absolute inset-x-0 bottom-5" : "sticky bottom-5"
                }`}
                exit={{ opacity: 0, y: 20, transition: { duration: 0.16 } }}
                initial={{ opacity: 0, y: 26 }}
                transition={pegas}
              >
                <div className="pointer-events-auto flex max-w-[calc(100%-32px)] items-center gap-4 rounded-full bg-[#101010] py-1.5 pr-1.5 pl-5 text-[13px] whitespace-nowrap font-medium text-white shadow-[0_10px_34px_rgba(0,0,0,0.28)]">
                  <span className="truncate tabular-nums" role="status">
                    {!pilih
                      ? `${dipilih.length} dipilih`
                      : pilih.maks > 1
                        ? `${dipilih.length} dari ${pilih.maks}`
                        : (semua.find((g) => g.src === dipilih[0])?.nama ?? "Belum ada pilihan")}
                  </span>
                  {pilih ? (
                    <button
                      className="h-9 cursor-pointer rounded-full bg-[#cdee7f] px-5 font-semibold text-[#17231b] transition-colors hover:bg-[#dcf59c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-[#3a3a3a] disabled:text-[#ababab] motion-reduce:transition-none"
                      disabled={menyiapkan || sibuk > 0 || (pilih.maks === 1 && dipilih.length === 0)}
                      onClick={() => void pakai()}
                      type="button"
                    >
                      {menyiapkan ? "Memasang" : "Pakai"}
                    </button>
                  ) : tujuan ? (
                    <button
                      className="h-9 cursor-pointer rounded-full bg-[#cdee7f] px-5 font-semibold text-[#17231b] transition-colors hover:bg-[#dcf59c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                      onClick={() =>
                        void galeri.aturAlbum(terpilih, tujuan, true).then(() => bukaAlbum(tujuan))
                      }
                      type="button"
                    >
                      Tambahkan
                    </button>
                  ) : (
                    <div className="flex items-center gap-0.5">
                      {diSampah ? (
                        <button className={gayaBilah} onClick={() => void dariSampah("pulihkan")} type="button">
                          <HugeiconsIcon aria-hidden="true" icon={ArrowTurnBackwardIcon} size={16} strokeWidth={1.6} />
                          <span className="max-md:sr-only">Kembalikan</span>
                        </button>
                      ) : (
                        <>
                          <PilihAlbum
                            album={daftarAlbum}
                            className={gayaBilah}
                            gambar={terpilih}
                            onAtur={galeri.aturAlbum}
                            onBuat={galeri.buatAlbum}
                            sisi="top"
                          >
                            <HugeiconsIcon aria-hidden="true" icon={Album02Icon} size={16} strokeWidth={1.6} />
                            <span className="max-md:sr-only">Album</span>
                          </PilihAlbum>
                          <button
                            className={gayaBilah}
                            disabled={menyiapkan}
                            onClick={() => void unduh(terpilih)}
                            type="button"
                          >
                            <HugeiconsIcon aria-hidden="true" icon={Download01Icon} size={16} strokeWidth={1.6} />
                            <span className="max-md:sr-only">Unduh</span>
                          </button>
                        </>
                      )}
                      <button
                        className={`ml-1.5 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${
                          yakin ? "bg-white text-[#a02b2b] hover:bg-[#fbeeee]" : "bg-[#b93434] hover:bg-[#a02b2b]"
                        }`}
                        onClick={() => void (diSampah ? dariSampah("musnahkan") : buang(terpilih))}
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={15} strokeWidth={1.6} />
                        {!diSampah ? "Hapus" : yakin ? "Ya, hapus selamanya" : "Hapus selamanya"}
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <AnimatePresence>
            {kabar ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="absolute inset-x-0 top-3 z-30 mx-auto flex w-max max-w-[calc(100%-24px)] items-center gap-3.5 rounded-full bg-[#101010] px-4.5 py-2.5 text-[13px] font-medium text-white shadow-[0_8px_30px_rgba(0,0,0,0.3)]"
                exit={{ opacity: 0, y: -14 }}
                initial={{ opacity: 0, y: -20 }}
                key={kabar.teks}
                role="status"
                transition={{ duration: 0.25 }}
              >
                {kabar.teks}
                {kabar.urungkan ? (
                  <button
                    className="cursor-pointer rounded font-semibold text-[#cdee7f] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    onClick={kabar.urungkan}
                    type="button"
                  >
                    Urungkan
                  </button>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <AnimatePresence>
            {seret ? (
              <motion.p
                animate={{ opacity: 1 }}
                className="pointer-events-none absolute inset-2 z-30 grid place-items-center rounded-[20px] border-2 border-dashed border-[#8a8a8a] bg-[#f5f5f5]/95 text-lg font-semibold text-ink"
                exit={{ opacity: 0 }}
                initial={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                Lepaskan di sini
              </motion.p>
            ) : null}
          </AnimatePresence>

          <input
            accept={jenisGambar.join(",")}
            aria-label="Unggah gambar"
            className="hidden"
            multiple={pilih?.maks !== 1}
            onChange={(e) => {
              const files = [...(e.currentTarget.files ?? [])];
              // Supaya berkas yang sama bisa dipilih lagi.
              e.currentTarget.value = "";
              void tambah(files);
            }}
            ref={masukan}
            type="file"
          />
        </div>

        {pilih ? null : (
          <LihatGambar
            album={daftarAlbum}
            gambar={terbuka}
            onAturAlbum={galeri.aturAlbum}
            onBerubah={galeri.segarkanPakai}
            onBuatAlbum={galeri.buatAlbum}
            onGeser={(n) => {
              const k = tampil.findIndex((g) => g.src === lihat?.src);
              const ke = tampil[(k + n + tampil.length) % tampil.length];
              if (lihat && ke) setLihat({ ...lihat, src: ke.src });
            }}
            onHapus={(g) => void buang([g])}
            onNama={galeri.gantiNama}
            onPotong={async (g, hasil) => {
              const bitmap = await createImageBitmap(hasil);
              const { src } = await galeri.simpanPotongan(g, hasil);
              rasio.current.set(src, bitmap.width / bitmap.height);
              bitmap.close();
              setLihat((kini) => kini && { ...kini, src });
              beriKabar("Tersimpan sebagai gambar baru");
            }}
            onTutup={() => setLihat(null)}
            onUnduh={(g) => void unduh([g])}
            rasio={rasio.current}
            siapkan={galeri.siapkan}
            tepi={lihat?.tepi}
          />
        )}
      </LayoutGroup>
    </MotionConfig>
  );
}

function Ubin({
  g,
  i,
  nomor,
  memilih,
  pemilih,
  melayang,
  sisa,
  susunan,
  onTekan,
  onTandai,
  onHapus,
  onRasio,
  ref,
}: {
  g: GambarGaleri;
  i: number;
  nomor: number;
  memilih: boolean;
  pemilih?: { banyak: boolean };
  melayang: boolean;
  /** Hari sebelum terhapus selamanya, hanya di tempat sampah. */
  sisa?: number;
  susunan: string;
  onTekan: () => void;
  onTandai: () => void;
  onHapus: () => void;
  onRasio: (rasio: number) => void;
  ref?: React.Ref<HTMLLIElement>;
}) {
  const terpilih = nomor > 0;
  const bulat =
    "absolute top-2 grid size-7 place-items-center rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-[opacity,scale,background-color,color] duration-150 motion-reduce:transition-none";
  const saatDisorot =
    "pointer-fine:scale-80 pointer-fine:opacity-0 group-hover/ubin:scale-100 group-hover/ubin:opacity-100 focus-visible:scale-100 focus-visible:opacity-100";
  const tanda = (
    <span
      aria-hidden="true"
      className={`${bulat} left-2 text-xs font-semibold tabular-nums ${
        terpilih
          ? "bg-accent text-white"
          : `bg-white/95 text-[#8a8a8a] ${memilih && !pemilih ? "" : saatDisorot}`
      } ${!memilih || (pemilih && !terpilih) ? "pointer-coarse:hidden" : ""}`}
    >
      {terpilih && pemilih?.banyak ? (
        nomor
      ) : (
        <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} />
      )}
    </span>
  );
  return (
    <motion.li
      animate={{ opacity: 1, scale: 1 }}
      className="group/ubin relative aspect-square min-w-0"
      exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
      // Petak tambahan dimuat di bawah layar, jadi animasi masuknya tidak pernah terlihat.
      initial={i < SEKALI_MUAT && { opacity: 0, scale: 0.86 }}
      layoutDependency={susunan}
      layoutId={melayang ? `gambar-${g.src}` : undefined}
      ref={ref}
      transition={{ ...luncur, delay: Math.min(i, 20) * 0.012, layout: luncur }}
    >
      <button
        aria-label={g.nama}
        aria-pressed={memilih ? terpilih : undefined}
        className={`relative block size-full cursor-pointer overflow-hidden rounded-[14px] bg-[#f1f1f1] p-0 ${gayaFokus}`}
        onClick={onTekan}
        type="button"
      >
        <IsiGambar
          className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ubin:scale-[1.035] motion-reduce:transition-none"
          g={g}
          onRasio={onRasio}
          sizes="200px"
        />
        <span
          className={`pointer-events-none absolute inset-0 rounded-[14px] transition-shadow duration-200 motion-reduce:transition-none ${
            terpilih ? "shadow-[inset_0_0_0_3px_#35684a,inset_0_0_0_5px_#fff]" : ""
          }`}
        />
        {sisa === undefined ? (
          <span className="pointer-events-none absolute bottom-2 left-2 max-w-[calc(100%-16px)] translate-y-1.5 truncate rounded-full bg-white/95 px-2.5 py-0.5 text-xs leading-[18px] font-medium text-ink opacity-0 transition-[opacity,translate] duration-200 group-hover/ubin:translate-y-0 group-hover/ubin:opacity-100 pointer-coarse:hidden motion-reduce:transition-none">
            {g.nama}
          </span>
        ) : (
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-xs leading-[18px] font-medium text-ink tabular-nums">
            {sisa} hari lagi
          </span>
        )}
      </button>
      {pemilih || memilih ? (
        <span className="pointer-events-none">{tanda}</span>
      ) : (
        <button
          aria-label={`Pilih ${g.nama}`}
          className={`group/tanda absolute top-2 left-2 size-7 cursor-pointer rounded-full ${saatDisorot} pointer-coarse:hidden ${gayaFokus}`}
          onClick={onTandai}
          type="button"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-full bg-white/95 text-[#8a8a8a] shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-colors group-hover/tanda:text-accent"
          >
            <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} />
          </span>
        </button>
      )}
      {memilih && !pemilih ? null : (
        <button
          aria-label={`Hapus ${g.nama}`}
          className={`${bulat} ${saatDisorot} right-2 cursor-pointer bg-white/95 text-[#8f2b2b] before:absolute before:-inset-2 hover:bg-[#b93434] hover:text-white ${gayaFokus} ${pemilih ? "" : "pointer-coarse:hidden"}`}
          onClick={onHapus}
          title="Hapus"
          type="button"
        >
          <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={15} strokeWidth={1.6} />
        </button>
      )}
    </motion.li>
  );
}

/** Tiga gambar terbaru bertumpuk, dan menyebar saat disorot. */
function TumpukanAlbum({
  id,
  nama,
  gambar,
  sudah,
  onBuka,
}: {
  id: (typeof albumGaleri)[number] | IdAlbum;
  nama: string;
  gambar: GambarGaleri[];
  /** Gambar yang sudah tampil di tumpukan sebelumnya, karena satu gambar bisa di dua album. */
  sudah: Set<string>;
  onBuka: () => void;
}) {
  const atas = gambar.slice(0, 3).reverse();
  const keterangan = (
    <span className="flex items-center gap-2 px-[9%]">
      <HugeiconsIcon
        aria-hidden="true"
        className="hidden shrink-0 text-[#4a4a4a] @2xl:block"
        icon={id in ikonTempat ? ikonTempat[id as keyof typeof ikonTempat] : FolderLibraryIcon}
        size={18}
        strokeWidth={1.5}
      />
      <span className="min-w-0 truncate text-sm leading-5 font-semibold text-ink">{nama}</span>
      <span className="ml-auto shrink-0 text-[13px] leading-5 text-muted tabular-nums">
        {gambar.length}<span className="sr-only"> gambar</span>
      </span>
    </span>
  );
  if (atas.length === 0) {
    // Album bawaan terisi sendiri, jadi yang kosong tidak perlu dibuka.
    const Wadah = albumBuatan(id) ? "button" : "div";
    return (
      <Wadah
        className={`group/kipas block w-full text-left ${albumBuatan(id) ? `cursor-pointer rounded-2xl ${gayaFokus}` : ""}`}
        data-album={id}
        {...(albumBuatan(id) ? { onClick: onBuka, type: "button" } : {})}
      >
        <span className="relative mb-2.5 block aspect-[1.08] @6xl:aspect-[1.3]">
          <span className="absolute inset-x-[9%] top-[11%] bottom-[3%] grid place-items-center overflow-hidden rounded-2xl bg-[#f5f5f5]">
            <KipasGambar className="block w-[38%] @6xl:w-[33%]" isi={id in lukisanKosong ? lukisanKosong[id as keyof typeof lukisanKosong] : lukisanUnggah.slice(1, 4)} />
          </span>
        </span>
        {keterangan}
      </Wadah>
    );
  }
  return (
    <motion.button
      className={`block w-full cursor-pointer rounded-2xl text-left ${gayaFokus}`}
      data-album={id}
      onClick={onBuka}
      type="button"
      whileHover="sebar"
    >
      <span className="relative mb-2.5 block aspect-[1.08] @6xl:aspect-[1.3]">
        {atas.map((g, j) => {
          const n = [-1, 1, 0][j + 3 - atas.length]!;
          const pertama = !sudah.has(g.src);
          sudah.add(g.src);
          return (
            <motion.span
              animate={{ opacity: 1, scale: n ? 0.95 : 1, rotate: n * 4, x: n * 9, y: n ? -5 : 0 }}
              className="absolute inset-x-[9%] top-[11%] bottom-[3%] overflow-hidden rounded-2xl bg-[#f1f1f1] shadow-[0_0_0_3px_#fff,0_4px_14px_rgba(0,0,0,0.13)]"
              initial={{ opacity: 0, scale: 0.86, rotate: 0, x: 0, y: 14 }}
              key={g.src}
              layoutId={pertama ? `gambar-${g.src}` : undefined}
              transition={{ ...pegas, layout: luncur }}
              // Yang belakang naik sambil menyebar, supaya sudutnya tidak menutupi judul.
              variants={{ sebar: { rotate: n * 7, x: n * 20, y: n ? -17 : 0 } }}
            >
              <IsiGambar g={g} sizes="280px" />
            </motion.span>
          );
        })}
      </span>
      {keterangan}
    </motion.button>
  );
}

function NamaAlbum({ nama: awal, onNama }: { nama: string; onNama: (nama: string) => void }) {
  const [nama, setNama] = useState(awal);
  return (
    <input
      aria-label="Nama album"
      autoComplete="off"
      className="-ml-1 field-sizing-content h-8 max-w-[min(320px,56vw)] min-w-16 rounded-[10px] bg-transparent px-1.5 text-base font-semibold text-ink outline-none transition-colors hover:bg-[#f2f2f2] focus:bg-white focus:shadow-[0_0_0_1.5px_var(--color-accent)] motion-reduce:transition-none"
      data-nama-album=""
      maxLength={NAMA_ALBUM_MAKSIMAL}
      onBlur={() => {
        const rapi = nama.trim();
        setNama(rapi || awal);
        if (rapi && rapi !== awal) onNama(rapi);
      }}
      onChange={(e) => setNama(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      value={nama}
    />
  );
}

/** Menambah petak sebelum guliran sampai di akhir daftar. */
function MuatLagi({ onTampak }: { onTampak: () => void }) {
  const tanda = useRef<HTMLDivElement>(null);
  const tampak = useRef(onTampak);
  useEffect(() => {
    tampak.current = onTampak;
  });
  useEffect(() => {
    const el = tanda.current!;
    let wadah = el.parentElement;
    while (wadah && !/auto|scroll/.test(getComputedStyle(wadah).overflowY)) wadah = wadah.parentElement;
    const pengamat = new IntersectionObserver(
      ([e]) => e?.isIntersecting && tampak.current(),
      { root: wadah, rootMargin: "800px" },
    );
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, []);
  return <div aria-hidden="true" className="h-px" ref={tanda} />;
}

function GaleriKosong({ onUnggah }: { onUnggah: () => void }) {
  return (
    <button
      className={`group/kipas grid min-h-[360px] flex-1 cursor-pointer place-content-center justify-items-center rounded-[22px] bg-[#f5f5f5] px-6 py-10 text-center transition-colors hover:bg-[#efefef] motion-reduce:transition-none ${gayaFokus}`}
      onClick={onUnggah}
      type="button"
    >
      <KipasGambar className="mb-9 block w-[92px] md:w-[136px]" isi={lukisanUnggah} />
      <strong className="text-lg leading-7 font-semibold text-ink">Galeri masih kosong</strong>
      <span className="mt-0.5 max-w-[38ch] text-sm leading-5 text-balance text-[#4a4a4a]">
        Foto menu, spanduk, dan logo cukup diunggah sekali.
      </span>
      <span className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#101010] px-4.5 text-[13px] font-medium text-white transition-colors group-hover/kipas:bg-[#303030] max-md:h-11 motion-reduce:transition-none">
        <HugeiconsIcon aria-hidden="true" icon={ImageUploadIcon} size={18} strokeWidth={1.6} />
        Unggah gambar
      </span>
    </button>
  );
}

function RangkaGaleri(): ReactNode {
  return (
    <Rangka label="Memuat galeri">
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 @2xl:grid-cols-4 @2xl:gap-x-5">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="mb-2.5 aspect-[1.08] px-[9%] pt-[8%] pb-[3%] @6xl:aspect-[1.3]">
              <Tulang className="size-full rounded-2xl" />
            </div>
            <Tulang className="ml-[9%] h-3.5 w-24" />
            <Tulang className="mt-2 ml-[9%] h-3 w-16" />
          </div>
        ))}
      </div>
      <Tulang className="mt-8 mb-3.5 h-3.5 w-28" />
      <div className="grid grid-cols-3 gap-1.5 @2xl:grid-cols-6 @2xl:gap-2.5 @6xl:grid-cols-8">
        {Array.from({ length: 12 }, (_, i) => (
          <Tulang className="aspect-square rounded-[14px]" key={i} />
        ))}
      </div>
    </Rangka>
  );
}
