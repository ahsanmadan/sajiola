"use client";

import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  PencilEdit02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  gayaMelayang,
  gayaTombolLain,
  gayaTombolUtama,
} from "../../components/bagian-formulir";
import { gayaIsian } from "../../pengaturan/components/potongan";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const chipClass = `inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg bg-[#e8e8e8] px-2 text-xs font-medium text-[#4a4a4a] transition-colors duration-150 hover:bg-[#dedede] active:bg-[#d4d4d4] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none md:min-h-6 ${focusRing}`;
const kurva = [0.22, 1, 0.36, 1] as const;

export type SaranFakta = { judul: string; ikon: IconSvgElement; terisi: boolean };

/** Judul kosong berarti fakta yang judulnya ditulis sendiri. */
type Tulisan = { judul: string; isi: string; sendiri: boolean };

/**
 * Zona tambah fakta. Tombol mana pun membuka daftar dulu, lalu panel yang sama
 * bergeser menjadi tempat menulis.
 */
export function PanelFakta({
  kategori,
  saran,
  kosong,
  mati,
  penuh,
  onTambah,
}: {
  kategori: string;
  saran: SaranFakta[];
  /** Ditampilkan selama kategori ini belum punya fakta. */
  kosong: ReactNode;
  mati: boolean;
  penuh: boolean;
  onTambah: (judul: string, isi: string) => void;
}) {
  const [buka, setBuka] = useState(false);
  const [tulisan, setTulisan] = useState<Tulisan | null>(null);
  const [tinggi, setTinggi] = useState<number | null>(null);
  const [galat, setGalat] = useState(false);
  const isiPanel = useRef<HTMLDivElement | null>(null);
  const zona = useRef<HTMLDivElement | null>(null);
  const pemicu = useRef<HTMLButtonElement | null>(null);
  const baris = useRef<Record<string, HTMLButtonElement | null>>({});
  const terakhir = useRef<string | null>(null);
  const diam = useReducedMotion();

  // Tinggi panel mengikuti isinya, termasuk saat tulisannya bertambah panjang.
  useLayoutEffect(() => {
    const el = isiPanel.current;
    if (!buka || !el) return;
    const pengamat = new ResizeObserver(() => setTinggi(el.offsetHeight));
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, [buka, tulisan === null]);

  function ubahBuka(berikut: boolean) {
    // Tulisan yang belum disimpan tidak hilang karena panelnya tertutup.
    if (berikut && !tulisan) terakhir.current = null;
    if (!berikut && tulisan && !tulisan.isi.trim() && !(tulisan.sendiri && tulisan.judul.trim())) {
      setTulisan(null);
    }
    setGalat(false);
    setBuka(berikut);
  }

  function kembali() {
    terakhir.current = tulisan?.sendiri ? "" : (tulisan?.judul ?? null);
    setGalat(false);
    setTulisan(null);
  }

  function simpan(event: FormEvent) {
    event.preventDefault();
    if (!tulisan) return;
    if (!tulisan.isi.trim() || !tulisan.judul.trim()) {
      setGalat(true);
      document.getElementById(tulisan.judul.trim() ? "fakta-isi" : "fakta-judul")?.focus();
      return;
    }
    onTambah(tulisan.judul.trim(), tulisan.isi.trim());
    kembali();
  }

  const daftar = [...saran, { judul: "", ikon: PencilEdit02Icon, terisi: false }];
  const geser = diam ? 0 : 18;

  return (
    <AnimatePopover.Root onOpenChange={ubahBuka} open={buka}>
      <AnimatePopover.Anchor asChild>
        <div className="p-3" ref={zona}>
          {kosong ? <p className="mb-3 text-[13px] text-muted">{kosong}</p> : null}
          <div className="flex items-end justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {daftar
                .filter((s) => !s.terisi)
                .map((s) => (
                  <button
                    className={chipClass}
                    disabled={mati || penuh}
                    key={s.judul}
                    onClick={() => {
                      ubahBuka(!buka);
                      terakhir.current = s.judul;
                    }}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={12} strokeWidth={1.8} />
                    {s.judul || "Fakta lain"}
                  </button>
                ))}
            </div>
            <AnimatePopover.Trigger asChild>
              <button
                aria-label={`Daftar fakta ${kategori}`}
                className={`group grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-ink hover:bg-[#e8e8e8] disabled:cursor-not-allowed disabled:opacity-50 md:size-6 ${focusRing}`}
                disabled={mati}
                ref={pemicu}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" className="transition-transform duration-150 group-data-[state=open]:rotate-180 motion-reduce:transition-none" icon={ArrowDown01Icon} size={16} strokeWidth={1.8} />
              </button>
            </AnimatePopover.Trigger>
          </div>
        </div>
      </AnimatePopover.Anchor>
      <AnimatePopover.Portal>
        <AnimatePopover.Content
          align="start"
          aria-label={`Tambah fakta ${kategori}`}
          className={`z-40 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden ${gayaMelayang}`}
          collisionPadding={16}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            pemicu.current?.focus();
          }}
          // Tombol di zona menutup panelnya sendiri, jadi tidak tertutup lalu terbuka lagi.
          onInteractOutside={(e) => {
            if (zona.current?.contains(e.target as Node)) e.preventDefault();
          }}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            if (tulisan) document.getElementById("fakta-isi")?.focus();
            else baris.current[terakhir.current ?? daftar[0]!.judul]?.focus();
          }}
          sideOffset={4}
        >
          <motion.div
            animate={{ height: tinggi ?? "auto" }}
            initial={false}
            transition={{ duration: diam || tinggi === null ? 0 : 0.3, ease: kurva }}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {tulisan ? (
                <motion.form
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3"
                  exit={{ opacity: 0, x: geser }}
                  initial={{ opacity: 0, x: geser }}
                  key="tulis"
                  noValidate
                  onSubmit={simpan}
                  ref={(el) => {
                    if (el) isiPanel.current = el as unknown as HTMLDivElement;
                  }}
                  transition={{ duration: diam ? 0 : 0.24, ease: kurva }}
                >
                  <button
                    className={`-ml-1 inline-flex h-8 cursor-pointer items-center gap-1 rounded-full pr-3 pl-1.5 text-[13px] text-muted transition-colors hover:bg-[#f2f2f2] hover:text-ink max-md:h-10 motion-reduce:transition-none ${focusRing}`}
                    onClick={kembali}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={16} strokeWidth={1.8} />
                    Semua fakta
                  </button>
                  {tulisan.sendiri ? (
                    <label className="mt-2 block text-[13px] leading-5 font-medium text-ink" htmlFor="fakta-judul">
                      Judul
                      <input
                        aria-describedby={galat ? "fakta-galat" : undefined}
                        aria-invalid={galat && !tulisan.judul.trim()}
                        autoFocus
                        className={`${gayaIsian} mt-1`}
                        id="fakta-judul"
                        maxLength={120}
                        onChange={(e) => setTulisan({ ...tulisan, judul: e.target.value })}
                        value={tulisan.judul}
                      />
                    </label>
                  ) : null}
                  <label className="mt-2 block text-[13px] leading-5 font-medium text-ink" htmlFor="fakta-isi">
                    {tulisan.sendiri ? "Isi" : tulisan.judul}
                    <textarea
                      aria-describedby={galat ? "fakta-galat" : undefined}
                      aria-invalid={galat && !tulisan.isi.trim()}
                      autoFocus={!tulisan.sendiri}
                      className="mt-1 field-sizing-content max-h-56 min-h-24 w-full resize-none rounded-[10px] border border-[#d8d8d8] bg-white px-3 py-2 text-sm leading-5 font-normal text-ink outline-none placeholder:text-muted focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 aria-invalid:border-[#a33535] max-md:text-base"
                      id="fakta-isi"
                      maxLength={2000}
                      onChange={(e) => setTulisan({ ...tulisan, isi: e.target.value })}
                      placeholder="Tulis seperti menjawab pelanggan"
                      value={tulisan.isi}
                    />
                  </label>
                  {galat ? (
                    <p className="mt-1 text-xs leading-4 text-[#a33535]" id="fakta-galat" role="alert">
                      {tulisan.judul.trim() ? "Tulis isi faktanya dulu." : "Isi judul faktanya dulu."}
                    </p>
                  ) : null}
                  <div className="mt-3 flex gap-2">
                    <button className={gayaTombolUtama} type="submit">
                      Simpan fakta
                    </button>
                    <button className={gayaTombolLain} onClick={kembali} type="button">
                      Batal
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  animate={{ opacity: 1, x: 0 }}
                  className="p-1.5"
                  exit={{ opacity: 0, x: -geser }}
                  initial={{ opacity: 0, x: -geser }}
                  key="daftar"
                  onAnimationStart={() => {
                    if (terakhir.current !== null) baris.current[terakhir.current]?.focus();
                  }}
                  ref={(el) => {
                    if (el) isiPanel.current = el;
                  }}
                  transition={{ duration: diam ? 0 : 0.24, ease: kurva }}
                >
                  {daftar.map((s) => (
                    <button
                      className="group/baris flex h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-2 text-left text-[13px] font-medium text-ink outline-none transition-colors hover:bg-[#f3f5f3] focus-visible:bg-[#f3f5f3] focus-visible:shadow-[inset_0_0_0_2px_var(--color-accent)] disabled:cursor-default disabled:hover:bg-transparent motion-reduce:transition-none"
                      // Tetap bisa difokus setelah disimpan, supaya fokusnya tidak hilang.
                      aria-disabled={s.terisi || penuh}
                      key={s.judul}
                      onClick={() => {
                        if (s.terisi || penuh) return;
                        setTulisan({ judul: s.judul, isi: "", sendiri: !s.judul });
                      }}
                      ref={(el) => {
                        baris.current[s.judul] = el;
                      }}
                      type="button"
                    >
                      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f0f2f0] text-ink">
                        <HugeiconsIcon icon={s.ikon} size={16} strokeWidth={1.5} />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{s.judul || "Fakta lain"}</span>
                      {s.terisi ? <span className="sr-only">, sudah ditulis</span> : null}
                      <span
                        aria-hidden="true"
                        className={`grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,color,scale] duration-200 motion-reduce:transition-none ${
                          s.terisi
                            ? "bg-accent text-white starting:scale-50"
                            : "bg-[#eceeec] text-ink group-hover/baris:bg-[#101010] group-hover/baris:text-white group-active/baris:scale-90"
                        }`}
                        key={String(s.terisi)}
                      >
                        <HugeiconsIcon icon={s.terisi ? Tick02Icon : Add01Icon} size={16} strokeWidth={s.terisi ? 2.2 : 1.8} />
                      </span>
                    </button>
                  ))}
                  {penuh ? (
                    <p className="px-2 pt-1 pb-2 text-xs leading-4 text-muted" role="status">
                      Jumlah fakta sudah mencapai batas.
                    </p>
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePopover.Content>
      </AnimatePopover.Portal>
    </AnimatePopover.Root>
  );
}
