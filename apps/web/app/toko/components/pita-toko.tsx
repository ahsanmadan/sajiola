"use client";

import Link from "next/link";
import { Rangka, Tulang } from "@/components/ui/rangka";
import { fokus, judul, tepi } from "../../_pelanggan/gaya";
import { LogoToko } from "../../_pelanggan/kepala";
import { variabelWarna } from "../../_pelanggan/warna";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import {
  alamatToko,
  formatRupiah,
  layananTersedia,
  type Toko,
} from "./data-toko";
import { useToko } from "./pakai-toko";
import { Hidangan } from "./petak-menu";

const sebutan = { Langganan: "langganan", "Katering Acara": "acara" };

/** Satu toko di halaman daftar, memakai warna tokonya sendiri. */
export function PitaToko({ contoh }: { contoh: Toko }) {
  const { toko, halaman, terkunci, siap } = useToko(contoh);
  const { nama, logo } = halaman.kepala.atur;
  const kalimat = halaman.bagian
    .flatMap((b) => b.blok)
    .find((b) => b.jenis === "judul" && !b.sembunyi)?.atur.teks;
  const andalan = toko.katalog.find((m) => m.wakil) ?? toko.katalog[0];
  const layanan = layananTersedia(toko.katalog).map((l) => sebutan[l]);

  // Toko milik dashboard menunggu isi aslinya, supaya data contoh tidak berkedip.
  if (!siap && contoh.id === ID_USAHA) {
    return (
      <Rangka
        className={`flex min-h-64 flex-col justify-center bg-[#f4f6f4] py-8 md:min-h-[clamp(18rem,26vw,25rem)] ${tepi}`}
        label="Memuat toko"
      >
        <Tulang className="size-11 rounded-xl" />
        <Tulang className="mt-4 h-[clamp(1.875rem,4.6vw,5rem)] w-3/5 max-w-[40rem] rounded-xl" />
        <Tulang className="mt-4 h-5 w-64 max-w-full" />
        <Tulang className="mt-3 h-4 w-48" />
        <Tulang className="mt-5 h-12 w-32 !rounded-full" />
      </Rangka>
    );
  }

  // Toko privat hanya dibuka lewat alamatnya, jadi tidak ikut didaftar.
  if (terkunci) return null;

  return (
    <article
      className={`group relative flex min-h-64 items-center overflow-hidden bg-(--t-langganan) py-8 text-(--t-tinta) md:min-h-[clamp(18rem,26vw,25rem)] ${tepi}`}
      style={variabelWarna(halaman.tema.warna)}
    >
      <div className="relative z-1 w-[64%] md:w-[58%]">
        <div className="mb-4">
          <LogoToko logo={logo || null} nama={nama ?? ""} />
        </div>
        <h2
          className={`${judul} text-[clamp(1.875rem,4.6vw,5rem)] leading-[0.95] break-words`}
        >
          <Link
            className={`text-inherit no-underline after:absolute after:inset-0 after:z-2 ${fokus}`}
            href={alamatToko(toko.slug)}
          >
            {nama}
          </Link>
        </h2>
        <p className="mt-3 max-w-[40ch] text-[1.0625rem] leading-snug break-words md:text-[1.25rem]">
          {kalimat}
        </p>
        {andalan ? (
          <p className="mt-3 text-[0.9375rem] md:text-[1rem]">
            Melayani {layanan.join(" dan ")}, mulai{" "}
            {formatRupiah(
              Math.min(...toko.katalog.map((m) => m.hargaPerPorsi)),
            )}
          </p>
        ) : null}
        <span className="mt-5 inline-flex min-h-12 items-center rounded-full bg-(--t-tinta) px-6 font-semibold text-white transition-colors group-hover:bg-(--t-tinta-muda)">
          Buka toko
        </span>
      </div>
      {andalan ? (
        <div className="pointer-events-none absolute top-1/2 right-[-14%] w-[52%] max-w-80 -translate-y-1/2 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05] motion-reduce:transition-none md:right-[3vw] md:w-[clamp(17rem,32vw,32rem)] md:max-w-none">
          <Hidangan
            hias
            menu={andalan}
            sizes="(min-width: 768px) 32vw, 52vw"
          />
        </div>
      ) : null}
    </article>
  );
}
