"use client";

import { Add01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { gayaJudulRel } from "../../components/bagian-formulir";

const saran = ["Udang", "Kacang", "Telur", "Susu", "Pedas"];
const kecil = (s: string) => s.toLocaleLowerCase("id-ID");
const pecah = (teks: string) =>
  teks
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/** Disimpan sebagai satu teks berkoma, sama dengan catatan yang dibaca dapur. */
export function Pantangan({ nilai, onUbah }: { nilai: string; onUbah: (nilai: string) => void }) {
  const diam = useReducedMotion();
  const [teks, setTeks] = useState("");
  const isian = useRef<HTMLInputElement>(null);
  const label = pecah(nilai);
  const ada = (s: string) => label.some((l) => kecil(l) === kecil(s));

  function tambah(masuk: string) {
    const baru = pecah(masuk).filter((s) => !ada(s));
    if (baru.length) onUbah([...label, ...baru].join(", "));
    setTeks("");
  }
  function hapus(satu: string) {
    onUbah(label.filter((l) => l !== satu).join(", "));
    isian.current?.focus();
  }

  return (
    <section>
      <h2 className={gayaJudulRel}>
        <label htmlFor="baru-pantangan">Pantangan</label>
      </h2>
      <p className="mt-0.5 text-xs leading-4 text-muted" id="baru-pantangan-ket">
        Alergi, pantangan, atau pesan untuk dapur
      </p>
      <motion.div
        className="mt-2 flex min-h-11 cursor-text flex-wrap items-center gap-1.5 border border-[#cfd5cf] bg-white p-1.5 transition-[border-color,box-shadow] duration-200 hover:border-[#a5ada6] focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgba(53,104,74,0.16)] motion-reduce:transition-none"
        layout={!diam}
        onClick={(e) => {
          if (e.target === e.currentTarget) isian.current?.focus();
        }}
        style={{ borderRadius: 14 }}
        transition={{ duration: 0.2 }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {label.map((l) => (
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex h-7.5 max-w-full items-center rounded-[10px] bg-accent-soft pr-0.5 pl-2.5 text-[13px] font-medium text-accent-strong max-md:h-9"
              exit={{ opacity: 0, scale: 0.7 }}
              initial={diam ? false : { opacity: 0, scale: 0.6 }}
              key={kecil(l)}
              layout={diam ? false : "position"}
              transition={{ type: "spring", stiffness: 520, damping: 30 }}
            >
              <span className="truncate">{l}</span>
              <button
                aria-label={`Hapus ${l}`}
                className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-[#c5d9c9] focus-visible:outline-2 focus-visible:outline-accent max-md:size-8"
                onClick={() => hapus(l)}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={13} strokeWidth={2} />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          aria-describedby="baru-pantangan-ket"
          autoComplete="off"
          className="h-7.5 min-w-24 flex-1 border-0 bg-transparent px-1.5 text-sm text-ink outline-none placeholder:text-[#6b756d] max-md:h-9 max-md:text-base"
          enterKeyHint="done"
          id="baru-pantangan"
          maxLength={80}
          onBlur={() => tambah(teks)}
          onChange={(e) => (e.target.value.includes(",") ? tambah(e.target.value) : setTeks(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              tambah(teks);
            }
            if (e.key === "Backspace" && !teks && label.length) hapus(label.at(-1)!);
          }}
          placeholder={label.length ? "" : "Ketik, lalu Enter"}
          ref={isian}
          value={teks}
        />
      </motion.div>
      <div className="mt-1.5 -ml-1.5 flex flex-wrap">
        {saran
          .filter((s) => !ada(s))
          .map((s) => (
            <button
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2 text-[13px] text-[#4a554d] transition-[background-color,color,scale] hover:bg-[#eceeec] hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-md:h-10 motion-reduce:transition-none"
              key={s}
              onClick={() => tambah(s)}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={13} strokeWidth={1.8} />
              {s}
            </button>
          ))}
      </div>
    </section>
  );
}
