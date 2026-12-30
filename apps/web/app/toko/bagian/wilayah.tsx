import { gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import { PetunjukEditor, useEtalase, type PropsBagian } from "./konteks";

/** Wilayah antar: nama wilayah layanan dari Pengaturan, ditulis besar. */
export function WilayahAntar({ bagian }: PropsBagian) {
  const { toko } = useEtalase();
  const { bidang } = gayaLatar[bagian.latar];
  const wilayah = toko.wilayah.trim();

  if (!wilayah) {
    return (
      <PetunjukEditor id={bagian.id}>
        Isi Wilayah layanan di Pengaturan dashboard supaya bagian ini tampil.
      </PetunjukEditor>
    );
  }

  const judulBagian = bagian.atur.judul?.trim();
  const teks = bagian.atur.teks?.trim();

  return (
    <section
      className={`py-[clamp(2.5rem,6vw,6rem)] ${bidang} ${tepi}`}
      data-atur={bagian.id}
    >
      {judulBagian ? (
        <h2
          className={`${judul} text-[clamp(1.25rem,2vw,1.875rem)] leading-[1.05] break-words`}
        >
          {judulBagian}
        </h2>
      ) : null}
      <JudulNaik
        as="p"
        className={`${judul} mt-4 text-[clamp(2.5rem,7vw,8rem)] leading-[0.95] break-words`}
        teks={wilayah}
      />
      {teks ? (
        <p className="mt-6 max-w-[60ch] text-[1.125rem] leading-relaxed break-words">
          {teks}
        </p>
      ) : null}
    </section>
  );
}
