import Image from "next/image";
import Link from "next/link";
import { GambarToko } from "./gambar";
import { fokus, gayaLatar, judul, tepi } from "./gaya";
import type { Latar } from "./halaman";

export interface MerekToko {
  nama: string;
  logo: string | null;
  /** Alamat halaman toko. */
  alamat: string;
}

/** Logo toko, atau inisial namanya bila logo belum diunggah. */
export function LogoToko({
  nama,
  logo,
  diGelap,
}: Pick<MerekToko, "nama" | "logo"> & { diGelap?: boolean }) {
  return logo ? (
    <GambarToko
      alt=""
      className="h-10 w-auto max-w-24 shrink-0 object-contain"
      height={80}
      loading="eager"
      src={logo}
      width={80}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`${judul} grid size-10 shrink-0 place-items-center rounded-xl text-[1.375rem] leading-none ${diGelap ? "bg-white text-(--t-tinta)" : "bg-(--t-tinta) text-white"}`}
    >
      {nama.trim().charAt(0).toLocaleUpperCase("id-ID")}
    </span>
  );
}

/** Kepala milik toko bila `toko` diisi, selain itu kepala Sajiola. */
export function Kepala({
  toko,
  aktif,
  latar = "terang",
  tengah = false,
  idAtur,
}: {
  toko?: MerekToko;
  aktif?: "toko" | "akun";
  latar?: Latar;
  /** Nama toko di tengah, dengan tautan di bawahnya pada layar sempit. */
  tengah?: boolean;
  /** Penanda untuk editor toko. */
  idAtur?: string;
}) {
  const gaya = gayaLatar[latar];
  const rumah = toko?.alamat ?? "/toko";
  const tautan = [
    { id: "toko", href: rumah, label: toko ? "Menu" : "Toko" },
    { id: "akun", href: "/akun", label: "Akun saya" },
  ];
  return (
    <>
      <a
        className="sr-only rounded-full bg-white px-5 py-3 font-semibold text-(--t-tinta) focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60"
        href="#isi"
      >
        Lompat ke isi
      </a>
      <header
        className={`items-center gap-x-3 ${gaya.bidang} ${tepi} ${
          tengah
            ? "grid justify-items-center py-3 md:grid-cols-[1fr_auto_1fr]"
            : "flex h-18 justify-between"
        }`}
        data-atur={idAtur}
      >
        <Link
          className={`flex min-h-11 min-w-0 items-center gap-2.5 rounded-md text-inherit no-underline ${gaya.fokus} ${tengah ? "md:col-start-2" : ""}`}
          href={rumah}
        >
          {toko ? (
            <>
              <LogoToko
                diGelap={latar === "gelap"}
                logo={toko.logo}
                nama={toko.nama}
              />
              <span
                className={`${judul} line-clamp-2 min-w-0 text-[1.125rem] leading-none break-words sm:text-[1.375rem]`}
              >
                {toko.nama}
              </span>
            </>
          ) : (
            <Image
              alt="Sajiola"
              className="h-11 w-auto"
              height={756}
              loading="eager"
              sizes="115px"
              src="/assets/sajiola-wordmark-hijau-tua.png"
              width={1971}
            />
          )}
        </Link>
        <nav aria-label="Utama" className={`flex shrink-0 gap-1 sm:gap-3 ${tengah ? "md:justify-self-end" : ""}`}>
          {tautan.map((t) => (
            <Link
              aria-current={aktif === t.id ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md px-2 font-semibold whitespace-nowrap text-inherit no-underline decoration-(--t-acara) decoration-4 underline-offset-8 hover:underline aria-[current=page]:underline ${gaya.fokus}`}
              href={t.href}
              key={t.id}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}

export function Kaki({
  milikToko,
  children,
}: {
  /** Benar di halaman satu toko, bukan halaman Sajiola sendiri. */
  milikToko?: boolean;
  children: string;
}) {
  return (
    <footer
      className={`flex flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-white py-10 text-[0.9375rem] text-(--t-sekunder) ${tepi}`}
    >
      <p className="max-w-[60ch]">{children}</p>
      <p className="flex items-center gap-2">
        {milikToko ? "Toko ini memakai" : null}
        <Image
          alt="Sajiola"
          className="h-9 w-auto"
          height={756}
          sizes="94px"
          src="/assets/sajiola-wordmark-hijau-tua.png"
          width={1971}
        />
      </p>
    </footer>
  );
}
