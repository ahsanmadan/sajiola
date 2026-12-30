import { GambarToko } from "../../_pelanggan/gambar";
import { gayaLatar, tepi } from "../../_pelanggan/gaya";
import { FotoLarut } from "../../_pelanggan/gerak";
import type { Latar } from "../../_pelanggan/halaman";
import { Hidangan } from "../components/petak-menu";
import { IsiBlok } from "./blok";
import { useEtalase, type PropsBagian } from "./konteks";

/** Foto utama, dengan foto khusus ponsel bila pemilik mengisinya. */
function Foto({ foto, ponsel }: { foto: string; ponsel: string }) {
  const umum = {
    alt: "",
    fetchPriority: "high",
    fill: true,
    loading: "eager",
    sizes: "100vw",
  } as const;
  return ponsel ? (
    <>
      {/* 1px: foto yang tersembunyi cukup mengunduh ukuran terkecil. */}
      <GambarToko
        {...umum}
        className="object-cover md:hidden"
        sizes="(min-width: 768px) 1px, 100vw"
        src={ponsel}
      />
      <GambarToko
        {...umum}
        className="object-cover max-md:hidden"
        sizes="(max-width: 767px) 1px, 100vw"
        src={foto}
      />
    </>
  ) : (
    <GambarToko {...umum} className="object-cover" src={foto} />
  );
}

const warnaTabir: Record<Latar, string> = {
  terang: "[--tabir:white]",
  warna: "[--tabir:var(--t-langganan)]",
  kedua: "[--tabir:var(--t-acara)]",
  gelap: "[--tabir:var(--t-tinta)]",
};
// Kepekatan 82% menjaga kontras tulisan di atas foto seterang atau segelap apa pun.
const tabirTulisan =
  "bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--tabir)_82%,transparent)_calc(100%-7rem),transparent)] md:bg-[linear-gradient(to_right,color-mix(in_srgb,var(--tabir)_82%,transparent)_calc(100%-9vw),transparent)]";

export function Spanduk({ bagian }: PropsBagian) {
  const { toko, tertimpa } = useEtalase();
  const { atur, latar, blok, id } = bagian;
  const { bidang } = gayaLatar[latar];
  const ponsel = atur.fotoPonsel ?? "";
  const foto = atur.foto || ponsel;
  // Selama pemilik belum mengunggah foto, hidangan andalannya yang tampil.
  const andalan = toko.katalog.find((m) => m.wakil) ?? toko.katalog[0];

  if (atur.susunan === "polos" || (!foto && !andalan)) {
    return (
      <section
        className={`pt-[clamp(1.25rem,3vw,2.5rem)] pb-[clamp(1.5rem,3.4vw,3rem)] ${bidang} ${tepi}`}
        data-atur={id}
      >
        <IsiBlok
          blok={blok}
          latar={latar}
          ukuranJudul="text-[clamp(2.5rem,6.1vw,6.75rem)]"
        />
      </section>
    );
  }

  if (atur.susunan === "layar") {
    const naik = tertimpa === id;
    return (
      <section
        className={`relative flex min-h-[min(92svh,46rem)] overflow-clip md:min-h-[clamp(30rem,min(86svh,92vw),58rem)] ${bidang} ${warnaTabir[latar]} ${naik ? "-mt-18" : ""}`}
        data-atur={id}
      >
        {foto ? (
          <FotoLarut pembuka>
            <Foto foto={foto} ponsel={ponsel} />
          </FotoLarut>
        ) : andalan ? (
          <div className="absolute w-[min(78vw,24rem)] max-md:bottom-6 max-md:left-1/2 max-md:-translate-x-1/2 md:top-1/2 md:right-[5vw] md:w-[min(42vw,74svh)] md:-translate-y-1/2">
            <Hidangan
              hias
              menu={andalan}
              sizes="(min-width: 768px) 42vw, 78vw"
              utama
            />
          </div>
        ) : null}
        {foto && naik ? (
          <div
            className="absolute inset-x-0 top-0 h-32 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--tabir)_82%,transparent)_4.5rem,transparent)] max-md:hidden"
          />
        ) : null}
        {/* Tabir menempel pada tulisannya, jadi selalu seluas tulisan itu. */}
        <div
          className={`relative w-full self-start pt-24 pb-28 md:flex md:w-fit md:max-w-[62%] md:flex-col md:justify-end md:self-stretch md:pr-[9vw]! md:pb-[clamp(2.5rem,5vw,5rem)] ${foto ? tabirTulisan : ""} ${tepi}`}
        >
          <IsiBlok
            blok={blok}
            latar={latar}
            ukuranJudul="text-[clamp(2.25rem,11.5vw,4rem)] md:text-[clamp(3.25rem,6vw,7rem)]"
          />
        </div>
      </section>
    );
  }

  if (atur.susunan === "belah") {
    return (
      <section
        className={`grid md:min-h-[clamp(26rem,min(46vw,76vh),44rem)] md:grid-cols-2 ${bidang}`}
        data-atur={id}
      >
        <div
          className={`flex flex-col justify-center py-[clamp(1.75rem,4vw,4rem)] ${tepi}`}
        >
          <IsiBlok
            blok={blok}
            latar={latar}
            ukuranJudul="text-[clamp(2.25rem,4.9vw,5.25rem)]"
          />
        </div>
        <div
          className={`relative min-h-72 overflow-hidden max-md:order-first sm:min-h-96 ${foto ? "" : latar === "kedua" ? "bg-(--t-langganan)" : "bg-(--t-acara)"}`}
        >
          {foto ? (
            <Foto foto={foto} ponsel={ponsel} />
          ) : andalan ? (
            <div className="absolute top-1/2 left-1/2 w-[min(82%,38rem)] -translate-1/2 max-md:w-72">
              <Hidangan
                hias
                menu={andalan}
                sizes="(min-width: 768px) 40vw, 288px"
                utama
              />
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  // Foto penuh: tulisannya di bidang polos agar selalu terbaca.
  return (
    <section
      className="relative flex flex-col bg-(--t-langganan) md:min-h-[clamp(26rem,min(48vw,76vh),44rem)] md:justify-end"
      data-atur={id}
    >
      <div className="relative h-60 overflow-hidden sm:h-80 md:absolute md:inset-0 md:h-auto">
        {foto ? (
          <Foto foto={foto} ponsel={ponsel} />
        ) : andalan ? (
          <div className="absolute top-1/2 right-[4vw] w-60 -translate-y-1/2 max-md:left-1/2 max-md:-translate-x-1/2 md:w-[min(40vw,36rem)]">
            <Hidangan
              hias
              menu={andalan}
              sizes="(min-width: 768px) 40vw, 240px"
              utama
            />
          </div>
        ) : null}
      </div>
      <div
        className={`relative py-[clamp(1.75rem,3.4vw,3.25rem)] md:w-[min(56%,52rem)] ${bidang} ${tepi}`}
      >
        <IsiBlok
          blok={blok}
          latar={latar}
          ukuranJudul="text-[clamp(2.25rem,4.6vw,4.75rem)]"
        />
      </div>
    </section>
  );
}
