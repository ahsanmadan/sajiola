"use client";

import { Check } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import {
  gayaTombolLain,
  gayaTombolUtama,
  IsianRupiah,
  tulisRupiah,
  angkaSaja,
} from "../components/bagian-formulir";
import { PilihTanggal } from "../components/pilih-tanggal";
import { Keping } from "../pengaturan/components/kerangka";
import { gayaIsian, gayaTeksPanjang } from "../pengaturan/components/potongan";
import type { NamaSiapkan } from "./alat";
import type { PanggilanAlat } from "./kiriman";
import type { Asisten } from "./use-asisten";
import { bidangTampil, rapikanUsulan, usulan, type Bidang, type IsiUsulan } from "./usulan";

const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const tautan = `cursor-pointer rounded-[4px] border-0 bg-transparent p-0 text-[13px] leading-5 font-medium text-ink underline underline-offset-4 decoration-[#b9c4bc] hover:decoration-ink max-md:min-h-10 ${fokus}`;
const TEKS_PANJANG = 280;
const tanggal = new Intl.DateTimeFormat("id-ID", { dateStyle: "full" });

function tampil({ jenis, pilihan }: Bidang, nilai: string) {
  if (jenis === "rupiah") return `Rp${tulisRupiah(nilai)}`;
  if (jenis === "angka") return `${tulisRupiah(nilai)} porsi`;
  if (jenis === "tanggal") return tanggal.format(new Date(`${nilai}T00:00`));
  return pilihan?.find((p) => p.value === nilai)?.label ?? nilai;
}

function Nilai({ bidang, nilai }: { bidang: Bidang; nilai: string }) {
  const [semua, setSemua] = useState(false);
  if (!nilai) return <span className="text-muted">Belum diisi</span>;
  const teks = tampil(bidang, nilai);
  const panjang = teks.length > TEKS_PANJANG;
  return (
    <>
      <span className="break-words whitespace-pre-line">
        {panjang && !semua ? `${teks.slice(0, TEKS_PANJANG).trimEnd()}...` : teks}
      </span>
      {panjang ? (
        <button
          aria-expanded={semua}
          className={`${tautan} mt-1 block`}
          onClick={() => setSemua(!semua)}
          type="button"
        >
          {semua ? "Ringkas" : "Baca semua"}
        </button>
      ) : null}
    </>
  );
}

function Isian({
  bidang,
  id,
  nilai,
  galat,
  onUbah,
}: {
  bidang: Bidang;
  id: string;
  nilai: string;
  galat: string | undefined;
  onUbah: (nilai: string) => void;
}) {
  const atribut = {
    id,
    "aria-invalid": Boolean(galat),
    "aria-describedby": galat ? `${id}-galat` : undefined,
  };
  switch (bidang.jenis) {
    case "pilihan":
      return (
        <Keping
          label={bidang.label}
          nama={id}
          nilai={nilai}
          onUbah={onUbah}
          pilihan={bidang.pilihan!.map((p) => ({ nilai: p.value, label: p.label }))}
        />
      );
    case "tanggal":
      return (
        <PilihTanggal
          describedBy={atribut["aria-describedby"]}
          id={id}
          invalid={Boolean(galat)}
          nilai={nilai}
          onUbah={onUbah}
        />
      );
    case "rupiah":
      return (
        <IsianRupiah {...atribut} nilai={tulisRupiah(nilai)} onUbah={(n) => onUbah(angkaSaja(n))} />
      );
    case "panjang":
      return (
        <textarea
          {...atribut}
          className={`${gayaTeksPanjang} min-h-28`}
          maxLength={bidang.maks}
          onChange={(event) => onUbah(event.target.value)}
          value={nilai}
        />
      );
    default:
      return (
        <input
          {...atribut}
          autoComplete="off"
          className={gayaIsian}
          inputMode={bidang.jenis === "angka" ? "numeric" : undefined}
          maxLength={bidang.maks}
          onChange={(event) =>
            onUbah(bidang.jenis === "angka" ? angkaSaja(event.target.value) : event.target.value)
          }
          type="text"
          value={nilai}
        />
      );
  }
}

/** Tidak ada yang tersimpan sebelum tombol Simpan di sini ditekan. */
export function KartuUsulan({ alat, asisten }: { alat: PanggilanAlat; asisten: Asisten }) {
  const jenis = alat.nama as NamaSiapkan;
  const rupa = usulan[jenis];
  const k = asisten.keputusan[alat.id];
  const [awal] = useState(() => rapikanUsulan(jenis, alat.input));
  const [isi, setIsi] = useState<IsiUsulan>(awal);
  const [mengubah, setMengubah] = useState(false);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const kartu = useRef<HTMLElement>(null);
  const id = useId();
  const diam = useReducedMotion();
  const masuk = {
    initial: diam ? false : { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
  };

  function simpan() {
    const hasil = asisten.simpan(alat.id, jenis, isi);
    setGalat(hasil);
    const salah = Object.keys(hasil).filter(Boolean);
    if (salah.length > 0) {
      setMengubah(true);
      requestAnimationFrame(() => document.getElementById(`${id}-${salah[0]}`)?.focus());
    } else if (Object.keys(hasil).length === 0) {
      // Tombol yang ditekan hilang, jadi fokus dipindah ke kabarnya.
      requestAnimationFrame(() => kartu.current?.focus());
    }
  }

  if (k) {
    const nama = rupa.nama(k.isi);
    return (
      <motion.p
        {...masuk}
        className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-[4px] text-[13px] leading-5 text-ink ${fokus}`}
        key={k.status}
        ref={kartu as React.RefObject<HTMLParagraphElement>}
        tabIndex={-1}
      >
        {k.status === "disimpan" ? (
          <>
            <motion.span
              animate={{ scale: 1 }}
              className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-white"
              initial={diam ? false : { scale: 0.4 }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.35 }}
            >
              <Check aria-hidden="true" size={12} weight="bold" />
            </motion.span>
            <span className="min-w-0 break-words">{nama} tersimpan</span>
            <Link className={`${tautan} inline-flex items-center`} href={asisten.alamat(jenis, k)}>
              Lihat
            </Link>
            <button
              className={tautan}
              onClick={() => {
                if (!asisten.urungkan(alat.id, jenis)) {
                  toast.error("Tidak bisa diurungkan. Ubah langsung di halamannya.");
                }
              }}
              type="button"
            >
              Urungkan
            </button>
          </>
        ) : (
          <span className="text-muted">
            {k.status === "diurungkan" ? `${nama} diurungkan` : `${rupa.judul} dibatalkan`}
          </span>
        )}
      </motion.p>
    );
  }

  const bidang = bidangTampil(jenis, awal);
  const menu = jenis === "siapkan_deskripsi" ? asisten.namaMenu(isi.menuId) : "";
  return (
    <motion.section
      {...masuk}
      aria-label={`Usulan ${rupa.judul.toLocaleLowerCase("id")}`}
      className="rounded-[18px] border border-line bg-white p-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.05)]"
    >
      <h3 className="text-[13px] leading-5 font-semibold text-ink">
        {menu ? `Deskripsi ${menu}` : rupa.judul}
      </h3>
      {mengubah ? (
        <div className="mt-3 grid gap-3">
          {bidang.map((b) => {
            const pesan = galat[b.kunci];
            return (
              <div className="grid gap-1" key={b.kunci}>
                <label
                  className="text-[12px] leading-4 font-medium text-[#606060]"
                  htmlFor={`${id}-${b.kunci}`}
                >
                  {b.label}
                </label>
                <Isian
                  bidang={b}
                  galat={pesan}
                  id={`${id}-${b.kunci}`}
                  nilai={isi[b.kunci] ?? ""}
                  onUbah={(nilai) => {
                    setIsi((lama) => ({ ...lama, [b.kunci]: nilai }));
                    setGalat((lama) => ({ ...lama, [b.kunci]: "" }));
                  }}
                />
                {pesan ? (
                  <p className="text-[12px] leading-4 text-[#a33535]" id={`${id}-${b.kunci}-galat`}>
                    {pesan}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <dl className="mt-2 grid gap-2">
          {bidang.map((b) => (
            <div
              className={
                b.jenis === "panjang" ? "" : "grid grid-cols-[104px_minmax(0,1fr)] gap-2"
              }
              key={b.kunci}
            >
              <dt className="text-[12px] leading-5 text-[#606060]">{b.label}</dt>
              <dd className="m-0 min-w-0 text-[13px] leading-5 text-ink">
                <Nilai bidang={b} nilai={isi[b.kunci] ?? ""} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {galat[""] ? (
        <p className="mt-3 text-[13px] leading-5 text-[#a33535]" role="alert">
          {galat[""]}
        </p>
      ) : null}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button className={gayaTombolUtama} onClick={simpan} type="button">
          Simpan
        </button>
        <button
          className={gayaTombolLain}
          onClick={() => {
            setGalat({});
            setMengubah(!mengubah);
          }}
          type="button"
        >
          {mengubah ? "Lihat hasil" : "Ubah"}
        </button>
        <button
          className={`${tautan} ml-auto no-underline hover:underline`}
          onClick={() => asisten.batalkan(alat.id, isi)}
          type="button"
        >
          Batal
        </button>
      </div>
    </motion.section>
  );
}
