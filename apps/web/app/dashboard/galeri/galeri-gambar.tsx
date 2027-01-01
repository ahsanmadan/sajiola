"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  Album02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Delete02Icon,
  ImageUploadIcon,
  PaintBoardIcon,
  RiceBowl01Icon,
  Search01Icon,
  Store01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { ikonHapus } from "@/components/ui/sonner";
import { GambarToko, jenisGambar } from "../../_pelanggan/gambar";
import { gayaTombolIkon, gayaTombolLain, gayaTombolUtama } from "../components/bagian-formulir";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { Rangka, Tulang } from "../components/rangka";
import {
  alamatGambar,
  albumGaleri,
  saringGaleri,
  tanggalUnggah,
  type Album,
  type GambarGaleri,
  type Pemakaian,
} from "./galeri";
import { KipasGambar, type NamaLukisan } from "./kipas-gambar";
import { siapkanGambar, useGaleri, type BentukGambar } from "./use-galeri";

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
const gayaFokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const ikonTempat = {
  Menu: RiceBowl01Icon,
  "Toko online": Store01Icon,
  Merek: PaintBoardIcon,
  "Belum dipakai": Album02Icon,
} as const;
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

/** Isi galeri. Tanpa `pilih` menjadi halaman kelola, dengan `pilih` menjadi pemilih gambar. */
export function Galeri({ pilih }: { pilih?: ModePilih }) {
  const { gambar, sibuk, galat, unggah, hapus, gantiNama } = useGaleri(pilih?.terpasang);
  const [album, setAlbum] = useState<Album | null>(null);
  const [cari, setCari] = useState("");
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
  const dipilih =
    pilihan ??
    (pilih?.terpasang ?? []).flatMap(
      (a) => semua.find((g) => alamatGambar(g).includes(a))?.src ?? [],
    );
  const memilih = Boolean(pilih) || modePilih || dipilih.length > 0;
  const kosong = gambar !== null && semua.length === 0 && sibuk === 0;
  const sedikit = semua.length + sibuk < SEDIKIT;
  const tampil = saringGaleri(semua, album ?? "Semua", cari);
  const diAlbum = album === null && !cari.trim();
  const terbuka = semua.find((g) => g.src === lihat?.src);

  useEffect(() => {
    if (!kabar) return;
    const jam = window.setTimeout(() => setKabar(null), 5200);
    return () => window.clearTimeout(jam);
  }, [kabar]);

  // Jendela pilih menutup halaman di belakangnya, jadi kabarnya tampil di dalam jendela.
  function beriKabar(teks: string, urungkan?: () => void) {
    if (pilih) setKabar({ teks, urungkan });
    else {
      toast(teks, {
        id: "galeri",
        ...(urungkan
          ? { icon: ikonHapus, action: { label: "Urungkan", onClick: urungkan } }
          : {}),
      });
    }
  }

  async function tambah(files: File[]) {
    if (files.length === 0) return;
    setCari("");
    // Unggahan baru belum dipakai, jadi tidak akan tampak di album lain.
    if (album && album !== "Semua" && album !== "Belum dipakai") bukaAlbum(null);
    const baru = (await unggah(files)).map((b) => b.src);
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

  function bukaAlbum(tujuan: Album | null) {
    const asal = album;
    setAlbum(tujuan);
    setCari("");
    requestAnimationFrame(() => {
      const wadah = gulir.current ?? akar.current?.closest("main");
      wadah?.scrollTo({ top: 0, behavior: "instant" });
      akar.current
        ?.querySelector<HTMLElement>(tujuan ? "[data-kembali]" : `[data-album="${asal}"]`)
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
  }

  async function buang(target: GambarGaleri[]) {
    try {
      const { dihapus, ditahan, urungkan } = await hapus(target);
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
        (dihapus.length > 1 ? `${dihapus.length} gambar dihapus` : "Gambar dihapus") +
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
        if (g) hasil.push({ src: await siapkanGambar(g, pilih.bentuk), nama: g.nama });
      }
      pilih.onSelesai(hasil);
    } catch {
      beriKabar("Gambar belum bisa dipakai. Coba gambar lain.");
      setMenyiapkan(false);
    }
  }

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
    />
  );
  const memuat = Array.from({ length: sibuk }, (_, i) => (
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
      <KipasGambar className="mb-5 hidden w-[84px] @sm:block @xl:w-[112px]" isi={lukisanUnggah} />
      <span className="grid justify-items-center gap-1.5 px-2 @sm:flex @sm:items-center">
        <HugeiconsIcon aria-hidden="true" icon={ImageUploadIcon} size={20} strokeWidth={1.5} />
        Tambah gambar
      </span>
    </button>
  );

  /** Kolom yang masih kosong di baris terakhir, diisi area unggah. */
  const sisa = (kolom: number) => kolom - ((semua.length + sibuk) % kolom);
  const ditumpuk = new Set<string>();
  const isi =
    gambar === null ? (
      <RangkaGaleri />
    ) : kosong ? (
      <GaleriKosong onUnggah={() => masukan.current?.click()} />
    ) : diAlbum ? (
      <>
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-5 @2xl:grid-cols-4 @2xl:gap-x-5">
          {albumGaleri.map((nama) => {
            const isiAlbum = saringGaleri(semua, nama);
            return (
              <li key={nama}>
                <TumpukanAlbum
                  gambar={isiAlbum}
                  nama={nama}
                  onBuka={() => bukaAlbum(nama)}
                  sudah={ditumpuk}
                />
              </li>
            );
          })}
        </ul>
        <div className="mt-7 mb-2.5 flex items-center justify-between">
          <h2 className="text-sm leading-6 font-semibold text-ink">Baru diunggah</h2>
          {semua.length > TERBARU ? (
            <button
              className={`cursor-pointer rounded-full px-2 py-1 text-[13px] font-medium text-[#4a4a4a] hover:text-ink hover:underline ${gayaFokus}`}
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
      <ul
        className={`grid gap-1.5 @2xl:gap-2.5 ${
          tampil.length <= 8
            ? "grid-cols-2 @2xl:grid-cols-4"
            : "grid-cols-3 @2xl:grid-cols-6 @6xl:grid-cols-8"
        }`}
      >
        {memuat}
        <AnimatePresence mode="popLayout">{tampil.map((g, i) => ubin(g, i))}</AnimatePresence>
      </ul>
    ) : (
      <p className="m-auto py-20 text-center text-[13px] text-muted">
        {cari.trim() ? "Tidak ada gambar yang cocok" : "Album ini kosong"}
      </p>
    );

  const jumlah = gambar && !kosong ? tampil.length : null;
  const judulAlbum = album ? (
    <>
      <button
        aria-label="Kembali ke galeri"
        className={`${gayaTombolIkon} -ml-1.5`}
        data-kembali=""
        onClick={() => bukaAlbum(null)}
        type="button"
      >
        <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={18} strokeWidth={1.5} />
      </button>
      {album === "Semua" ? "Semua gambar" : album}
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
            {semua.length > 6 ? (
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
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari gambar"
                  type="search"
                  value={cari}
                />
              </label>
            ) : null}
            {semua.length > 0 && !pilih ? (
              <button
                aria-pressed={memilih}
                className={gayaTombolLain}
                onClick={() => (memilih ? selesaiMemilih() : setModePilih(true))}
                type="button"
              >
                {memilih ? "Batal" : "Pilih"}
              </button>
            ) : null}
            {gambar !== null && !kosong ? (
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
                <div className="pointer-events-auto flex max-w-[calc(100%-32px)] items-center gap-4 rounded-full bg-[#101010] py-1.5 pr-1.5 pl-5 text-[13px] font-medium text-white shadow-[0_10px_34px_rgba(0,0,0,0.28)]">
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
                  ) : (
                    <button
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#b93434] px-4 transition-colors hover:bg-[#a02b2b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                      onClick={() => void buang(semua.filter((g) => dipilih.includes(g.src)))}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={15} strokeWidth={1.6} />
                      Hapus
                    </button>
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

        <LihatGambar
          gambar={terbuka}
          onGeser={(n) => {
            const k = tampil.findIndex((g) => g.src === lihat?.src);
            const tujuan = tampil[(k + n + tampil.length) % tampil.length];
            if (lihat && tujuan) setLihat({ ...lihat, src: tujuan.src });
          }}
          onHapus={(g) => void buang([g])}
          onNama={gantiNama}
          onTutup={() => setLihat(null)}
          rasio={rasio.current}
          tepi={lihat?.tepi}
        />
      </LayoutGroup>
    </MotionConfig>
  );
}

const alas = new Map<string, string | null>();

/** Alas lembut dari warna gambarnya sendiri, atau `null` bila gambarnya tidak tembus pandang. */
function warnaAlas(gambar: HTMLImageElement) {
  const kanvas = document.createElement("canvas");
  kanvas.width = kanvas.height = 24;
  const kuas = kanvas.getContext("2d", { willReadFrequently: true });
  if (!kuas) return null;
  kuas.drawImage(gambar, 0, 0, 24, 24);
  const titik = kuas.getImageData(0, 0, 24, 24).data;
  const jumlah = [0, 0, 0];
  let padat = 0;
  for (let i = 0; i < titik.length; i += 4) {
    if (titik[i + 3]! < 128) continue;
    padat += 1;
    for (let w = 0; w < 3; w += 1) jumlah[w]! += titik[i + w]!;
  }
  if (padat === 0 || padat > 24 * 24 * 0.94) return null;
  const rata = jumlah.map((x) => x / padat);
  // Logo putih tidak terlihat di atas alas terang.
  if (Math.min(...rata) > 215) return "#3f4641";
  return `rgb(${rata.map((x) => Math.round(255 - (255 - x) * 0.17)).join(" ")})`;
}

/** Gambar yang memenuhi petaknya. Logo dan gambar tembus pandang tampil utuh di atas alasnya. */
function IsiGambar({
  g,
  sizes,
  alt = "",
  className = "",
  pas = false,
  onRasio,
}: {
  g: GambarGaleri;
  sizes: string;
  alt?: string;
  className?: string;
  /** Petaknya sudah seukuran gambar. */
  pas?: boolean;
  onRasio?: (rasio: number) => void;
}) {
  const [warna, setWarna] = useState(() => alas.get(g.src) ?? null);
  const utuh = !pas && (warna !== null || g.pakai.some((p: Pemakaian) => p.tempat === "Merek"));
  return (
    <span
      className="absolute inset-0 transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: warna ?? undefined }}
    >
      <GambarToko
        alt={alt}
        className={`${className} ${utuh ? "object-contain p-[10%]" : "object-cover"}`}
        fill
        onLoad={({ currentTarget: e }) => {
          onRasio?.(e.naturalWidth / e.naturalHeight);
          if (!alas.has(g.src)) {
            try {
              alas.set(g.src, warnaAlas(e));
            } catch {
              // Gambar dari situs lain tidak boleh dibaca warnanya.
              alas.set(g.src, null);
            }
          }
          setWarna(alas.get(g.src) ?? null);
        }}
        sizes={sizes}
        src={g.src}
      />
    </span>
  );
}

function Ubin({
  g,
  i,
  nomor,
  memilih,
  pemilih,
  melayang,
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
      initial={{ opacity: 0, scale: 0.86 }}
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
        <span className="pointer-events-none absolute bottom-2 left-2 max-w-[calc(100%-16px)] translate-y-1.5 truncate rounded-full bg-white/95 px-2.5 py-0.5 text-xs leading-[18px] font-medium text-ink opacity-0 transition-[opacity,translate] duration-200 group-hover/ubin:translate-y-0 group-hover/ubin:opacity-100 pointer-coarse:hidden motion-reduce:transition-none">
          {g.nama}
        </span>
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
  nama,
  gambar,
  sudah,
  onBuka,
}: {
  nama: (typeof albumGaleri)[number];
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
        icon={ikonTempat[nama]}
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
    return (
      <div className="group/kipas" data-album={nama}>
        <span className="relative mb-2.5 block aspect-[1.08] @6xl:aspect-[1.3]">
          <span className="absolute inset-x-[9%] top-[11%] bottom-[3%] grid place-items-center overflow-hidden rounded-2xl bg-[#f5f5f5]">
            <KipasGambar className="block w-[38%] @6xl:w-[33%]" isi={lukisanKosong[nama]} />
          </span>
        </span>
        {keterangan}
      </div>
    );
  }
  return (
    <motion.button
      className={`block w-full cursor-pointer rounded-2xl text-left ${gayaFokus}`}
      data-album={nama}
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

function LihatGambar({
  gambar,
  tepi,
  rasio,
  onGeser,
  onTutup,
  onHapus,
  onNama,
}: {
  gambar: GambarGaleri | undefined;
  tepi: CSSProperties | undefined;
  rasio: Map<string, number>;
  onGeser: (arah: number) => void;
  onTutup: () => void;
  onHapus: (g: GambarGaleri) => void;
  onNama: (g: GambarGaleri, nama: string) => void;
}) {
  const panah =
    "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white text-ink shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-[scale] duration-200 hover:scale-110 motion-reduce:transition-none max-md:top-auto max-md:bottom-3 max-md:translate-y-0";
  return (
    <Dialog.Root onOpenChange={(buka) => !buka && onTutup()} open={gambar !== undefined}>
      <AnimatePresence>
        {gambar ? (
          <Dialog.Portal key="lihat" keepMounted>
            <Dialog.Popup
              aria-label={gambar.nama}
              className="fixed z-50 grid overflow-hidden bg-white text-ink outline-none max-md:grid-rows-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_288px] md:rounded-2xl"
              onKeyDown={(e) => {
                if (e.target instanceof HTMLInputElement) return;
                if (e.key === "ArrowLeft") onGeser(-1);
                if (e.key === "ArrowRight") onGeser(1);
              }}
              render={
                <motion.div
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                />
              }
              style={tepi}
            >
              <div className="relative grid min-h-0 min-w-0 place-items-center overflow-hidden bg-[#f5f5f5] p-4 [--tinggi:46dvh] md:px-16 md:py-8 md:[--tinggi:calc(100dvh-90px)]">
                <motion.div
                  className="relative overflow-hidden rounded-[14px] bg-[#ebebeb]"
                  key={gambar.src}
                  layoutId={`gambar-${gambar.src}`}
                  style={{
                    aspectRatio: rasio.get(gambar.src) ?? 1,
                    width: `min(100%, calc(var(--tinggi) * ${rasio.get(gambar.src) ?? 1}))`,
                  }}
                >
                  <IsiGambar alt={gambar.nama} g={gambar} pas sizes="900px" />
                </motion.div>
                <button
                  aria-label="Gambar sebelumnya"
                  className={`${panah} left-3 ${gayaFokus}`}
                  onClick={() => onGeser(-1)}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={18} strokeWidth={1.6} />
                </button>
                <button
                  aria-label="Gambar berikutnya"
                  className={`${panah} right-3 ${gayaFokus}`}
                  onClick={() => onGeser(1)}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} size={18} strokeWidth={1.6} />
                </button>
              </div>
              <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <Dialog.Close
                  aria-label="Tutup"
                  className={`${gayaTombolIkon} size-8! self-end max-md:absolute max-md:top-3 max-md:right-3 max-md:z-10 max-md:size-10! max-md:bg-white`}
                >
                  <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={18} strokeWidth={1.5} />
                </Dialog.Close>
                <NamaGambar gambar={gambar} key={gambar.src} onNama={onNama} />
                <div>
                  <h2 className="text-[13px] leading-5 font-medium text-muted">
                    {gambar.pakai.length ? "Dipakai di" : "Belum dipakai"}
                  </h2>
                  <ul className="mt-1 divide-y divide-[#ebebeb]">
                    {gambar.pakai.map((p) => (
                      <li className="flex items-center gap-2.5 py-2" key={`${p.tempat}-${p.nama}`}>
                        <HugeiconsIcon
                          aria-hidden="true"
                          className="shrink-0 text-accent"
                          icon={ikonTempat[p.tempat]}
                          size={18}
                          strokeWidth={1.5}
                        />
                        <span className="min-w-0 text-[13px] leading-[18px]">
                          <span className="block truncate font-medium">{p.nama}</span>
                          <span className="block text-xs text-muted">{p.tempat}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                {gambar.dibuat ? (
                  <p className="text-[13px] leading-5 text-muted">
                    Diunggah {tanggalUnggah(gambar.dibuat)}
                  </p>
                ) : null}
                <button
                  className={`mt-auto inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#fbeeee] text-[13px] font-medium text-[#9a2d2d] transition-colors hover:bg-[#f5dddd] disabled:cursor-not-allowed disabled:bg-[#f1f1f1] disabled:text-[#616161] max-md:h-11 motion-reduce:transition-none ${gayaFokus}`}
                  disabled={gambar.pakai.length > 0}
                  onClick={() => onHapus(gambar)}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={16} strokeWidth={1.6} />
                  {gambar.pakai.length ? "Masih dipakai" : "Hapus gambar"}
                </button>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function NamaGambar({
  gambar,
  onNama,
}: {
  gambar: GambarGaleri;
  onNama: (g: GambarGaleri, nama: string) => void;
}) {
  const [nama, setNama] = useState(gambar.nama);
  return (
    <input
      aria-label="Nama gambar"
      autoComplete="off"
      className={`-mx-2.5 h-10 w-[calc(100%+20px)] shrink-0 rounded-xl border border-transparent bg-transparent px-2.5 text-[17px] font-semibold text-ink outline-none transition-colors hover:bg-[#f2f2f2] focus:border-accent focus:bg-white motion-reduce:transition-none`}
      maxLength={120}
      onBlur={() => {
        const rapi = nama.trim();
        setNama(rapi || gambar.nama);
        if (rapi && rapi !== gambar.nama) onNama(gambar, rapi);
      }}
      onChange={(e) => setNama(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      value={nama}
    />
  );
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
