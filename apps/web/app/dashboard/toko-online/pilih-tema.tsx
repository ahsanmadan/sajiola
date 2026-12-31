"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PilihanJajar } from "@/app/(editor)/dashboard/toko-online/atur/potongan";
import {
  Bingkai,
  type JenisLayar,
} from "@/app/(editor)/dashboard/toko-online/atur/bingkai";
import type { Halaman } from "@/app/_pelanggan/halaman";
import { gantiTema, temaAwal } from "@/app/_pelanggan/tema-awal";
import { PanelSamping } from "../components/panel-samping";
import { alamatEditor, fokus, gerak, pilAbu } from "./gaya";

type Tema = (typeof temaAwal)[number];
const diam = () => {};
const pasang = (id: string) => `${alamatEditor}?tema=${id}`;

export function PilihTema({
  alamat,
  halaman,
}: {
  alamat: string;
  /** Isi toko sekarang, supaya pratinjau tema memakai nama dan logo pemilik. */
  halaman: Halaman;
}) {
  const [dibuka, setDibuka] = useState<{ tema: Tema; halaman: Halaman } | null>(
    null,
  );
  const [buka, setBuka] = useState(false);
  const [layar, setLayar] = useState<JenisLayar>("desktop");

  return (
    <section aria-labelledby="pilih-tema" className="mt-8">
      <h2
        className="text-[16px] leading-6 font-semibold text-[#101010]"
        id="pilih-tema"
      >
        Pilih tema
      </h2>
      <p className="text-[13px] leading-5 text-[#4a4a4a]">
        Nama, logo, dan kalimat pembuka toko tetap. Pelanggan baru melihatnya
        setelah Anda menerbitkan.
      </p>
      <ul className="mt-4 grid list-none grid-cols-1 gap-x-4 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {temaAwal.map((tema) => (
          <li key={tema.id}>
            <button
              aria-label={`Pratinjau tema ${tema.nama}`}
              className={`group/tema relative block aspect-square w-full cursor-pointer overflow-hidden rounded-[20px] bg-[#f2f2f2] p-0 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.1)] transition-shadow hover:shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_10px_24px_rgba(0,0,0,0.18)] ${gerak} ${fokus}`}
              onClick={() => {
                setDibuka({ tema, halaman: gantiTema(halaman, tema.id) });
                setBuka(true);
              }}
              type="button"
            >
              <Image
                alt=""
                className={`size-full object-cover object-top transition-[filter,transform] group-hover/tema:scale-[1.02] group-hover/tema:blur-[3px] group-focus-visible/tema:scale-[1.02] group-focus-visible/tema:blur-[3px] ${gerak} motion-reduce:transform-none`}
                height={640}
                sizes="(min-width: 1024px) 312px, (min-width: 640px) 50vw, 100vw"
                src={`/assets/toko/tema/${tema.id}.webp`}
                width={640}
              />
              <span
                aria-hidden="true"
                className={`absolute inset-0 grid place-items-center bg-black/35 opacity-0 transition-opacity group-hover/tema:opacity-100 group-focus-visible/tema:opacity-100 ${gerak}`}
              >
                <span
                  className={`translate-y-1 rounded-full bg-black/55 px-3.5 py-1.5 text-[13px] leading-5 font-semibold text-white transition-transform group-hover/tema:translate-y-0 group-focus-visible/tema:translate-y-0 ${gerak} motion-reduce:transform-none`}
                >
                  Pratinjau
                </span>
              </span>
            </button>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[13px] leading-5 font-semibold text-[#101010]">
                  {tema.nama}
                </h3>
                <p className="text-[13px] leading-5 text-[#4a4a4a]">
                  {tema.isi}
                </p>
              </div>
              <Link
                aria-label={`Pasang tema ${tema.nama}`}
                className={pilAbu}
                href={pasang(tema.id)}
              >
                Pasang
              </Link>
            </div>
          </li>
        ))}
        <li className="flex aspect-square flex-col items-start justify-center gap-3 rounded-[20px] p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)] max-sm:aspect-auto">
          <div>
            <h3 className="text-[16px] leading-6 font-semibold text-[#101010]">
              Punya gaya sendiri?
            </h3>
            <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
              Susun bagian, warna, huruf, dan foto toko satu per satu.
            </p>
          </div>
          <Link className={pilAbu} href={alamatEditor}>
            Buka editor
          </Link>
        </li>
      </ul>

      <PanelSamping
        buka={buka}
        footer={
          dibuka ? (
            <Link
              className={`inline-flex h-9 items-center rounded-full bg-[#1a1a1a] px-4 text-[13px] leading-5 font-semibold text-white no-underline transition-colors hover:bg-[#2e2e2e] max-md:h-11 max-md:w-full max-md:justify-center ${fokus}`}
              href={pasang(dibuka.tema.id)}
            >
              Pasang tema ini
            </Link>
          ) : null
        }
        judul={dibuka?.tema.nama ?? "Pratinjau tema"}
        lebar
        onTutup={() => setBuka(false)}
      >
        {dibuka ? (
          <div className="flex h-full min-h-80 flex-col">
            <div className="mb-3 max-w-60 max-md:hidden">
              <PilihanJajar
                label="Ukuran layar"
                nama="layar-tema"
                nilai={layar}
                onUbah={(nilai) =>
                  setLayar(nilai === "ponsel" ? "ponsel" : "desktop")
                }
                opsi={[
                  { nilai: "desktop", label: "Desktop" },
                  { nilai: "ponsel", label: "Ponsel" },
                ]}
              />
            </div>
            <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-[#e3e3e3] bg-[#ebebeb]">
              <Bingkai
                alamat={alamat}
                halaman={dibuka.halaman}
                key={dibuka.tema.id}
                layar={layar}
                lihatSaja
                onAksi={diam}
                onPilih={diam}
                pilihan={null}
              />
            </div>
          </div>
        ) : null}
      </PanelSamping>
    </section>
  );
}
