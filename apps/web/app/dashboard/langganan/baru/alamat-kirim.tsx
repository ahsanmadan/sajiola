"use client";

import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { gayaJudulBagian } from "../../components/bagian-formulir";

/** Kotaknya sendiri yang menjadi isian. Baris tambahan muncul di kotak yang sama. */
export function AlamatKirim({
  alamat,
  patokan,
  pesanKurir,
  onAlamat,
  onPatokan,
  onPesanKurir,
  galat,
}: {
  alamat: string;
  patokan: string;
  pesanKurir: string;
  onAlamat: (v: string) => void;
  onPatokan: (v: string) => void;
  onPesanKurir: (v: string) => void;
  galat: ReactNode;
}) {
  const diam = useReducedMotion();
  const [dibuka, setDibuka] = useState<string[]>([]);
  const baris = [
    { id: "baru-patokan", label: "Patokan", contoh: "Pagar hijau, seberang masjid", nilai: patokan, ubah: onPatokan },
    { id: "baru-pesan-kurir", label: "Pesan kurir", contoh: "Titip di pos satpam", nilai: pesanKurir, ubah: onPesanKurir },
  ];
  const terbuka = (b: (typeof baris)[number]) => b.nilai !== "" || dibuka.includes(b.id);
  const tertutup = baris.filter((b) => !terbuka(b));

  return (
    <section>
      <h2 className={gayaJudulBagian}>
        <label htmlFor="baru-alamat">Alamat kirim</label>
      </h2>
      <div className="mt-2 overflow-hidden rounded-2xl border border-[#cfd5cf] bg-white transition-[border-color,box-shadow] duration-200 hover:border-[#a5ada6] focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgba(53,104,74,0.16)] has-aria-invalid:border-[#a33535] motion-reduce:transition-none">
        <textarea
          className="block field-sizing-content min-h-16 w-full resize-none border-0 bg-transparent px-4 pt-3 pb-2 text-sm leading-6 text-ink outline-none placeholder:text-[#6b756d] max-md:text-base"
          id="baru-alamat"
          onChange={(e) => onAlamat(e.target.value)}
          placeholder="Jalan, nomor rumah, kelurahan, kecamatan"
          rows={2}
          value={alamat}
        />
        {baris.filter(terbuka).map((b) => (
          <motion.div
            animate={{ height: "auto", opacity: 1 }}
            initial={diam || !dibuka.includes(b.id) ? false : { height: 0, opacity: 0 }}
            key={b.id}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mx-4 grid grid-cols-[96px_minmax(0,1fr)] items-center border-t border-[#e9ece9]">
              <label className="text-[13px] text-muted" htmlFor={b.id}>
                {b.label}
              </label>
              <input
                autoComplete="off"
                autoFocus={dibuka.includes(b.id)}
                className="h-11 min-w-0 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-[#6b756d] max-md:text-base"
                id={b.id}
                maxLength={200}
                onChange={(e) => b.ubah(e.target.value)}
                placeholder={b.contoh}
                value={b.nilai}
              />
            </div>
          </motion.div>
        ))}
        {tertutup.length ? (
          <div className="flex gap-1 px-2 pb-2">
            {tertutup.map((b) => (
              <button
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-[#4a554d] transition-[background-color,color,scale] hover:bg-[#eceeec] hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-md:h-10 motion-reduce:transition-none"
                key={b.id}
                onClick={() => setDibuka((lama) => [...lama, b.id])}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.8} />
                {b.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {galat}
    </section>
  );
}
