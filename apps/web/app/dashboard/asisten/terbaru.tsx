"use client";

import { ClockCounterClockwise, Trash } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { hapusObrolan, kembalikanObrolan, muatObrolan, type Obrolan } from "./riwayat";

const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const jam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });
const hari = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" });

function waktu(iso: string) {
  const d = new Date(iso);
  return (d.toDateString() === new Date().toDateString() ? jam : hari).format(d);
}

export function DaftarTerbaru({
  aktif,
  onBuka,
  onHapus,
}: {
  aktif: string | undefined;
  onBuka: (obrolan: Obrolan) => void;
  /** Dipanggil sesudah obrolan dihapus, untuk menutupnya bila sedang dibuka. */
  onHapus: (id: string) => void;
}) {
  const [daftar, setDaftar] = useState(() => muatObrolan(ID_USAHA));
  const diam = useReducedMotion();

  function hapus(o: Obrolan) {
    if (!hapusObrolan(ID_USAHA, o.id)) {
      toast.error("Belum terhapus. Penyimpanan browser penuh atau diblokir.");
      return;
    }
    setDaftar(muatObrolan(ID_USAHA));
    onHapus(o.id);
    toast("Obrolan dihapus.", {
      action: {
        label: "Urungkan",
        onClick: () => {
          kembalikanObrolan(ID_USAHA, o);
          setDaftar(muatObrolan(ID_USAHA));
        },
      },
    });
  }

  if (daftar.length === 0) {
    return (
      <div className="grid h-full content-center justify-items-center gap-3 text-center">
        <ClockCounterClockwise aria-hidden="true" className="text-muted" size={24} />
        <h2 className="text-[16px] font-medium text-ink">Belum ada obrolan</h2>
        <p className="max-w-[260px] text-[13px] leading-5 text-muted">
          Obrolanmu dengan asisten akan tersimpan di browser ini.
        </p>
      </div>
    );
  }
  return (
    <ul className="m-0 mx-auto grid max-w-[680px] list-none gap-0.5 p-0">
      <AnimatePresence initial={false}>
        {daftar.map((o) => (
          <motion.li
            className="group flex items-center rounded-xl hover:bg-[#f5f5f5]"
            exit={diam ? { opacity: 0 } : { opacity: 0, x: 12 }}
            key={o.id}
            layout={!diam}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              aria-current={o.id === aktif ? "true" : undefined}
              className={`flex min-h-10 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3 text-left text-[13px] leading-5 text-ink aria-[current]:font-semibold ${fokus}`}
              onClick={() => onBuka(o)}
              type="button"
            >
              <span className="min-w-0 flex-1 truncate">{o.judul}</span>
              <span className="shrink-0 text-[12px] font-normal text-muted tabular-nums">
                {waktu(o.waktu)}
              </span>
            </button>
            <button
              aria-label={`Hapus obrolan ${o.judul}`}
              className={`mr-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/5 hover:text-ink focus-visible:opacity-100 max-md:size-10 [@media(hover:none)]:opacity-100 ${fokus}`}
              onClick={() => hapus(o)}
              type="button"
            >
              <Trash aria-hidden="true" size={15} />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
