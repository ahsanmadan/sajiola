"use client";

import { Cancel01Icon, RiceBowl01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { AnimatePresence, motion, MotionConfig, useIsPresent } from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { DashboardSelect } from "../components/dashboard-select";
import type { MenuLocation, MenuRecord } from "./menu-catalog";

export type ViewAs = { service: "Langganan" | "Acara"; locationId: string };

/** Alasan menu tidak sampai ke pelanggan pada konteks ini, atau null bila tampil. */
function hiddenReason(menu: MenuRecord, view: ViewAs, stock: number) {
  if (menu.status !== "Aktif") return menu.status;
  if (menu.service !== "Keduanya" && menu.service !== view.service) return `Hanya ${menu.service}`;
  if (menu.inventoryTracked && !menu.continueSellingWhenOutOfStock && stock <= 0) return "Stok habis";
  return null;
}

const irama = [0.22, 1, 0.36, 1] as const;
/** Isi bilah menyusul satu per satu setelah bilahnya mulai turun. */
const isiBilah = {
  buka: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: irama, delay: 0.09 + i * 0.045 },
  }),
  tutup: { opacity: 0, y: -14, transition: { duration: 0.18 } },
};

interface PropsBilah {
  view: ViewAs;
  locations: MenuLocation[];
  onChange: (view: ViewAs) => void;
  onClose: () => void;
}

/** Turun dari atas dan mendorong halaman. Jarak halamannya diatur DashboardShell lewat `data-view-as`. */
export function ViewAsBar({ view, ...lainnya }: Omit<PropsBilah, "view"> & { view: ViewAs | null }) {
  const [siap, setSiap] = useState(false);
  useEffect(() => setSiap(true), []);
  if (!siap) return null;
  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{view ? <Bilah key="bilah" view={view} {...lainnya} /> : null}</AnimatePresence>
    </MotionConfig>,
    document.body,
  );
}

function Bilah({ view, locations, onChange, onClose }: PropsBilah) {
  const ada = useIsPresent();
  useEffect(() => {
    if (!ada) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onClose();
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [ada, onClose]);

  return (
    <motion.div
      animate={{ y: "0%" }}
      aria-label="Lihat sebagai"
      className="fixed inset-x-0 top-0 z-40 flex h-13 items-center justify-center gap-2.5 bg-[#0a0a0a] px-12 text-[13px] text-white max-sm:justify-start max-sm:pl-3"
      data-view-as={ada || undefined}
      exit={{ y: "-100%" }}
      initial={{ y: "-100%" }}
      role="toolbar"
      transition={{ duration: 0.46, ease: irama }}
    >
      <motion.span animate="buka" className="font-medium max-sm:hidden" custom={0} exit="tutup" initial="tutup" variants={isiBilah}>
        Lihat sebagai
      </motion.span>
      <motion.span animate="buka" custom={1} exit="tutup" initial="tutup" variants={isiBilah}>
        <DashboardSelect
          className="w-36 max-sm:w-32"
          height={28}
          id="view-as-layanan"
          label="Layanan"
          onChange={(service) => onChange({ ...view, service: service as ViewAs["service"] })}
          options={["Langganan", "Acara"]}
          value={view.service}
        />
      </motion.span>
      <motion.span animate="buka" custom={2} exit="tutup" initial="tutup" variants={isiBilah}>
        <DashboardSelect
          className="w-40 max-sm:w-36"
          height={28}
          id="view-as-dapur"
          label="Dapur"
          onChange={(locationId) => onChange({ ...view, locationId })}
          options={locations.map((location) => ({ value: location.id, label: location.name }))}
          value={view.locationId}
        />
      </motion.span>
      <motion.button
        animate="buka"
        aria-label="Tutup Lihat sebagai"
        className="group absolute right-2.5 grid size-8 cursor-pointer place-items-center rounded-full hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-white max-md:size-10"
        custom={3}
        exit="tutup"
        initial="tutup"
        onClick={onClose}
        type="button"
        variants={isiBilah}
      >
        <HugeiconsIcon
          aria-hidden="true"
          className="transition-[rotate] duration-250 group-hover:rotate-90 motion-reduce:transition-none"
          icon={Cancel01Icon}
          size={18}
          strokeWidth={1.5}
        />
      </motion.button>
    </motion.div>
  );
}

export function ViewAsTable({
  view,
  menus,
  categoryNames,
  stockAt,
  price,
}: {
  view: ViewAs;
  menus: MenuRecord[];
  categoryNames: Map<string, string>;
  stockAt: (menu: MenuRecord) => number;
  price: (menu: MenuRecord) => string;
}) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-[13px]">
        <thead className="bg-[#f7f7f7] text-muted">
          <tr className="h-9">
            <th className="rounded-l-lg px-4 font-medium" scope="col">Menu</th>
            <th className="px-3 font-medium" scope="col">Penerbitan</th>
            <th className="px-3 font-medium" scope="col">Kategori</th>
            <th className="px-3 font-medium" scope="col">Porsi</th>
            <th className="rounded-r-lg px-4 text-right font-medium" scope="col">Harga</th>
          </tr>
        </thead>
        <tbody>
          {menus.map((menu) => {
            const reason = hiddenReason(menu, view, stockAt(menu));
            return (
              <tr className="h-12 border-b border-line" key={menu.id}>
                <td className="px-4">
                  <span className="flex items-center gap-3">
                    {menu.imageDataUrl ? (
                      <Image alt="" className="size-8 rounded-lg object-cover" height={32} src={menu.imageDataUrl} unoptimized width={32} />
                    ) : (
                      <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-[#f5f6f5] text-muted">
                        <HugeiconsIcon icon={RiceBowl01Icon} size={16} strokeWidth={1.5} />
                      </span>
                    )}
                    <span className="font-medium text-ink">{menu.name}</span>
                  </span>
                </td>
                <td className="px-3">
                  <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${reason ? "bg-[#f0f0f0] text-[#4a4a4a]" : "bg-[#affebf] text-[#014b17]"}`}>
                    {reason ? "Tidak tampil" : "Tampil"}
                  </span>
                  {reason ? <span className="ml-2 text-xs text-muted">{reason}</span> : null}
                </td>
                <td className="px-3 text-muted">{categoryNames.get(menu.categoryId) ?? "Tanpa kategori"}</td>
                <td className="px-3 text-muted">{menu.portionLabel}</td>
                <td className="px-4 text-right whitespace-nowrap">{price(menu)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {menus.length === 0 ? <p className="py-8 text-center text-sm text-muted">Tidak ada menu yang cocok.</p> : null}
    </div>
  );
}
