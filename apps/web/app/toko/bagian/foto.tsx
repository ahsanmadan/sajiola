import { GambarToko } from "../../_pelanggan/gambar";
import { gayaLatar, tepi } from "../../_pelanggan/gaya";
import { FotoLarut } from "../../_pelanggan/gerak";
import { IsiBlok } from "./blok";
import { PetunjukEditor, useEtalase, type PropsBagian } from "./konteks";

/** Teks dan foto: foto menempel ke tepi layar, tulisannya di sisinya. */
export function TeksFoto({ bagian }: PropsBagian) {
  const { diEditor } = useEtalase();
  const { atur, latar, blok, id } = bagian;
  const { bidang } = gayaLatar[latar];
  const foto = atur.foto ?? "";
  const kanan = atur.sisi === "kanan";
  const adaTulisan = blok.some((b) => !b.sembunyi && !!b.atur.teks?.trim());

  if (!foto && !adaTulisan) {
    return (
      <PetunjukEditor id={id}>
        Isi foto, judul, atau teks untuk bagian ini.
      </PetunjukEditor>
    );
  }

  if (!foto) {
    return (
      <section
        className={`${bidang} ${tepi} py-[clamp(2.5rem,5vw,5rem)]`}
        data-atur={id}
      >
        <IsiBlok
          blok={blok}
          latar={latar}
          ukuranJudul="text-[clamp(2.25rem,4.9vw,5.25rem)]"
        />
        {diEditor ? (
          <div className="mt-6 rounded-2xl border-2 border-dashed border-(--t-garis) bg-white px-6 py-4 text-center text-(--t-tinta)">
            Unggah foto untuk bagian ini.
          </div>
        ) : null}
      </section>
    );
  }

  // Foto tanpa tulisan mengisi seluruh lebar, bukan menyisakan kolom kosong.
  if (!adaTulisan) {
    return (
      <section
        className={`relative h-[clamp(16rem,42vw,42rem)] overflow-hidden ${bidang}`}
        data-atur={id}
      >
        <FotoLarut>
          <GambarToko
            alt=""
            className="object-cover"
            fill
            sizes="100vw"
            src={foto}
          />
        </FotoLarut>
      </section>
    );
  }

  const gambar = (
    <div className="relative h-64 min-w-0 overflow-hidden max-md:order-first sm:h-96 md:h-auto">
      <FotoLarut>
        <GambarToko
          alt=""
          className="object-cover"
          fill
          sizes="(min-width: 768px) 58vw, 100vw"
          src={foto}
        />
      </FotoLarut>
    </div>
  );

  const tulisan = (
    <div
      className={`flex min-w-0 flex-col justify-center py-[clamp(1.75rem,4vw,4rem)] ${tepi}`}
    >
      <IsiBlok
        blok={blok}
        latar={latar}
        ukuranJudul="text-[clamp(1.875rem,3.8vw,4rem)]"
      />
    </div>
  );

  const [pertama, kedua] = kanan ? [tulisan, gambar] : [gambar, tulisan];

  return (
    <section
      className={`grid grid-cols-1 md:min-h-[clamp(24rem,42vw,42rem)] ${kanan ? "md:grid-cols-[5fr_7fr]" : "md:grid-cols-[7fr_5fr]"} ${bidang}`}
      data-atur={id}
    >
      {pertama}
      {kedua}
    </section>
  );
}
