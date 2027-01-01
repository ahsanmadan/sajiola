"use client";

import {
  ArrowDown01Icon,
  PaintBoardIcon,
  RiceBowl01Icon,
  Store01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { gayaIsian } from "../pengaturan/components/potongan";
import { readCatalog, useMenuCatalog, type MenuRecord } from "../menu/menu-catalog";
import { maxPhotos } from "../menu/menu-photos";
import { muatIdentitas, pasangFotoSpanduk, simpanIdentitas } from "../toko-online/data";
import { alamatGambar, type GambarGaleri } from "./galeri";
import type { BentukGambar } from "./use-galeri";

type Tujuan = "menu" | "spanduk" | "logo";
const gayaBaris =
  "flex min-h-9 w-full items-center gap-2.5 rounded-[10px] px-2 text-left text-[13px] font-medium text-ink transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-md:min-h-11 motion-reduce:transition-none";

/** Memasang gambar langsung ke menu, spanduk, atau logo tanpa pindah halaman. */
export function PakaiUntuk({
  gambar,
  siapkan,
  onBerubah,
}: {
  gambar: GambarGaleri;
  siapkan: (g: GambarGaleri, bentuk: BentukGambar) => Promise<string>;
  onBerubah: () => void;
}) {
  const { menus, updateMenu } = useMenuCatalog();
  // Urungkan bisa ditekan sesudah menunya berubah lagi, jadi yang dipakai selalu yang terbaru.
  const perbarui = useRef(updateMenu);
  useEffect(() => {
    perbarui.current = updateMenu;
  });
  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [hasil, setHasil] = useState<{ di: Tujuan; teks: string; urungkan?: () => void } | null>(
    null,
  );

  async function pasang(di: Tujuan, bentuk: BentukGambar, kerja: (src: string) => (() => void) | string) {
    if (sibuk) return;
    setSibuk(true);
    setHasil(null);
    try {
      const jadi = kerja(await siapkan(gambar, bentuk));
      setHasil(
        typeof jadi === "string"
          ? { di, teks: jadi }
          : {
              di,
              teks: di === "spanduk" ? "Terpasang di draf toko" : "Terpasang",
              urungkan: () => {
                jadi();
                setHasil(null);
                onBerubah();
              },
            },
      );
      onBerubah();
    } catch {
      setHasil({ di, teks: "Belum terpasang. Coba lagi." });
    }
    setSibuk(false);
  }

  const keMenu = ({ id, ...menu }: MenuRecord) =>
    pasang("menu", "data", (src) => {
      const lama = menu.imageDataUrl
        ? [
            { src: menu.imageDataUrl, name: menu.imageName ?? "Foto menu", alt: menu.imageAlt ?? "" },
            ...(menu.extraImages ?? []),
          ]
        : [];
      if (lama.length >= maxPhotos) return `${menu.name} sudah punya ${maxPhotos} foto`;
      perbarui.current(id, {
        ...menu,
        imageDataUrl: src,
        imageName: gambar.nama,
        imageAlt: "",
        extraImages: lama,
      });
      const tersimpan = readCatalog().catalog.menus.find((m) => m.id === id)?.imageDataUrl === src;
      if (!tersimpan) {
        perbarui.current(id, menu);
        return "Penyimpanan browser penuh";
      }
      setBuka(false);
      return () => perbarui.current(id, menu);
    });

  const alamat = alamatGambar(gambar);
  const kata = cari.trim().toLocaleLowerCase("id-ID");
  const cocok = menus.filter((m) => m.name.toLocaleLowerCase("id-ID").includes(kata));

  const baris = (
    di: Tujuan,
    label: string,
    ikon: IconSvgElement,
    onTekan: () => void,
    lipat = false,
  ) => {
    const kabar = hasil?.di === di ? hasil : null;
    return (
      <div className="flex items-center gap-1">
        <button
          aria-expanded={lipat ? buka : undefined}
          className={`${gayaBaris} cursor-pointer hover:bg-[#f5f5f5] disabled:cursor-wait`}
          disabled={sibuk}
          onClick={onTekan}
          type="button"
        >
          <HugeiconsIcon aria-hidden="true" className="shrink-0 text-[#4a4a4a]" icon={ikon} size={18} strokeWidth={1.5} />
          <span className="min-w-0 flex-1 py-1 leading-[18px]">
            {label}
            <span aria-live="polite" className="block text-xs font-normal text-muted empty:hidden">
              {kabar?.teks}
            </span>
          </span>
          {lipat && !kabar ? (
            <HugeiconsIcon
              aria-hidden="true"
              className={`shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${buka ? "rotate-180" : ""}`}
              icon={ArrowDown01Icon}
              size={16}
              strokeWidth={1.5}
            />
          ) : null}
        </button>
        {kabar?.urungkan ? (
          <button
            className="shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-semibold text-accent hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent max-md:py-3"
            onClick={kabar.urungkan}
            type="button"
          >
            Urungkan
          </button>
        ) : null}
      </div>
    );
  };

  return (
    <section aria-label="Pakai untuk">
      <h2 className="mb-1 text-[13px] leading-5 font-medium text-muted">Pakai untuk</h2>
      <div className="-mx-2">
        {baris("menu", "Foto menu", RiceBowl01Icon, () => setBuka(!buka), true)}
        <AnimatePresence initial={false}>
          {buka ? (
            <motion.div
              animate={{ height: "auto", opacity: 1 }}
              className="overflow-hidden"
              exit={{ height: 0, opacity: 0 }}
              initial={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="pb-1.5 pl-[30px]">
                {menus.length > 6 ? (
                  <input
                    aria-label="Cari menu"
                    autoComplete="off"
                    className={`${gayaIsian} mb-1`}
                    onChange={(e) => setCari(e.target.value)}
                    placeholder="Cari menu"
                    value={cari}
                  />
                ) : null}
                <ul className="max-h-[196px] overflow-y-auto overscroll-contain">
                  {cocok.map((m) => {
                    const sudah = [m.imageDataUrl, ...(m.extraImages ?? []).map((f) => f.src)].some(
                      (a) => a !== undefined && alamat.includes(a),
                    );
                    return (
                      <li key={m.id}>
                        <button
                          className={`${gayaBaris} ${sudah ? "cursor-default text-muted" : "cursor-pointer hover:bg-[#f5f5f5]"}`}
                          disabled={sudah || sibuk}
                          onClick={() => void keMenu(m)}
                          type="button"
                        >
                          <span className="min-w-0 flex-1 truncate">{m.name}</span>
                          {sudah ? <span className="text-xs font-normal">Terpasang</span> : null}
                        </button>
                      </li>
                    );
                  })}
                  {cocok.length === 0 ? (
                    <li className="px-2 py-2 text-[13px] text-muted">
                      {menus.length ? "Tidak ada yang cocok" : "Belum ada menu"}
                    </li>
                  ) : null}
                </ul>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        {baris("spanduk", "Spanduk toko", Store01Icon, () =>
          void pasang("spanduk", "idb", (src) => pasangFotoSpanduk(src) ?? "Beranda toko tidak punya spanduk"),
        )}
        {baris("logo", "Logo usaha", PaintBoardIcon, () =>
          void pasang("logo", "idb", (src) => {
            const { logo } = muatIdentitas();
            return simpanIdentitas({ logo: src })
              ? () => void simpanIdentitas({ logo })
              : "Penyimpanan browser penuh";
          }),
        )}
      </div>
    </section>
  );
}
