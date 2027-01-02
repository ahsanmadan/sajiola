"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { pemformatWaktu } from "../../_usaha/format-waktu";
import {
  geserTanggal,
  jadwalLangganan,
  muatLangganan,
  perkiraanHabis,
  periksaJadwal,
  PORSI_MAKSIMAL,
  sisaJatah,
  tambahPorsi,
  tarikDariPesanan,
  totalJatah,
  type DataLangganan,
  type Hasil,
  type IsiJadwal,
  type Langganan,
  type StatusLangganan,
} from "../../_usaha/langganan";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { muatPesanan } from "../../_usaha/pesanan";
import {
  gayaTombolHapus,
  gayaTombolLain,
  gayaTombolUtama,
  PengaturJumlah,
} from "../components/bagian-formulir";
import { PilihJam } from "../components/pilih-jam";
import { PilihTanggal } from "../components/pilih-tanggal";
import { kabarkanPerubahan } from "../notifikasi/use-notifikasi";
import { gayaIsian, gayaTeksPanjang as teksPanjang } from "../pengaturan/components/potongan";

/* Gaya */

const tombol =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border px-3 text-xs leading-4 font-medium whitespace-nowrap no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
/** Tombol di kepala halaman, 28 px. */
export const tombolKepala = `${tombol} h-7 border-black bg-black text-white hover:bg-[#303030]`;
export const tombolKepalaPutih = `${tombol} h-7 border-line bg-white text-ink hover:bg-[#f5f7f5]`;
/** Tombol di isi halaman, lebih tinggi di ponsel. */
export const tombolHitam = `${tombolKepala} max-md:h-10 max-md:px-4`;
export const tombolPutih = `${tombolKepalaPutih} max-md:h-10 max-md:px-4`;

export { gayaIsian };
export const gayaTeksPanjang = `${teksPanjang} min-h-20`;
/** Sel tanggal di Tambah langganan dan di rinciannya. */
export const gayaSel = "h-12 text-xs leading-[13px] tabular-nums sm:leading-4";
export const gayaIsiSel = "px-1 pt-1 sm:px-2 sm:pt-1.5";
export const gayaBulanSel = "max-sm:block max-sm:text-[10px]";
export const gayaLabel = "block text-[13px] font-medium text-ink";

/* Tanggal, hari, dan alamat halaman */

export const formatTanggal = (
  tanggal: string,
  opsi: Intl.DateTimeFormatOptions = { dateStyle: "long" },
) =>
  pemformatWaktu(opsi).format(new Date(`${tanggal}T12:00`));

/** Contoh: Kamis, 31 Desember 2026 */
export const formatHariTanggal = (tanggal: string) =>
  formatTanggal(tanggal, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Contoh: Kam, 31 Des */
export const formatSingkat = (tanggal: string) =>
  formatTanggal(tanggal, { weekday: "short", day: "numeric", month: "short" });

const namaHari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const urutanHari = [1, 2, 3, 4, 5, 6, 0];

/** Contoh: Sen, Rab, Jum. Urut dari Senin. */
export const formatHariKirim = (hari: number[]) =>
  hari.length === 7
    ? "Setiap hari"
    : urutanHari
        .filter((h) => hari.includes(h))
        .map((h) => namaHari[h]!.slice(0, 3))
        .join(", ");

export const formatJam = (jam: string) => jam.replace(":", ".");

export const alamatRincian = (id: string) =>
  `/dashboard/langganan/${encodeURIComponent(id)}`;
export const alamatHarian = (tanggal: string) =>
  `/dashboard/langganan?tanggal=${tanggal}`;

/* Data */

/**
 * `null` selama belum dibaca, karena simpanan hanya ada di browser. Waktu ikut
 * diperbarui tiap menit supaya jadwal terkunci tanpa memuat ulang.
 */
export function useLangganan() {
  const [isi, setIsi] = useState<{
    data: DataLangganan;
    kini: Date;
    galat: string | null;
  } | null>(null);
  const muat = useCallback(() => {
    const kini = new Date();
    const { galat } = tarikDariPesanan(ID_USAHA, muatPesanan(ID_USAHA), kini);
    setIsi({ data: muatLangganan(ID_USAHA), kini, galat });
  }, []);

  useEffect(() => {
    muat();
    window.addEventListener("storage", muat);
    const jeda = window.setInterval(muat, 60_000);
    return () => {
      window.removeEventListener("storage", muat);
      window.clearInterval(jeda);
    };
  }, [muat]);

  return { isi, muat };
}

/** Menampilkan hasil satu tindakan. `true` bila tersimpan. */
export function kabari(
  { galat }: Hasil,
  berhasil: string,
  urungkan?: () => void,
): boolean {
  if (galat) {
    toast.error(galat);
    return false;
  }
  kabarkanPerubahan();
  toast.success(
    berhasil,
    urungkan ? { action: { label: "Urungkan", onClick: urungkan } } : undefined,
  );
  return true;
}

/** Selain bilangan bulat menjadi NaN, supaya ditolak kontrak dan bukan dianggap 0. */
export const bacaAngka = (teks: string) =>
  /^\d+$/.test(teks.trim()) ? Number(teks) : Number.NaN;

/* Tampilan */

const warnaStatus: Record<StatusLangganan, string> = {
  "Perlu jadwal": "bg-[#fdf0d5] text-[#6b4700]",
  Aktif: "bg-[#e3f3e6] text-[#14532d]",
  Dijeda: "bg-[#e6eef8] text-[#1e3f66]",
  Selesai: "bg-[#f0f1f0] text-[#3f463f]",
  Berhenti: "bg-[#fbe9e9] text-[#8e1f1f]",
};

export function LabelStatus({ status }: { status: StatusLangganan }) {
  return (
    <span
      className={`inline-flex rounded-md px-2 py-0.5 text-xs leading-[18px] font-medium whitespace-nowrap ${warnaStatus[status]}`}
    >
      {status}
    </span>
  );
}

/**
 * Batang sisa jatah: panjangnya sisa dibagi total, dibatasi 0 sampai 100%.
 * Angkanya selalu ditulis di dekatnya.
 */
export function BatangJatah({ langganan }: { langganan: Langganan }) {
  const diam = useReducedMotion();
  const total = totalJatah(langganan);
  const lebar = Math.min(100, Math.max(0, (sisaJatah(langganan) / total) * 100));
  return (
    <span
      aria-hidden="true"
      className="block h-1.5 w-full overflow-hidden rounded-full bg-[#e6e9e6]"
    >
      <motion.span
        animate={{ width: `${lebar}%` }}
        className="block h-full rounded-full bg-accent"
        initial={false}
        transition={{ duration: diam ? 0 : 0.4, ease: [0.2, 0.8, 0, 1] }}
      />
    </span>
  );
}

/** Isi `IsianDiTempat`: satu atau dua isian, pesan galat, dan tombolnya. */
export function FormulirIsian({
  simpan,
  bahaya = false,
  onSimpan,
  onTutup,
  children,
}: {
  /** Tulisan tombolnya menyebut hasilnya. */
  simpan: string;
  /** Untuk tindakan yang tidak bisa dikembalikan. */
  bahaya?: boolean;
  onSimpan: () => string | null;
  onTutup: () => void;
  children: ReactNode;
}) {
  const [galat, setGalat] = useState<string | null>(null);
  return (
    <form
      className="grid max-w-xl gap-4"
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        const hasil = onSimpan();
        setGalat(hasil);
        if (!hasil) onTutup();
      }}
    >
      {children}
      {galat ? <Galat>{galat}</Galat> : null}
      <div className="flex flex-wrap gap-2">
        <button className={bahaya ? gayaTombolHapus : gayaTombolUtama} type="submit">
          {simpan}
        </button>
        <button className={gayaTombolLain} onClick={onTutup} type="button">
          Batal
        </button>
      </div>
    </form>
  );
}

/** Porsi disimpan sebagai teks, supaya angka yang salah tetap diperiksa kontrak. */
export function IsianPorsi({
  id,
  label,
  nilai,
  onUbah,
  ...atribut
}: {
  id: string;
  label: string;
  nilai: string;
  onUbah: (nilai: string) => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  return (
    <div className={gayaLabel}>
      <label htmlFor={id}>{label}</label>
      <PengaturJumlah
        {...atribut}
        className="mt-1.5 flex"
        id={id}
        jumlah={bacaAngka(nilai) || 0}
        maks={PORSI_MAKSIMAL}
        nama={label.toLocaleLowerCase("id-ID")}
        onJumlah={(jumlah) => onUbah(String(jumlah))}
      />
    </div>
  );
}

export function Galat({ children }: { children: ReactNode }) {
  return (
    <p className="text-[13px] leading-5 text-[#a33535]" role="alert">
      {children}
    </p>
  );
}

export function FormulirTambahPorsi({
  langganan,
  onTutup,
  onBerubah,
}: {
  langganan: Langganan;
  onTutup: () => void;
  onBerubah: () => void;
}) {
  const [porsi, setPorsi] = useState("0");
  return (
    <FormulirIsian
      onSimpan={() => {
        const hasil = tambahPorsi(ID_USAHA, langganan.id, bacaAngka(porsi));
        if (hasil.galat) return hasil.galat;
        kabari(hasil, `${porsi.trim()} porsi ditambahkan.`);
        onBerubah();
        return null;
      }}
      onTutup={onTutup}
      simpan="Tambah porsi"
    >
      <p className="text-[13px] leading-5 text-muted">
        Sisa jatah sekarang {sisaJatah(langganan)} porsi.
      </p>
      <IsianPorsi
        id={`tambah-porsi-${langganan.id}`}
        label="Jumlah porsi"
        nilai={porsi}
        onUbah={setPorsi}
      />
    </FormulirIsian>
  );
}

/* Isian jadwal, dipakai rincian dan Tambah langganan */

export interface NilaiJadwal {
  mulai: string;
  hari: number[];
  porsi: string;
  jam: string;
}

export const keIsiJadwal = (n: NilaiJadwal): IsiJadwal => ({
  ...n,
  porsi: bacaAngka(n.porsi),
});

export function IsianJadwal({
  idPrefix,
  nilai,
  onUbah,
  mulaiPalingAwal,
}: {
  idPrefix: string;
  nilai: NilaiJadwal;
  onUbah: (nilai: NilaiJadwal) => void;
  /** Isi untuk menampilkan tanggal mulai. Hanya berlaku pada jadwal pertama. */
  mulaiPalingAwal?: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className={`${gayaLabel} mb-1.5 p-0`}>Hari kirim</legend>
        <div className="flex flex-wrap gap-1.5">
          {urutanHari.map((hari) => (
            <label
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[13px] text-ink has-checked:border-[#101010] has-checked:bg-[#101010] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent max-md:h-10"
              key={hari}
            >
              <input
                checked={nilai.hari.includes(hari)}
                className="sr-only"
                onChange={(e) =>
                  onUbah({
                    ...nilai,
                    hari: e.target.checked
                      ? [...nilai.hari, hari]
                      : nilai.hari.filter((h) => h !== hari),
                  })
                }
                type="checkbox"
              />
              {namaHari[hari]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <IsianPorsi
          id={`${idPrefix}-porsi`}
          label="Porsi per kirim"
          nilai={nilai.porsi}
          onUbah={(porsi) => onUbah({ ...nilai, porsi })}
        />
        <div className={gayaLabel}>
          <label htmlFor={`${idPrefix}-jam`}>Jam kirim</label>
          <PilihJam
            className="mt-1.5"
            id={`${idPrefix}-jam`}
            nilai={nilai.jam}
            onUbah={(jam) => onUbah({ ...nilai, jam })}
          />
        </div>
        {mulaiPalingAwal ? (
          <div className={gayaLabel}>
            <label htmlFor={`${idPrefix}-mulai`}>Tanggal mulai</label>
            <PilihTanggal
              className="mt-1.5"
              id={`${idPrefix}-mulai`}
              min={mulaiPalingAwal}
              nilai={nilai.mulai}
              onUbah={(mulai) => onUbah({ ...nilai, mulai })}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Langganan yang belum disimpan, supaya jadwalnya dihitung aturan kontrak.
 * `null` bila isian jadwalnya belum sah. Jatahnya tidak diperiksa di sini.
 */
export function rancanganLangganan(
  jatah: number,
  jadwal: IsiJadwal,
  kini: Date,
): Langganan | null {
  if (periksaJadwal(jadwal, kini)) return null;
  return {
    id: "",
    nomor: 0,
    dibuat: kini.toISOString(),
    nomorPesanan: null,
    pelanggan: { nama: "", noHp: "" },
    tujuan: { penerima: "", noHp: "", alamatLengkap: "", patokan: "" },
    catatan: "",
    paket: { menuId: "", nama: "" },
    mulai: jadwal.mulai,
    jam: jadwal.jam,
    jatahAwal: jatah,
    tambahan: [],
    pola: [{ ...jadwal, waktu: kini.toISOString() }],
    khusus: {},
    jeda: [],
    berhenti: null,
    kirim: {},
  };
}

/** Kiriman sampai jatah habis untuk langganan yang belum disimpan. */
export function perkiraanBaru(
  jatah: number,
  jadwal: IsiJadwal,
  batas: DataLangganan["batas"],
  kini: Date,
): { habis: string | null; kiriman: number } | null {
  if (!(jatah >= 1 && jatah <= PORSI_MAKSIMAL)) return null;
  const rancangan = rancanganLangganan(jatah, jadwal, kini);
  if (!rancangan) return null;
  const habis = perkiraanHabis(rancangan, batas, kini);
  if (!habis) return { habis, kiriman: 0 };
  return {
    habis,
    kiriman: jadwalLangganan(rancangan, batas, habis, kini).length,
  };
}

export const besokDari = (tanggal: string) => geserTanggal(tanggal, 1);
