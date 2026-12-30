"use client";

import { Plus } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { HALUS, JudulNaik } from "../../_pelanggan/gerak";
import { PetunjukEditor, useEtalase, type PropsBagian } from "./konteks";

/** Pertanyaan yang jawabannya terbuka saat ditekan. */
export function TanyaJawab({ bagian }: PropsBagian) {
  const { diEditor } = useEtalase();
  const id = useId();
  const [buka, setBuka] = useState<string | null>(null);
  const { bidang, batas, fokus } = gayaLatar[bagian.latar];
  const judulBagian = bagian.atur.judul?.trim();
  const tanya = bagian.blok.flatMap((blok) => {
    const pertanyaan = blok.atur.judul?.trim();
    const jawaban = blok.atur.teks?.trim();
    if (blok.sembunyi || !pertanyaan || !jawaban) return [];
    return [{ id: blok.id, pertanyaan, jawaban }];
  });

  if (tanya.length === 0) {
    return (
      <PetunjukEditor id={bagian.id}>
        Tambahkan satu pertanyaan beserta jawabannya supaya bagian ini tampil.
      </PetunjukEditor>
    );
  }

  return (
    <section
      className={`py-[clamp(2.5rem,6vw,6rem)] ${bidang} ${tepi}`}
      data-atur={bagian.id}
    >
      <div
        className={`grid grid-cols-[minmax(0,1fr)] gap-8 ${judulBagian ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16" : ""}`}
      >
        {judulBagian ? (
          <JudulNaik
            className={`${judul} text-[clamp(2.25rem,4.9vw,5.25rem)] leading-[0.95] break-words lg:sticky lg:top-24 lg:self-start`}
            teks={judulBagian}
          />
        ) : null}
        <ul className="m-0 min-w-0 list-none p-0">
          {tanya.map((t) => {
            // Di editor semua terbuka, karena klik di sana berarti memilih.
            const terbuka = diEditor || buka === t.id;
            return (
              <li
                className={`border-t-2 last:border-b-2 ${batas}`}
                data-atur={t.id}
                key={t.id}
              >
                <h3>
                  <button
                    aria-controls={`${id}-${t.id}`}
                    aria-expanded={terbuka}
                    className={`group flex min-h-16 w-full cursor-pointer items-center justify-between gap-5 rounded-md py-4 text-left text-[1.25rem] leading-snug font-semibold ${fokus}`}
                    onClick={() => setBuka(terbuka ? null : t.id)}
                    type="button"
                  >
                    <span className="min-w-0 break-words transition-[translate] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-x-1.5 motion-reduce:transition-none">
                      {t.pertanyaan}
                    </span>
                    <Plus
                      aria-hidden="true"
                      className={`shrink-0 transition-[rotate] duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${terbuka ? "rotate-45" : "group-hover:rotate-90"}`}
                      size={24}
                      weight="bold"
                    />
                  </button>
                </h3>
                <div id={`${id}-${t.id}`}>
                  <AnimatePresence initial={false}>
                    {terbuka ? (
                      <motion.div
                        animate={{ height: "auto", opacity: 1 }}
                        className="overflow-hidden"
                        exit={{ height: 0, opacity: 0 }}
                        initial={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: HALUS }}
                      >
                        <p className="max-w-[70ch] pb-6 text-[1.125rem] leading-relaxed break-words whitespace-pre-line">
                          {t.jawaban}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
