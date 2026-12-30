import { gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import { PetunjukEditor, type PropsBagian } from "./konteks";

/** Teks panjang: judul menempel di kiri, paragraf di kanan. */
export function Tulisan({ bagian }: PropsBagian) {
  const { bidang } = gayaLatar[bagian.latar];
  const judulBagian = bagian.atur.judul?.trim();
  const paragraf = bagian.blok.flatMap((blok) => {
    const teks = blok.atur.teks?.trim();
    if (blok.sembunyi || !teks) return [];
    return [{ id: blok.id, judul: blok.atur.judul?.trim(), teks }];
  });

  if (paragraf.length === 0) {
    return (
      <PetunjukEditor id={bagian.id}>
        Tambahkan satu paragraf supaya tulisan ini tampil.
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
        <div className="grid min-w-0 gap-8">
          {paragraf.map((p) => (
            <div data-atur={p.id} key={p.id}>
              {p.judul ? (
                <h3
                  className={`${judul} mb-3 text-[1.5rem] leading-[1.1] break-words`}
                >
                  {p.judul}
                </h3>
              ) : null}
              <p
                className={`text-[1.125rem] leading-relaxed break-words whitespace-pre-line ${judulBagian ? "max-w-[70ch]" : "max-w-[84ch]"}`}
              >
                {p.teks}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
