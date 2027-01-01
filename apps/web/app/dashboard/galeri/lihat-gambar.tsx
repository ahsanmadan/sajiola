"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  Album02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CropIcon,
  Delete02Icon,
  Download01Icon,
  PaintBoardIcon,
  RiceBowl01Icon,
  Store01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gayaTombolIkon } from "../components/bagian-formulir";
import { tanggalUnggah, type AlbumBuatan, type GambarGaleri, type IdAlbum } from "./galeri";
import { IsiGambar } from "./isi-gambar";
import { terbangDariPetak } from "./luncuran";
import { PakaiUntuk } from "./pakai-untuk";
import { PilihAlbum } from "./pilih-album";
import { PotongGambar } from "./potong-gambar";
import type { BentukGambar } from "./use-galeri";

export const gayaFokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
export const ikonTempat = {
  Menu: RiceBowl01Icon,
  "Toko online": Store01Icon,
  Merek: PaintBoardIcon,
  "Belum dipakai": Album02Icon,
} as const;
const gayaAksi = `grid h-15 min-w-0 cursor-pointer place-content-center justify-items-center gap-1.5 rounded-xl bg-[#f5f5f5] px-1 text-xs leading-4 font-medium text-[#3a3a3a] transition-colors hover:bg-[#ebebeb] hover:text-ink motion-reduce:transition-none ${gayaFokus}`;

/** Satu gambar besar dengan rinciannya, menutupi area kerja. */
export function LihatGambar({
  gambar,
  album,
  tepi,
  petak,
  rasio,
  onGeser,
  onTutup,
  onHapus,
  onNama,
  onUnduh,
  onAturAlbum,
  onBuatAlbum,
  onPotong,
  siapkan,
  onBerubah,
}: {
  gambar: GambarGaleri | undefined;
  album: readonly AlbumBuatan[];
  tepi: CSSProperties | undefined;
  /** Tempat petaknya saat ditekan, asal gambar besarnya melayang. */
  petak: DOMRect | undefined;
  rasio: Map<string, number>;
  onGeser: (arah: number) => void;
  onTutup: () => void;
  onHapus: (g: GambarGaleri) => void;
  onNama: (g: GambarGaleri, nama: string) => void;
  onUnduh: (g: GambarGaleri) => void;
  onAturAlbum: (gambar: readonly GambarGaleri[], id: IdAlbum, masuk: boolean) => Promise<void>;
  onBuatAlbum: (nama: string) => IdAlbum | null;
  onPotong: (g: GambarGaleri, hasil: Blob) => Promise<void>;
  siapkan: (g: GambarGaleri, bentuk: BentukGambar) => Promise<string>;
  onBerubah: () => void;
}) {
  const [potong, setPotong] = useState(false);
  const panah =
    "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white text-ink shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-[scale] duration-200 hover:scale-110 motion-reduce:transition-none max-md:top-auto max-md:bottom-3 max-md:translate-y-0";
  const diAlbum = album.filter((a) => gambar?.album.includes(a.id));
  return (
    <Dialog.Root
      onOpenChange={(buka) => {
        if (buka) return;
        // Saat memotong, Escape hanya membatalkan potongannya.
        if (potong) setPotong(false);
        else onTutup();
      }}
      open={gambar !== undefined}
    >
      <AnimatePresence>
        {gambar ? (
          <Dialog.Portal key="lihat" keepMounted>
            <Dialog.Popup
              aria-label={gambar.nama}
              className="fixed z-50 grid overflow-hidden bg-white text-ink outline-none max-md:grid-rows-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_288px] md:rounded-2xl"
              onKeyDown={(e) => {
                if (potong || e.target instanceof HTMLInputElement) return;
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
              {potong ? (
                <PotongGambar
                  gambar={gambar}
                  onBatal={() => setPotong(false)}
                  onSimpan={async (hasil) => {
                    await onPotong(gambar, hasil);
                    setPotong(false);
                  }}
                />
              ) : (
                <>
                  <div className="relative grid min-h-0 min-w-0 place-items-center overflow-hidden bg-[#f5f5f5] p-4 [--tinggi:38dvh] md:px-16 md:py-8 md:[--tinggi:calc(100dvh-90px)]">
                    <Panggung key={gambar.src} petak={petak} rasio={rasio.get(gambar.src) ?? 1}>
                      <IsiGambar alt={gambar.nama} g={gambar} penuh sizes="900px" />
                    </Panggung>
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
                  <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-md:max-h-[56dvh]">
                    <div className="flex items-center gap-2">
                      <NamaGambar gambar={gambar} key={gambar.src} onNama={onNama} />
                      <Dialog.Close
                        aria-label="Tutup"
                        className={`${gayaTombolIkon} size-8! max-md:absolute max-md:top-3 max-md:right-3 max-md:z-10 max-md:size-10! max-md:bg-white`}
                      >
                        <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={18} strokeWidth={1.5} />
                      </Dialog.Close>
                    </div>
                    <div className="grid shrink-0 grid-cols-3 gap-1.5">
                      <button
                        className={`${gayaAksi} disabled:cursor-not-allowed disabled:text-[#777]`}
                        disabled={gambar.hilang}
                        onClick={() => setPotong(true)}
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" icon={CropIcon} size={18} strokeWidth={1.5} />
                        Potong
                      </button>
                      <PilihAlbum
                        album={album}
                        className={gayaAksi}
                        gambar={[gambar]}
                        onAtur={onAturAlbum}
                        onBuat={onBuatAlbum}
                      >
                        <HugeiconsIcon
                          aria-hidden="true"
                          className={diAlbum.length ? "text-accent" : ""}
                          icon={Album02Icon}
                          size={18}
                          strokeWidth={1.5}
                        />
                        <span className="block max-w-[76px] truncate">
                          {diAlbum.length > 1 ? `${diAlbum.length} album` : (diAlbum[0]?.nama ?? "Album")}
                        </span>
                      </PilihAlbum>
                      <button
                        className={`${gayaAksi} disabled:cursor-not-allowed disabled:text-[#777]`}
                        disabled={gambar.hilang}
                        onClick={() => onUnduh(gambar)}
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" icon={Download01Icon} size={18} strokeWidth={1.5} />
                        Unduh
                      </button>
                    </div>
                    {gambar.hilang ? null : (
                      <PakaiUntuk
                        gambar={gambar}
                        key={`pakai-${gambar.src}`}
                        onBerubah={onBerubah}
                        siapkan={siapkan}
                      />
                    )}
                    {gambar.pakai.length > 0 ? (
                      <div>
                        <h2 className="text-[13px] leading-5 font-medium text-muted">Dipakai di</h2>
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
                    ) : null}
                    <div className="mt-auto grid gap-3">
                      {gambar.dibuat ? (
                        <p className="text-[13px] leading-5 text-muted">
                          Diunggah {tanggalUnggah(gambar.dibuat)}
                        </p>
                      ) : null}
                      <button
                        className={`inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#fbeeee] text-[13px] font-medium text-[#9a2d2d] transition-colors hover:bg-[#f5dddd] disabled:cursor-not-allowed disabled:bg-[#f1f1f1] disabled:text-[#616161] max-md:h-11 motion-reduce:transition-none ${gayaFokus}`}
                        disabled={gambar.pakai.length > 0}
                        onClick={() => onHapus(gambar)}
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={16} strokeWidth={1.6} />
                        {gambar.pakai.length ? "Masih dipakai" : "Hapus gambar"}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </Dialog.Popup>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function Panggung({
  petak,
  rasio,
  children,
}: {
  petak: DOMRect | undefined;
  rasio: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (petak) terbangDariPetak(ref.current!, petak);
    else ref.current!.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    // Hanya saat gambarnya mulai tampil.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      className="relative overflow-hidden rounded-[14px] bg-[#ebebeb]"
      data-panggung=""
      ref={ref}
      style={{ aspectRatio: rasio, width: `min(100%, calc(var(--tinggi) * ${rasio}))` }}
    >
      {children}
    </div>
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
      className="-ml-2.5 h-10 min-w-0 flex-1 rounded-xl border border-transparent bg-transparent px-2.5 text-[17px] font-semibold text-ink outline-none transition-colors hover:bg-[#f2f2f2] focus:border-accent focus:bg-white motion-reduce:transition-none"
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
