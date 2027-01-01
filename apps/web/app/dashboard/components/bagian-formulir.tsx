"use client";

import { Add01Icon, PencilEdit02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/* Gaya bersama halaman Tambah dan rincian yang memakai rel kanan. */

/** Judul bagian, ditulis di luar kartunya. */
export const gayaJudulBagian = "text-[15px] leading-6 font-semibold text-ink";
export const gayaKartu =
  "min-w-0 rounded-[20px] border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.04)]";
export const gayaJudulRel = "text-[13px] font-medium text-ink";
/** Tombol ikon di rel kanan, 28 px dan 40 px di ponsel. */
export const gayaTombolIkon =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-[#4a4a4a] transition-colors hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-10 motion-reduce:transition-none";
export const gayaLabelNama = "block text-[13px] leading-5 font-medium text-[#606060]";
/** Isian nama tanpa kotak, sama dengan Nama menu di Tambah menu. */
export const gayaNama =
  "h-8 max-md:h-10 w-[calc(100%_+_16px)] -mx-2 rounded-xl border-0 bg-transparent px-2 py-0 text-2xl leading-8 font-medium text-[#101010] outline-none placeholder:text-[#606060] placeholder:opacity-100 transition-[background-color] duration-150 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:bg-[#f2f2f2] focus:bg-white focus:shadow-[0_2px_3px_-1px_rgba(0,0,0,0.04),0_3px_4px_-1.5px_rgba(0,0,0,0.04),0_4px_5px_-2px_rgba(0,0,0,0.04),0_0_0_1px_rgb(80_131_240),0_0_0_3px_rgba(53,115,246,0.06),0_4px_20px_2px_rgba(53,115,246,0.06),inset_0_0_8px_1px_rgba(53,115,246,0.05)] motion-reduce:transition-none";
/** Pembungkus isian dengan satuan atau awalan yang menempel di dalamnya. */
export const gayaBungkusSatuan =
  "flex h-8 items-center overflow-hidden rounded-[10px] border border-[#d8d8d8] bg-white focus-within:border-[#111] focus-within:ring-2 focus-within:ring-[#111]/10 has-aria-invalid:border-[#a33535] max-md:h-10";
export const gayaIsianSatuan =
  "h-full w-full min-w-0 flex-1 border-0 bg-transparent px-3 text-sm text-ink tabular-nums outline-none max-md:text-base";
/** Tambahkan `border-l` atau `border-r` menurut letaknya. */
export const gayaSatuan =
  "flex h-full items-center border-line px-2.5 text-[13px] font-normal text-muted";

/** Tampilan semua menu melayang. Letak, lebar, dan jarak dalamnya diatur pemakainya. */
export const gayaMelayang =
  "rounded-2xl border border-line bg-white text-ink shadow-[0_8px_32px_rgba(0,0,0,0.12)] outline-none";
/** Tombol tepi di dalam isian dan panel, 32 px dan 40 px di ponsel. */
const gayaTombol =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed max-md:h-10 motion-reduce:transition-none";
export const gayaTombolUtama = `${gayaTombol} bg-[#101010] text-white hover:bg-[#303030] disabled:bg-[#d8d8d8] disabled:text-[#666]`;
export const gayaTombolLain = `${gayaTombol} border border-line bg-white text-ink hover:bg-[#f5f5f5] disabled:text-[#777]`;

export const gayaTombolHapus = `${gayaTombol} bg-[#b42318] text-white hover:bg-[#982018]`;

/** Huruf pertama dari dua kata pertama. */
export const tulisInisial = (nama: string) =>
  nama
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0]!.toLocaleUpperCase("id-ID"))
    .join("");

/** Inisial dalam lingkaran, atau ikon orang selama namanya masih kosong. */
export function LingkaranInisial({ nama }: { nama: string }) {
  const inisial = tulisInisial(nama);
  return (
    <span
      aria-hidden="true"
      className={`grid size-14 shrink-0 place-items-center rounded-full text-base font-semibold ${
        inisial ? "bg-accent-soft text-accent-strong" : "border border-dashed border-[#d5d5d5] text-muted"
      }`}
    >
      {inisial || <HugeiconsIcon icon={UserIcon} size={22} strokeWidth={1.5} />}
    </span>
  );
}

/** Teks opsional di rel kanan: tombol plus, terbuka di tempat, pensil setelah terisi. */
export function CatatanRel({
  id,
  judul,
  label,
  keterangan,
  maxLength,
  nilai,
  onUbah,
}: {
  id: string;
  judul: string;
  label: string;
  keterangan?: string;
  maxLength?: number;
  nilai: string;
  onUbah: (nilai: string) => void;
}) {
  const [buka, setBuka] = useState(false);
  const bagian = useRef<HTMLElement>(null);
  const menekan = useRef(false);
  const terisi = nilai.trim() !== "";

  // Ditutup setelah klik selesai. Kalau ditutup saat blur, isi di bawahnya
  // bergeser di tengah klik dan tombol yang dituju meleset.
  useEffect(() => {
    if (!buka) return;
    const tekan = () => {
      menekan.current = true;
    };
    const klik = (e: MouseEvent) => {
      menekan.current = false;
      if (!bagian.current?.contains(e.target as Node)) setBuka(false);
    };
    document.addEventListener("pointerdown", tekan, true);
    document.addEventListener("click", klik);
    return () => {
      document.removeEventListener("pointerdown", tekan, true);
      document.removeEventListener("click", klik);
    };
  }, [buka]);
  return (
    <section ref={bagian}>
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h2 className={gayaJudulRel}>{judul}</h2>
        {buka ? null : (
          <button
            aria-label={`${terisi ? "Ubah" : "Tambah"} ${judul.toLowerCase()}`}
            className={gayaTombolIkon}
            onClick={() => setBuka(true)}
            type="button"
          >
            <HugeiconsIcon
              aria-hidden="true"
              icon={terisi ? PencilEdit02Icon : Add01Icon}
              size={16}
              strokeWidth={1.5}
            />
          </button>
        )}
      </div>
      {buka ? (
        <div className="mt-1 text-xs leading-4 text-muted">
          <label htmlFor={id}>{label}</label>
          <textarea
            aria-describedby={keterangan ? `${id}-keterangan` : undefined}
            autoFocus
            className="mt-1.5 min-h-20 w-full resize-y rounded-[10px] border border-[#d8d8d8] bg-white px-3 py-2 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 max-md:text-base"
            id={id}
            maxLength={maxLength}
            onBlur={() => {
              if (!menekan.current) setBuka(false);
            }}
            onChange={(e) => onUbah(e.target.value)}
            value={nilai}
          />
          {keterangan ? (
            <p className="mt-1.5" id={`${id}-keterangan`}>
              {keterangan}
            </p>
          ) : null}
        </div>
      ) : terisi ? (
        <p className="mt-1 text-[13px] leading-5 wrap-anywhere whitespace-pre-wrap text-ink">
          {nilai.trim()}
        </p>
      ) : null}
    </section>
  );
}

/** Konfirmasi hapus yang mengisi baris atau bilah tempat pemicunya berada. */
export function KonfirmasiDiTempat({
  judul,
  keterangan,
  label,
  idPemicu,
  onBatal,
  onSetuju,
}: {
  judul: string;
  keterangan: string;
  label: string;
  /** Tombol yang menerima fokus lagi setelah batal. */
  idPemicu: string;
  onBatal: () => void;
  onSetuju: () => void;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const batal = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const isi = wadah.current;
    batal.current?.focus();
    return () => {
      // Pemicunya baru tergambar lagi setelah konfirmasi ini hilang.
      if (document.activeElement === document.body || isi?.contains(document.activeElement)) {
        document.getElementById(idPemicu)?.focus();
      }
    };
  }, [idPemicu]);

  return (
    <div
      aria-label={judul}
      className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        onBatal();
      }}
      ref={wadah}
      role="group"
    >
      <div className="min-w-0 flex-1 basis-60">
        <p className="text-[13px] leading-5 font-medium text-ink">{judul}</p>
        <p className="text-xs leading-4 text-muted">{keterangan}</p>
      </div>
      <div className="flex gap-2">
        <button className={gayaTombolLain} onClick={onBatal} ref={batal} type="button">
          Batal
        </button>
        <button className={gayaTombolHapus} onClick={onSetuju} type="button">
          {label}
        </button>
      </div>
    </div>
  );
}

export const angkaSaja = (teks: string) => teks.replace(/\D/g, "");

/** "25.000,50" menjadi "25.000". Rupiah di dashboard tidak memakai sen. */
export function tulisRupiah(teks: string) {
  const angka = angkaSaja(teks.replace(/,.*$/, "")).slice(0, 12);
  return angka && Number(angka).toLocaleString("id-ID");
}

/** Isian harga dengan titik ribuan. `nilai` berupa teks "25.000", angkanya dibaca dengan `angkaSaja`. */
export function IsianRupiah({
  nilai,
  onUbah,
  className = "",
  classNameIsian = "",
  ...atribut
}: {
  id?: string;
  nilai: string;
  onUbah: (nilai: string) => void;
  className?: string;
  classNameIsian?: string;
  autoFocus?: boolean;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  /** Titik disisipkan sambil mengetik, jadi letak kursor dijaga dari jumlah angka di kanannya. */
  function ketik(input: HTMLInputElement) {
    const teks = input.value;
    const kanan = angkaSaja(teks.slice(input.selectionEnd ?? teks.length)).length;
    const rupiah = tulisRupiah(teks);
    flushSync(() => onUbah(rupiah));
    let letak = rupiah.length;
    while (letak > 0 && angkaSaja(rupiah.slice(letak)).length < kanan) letak--;
    if (rupiah[letak - 1] === ".") letak--;
    input.setSelectionRange(letak, letak);
  }

  return (
    <div className={`${gayaBungkusSatuan} ${className}`}>
      <span aria-hidden="true" className={`${gayaSatuan} border-r border-line`}>
        Rp
      </span>
      <input
        {...atribut}
        autoComplete="off"
        className={`${gayaIsianSatuan} ${classNameIsian}`}
        inputMode="numeric"
        onChange={(event) => ketik(event.currentTarget)}
        placeholder="0"
        type="text"
        value={nilai}
      />
    </div>
  );
}

const JUMLAH_MAKS = 99_999;

/** Kurang, angka yang bisa diketik, dan tambah dalam satu pil. */
export function PengaturJumlah({
  nama,
  jumlah,
  min = 0,
  maks = JUMLAH_MAKS,
  onJumlah,
  className = "",
  ...atribut
}: {
  id?: string;
  /** Dibaca pembaca layar, misalnya nama menunya. */
  nama: string;
  jumlah: number;
  min?: number;
  maks?: number;
  onJumlah: (jumlah: number) => void;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const ubah = (berikut: number) => {
    if (berikut >= min) onJumlah(Math.min(berikut, maks, JUMLAH_MAKS));
  };
  const tombol =
    "grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-lg leading-none text-ink transition-colors hover:bg-[#f0f0f0] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:text-[#b5b5b5] disabled:hover:bg-transparent max-md:size-10 motion-reduce:transition-none";
  return (
    <div
      className={`inline-flex w-max items-center rounded-full border border-line bg-white has-aria-invalid:border-[#a33535] ${className}`}
    >
      <button
        aria-label={`Kurangi ${nama}`}
        className={tombol}
        disabled={jumlah <= min}
        onClick={() => ubah(jumlah - 1)}
        type="button"
      >
        −
      </button>
      <IsianJumlah
        {...atribut}
        className="h-7 w-12 shrink-0 rounded-md bg-transparent px-0 text-center text-sm text-ink tabular-nums outline-none focus-visible:shadow-[0_0_0_1px_#111] max-md:h-10 max-md:text-base"
        jumlah={jumlah}
        nama={nama}
        onHapus={() => ubah(0)}
        onJumlah={ubah}
      />
      <button
        aria-label={`Tambah ${nama}`}
        className={tombol}
        disabled={jumlah >= Math.min(maks, JUMLAH_MAKS)}
        onClick={() => ubah(jumlah + 1)}
        type="button"
      >
        +
      </button>
    </div>
  );
}

/** Angka langsung berlaku saat diketik. 0 baru menghapus pilihan setelah keluar dari isian atau Enter. */
export function IsianJumlah({
  jumlah,
  nama,
  onJumlah,
  onHapus,
  className,
  ...atribut
}: {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  jumlah: number;
  nama: string;
  onJumlah: (jumlah: number) => void;
  /** Dihapus dengan Enter, jadi fokusnya perlu tempat baru. */
  onHapus: () => void;
  className?: string;
}) {
  const [teks, setTeks] = useState<string | null>(null);
  const semula = useRef(jumlah);

  function ketik(isi: string) {
    const angka = isi.replace(/\D/g, "").slice(0, 5);
    // Dipotong ke batas oleh onJumlah, jadi isian kembali menampilkan jumlah yang berlaku.
    if (Number(angka) > 0) {
      setTeks(null);
      onJumlah(Number(angka));
    } else {
      setTeks(angka);
      onJumlah(semula.current);
    }
  }

  return (
    <input
      {...atribut}
      aria-label={`Jumlah ${nama}`}
      autoComplete="off"
      className={className}
      inputMode="numeric"
      onBlur={() => {
        setTeks(null);
        if (teks) onJumlah(0);
      }}
      onChange={(event) => ketik(event.target.value)}
      onFocus={(event) => {
        semula.current = jumlah;
        event.target.select();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        setTeks(null);
        if (teks) onHapus();
        else event.currentTarget.select();
      }}
      type="text"
      value={teks ?? jumlah}
    />
  );
}
