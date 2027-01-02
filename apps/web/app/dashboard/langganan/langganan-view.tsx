"use client";

import { Add01Icon, RepeatIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { perluDicek, tanggalIso, type KirimanHari } from "../../_usaha/langganan";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { gayaTertutup, useLayarPenuh } from "../menu/pilih-menu/pilih-menu";
import { alamatHarian, Galat, tombolKepala, useLangganan } from "./bagian";
import { DaftarDicek } from "./dicek";
import { fokuskanBilaHilang, GantiMenu, Harian } from "./harian";
import { SemuaLangganan } from "./semua";
import { RangkaDaftar } from "../components/rangka";
import { GarisTab } from "../components/segmen";

const tab = [
  { id: "harian", label: "Harian", href: "/dashboard/langganan" },
  {
    id: "semua",
    label: "Semua langganan",
    href: "/dashboard/langganan?tampil=semua",
  },
  {
    id: "dicek",
    label: "Perlu dicek",
    href: "/dashboard/langganan?tampil=dicek",
  },
] as const;

const tanggalDari = (nilai: string | null, cadangan: string) =>
  nilai &&
  /^\d{4}-\d\d-\d\d$/.test(nilai) &&
  tanggalIso(new Date(`${nilai}T12:00`)) === nilai
    ? nilai
    : cadangan;

export function LanggananView() {
  const params = useSearchParams();
  const { isi, muat } = useLangganan();
  const diAlamat = params.get("tanggal");
  // Next memperbarui alamat lewat transisi halaman. Tanpa nilai ini, klik cepat
  // menunggu transisi sebelumnya dan sebagian hari terlewat.
  const [dibuka, setDibuka] = useState<string | null>(null);

  useEffect(() => {
    // Dilepas begitu tidak ada lagi pergantian alamat yang ditunggu.
    if (window.location.search.slice(1) === params.toString()) setDibuka(null);
  }, [params, dibuka]);
  useEffect(() => {
    const lepas = () => setDibuka(null);
    window.addEventListener("popstate", lepas);
    return () => window.removeEventListener("popstate", lepas);
  }, []);

  const aktif = tab.find((t) => t.id === params.get("tampil"))?.id ?? "harian";
  const dicek = isi ? perluDicek(isi.data, isi.kini) : [];
  const tanggal = isi ? tanggalDari(dibuka ?? diAlamat, tanggalIso(isi.kini)) : "";
  const { buka, pemicu, bukaLayar, tutupLayar } = useLayarPenuh();
  const [diganti, setDiganti] = useState<KirimanHari[]>([]);

  return (
    <>
    {buka && isi ? (
      <GantiMenu
        data={isi.data}
        kiriman={diganti}
        onBerubah={muat}
        onTutup={() => {
          tutupLayar();
          fokuskanBilaHilang("judul-dapur");
        }}
        tanggal={tanggal}
      />
    ) : null}
    <div className={buka ? gayaTertutup : "px-5 py-4 sm:px-6 sm:pb-5"} inert={buka}>
      <header className="kepala-lekat flex min-h-7 flex-wrap items-center justify-between gap-4">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={RepeatIcon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Langganan"
        />
        <Link className={tombolKepala} href="/dashboard/langganan/baru">
          <HugeiconsIcon
            aria-hidden="true"
            icon={Add01Icon}
            size={14}
            strokeWidth={1.5}
          />
          Tambah langganan
        </Link>
      </header>

      <nav
        aria-label="Tampilan langganan"
        className="mt-4 flex gap-1 overflow-x-auto border-b border-line"
      >
        {tab.map((t) => (
          <Link
            aria-current={aktif === t.id ? "page" : undefined}
            className={`relative inline-flex h-8 shrink-0 items-center px-2.5 pb-0.5 text-xs leading-4 font-medium no-underline transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent max-md:h-11 ${
              aktif === t.id
                ? "text-ink"
                : "text-muted hover:text-ink"
            }`}
            href={t.href}
            key={t.id}
            // Isinya sudah ada di browser, jadi cukup alamatnya yang diganti.
            onNavigate={(kejadian) => {
              kejadian.preventDefault();
              window.history.pushState(null, "", t.href);
            }}
          >
            {t.label}
            {t.id === "dicek" && dicek.length > 0 ? ` (${dicek.length})` : ""}
            {aktif === t.id ? <GarisTab id="tampilan-langganan" /> : null}
          </Link>
        ))}
      </nav>

      {!isi ? (
        <RangkaDaftar label="Memuat langganan" />
      ) : (
        <>
          {isi.galat ? (
            <div className="mt-4">
              <Galat>Pesanan baru belum masuk. {isi.galat}</Galat>
            </div>
          ) : null}
          {isi.data.langganan.length === 0 ? (
            <DaftarKosong
              aksi={{
                label: "Tambah langganan",
                href: "/dashboard/langganan/baru",
              }}
              gambar="/assets/sajiola-empty-langganan.svg"
              judul="Belum ada langganan"
              keterangan="Pesanan langganan yang Anda terima akan muncul di sini."
            />
          ) : aktif === "semua" ? (
            <SemuaLangganan data={isi.data} kini={isi.kini} />
          ) : aktif === "dicek" ? (
            <DaftarDicek daftar={dicek} onBerubah={muat} />
          ) : (
            <Harian
              data={isi.data}
              kini={isi.kini}
              onBerubah={muat}
              onBuka={(tanggal) => {
                setDibuka(tanggal);
                // Datanya sudah ada di browser, jadi tidak perlu ke server.
                window.history.pushState(null, "", alamatHarian(tanggal));
              }}
              onGantiMenu={(kiriman, tombol) => {
                pemicu.current = tombol;
                bukaLayar(() => setDiganti(kiriman));
              }}
              tanggal={tanggal}
            />
          )}
        </>
      )}
    </div>
    </>
  );
}
