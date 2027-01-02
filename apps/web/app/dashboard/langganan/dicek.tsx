"use client";

import Link from "next/link";
import { useState } from "react";
import type { PerluDicek } from "../../_usaha/langganan";
import { MuatLagi, useBertahap } from "../components/bertahap";
import { IsianDiTempat } from "../components/isian-di-tempat";
import {
  alamatHarian,
  alamatRincian,
  formatHariTanggal,
  FormulirTambahPorsi,
  tombolPutih,
} from "./bagian";

const baris =
  "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-3 py-2.5 text-[13px] leading-5";

export function DaftarDicek({
  daftar,
  onBerubah,
}: {
  daftar: PerluDicek[];
  onBerubah: () => void;
}) {
  const [tambah, setTambah] = useState<string | null>(null);
  const tahap = useBertahap("dicek");

  function tutup() {
    setTambah(null);
    // Baris yang sudah beres hilang, jadi fokus kembali ke tabnya.
    window.setTimeout(() => {
      if (document.activeElement === document.body) {
        document
          .querySelector<HTMLElement>('nav[aria-label="Tampilan langganan"] [aria-current]')
          ?.focus();
      }
    }, 250);
  }

  if (daftar.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted">
        Tidak ada yang perlu dicek.
      </p>
    );
  }

  return (
    <>
      <ul>
        {daftar.slice(0, tahap.banyak).map((p) => {
          if (p.jenis === "belum ditandai") {
            const hari = formatHariTanggal(p.tanggal);
            return (
              <li className={baris} key={`belum-${p.tanggal}`}>
                <div className="min-w-48 flex-1 basis-0 wrap-anywhere">
                  <p className="font-medium text-ink">{hari}</p>
                  <p className="text-ink">{p.jumlah} kiriman belum ditandai.</p>
                </div>
                <Link
                  aria-label={`Tandai kiriman ${hari}`}
                  className={`${tombolPutih} shrink-0`}
                  href={alamatHarian(p.tanggal)}
                >
                  Tandai
                </Link>
              </li>
            );
          }
          const { langganan: l } = p;
          const nama = l.pelanggan.nama;
          const keterangan =
            p.jenis === "jadwal"
              ? "Hari kirim belum diatur."
              : `Sisa jatah ${p.sisa} porsi.`;
          return (
            <li className={baris} key={`${p.jenis}-${l.id}`}>
              <div className="min-w-48 flex-1 basis-0 wrap-anywhere">
                <Link
                  className="font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                  href={alamatRincian(l.id)}
                >
                  {nama}
                </Link>
                <p className="text-muted">{l.paket.nama}</p>
                <p className="text-ink">{keterangan}</p>
              </div>
              {p.jenis === "jadwal" ? (
                <Link
                  aria-label={`Atur jadwal untuk ${nama}`}
                  className={`${tombolPutih} shrink-0`}
                  href={alamatRincian(l.id)}
                >
                  Atur jadwal
                </Link>
              ) : null}
              {p.jenis === "hampir habis" ? (
                <button
                  aria-expanded={tambah === l.id}
                  aria-label={`Tambah porsi untuk ${nama}`}
                  className={`${tombolPutih} shrink-0`}
                  onClick={() => setTambah(tambah === l.id ? null : l.id)}
                  type="button"
                >
                  Tambah porsi
                </button>
              ) : null}
              {p.jenis === "hampir habis" ? (
                <div className="basis-full empty:hidden">
                  <IsianDiTempat
                    buka={tambah === l.id}
                    className="rounded-xl"
                    judul={`Tambah porsi untuk ${nama}`}
                    onTutup={tutup}
                  >
                    <FormulirTambahPorsi langganan={l} onBerubah={onBerubah} onTutup={tutup} />
                  </IsianDiTempat>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <MuatLagi {...tahap} semua={daftar.length} />
    </>
  );
}
