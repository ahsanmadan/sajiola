"use client";

import Image from "next/image";
import { useState } from "react";
import { bukaToko, SANDI_MAKSIMAL } from "../../_pelanggan/akses-toko";
import { isian, judul, tepi, tombolGelap } from "../../_pelanggan/gaya";
import type { Halaman } from "../../_pelanggan/halaman";
import { LogoToko } from "../../_pelanggan/kepala";
import { Tema } from "../../_pelanggan/tema";

/** Yang dilihat pelanggan saat pemilik menutup tokonya dengan kata sandi. */
export function TokoTerkunci({
  idToko,
  halaman,
  pesan,
  onBuka,
}: {
  idToko: string;
  halaman: Halaman;
  /** Dari pemilik untuk pengunjung. Kosong berarti memakai kalimat bawaan. */
  pesan: string;
  onBuka: () => void;
}) {
  const [sandi, setSandi] = useState("");
  const [salah, setSalah] = useState(false);
  const { tema, kepala } = halaman;
  const nama = kepala.atur.nama?.trim() || "Toko tanpa nama";

  return (
    <div
      className={`grid min-h-dvh place-items-center bg-white py-12 text-(--t-tinta) ${tepi}`}
      data-gerak=""
    >
      <Tema gerak={tema.gerak} huruf={tema.huruf} warna={tema.warna} />
      <main className="w-full max-w-md text-center" id="isi">
        <Image
          alt=""
          className="mx-auto mb-6 size-44 object-contain"
          height={352}
          src="/assets/toko-online/toko-privat.webp"
          width={352}
        />
        <div className="flex justify-center">
          <LogoToko logo={kepala.atur.logo || null} nama={nama} />
        </div>
        <p className="mt-4 text-[1.125rem] font-semibold break-words">{nama}</p>
        <h1
          className={`${judul} mt-3 text-[clamp(2.25rem,6vw,3.5rem)] leading-[0.95]`}
        >
          Segera dibuka
        </h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed break-words whitespace-pre-line">
          {pesan ||
            "Toko ini masih disiapkan. Punya kata sandi dari pemiliknya? Masukkan di sini."}
        </p>
        <form
          className="mt-7 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            if (bukaToko(idToko, sandi)) onBuka();
            else setSalah(true);
          }}
        >
          <label className="mb-2 block font-semibold" htmlFor="sandi-toko">
            Kata sandi
          </label>
          <div className="flex gap-2 max-sm:flex-col">
            <input
              aria-describedby={salah ? "sandi-salah" : undefined}
              aria-invalid={salah}
              autoComplete="off"
              className={isian}
              id="sandi-toko"
              maxLength={SANDI_MAKSIMAL}
              onChange={(e) => {
                setSandi(e.target.value);
                setSalah(false);
              }}
              required
              type="password"
              value={sandi}
            />
            <button className={`${tombolGelap} shrink-0`} type="submit">
              Buka toko
            </button>
          </div>
          <p
            className="mt-2 min-h-6 text-[0.9375rem] font-medium text-[#b3261e]"
            id="sandi-salah"
            role="alert"
          >
            {salah ? "Kata sandi salah. Coba lagi." : ""}
          </p>
        </form>
      </main>
    </div>
  );
}
