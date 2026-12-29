"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Kartu, Memuat, PesanError } from "./components";
import {
  apiFetch,
  formatRupiah,
  type PaketLangganan,
  type RingkasanAdmin,
} from "./lib";

export default function AdminRingkasanPage() {
  const [ringkasan, setRingkasan] = useState<RingkasanAdmin | null>(null);
  const [paket, setPaket] = useState<PaketLangganan[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    Promise.all([
      apiFetch<RingkasanAdmin>("/admin/ringkasan"),
      apiFetch<PaketLangganan[]>("/admin/paket-langganan"),
    ])
      .then(([r, p]) => {
        if (batal) return;
        setRingkasan(r);
        setPaket(p);
      })
      .catch((e: Error) => {
        if (!batal) setError(e.message);
      });
    return () => {
      batal = true;
    };
  }, []);

  if (error) return <PesanError pesan={error} />;
  if (!ringkasan) return <Memuat label="Memuat ringkasan admin…" />;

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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Ringkasan Admin</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola akun pemilik katering, paket &amp; harga langganan, dan
          pengaturan platform Sajiola dari sini.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {statistik.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-line bg-white p-4"
          >
            <p className="text-2xl font-semibold">{s.nilai}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {ringkasan.menunggu > 0 ? (
        <Kartu judul="Perlu ditindaklanjuti">
          <p className="text-sm">
            Ada <strong>{ringkasan.menunggu} akun pemilik</strong> yang
            menunggu verifikasi.{" "}
            <Link
              href="/admin/pemilik?status=menunggu"
              className="font-medium text-accent underline"
            >
              Tinjau sekarang
            </Link>
          </p>
        </Kartu>
      ) : null}

      <Kartu
        judul="Paket & harga langganan saat ini"
        keterangan="Harga ini yang berlaku untuk pemilik katering. Ubah di halaman Paket & Harga Langganan."
      >
        {paket.length === 0 ? (
          <p className="text-sm text-muted">
            Belum ada paket langganan. Tambahkan paket pertama di halaman
            Paket &amp; Harga Langganan.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {paket.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-baseline justify-between gap-2 py-3"
              >
                <span className="font-medium">
                  {p.nama}
                  {!p.aktif ? (
                    <span className="ml-2 rounded-full bg-[#eeeeee] px-2 py-0.5 text-xs text-muted">
                      Nonaktif
                    </span>
                  ) : null}
                </span>
                <span className="text-sm">
                  <strong>{formatRupiah(p.harga)}</strong>{" "}
                  <span className="text-muted">
                    {p.periodeLabel} ({p.durasiHari} hari)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Kartu>
    </div>
  );
}
