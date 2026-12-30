import { gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import { PetunjukEditor, type PropsBagian } from "./konteks";

/** Alasan memilih dapur: judul besar di kiri, poin di kanan. */
export function Keunggulan({ bagian }: PropsBagian) {
  const { bidang, batas } = gayaLatar[bagian.latar];
  const judulBagian = bagian.atur.judul?.trim();
  const poin = bagian.blok.flatMap((blok) => {
    const judulPoin = blok.atur.judul?.trim();
    if (blok.sembunyi || !judulPoin) return [];
    return [{ id: blok.id, judul: judulPoin, teks: blok.atur.teks?.trim() }];
  });

  if (poin.length === 0) {
    return (
      <PetunjukEditor id={bagian.id}>
        Tambahkan dua sampai empat poin, masing-masing dengan judul, supaya
        bagian ini tampil.
      </PetunjukEditor>
    );
  }

  return (
    <section
      className={`py-[clamp(2.5rem,6vw,6rem)] ${bidang} ${tepi}`}
      data-atur={bagian.id}
    >
      {/* Tanpa judul, poin mengisi lebar penuh supaya kolom kiri tidak kosong. */}
      <div
        className={`grid grid-cols-[minmax(0,1fr)] gap-10 ${judulBagian ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16" : ""}`}
      >
        {judulBagian ? (
          <JudulNaik
            className={`${judul} text-[clamp(2.25rem,4.9vw,5.25rem)] leading-[0.95] break-words`}
            teks={judulBagian}
          />
        ) : null}
        <ul className="min-w-0 list-none">
          {poin.map((p) => (
            <li
              className={`grid grid-cols-[minmax(0,1fr)] gap-3 border-t-2 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:gap-8 ${batas}`}
              data-atur={p.id}
              key={p.id}
            >
              <h3
                className={`${judul} text-[1.5rem] leading-[1.05] break-words`}
              >
                {p.judul}
              </h3>
              {p.teks ? (
                <p className="text-[1.125rem] leading-relaxed break-words whitespace-pre-line">
                  {p.teks}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
