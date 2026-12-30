import { gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import { PetunjukEditor, type PropsBagian } from "./konteks";

/** Urutan memesan: langkah berjajar mendatar, nomornya mengikuti urutan tampil. */
export function CaraPesan({ bagian }: PropsBagian) {
  const { bidang, batas } = gayaLatar[bagian.latar];
  const judulBagian = bagian.atur.judul?.trim();
  const langkah = bagian.blok.flatMap((blok) => {
    const judulLangkah = blok.atur.judul?.trim();
    if (blok.sembunyi || !judulLangkah) return [];
    return [{ id: blok.id, judul: judulLangkah, teks: blok.atur.teks?.trim() }];
  });

  if (langkah.length === 0) {
    return (
      <PetunjukEditor id={bagian.id}>
        Tambahkan dua sampai lima langkah, masing-masing dengan judul, supaya
        urutan memesan tampil.
      </PetunjukEditor>
    );
  }

  // Empat langkah atau lebih terlalu sempit di tablet, jadi mendatarnya mulai lg.
  const mendatar =
    langkah.length > 3
      ? "lg:grid-flow-col lg:auto-cols-fr"
      : "md:grid-flow-col md:auto-cols-fr";

  return (
    <section
      className={`py-[clamp(2.5rem,6vw,6rem)] ${bidang} ${tepi}`}
      data-atur={bagian.id}
    >
      {judulBagian ? (
        <JudulNaik
          className={`${judul} mb-10 text-[clamp(1.875rem,4vw,4rem)] leading-[1.05] break-words`}
          teks={judulBagian}
        />
      ) : null}
      <ol className={`grid list-none gap-10 ${mendatar}`}>
        {langkah.map((l, n) => (
          <li
            className={`min-w-0 border-t-4 pt-6 ${batas}`}
            data-atur={l.id}
            key={l.id}
          >
            <span
              aria-hidden="true"
              className={`block ${judul} text-[clamp(2.5rem,5vw,5rem)] leading-none`}
            >
              {n + 1}
            </span>
            <h3
              className={`${judul} mt-4 text-[1.5rem] leading-[1.05] break-words`}
            >
              {l.judul}
            </h3>
            {l.teks ? (
              <p className="mt-3 max-w-[56ch] text-[1.125rem] leading-relaxed break-words whitespace-pre-line">
                {l.teks}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
