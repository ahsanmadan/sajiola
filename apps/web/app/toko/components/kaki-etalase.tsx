"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { alamatKebijakan, kebijakanTampil } from "../../_usaha/aturan-usaha";
import { fokusTerang, judul, tepi } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import { kategoriDari } from "../bagian/kategori";
import { nomorWa, tautanEmail, tautanTelepon } from "../bagian/kontak-toko";
import { useEtalase } from "../bagian/konteks";

const tautan = `inline-flex min-h-11 min-w-11 cursor-pointer items-center bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_76%] bg-no-repeat text-left text-inherit no-underline transition-[background-size] duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:bg-[length:100%_2px] ${fokusTerang}`;

/** Nama toko yang hurufnya dibesarkan sampai pas selebar layar. */
function NamaPenuh({ nama }: { nama: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const luar = wadah.current;
    const dalam = isi.current;
    if (!luar || !dalam) return;
    const paskan = () => {
      const kini = parseFloat(getComputedStyle(dalam).fontSize);
      const pas = (kini * luar.clientWidth) / dalam.offsetWidth;
      // Selisih kecil dibiarkan supaya pengamat tidak saling memicu.
      if (Math.abs(pas - kini) > 0.5) {
        dalam.style.fontSize = `${Math.min(pas, luar.clientWidth / 4)}px`;
      }
    };
    // Mengamati isinya juga, karena huruf toko bisa datang belakangan.
    const pengamat = new ResizeObserver(paskan);
    pengamat.observe(luar);
    pengamat.observe(dalam);
    return () => pengamat.disconnect();
  }, [nama]);
  return (
    <div
      aria-hidden="true"
      className="mt-[clamp(2rem,5vw,5rem)] pb-[clamp(1rem,2vw,2rem)]"
      ref={wadah}
    >
      <div className="w-fit text-[8vw]" ref={isi}>
        <JudulNaik
          as="p"
          className={`${judul} leading-[0.95] whitespace-nowrap`}
          teks={nama}
        />
      </div>
    </div>
  );
}

/** Kaki toko: tautan yang benar-benar ada, lalu nama toko selebar layar. */
export function KakiEtalase({ nama, catatan }: { nama: string; catatan: string }) {
  const { toko, tersedia, saring, halamanLain } = useEtalase();
  const { kontak, merek } = toko.aturan;
  const wa = nomorWa(merek.whatsapp);
  const tautanLain = [
    {
      id: "kaki-informasi",
      judul: "Informasi",
      isi: halamanLain.map((h) => ({ label: h.judul, alamat: h.alamat })),
    },
    {
      id: "kaki-kebijakan",
      judul: "Kebijakan",
      isi: kebijakanTampil(toko.aturan).map((k) => ({
        label: k.label,
        alamat: alamatKebijakan(toko.slug, k.id),
      })),
    },
  ].filter((t) => t.isi.length > 0);
  const hubungi = [
    { label: kontak.telepon, href: tautanTelepon(kontak.telepon) },
    { label: kontak.email, href: tautanEmail(kontak.email) },
    { label: "WhatsApp", href: wa && `https://wa.me/${wa}` },
    {
      label: "Instagram",
      href: merek.instagram && `https://www.instagram.com/${merek.instagram}`,
    },
    {
      label: "TikTok",
      href: merek.tiktok && `https://www.tiktok.com/@${merek.tiktok}`,
    },
  ].filter((h): h is { label: string; href: string } => Boolean(h.href));
  const kolom = [
    {
      judul: "Kategori",
      isi: kategoriDari(toko.katalog).slice(0, 6).map((k) => ({
        label: k.nama,
        pilih: () => saring({ kategori: k.nama, layanan: null }, true),
      })),
    },
    {
      judul: "Layanan",
      isi: tersedia.map((l) => ({
        label: l === "Langganan" ? "Langganan" : "Acara",
        pilih: () => saring({ layanan: l, kategori: null }, true),
      })),
    },
  ].filter((k) => k.isi.length > 0);

  return (
    <footer
      className={`overflow-clip bg-(--t-tinta) pt-[clamp(2.5rem,5vw,5rem)] text-white ${tepi}`}
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:gap-x-10 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {kolom.map((k) => (
          <div key={k.judul}>
            <h2 className={`${judul} text-[1.25rem]`}>{k.judul}</h2>
            <ul className="mt-2 grid list-none justify-items-start p-0">
              {k.isi.map((i) => (
                <li key={i.label}>
                  <button className={tautan} onClick={i.pilih} type="button">
                    {i.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {tautanLain.map((t) => (
          <nav aria-labelledby={t.id} key={t.id}>
            <h2 className={`${judul} text-[1.25rem]`} id={t.id}>
              {t.judul}
            </h2>
            <ul className="mt-2 grid list-none justify-items-start p-0">
              {t.isi.map((h) => (
                <li className="min-w-0 max-w-full" key={h.alamat}>
                  <Link className={`${tautan} break-words`} href={h.alamat}>
                    {h.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className={`${judul} text-[1.25rem]`}>Pesanan Anda</h2>
          <ul className="mt-2 grid list-none justify-items-start p-0">
            <li>
              <Link className={tautan} href="/akun">
                Akun saya
              </Link>
            </li>
          </ul>
        </div>
        {hubungi.length > 0 || kontak.alamat ? (
          <div className="min-w-0">
            <h2 className={`${judul} text-[1.25rem]`}>Hubungi kami</h2>
            {kontak.alamat ? (
              <p className="mt-3 max-w-[32ch] leading-relaxed whitespace-pre-line wrap-anywhere">
                {kontak.alamat}
              </p>
            ) : null}
            <ul className="mt-2 grid list-none justify-items-start p-0">
              {hubungi.map((h) => (
                <li className="max-w-full min-w-0" key={h.label}>
                  <a
                    className={`${tautan} wrap-anywhere`}
                    href={h.href}
                    {...(h.href.startsWith("https")
                      ? { target: "_blank", rel: "noreferrer" }
                      : {})}
                  >
                    {h.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="max-sm:col-span-2 lg:justify-self-end">
          {merek.slogan ? (
            <p className={`${judul} mb-4 max-w-[20ch] text-[1.5rem] leading-tight`}>
              {merek.slogan}
            </p>
          ) : null}
          <p className="max-w-[44ch] leading-relaxed">{catatan}</p>
          <p className="mt-5 flex items-center gap-2.5">
            Toko ini memakai
            <Image
              alt="Sajiola"
              className="h-9 w-auto"
              height={756}
              sizes="94px"
              src="/assets/sajiola-wordmark-putih.png"
              width={1971}
            />
          </p>
        </div>
      </div>
      <NamaPenuh nama={nama} />
    </footer>
  );
}
