import { ArrowRight } from "@phosphor-icons/react";
import { fokusTerang, gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import type { MenuKatalog } from "../components/data-toko";
import { FotoMenu, Hidangan } from "../components/petak-menu";
import { PetunjukEditor, useEtalase, type PropsBagian } from "./konteks";

interface Kategori {
  nama: string;
  pertama: MenuKatalog;
  jumlah: number;
}

/** Kategori yang tidak kosong, urut sesuai kemunculan pertamanya di katalog. */
export function kategoriDari(katalog: MenuKatalog[]): Kategori[] {
  const hasil = new Map<string, Kategori>();
  for (const menu of katalog) {
    if (!menu.kategori.trim()) continue;
    const ada = hasil.get(menu.kategori);
    if (ada) {
      ada.jumlah += 1;
    } else {
      hasil.set(menu.kategori, { nama: menu.kategori, pertama: menu, jumlah: 1 });
    }
  }
  return Array.from(hasil.values());
}

/** Lebar satu kategori, supaya baris terakhir di layar lg tidak berlubang. */
function lebarKategori(n: number, i: number): string {
  // Empat kategori memakai dua kolom, jadi barisnya selalu penuh.
  if (n < 3 || n === 4) return "";
  const sisa = n % 3;
  if (i === n - 2 && sisa === 2) return "lg:col-span-2";
  if (i !== n - 1) return "";
  if (n % 2 === 1) {
    return sisa === 1
      ? "sm:col-span-2 lg:col-span-3"
      : "sm:col-span-2 lg:col-span-1";
  }
  return sisa === 1 ? "lg:col-span-3" : "";
}

/**
 * Membagi ke baris yang jumlahnya hampir sama. Tiap baris mengisi lebarnya
 * sendiri, jadi tidak ada petak kosong berapa pun jumlah kategorinya.
 */
function perBaris<T>(isi: T[], maks: number): T[][] {
  const baris = Math.ceil(isi.length / maks);
  return Array.from({ length: baris }, (_, n) =>
    isi.slice(
      Math.round((n * isi.length) / baris),
      Math.round(((n + 1) * isi.length) / baris),
    ),
  );
}

function KartuKategori({
  kat,
  penuh,
  aktif,
  onPilih,
}: {
  kat: Kategori;
  /** Selebar layar di ponsel, untuk kategori ganjil. */
  penuh: boolean;
  aktif: boolean;
  onPilih: () => void;
}) {
  return (
    <li
      className={`group relative min-w-0 overflow-clip bg-(--t-langganan) transition-[flex-grow] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] max-md:aspect-[4/5] md:h-[clamp(22rem,36vw,36rem)] md:w-0 md:grow md:focus-within:grow-[1.9] md:hover:grow-[1.9] ${penuh ? "max-md:col-span-2 max-md:aspect-[8/5]!" : ""}`}
    >
      <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05]">
        <FotoMenu menu={kat.pertama} sizes="(min-width: 768px) 40vw, 100vw" />
      </div>
      <button
        aria-pressed={aktif}
        className={`absolute inset-0 flex cursor-pointer items-end justify-between gap-3 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--t-tinta)_94%,transparent),color-mix(in_srgb,var(--t-tinta)_78%,transparent)_5.5rem,transparent_10.5rem)] p-[clamp(0.875rem,1.6vw,1.75rem)] text-left text-white focus-visible:-outline-offset-6 ${fokusTerang}`}
        onClick={onPilih}
        type="button"
      >
        <span className="min-w-0">
          <span
            className={`${judul} block text-[clamp(1.125rem,1.9vw,2rem)] leading-[1.05] break-words ${aktif ? "underline decoration-4 underline-offset-6" : ""}`}
          >
            {kat.nama}
          </span>
          <span className="mt-1 block text-[0.9375rem]">{kat.jumlah} menu</span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-(--t-tinta) transition-[translate,opacity] duration-400 max-md:hidden pointer-fine:not-group-hover:not-group-focus-within:-translate-x-3 pointer-fine:not-group-hover:not-group-focus-within:opacity-0">
          <ArrowRight aria-hidden="true" size={18} weight="bold" />
        </span>
      </button>
    </li>
  );
}

/** Pintasan ke tiap kategori menu, memakai saringan yang sama dengan Menu. */
export function KategoriMenu({ bagian }: PropsBagian) {
  const { toko, saringan, saring } = useEtalase();
  const { atur, latar, id } = bagian;
  const { bidang, batas, fokus } = gayaLatar[latar];
  const daftar = kategoriDari(toko.katalog);

  if (daftar.length < 2) {
    return (
      <PetunjukEditor id={id}>
        Kategori tampil setelah menu Aktif terbagi ke paling sedikit dua kategori.
      </PetunjukEditor>
    );
  }

  const judulTampil = atur.judul?.trim() ?? "";

  if (atur.gaya !== "baris") {
    return (
      <section className={bidang} data-atur={id}>
        {judulTampil ? (
          <JudulNaik
            className={`${judul} pt-[clamp(2.5rem,5vw,5rem)] pb-[clamp(1.5rem,2.6vw,2.5rem)] text-[clamp(1.875rem,4vw,4rem)] leading-none break-words ${tepi}`}
            teks={judulTampil}
          />
        ) : null}
        <div className="grid gap-0.5">
          {perBaris(daftar, 5).map((baris) => (
            <ul
              className="m-0 grid list-none grid-cols-2 gap-0.5 p-0 md:flex"
              key={baris[0]!.nama}
            >
              {baris.map((kat, n) => (
                <KartuKategori
                  aktif={saringan.kategori === kat.nama}
                  kat={kat}
                  key={kat.nama}
                  onPilih={() => saring({ kategori: kat.nama, layanan: null }, true)}
                  penuh={n === 0 && baris.length % 2 === 1}
                />
              ))}
            </ul>
          ))}
        </div>
      </section>
    );
  }

  const kisi =
    daftar.length >= 3 && daftar.length !== 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2";

  return (
    <section
      className={`${bidang} ${tepi} py-[clamp(2.5rem,5vw,5rem)]`}
      data-atur={id}
    >
      {judulTampil ? (
        <h2
          className={`${judul} text-[clamp(1.875rem,3.4vw,3.25rem)] leading-none break-words`}
        >
          {judulTampil}
        </h2>
      ) : null}
      <ul
        className={`grid ${kisi} gap-x-[clamp(1.5rem,3vw,3rem)] ${judulTampil ? "mt-8" : ""}`}
      >
        {daftar.map((kat, i) => {
          const aktif = saringan.kategori === kat.nama;
          return (
            <li className={`min-w-0 ${lebarKategori(daftar.length, i)}`} key={kat.nama}>
              <button
                aria-pressed={aktif}
                className={`flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-[clamp(1rem,2vw,1.75rem)] border-b-2 py-[clamp(1.25rem,2.4vw,2rem)] text-left ${batas} ${fokus}`}
                onClick={() => saring({ kategori: kat.nama, layanan: null }, true)}
                type="button"
              >
                <span className="block w-[clamp(4rem,7vw,6rem)] shrink-0">
                  <Hidangan
                    hias
                    menu={kat.pertama}
                    sizes="96px"
                    tanpaPendamping
                  />
                </span>
                <span className="block min-w-0 flex-1">
                  <span
                    className={`${judul} block text-[clamp(1.25rem,2.3vw,2.25rem)] leading-[1.05] break-words ${aktif ? "underline decoration-4 underline-offset-6" : ""}`}
                  >
                    {kat.nama}
                  </span>
                  <span className="mt-1.5 block text-[0.9375rem] leading-snug">
                    {kat.jumlah} menu
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
