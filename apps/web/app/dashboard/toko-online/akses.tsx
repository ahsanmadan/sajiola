"use client";

import { Popover } from "@animate-ui/react/primitives/base-ui/popover";
import { CaretDown, Eye, LockSimple } from "@phosphor-icons/react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  SANDI_MAKSIMAL,
  simpanAkses,
  type AksesToko,
} from "@/app/_pelanggan/akses-toko";
import {
  LIHAT_SAJA,
  PRATINJAU_KUNCI,
} from "@/app/_pelanggan/simpanan-halaman";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { fokus, gerak, pilTerang } from "./gaya";
import { Pratinjau } from "./pratinjau";

const pilihan = [
  { privat: false, label: "Publik", Ikon: Eye },
  { privat: true, label: "Privat", Ikon: LockSimple },
];
const pegas = { duration: 0.35, ease: [0.2, 0.8, 0, 1] } as const;

/** Tombol di bilah atas untuk membuka toko ke umum atau menutupnya dengan sandi. */
export function Akses({
  alamat,
  akses,
  onUbah,
}: {
  alamat: string;
  akses: AksesToko;
  onUbah: (akses: AksesToko) => void;
}) {
  const kini = pilihan[akses.privat ? 1 : 0]!;
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Akses toko: ${kini.label}`}
        className={`${pilTerang} data-popup-open:bg-[#ebebeb]`}
      >
        <kini.Ikon aria-hidden="true" size={16} weight="bold" />
        {kini.label}
        <CaretDown aria-hidden="true" size={12} weight="bold" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          align="end"
          className="z-50"
          collisionPadding={16}
          sideOffset={6}
        >
          <Popover.Popup className="w-[min(342px,calc(100vw-2rem))] rounded-[20px] border border-[#e3e3e3] bg-white p-3.5 text-[#101010] shadow-[0_8px_32px_rgba(0,0,0,0.16)] outline-none">
            <Popover.Title className="sr-only">Akses toko</Popover.Title>
            <Isi akses={akses} alamat={alamat} onUbah={onUbah} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Dipasang ulang tiap kali dibuka, jadi isian yang batal disimpan ikut hilang. */
function Isi({
  alamat,
  akses,
  onUbah,
}: {
  alamat: string;
  akses: AksesToko;
  onUbah: (akses: AksesToko) => void;
}) {
  const [isi, setIsi] = useState(akses);
  const baru = { ...isi, sandi: isi.sandi.trim() };
  const berubah =
    baru.privat !== akses.privat ||
    (baru.privat && baru.sandi !== akses.sandi);
  const bisa = berubah && (!baru.privat || baru.sandi !== "");

  function simpan() {
    if (!bisa) return;
    if (!simpanAkses(ID_USAHA, baru)) {
      toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");
      return;
    }
    setIsi(baru);
    onUbah(baru);
    toast.success(
      baru.privat
        ? "Toko privat. Pelanggan perlu kata sandi."
        : "Toko publik. Semua orang bisa membukanya.",
    );
  }

  return (
    <MotionConfig reducedMotion="user" transition={pegas}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          simpan();
        }}
      >
        <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-[#e3e3e3]">
          <Pratinjau
            alamat={alamat}
            desktop
            key={String(isi.privat)}
            tanda={isi.privat ? PRATINJAU_KUNCI : LIHAT_SAJA}
          />
        </div>
        <fieldset className="mx-0 mt-3 inline-flex min-w-0 rounded-full border-0 bg-[#f0f0f0] p-0.5">
          <legend className="sr-only">Siapa yang bisa membuka toko</legend>
          {pilihan.map(({ privat, label, Ikon }) => (
            <label
              className="relative flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] leading-5 font-medium text-[#303030] has-checked:text-[#101010] has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-[#101010] max-md:min-h-11 max-md:px-4"
              key={label}
            >
              <input
                checked={isi.privat === privat}
                className="sr-only"
                name="akses-toko"
                onChange={() => setIsi({ ...isi, privat })}
                type="radio"
              />
              {isi.privat === privat ? (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.18)]"
                  layoutId="akses-toko-pilihan"
                />
              ) : null}
              <Ikon
                aria-hidden="true"
                className="relative"
                size={16}
                weight="bold"
              />
              <span className="relative">{label}</span>
            </label>
          ))}
        </fieldset>
        <AnimatePresence initial={false}>
          {isi.privat ? (
            <motion.div
              animate={{ height: "auto", opacity: 1 }}
              className="-mx-1 overflow-hidden px-1"
              exit={{ height: 0, opacity: 0 }}
              initial={{ height: 0, opacity: 0 }}
            >
              <label
                className="block pt-3 pb-1.5 text-[13px] leading-5 font-medium"
                htmlFor="sandi-akses"
              >
                Kata sandi
              </label>
              <div className="mb-1 flex items-center rounded-xl border border-[#8a8a8a] bg-white focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[#101010]">
                <input
                  aria-describedby="sandi-akses-hitung"
                  autoComplete="off"
                  className="h-9 min-w-0 flex-1 bg-transparent px-3 text-[13px] leading-5 outline-none max-md:h-11 max-md:text-[16px]"
                  id="sandi-akses"
                  maxLength={SANDI_MAKSIMAL}
                  onChange={(e) => setIsi({ ...isi, sandi: e.target.value })}
                  required
                  spellCheck={false}
                  type="text"
                  value={isi.sandi}
                />
                <span
                  className="pr-3 text-[13px] leading-5 text-[#616161] tabular-nums"
                  id="sandi-akses-hitung"
                >
                  {isi.sandi.length}/{SANDI_MAKSIMAL}
                </span>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <button
          className={`mt-2.5 flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-[#1a1a1a] text-[13px] leading-5 font-semibold text-white transition-colors hover:bg-[#2e2e2e] disabled:cursor-not-allowed disabled:bg-[#dedede] disabled:text-[#6b6b6b] max-md:h-11 ${gerak} ${fokus}`}
          disabled={!bisa}
          type="submit"
        >
          Perbarui
        </button>
      </form>
    </MotionConfig>
  );
}
