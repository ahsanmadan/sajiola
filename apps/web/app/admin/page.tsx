"use client";

import {
  ArrowRight01Icon,
  Home01Icon,
  RepeatIcon,
  Shield01Icon,
  Store01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardPageHeading } from "../dashboard/components/dashboard-page-heading";
import {
  Bagian,
  Baris,
  Kartu,
  Pemisah,
} from "../dashboard/pengaturan/components/potongan";
import {
  BadgeStatus,
  InisialUsaha,
  KeadaanKosong,
  KerangkaMemuat,
  LencanaAdmin,
  PesanError,
  tombolUtamaAdmin,
} from "./components";
import {
  apiFetch,
  formatRupiah,
  type PaketLangganan,
  type PemilikKatering,
  type RingkasanAdmin,
} from "./lib";

export default function AdminRingkasanPage() {
  const [ringkasan, setRingkasan] = useState<RingkasanAdmin | null>(null);
  const [paket, setPaket] = useState<PaketLangganan[]>([]);
  const [antrean, setAntrean] = useState<PemilikKatering[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    Promise.all([
      apiFetch<RingkasanAdmin>("/admin/ringkasan"),
      apiFetch<PaketLangganan[]>("/admin/paket-langganan"),
      apiFetch<PemilikKatering[]>("/admin/pemilik?status=menunggu"),
    ])
      .then(([r, p, a]) => {
        if (batal) return;
        setRingkasan(r);
        setPaket(p);
        setAntrean(a);
      })
      .catch((e: Error) => {
        if (!batal) setError(e.message);
      });
    return () => {
      batal = true;
    };
  }, []);

  if (error) return <PesanError pesan={error} />;
  if (!ringkasan) return <KerangkaMemuat label="Memuat ringkasan admin…" />;

  const statistik = [
    { label: "Total pemilik katering", nilai: ringkasan.totalPemilik },
    { label: "Menunggu verifikasi", nilai: ringkasan.menunggu },
    { label: "Akun aktif", nilai: ringkasan.aktif },
    { label: "Ditangguhkan", nilai: ringkasan.ditangguhkan },
    { label: "Ditolak", nilai: ringkasan.ditolak },
    {
      label: "Paket langganan aktif",
      nilai: `${ringkasan.paketAktif} dari ${ringkasan.totalPaket}`,
    },
  ];

  return (
    <div className="masuk-halaman px-5 py-4 sm:px-6 sm:py-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Home01Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Ringkasan"
        />
        <Link className={tombolUtamaAdmin} href="/admin/pemilik">
          <HugeiconsIcon
            aria-hidden="true"
            icon={Store01Icon}
            size={14}
            strokeWidth={1.5}
          />
          Kelola pemilik katering
        </Link>
      </header>

      <section
        aria-label="Statistik platform"
        className="mt-5 grid grid-cols-2 border-y border-line md:grid-cols-3 xl:grid-cols-6"
      >
        {statistik.map((s, i) => (
          <div
            className={`px-4 py-4 ${i > 0 ? "border-l border-line max-md:odd:border-l-0" : ""} ${i >= 2 ? "max-md:border-t max-md:border-line" : ""} ${i >= 3 ? "md:max-xl:border-t md:max-xl:border-line" : ""} ${i === 3 ? "md:max-xl:border-l-0" : ""}`}
            key={s.label}
          >
            <p className="text-[26px] leading-8 font-semibold tracking-[-0.025em] text-ink">
              {s.nilai}
            </p>
            <p className="mt-0.5 text-[13px] leading-5 text-muted">{s.label}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 grid items-start gap-8 xl:grid-cols-2">
        <Bagian
          judul="Perlu ditindaklanjuti"
          keterangan="Akun pemilik katering yang menunggu verifikasi admin."
          aksi={
            antrean.length > 0 ? (
              <Link
                className="inline-flex items-center gap-1 text-[13px] leading-5 font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                href="/admin/pemilik?status=menunggu"
              >
                Tinjau sekarang
                <HugeiconsIcon
                  aria-hidden="true"
                  icon={ArrowRight01Icon}
                  size={14}
                  strokeWidth={1.5}
                />
              </Link>
            ) : null
          }
        >
          <Kartu>
            {antrean.length === 0 ? (
              <KeadaanKosong
                judul="Antrean verifikasi kosong"
                keterangan="Tidak ada akun pemilik yang menunggu verifikasi saat ini."
              />
            ) : (
              antrean.map((p, i) => (
                <div key={p.id}>
                  {i > 0 ? <Pemisah /> : null}
                  <Baris
                    ikon={() => <InisialUsaha nama={p.namaUsaha} />}
                    judul={p.namaUsaha}
                    keterangan={`${p.namaPemilik} · ${p.kota}`}
                    kanan={<BadgeStatus status={p.status} />}
                    panah
                  />
                </div>
              ))
            )}
          </Kartu>
        </Bagian>

        <Bagian
          judul="Paket & harga langganan saat ini"
          keterangan="Harga ini yang berlaku untuk pemilik katering."
          aksi={
            <Link
              className="inline-flex items-center gap-1 text-[13px] leading-5 font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
              href="/admin/paket"
            >
              Ubah harga
              <HugeiconsIcon
                aria-hidden="true"
                icon={ArrowRight01Icon}
                size={14}
                strokeWidth={1.5}
              />
            </Link>
          }
        >
          <Kartu>
            {paket.length === 0 ? (
              <KeadaanKosong
                judul="Belum ada paket langganan"
                keterangan="Tambahkan paket pertama beserta harganya di halaman Paket & Harga Langganan."
                aksi={
                  <Link className={tombolUtamaAdmin} href="/admin/paket">
                    <HugeiconsIcon
                      aria-hidden="true"
                      icon={RepeatIcon}
                      size={14}
                      strokeWidth={1.5}
                    />
                    Tambah paket
                  </Link>
                }
              />
            ) : (
              paket.map((p, i) => (
                <div key={p.id}>
                  {i > 0 ? <Pemisah /> : null}
                  <Baris
                    ikon={(props) => (
                      <HugeiconsIcon
                        aria-hidden="true"
                        color="currentColor"
                        icon={RepeatIcon}
                        size={props.size ?? 20}
                        strokeWidth={1.5}
                      />
                    )}
                    judul={p.nama}
                    keterangan={`${p.periodeLabel} · ${p.durasiHari} hari${p.deskripsi ? ` · ${p.deskripsi}` : ""}`}
                    kanan={
                      <span className="flex items-center gap-2">
                        {!p.aktif ? <LencanaAdmin>Nonaktif</LencanaAdmin> : null}
                        <span className="text-[15px] leading-5 font-semibold whitespace-nowrap text-[#101010]">
                          {formatRupiah(p.harga)}
                        </span>
                      </span>
                    }
                  />
                </div>
              ))
            )}
          </Kartu>
          <p className="mt-3 flex items-center gap-1.5 text-[12px] leading-[18px] text-[#4a4a4a]">
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Shield01Icon}
              size={14}
              strokeWidth={1.5}
            />
            Halaman ini hanya untuk admin platform Sajiola, bukan dashboard
            pemilik katering.
          </p>
        </Bagian>
      </div>
    </div>
  );
}
