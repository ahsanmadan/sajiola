"use client";

import {
  ArrowLeft01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  RepeatIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DropdownMenu as AnimateDropdownMenu } from "@animate-ui/react/primitives/radix-ui";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  akhiriLangganan,
  ALASAN_BERHENTI_MAKSIMAL,
  aturJadwal,
  jedaLangganan,
  lanjutkanLangganan,
  perkiraanHabis,
  sisaJatah,
  statusLangganan,
  tanggalIso,
  tanggalTerbuka,
  totalJatah,
  ubahData,
  type DataLangganan,
  type Hasil,
  type Langganan,
} from "../../../_usaha/langganan";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import {
  BatangJatah,
  formatHariKirim,
  formatHariTanggal,
  formatJam,
  Galat,
  gayaIsian,
  gayaLabel,
  gayaTeksPanjang,
  FormulirIsian,
  FormulirTambahPorsi,
  IsianJadwal,
  kabari,
  keIsiJadwal,
  LabelStatus,
  tombolHitam,
  tombolKepalaPutih,
  tombolPutih,
  useLangganan,
  type NilaiJadwal,
} from "../bagian";
import {
  gayaJudulBagian,
  gayaJudulRel,
  gayaMelayang,
  gayaKartu,
  gayaTombolIkon,
  LingkaranInisial,
} from "../../components/bagian-formulir";
import { IsianDiTempat } from "../../components/isian-di-tempat";
import { Kalender } from "./kalender";

const bagianRel = "border-t border-line pt-3 first:border-t-0 first:pt-0";
/* Formulir jadwal di rel 300 px hanya satu kolom, di kolom utama tetap tiga. */
const satuKolomDiRel = String.raw`xl:[&_.sm\:grid-cols-3]:grid-cols-1`;
const isiMenu =
  "flex h-8 w-full cursor-default items-center rounded-xl px-2 text-[13px] text-[#202223] outline-none data-[highlighted]:bg-[#f2f2f2] max-md:h-11";

export function RincianLangganan({ id }: { id: string }) {
  const { isi, muat } = useLangganan();
  const langganan = isi?.data.langganan.find((l) => l.id === id);

  if (!isi) {
    return (
      <p className="px-5 py-10 text-center text-sm text-muted" role="status">
        Memuat langganan
      </p>
    );
  }
  if (!langganan) {
    return (
      <div className="flex flex-col items-start gap-3 px-5 py-4 text-[13px] text-muted sm:px-6">
        <h1 className="text-base font-semibold text-ink">
          Langganan tidak ditemukan
        </h1>
        <p>Alamatnya salah, atau datanya ada di browser lain.</p>
        <Link className={tombolPutih} href="/dashboard/langganan?tampil=semua">
          Lihat semua langganan
        </Link>
      </div>
    );
  }
  return (
    <Rincian
      batas={isi.data.batas}
      kini={isi.kini}
      langganan={langganan}
      onBerubah={muat}
    />
  );
}

function Rincian({
  langganan,
  batas,
  kini,
  onBerubah,
}: {
  langganan: Langganan;
  batas: DataLangganan["batas"];
  kini: Date;
  onBerubah: () => void;
}) {
  const [terbuka, setTerbuka] = useState<"porsi" | "akhiri" | null>(null);
  // Isiannya baru dibuka setelah menu tertutup, supaya fokusnya tidak direbut kembali.
  const dipilih = useRef<typeof terbuka>(null);
  const judul = useRef<HTMLHeadingElement>(null);
  const status = statusLangganan(langganan);
  const sisa = sisaJatah(langganan);
  const habis = useMemo(
    () => perkiraanHabis(langganan, batas, kini),
    [langganan, batas, kini],
  );
  const { nama } = langganan.pelanggan;

  function jalankan(hasil: Hasil, kabar: string) {
    kabari(hasil, kabar);
    onBerubah();
  }

  const tutupIsian = () => setTerbuka(null);

  /** Menu hilang setelah langganan diakhiri, jadi fokus pindah ke judul. */
  function tutupAkhiri() {
    tutupIsian();
    window.setTimeout(() => {
      if (document.activeElement === document.body) judul.current?.focus();
    }, 250);
  }

  return (
    <div className="px-5 pb-8 sm:px-4">
      <header className="sticky top-0 z-30 flex flex-wrap items-center gap-2 bg-white pt-4 pb-2 sm:pt-3">
        <Link
          aria-label="Kembali ke Langganan"
          className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          href="/dashboard/langganan?tampil=semua"
        >
          <HugeiconsIcon
            aria-hidden="true"
            icon={ArrowLeft01Icon}
            size={20}
            strokeWidth={1.5}
          />
        </Link>
        <nav
          aria-label="Breadcrumb"
          className="flex min-h-8 min-w-0 flex-1 items-center gap-1 text-sm"
        >
          <Link
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-1 text-[#4a4a4a] no-underline hover:text-black focus-visible:outline-2 focus-visible:outline-accent max-sm:hidden"
            href="/dashboard/langganan"
          >
            <HugeiconsIcon
              aria-hidden="true"
              className="shrink-0"
              icon={RepeatIcon}
              size={16}
              strokeWidth={1.5}
            />
            Langganan
          </Link>
          <span aria-hidden="true" className="text-[#4a4a4a] max-sm:hidden">
            /
          </span>
          <h1
            className="truncate text-sm leading-5 font-medium text-ink focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
            ref={judul}
            tabIndex={-1}
          >
            {nama}
          </h1>
        </nav>
        {status === "Aktif" ? (
          <button
            className={tombolKepalaPutih}
            onClick={() =>
              jalankan(
                jedaLangganan(ID_USAHA, langganan.id),
                "Langganan dijeda. Jadwal yang terkunci tetap dikirim.",
              )
            }
            type="button"
          >
            Jeda
          </button>
        ) : status === "Dijeda" ? (
          <button
            className={tombolKepalaPutih}
            onClick={() =>
              jalankan(
                lanjutkanLangganan(ID_USAHA, langganan.id),
                "Langganan dilanjutkan.",
              )
            }
            type="button"
          >
            Lanjutkan
          </button>
        ) : null}
        {langganan.berhenti ? null : (
          <AnimateDropdownMenu.Root>
            <AnimateDropdownMenu.Trigger asChild>
              <button
                aria-label="Tindakan lainnya"
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-white text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                type="button"
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  icon={MoreHorizontalIcon}
                  size={16}
                  strokeWidth={1.5}
                />
              </button>
            </AnimateDropdownMenu.Trigger>
            <AnimateDropdownMenu.Portal>
              <AnimateDropdownMenu.Content
                align="end"
                className={`z-50 w-48 p-1 ${gayaMelayang}`}
                onCloseAutoFocus={() => {
                  if (dipilih.current) setTerbuka(dipilih.current);
                  dipilih.current = null;
                }}
                sideOffset={4}
              >
                <AnimateDropdownMenu.Item
                  className={isiMenu}
                  onSelect={() => {
                    dipilih.current = "porsi";
                  }}
                >
                  Tambah porsi
                </AnimateDropdownMenu.Item>
                <AnimateDropdownMenu.Item
                  className={`${isiMenu} !text-[#a33535]`}
                  onSelect={() => {
                    dipilih.current = "akhiri";
                  }}
                >
                  Akhiri langganan
                </AnimateDropdownMenu.Item>
              </AnimateDropdownMenu.Content>
            </AnimateDropdownMenu.Portal>
          </AnimateDropdownMenu.Root>
        )}
      </header>

      <div className="mx-auto w-full max-w-[1320px] sm:px-6">
        <IsianDiTempat
          buka={terbuka === "porsi"}
          className="mt-2 rounded-xl"
          judul="Tambah porsi"
          onTutup={tutupIsian}
        >
          <FormulirTambahPorsi
            langganan={langganan}
            onBerubah={onBerubah}
            onTutup={tutupIsian}
          />
        </IsianDiTempat>
        <IsianDiTempat
          buka={terbuka === "akhiri"}
          className="mt-2 rounded-xl"
          judul="Akhiri langganan"
          onTutup={tutupIsian}
        >
          <FormulirAkhiri
            langganan={langganan}
            onBerubah={onBerubah}
            onTutup={tutupAkhiri}
          />
        </IsianDiTempat>
      </div>

      <div className="mx-auto mt-5 grid w-full max-w-[1320px] grid-cols-1 gap-8 sm:px-6 xl:grid-cols-[minmax(0,820px)_300px] xl:justify-center xl:gap-12">
        <div className="grid min-w-0 grid-cols-1 content-start gap-8">
          <div className="flex items-center gap-4">
            <LingkaranInisial nama={nama} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-2xl leading-8 font-medium wrap-anywhere text-ink">
                  {nama}
                </p>
                <LabelStatus status={status} />
              </div>
              <p className="text-[13px] leading-5 text-muted">
                {[langganan.paket.nama, langganan.pelanggan.noHp]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>
          {langganan.berhenti ? (
            <p className="rounded-[14px] bg-[#fbe9e9] px-4 py-3 text-[13px] leading-5 wrap-anywhere text-[#6e1717]">
              Berhenti {formatHariTanggal(tanggalIso(new Date(langganan.berhenti.waktu)))}.
              Alasan: {langganan.berhenti.alasan}
            </p>
          ) : null}
          {status === "Perlu jadwal" ? (
            <Jadwal
              batas={batas}
              kini={kini}
              langganan={langganan}
              onBerubah={onBerubah}
            />
          ) : (
            <section aria-labelledby="judul-kalender">
              <h2
                className={`mb-2 ${gayaJudulBagian} focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent`}
                id="judul-kalender"
                tabIndex={-1}
              >
                Kalender kirim
              </h2>
              <Kalender
                batas={batas}
                habis={habis}
                kini={kini}
                langganan={langganan}
                onBerubah={onBerubah}
              />
            </section>
          )}
        </div>

        <div className="grid min-w-0 grid-cols-1 content-start gap-4">
          <section aria-labelledby="judul-jatah" className={bagianRel}>
            <h2 className={gayaJudulRel} id="judul-jatah">
              Jatah
            </h2>
            <p className="mt-2 mb-1.5 text-[13px] leading-5 text-ink tabular-nums">
              {sisa} dari {totalJatah(langganan)} porsi tersisa
            </p>
            <BatangJatah langganan={langganan} />
            {habis ? (
              <p className="mt-2 text-[13px] leading-5 text-muted">
                Perkiraan habis {formatHariTanggal(habis)}.
              </p>
            ) : null}
          </section>
          {langganan.pola.length > 0 ? (
            <Jadwal
              batas={batas}
              kini={kini}
              langganan={langganan}
              onBerubah={onBerubah}
            />
          ) : null}
          <DataKirim langganan={langganan} onBerubah={onBerubah} />
        </div>
      </div>
    </div>
  );
}

/**
 * Bagian yang isinya bisa diganti formulir. Di rel kanan, pensil membuka formulir
 * di tempat dan fokus kembali ke pensil. Formulir yang langsung terbuka berada di
 * kolom utama dan tidak bisa dibatalkan.
 */
function KartuUbah({
  judul,
  tombol,
  awalTerbuka = false,
  bisaDiubah,
  onSimpan,
  onBuka,
  formulir,
  children,
}: {
  judul: string;
  /** Teks untuk pensil di rel. */
  tombol: string;
  /** Formulir langsung terbuka dan tidak bisa ditutup sebelum disimpan. */
  awalTerbuka?: boolean;
  bisaDiubah: boolean;
  onSimpan: () => string | null;
  onBuka: () => void;
  formulir: ReactNode;
  children?: ReactNode;
}) {
  const [terbuka, setTerbuka] = useState(awalTerbuka);
  const [galat, setGalat] = useState<string | null>(null);
  const pemicu = useRef<HTMLButtonElement>(null);
  const formulirRef = useRef<HTMLFormElement>(null);

  // Dibuka dari rel, fokus pindah ke isian pertama. Formulir awal tidak memindahkan fokus.
  useEffect(() => {
    if (terbuka && !awalTerbuka) {
      formulirRef.current?.querySelector<HTMLElement>("input, textarea")?.focus();
    }
  }, [terbuka, awalTerbuka]);

  function tutup() {
    setTerbuka(false);
    setGalat(null);
    requestAnimationFrame(() => pemicu.current?.focus());
  }

  const isi = (kelas: string) => (
    <form
      className={kelas}
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        const hasil = onSimpan();
        if (hasil) setGalat(hasil);
        else tutup();
      }}
      ref={formulirRef}
    >
      {formulir}
      {galat ? <Galat>{galat}</Galat> : null}
      <div className="flex flex-wrap gap-2">
        <button className={tombolHitam} type="submit">
          Simpan
        </button>
        {awalTerbuka ? null : (
          <button className={tombolPutih} onClick={tutup} type="button">
            Batal
          </button>
        )}
      </div>
    </form>
  );

  if (awalTerbuka) {
    return (
      <section aria-label={judul} className="grid gap-2">
        <h2 className={gayaJudulBagian}>{judul}</h2>
        <div className={`${gayaKartu} p-4`}>{isi("grid grid-cols-1 gap-4")}</div>
      </section>
    );
  }

  return (
    <section aria-label={judul} className={bagianRel}>
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h2 className={gayaJudulRel}>{judul}</h2>
        {terbuka || !bisaDiubah ? null : (
          <button
            aria-label={tombol}
            className={gayaTombolIkon}
            onClick={() => {
              onBuka();
              setTerbuka(true);
            }}
            ref={pemicu}
            type="button"
          >
            <HugeiconsIcon
              aria-hidden="true"
              icon={PencilEdit02Icon}
              size={16}
              strokeWidth={1.5}
            />
          </button>
        )}
      </div>
      {terbuka ? isi(`mt-3 grid grid-cols-1 gap-4 ${satuKolomDiRel}`) : children}
    </section>
  );
}

function Jadwal({
  langganan,
  batas,
  kini,
  onBerubah,
}: {
  langganan: Langganan;
  batas: DataLangganan["batas"];
  kini: Date;
  onBerubah: () => void;
}) {
  const pola = langganan.pola.at(-1);
  const hariIni = tanggalIso(kini);
  const awal = (): NilaiJadwal => ({
    mulai: langganan.mulai > hariIni ? langganan.mulai : hariIni,
    hari: pola?.hari ?? [],
    porsi: String(pola?.porsi ?? 1),
    jam: pola?.jam ?? langganan.jam,
  });
  const [nilai, setNilai] = useState(awal);

  return (
    <KartuUbah
      awalTerbuka={!pola}
      bisaDiubah={!langganan.berhenti}
      formulir={
        <>
          <p className="text-[13px] leading-5 text-muted">
            {pola
              ? `Berlaku mulai ${formatHariTanggal(tanggalTerbuka(batas, kini))}. Jadwal yang terkunci tidak berubah.`
              : "Pilih hari kirim supaya pesanan ini masuk ke jadwal harian."}
          </p>
          <IsianJadwal
            idPrefix="jadwal"
            mulaiPalingAwal={pola ? undefined : hariIni}
            nilai={nilai}
            onUbah={setNilai}
          />
        </>
      }
      judul={pola ? "Jadwal rutin" : "Atur jadwal"}
      onBuka={() => setNilai(awal())}
      onSimpan={() => {
        const hasil = aturJadwal(ID_USAHA, langganan.id, keIsiJadwal(nilai));
        if (hasil.galat) return hasil.galat;
        kabari(hasil, "Jadwal disimpan.");
        onBerubah();
        // Formulir pertama hilang dan digantikan kalender.
        if (!pola) {
          window.setTimeout(
            () => document.getElementById("judul-kalender")?.focus(),
            50,
          );
        }
        return null;
      }}
      tombol="Ubah jadwal"
    >
      {pola ? (
        <dl className="mt-1 grid text-[13px] leading-5">
          <Baris label="Hari" nilai={formatHariKirim(pola.hari)} />
          <Baris label="Porsi per kirim" nilai={`${pola.porsi} porsi`} />
          <Baris label="Jam" nilai={formatJam(pola.jam)} />
        </dl>
      ) : null}
    </KartuUbah>
  );
}

/** Baris label dan nilai. Nilai kosong ditulis "Belum diisi" dengan warna muted. */
function Baris({ label, nilai }: { label: string; nilai: string }) {
  const kosong = nilai.trim() === "";
  return (
    <div className="flex min-h-7 items-start justify-between gap-3 py-1">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd
        className={`min-w-0 text-right whitespace-pre-wrap wrap-anywhere ${kosong ? "text-muted" : "text-ink"}`}
      >
        {kosong ? "Belum diisi" : nilai}
      </dd>
    </div>
  );
}

function DataKirim({
  langganan,
  onBerubah,
}: {
  langganan: Langganan;
  onBerubah: () => void;
}) {
  const awal = () => ({
    nama: langganan.pelanggan.nama,
    noHp: langganan.pelanggan.noHp,
    penerima: langganan.tujuan.penerima,
    noHpPenerima: langganan.tujuan.noHp,
    alamatLengkap: langganan.tujuan.alamatLengkap,
    patokan: langganan.tujuan.patokan,
    catatan: langganan.catatan,
  });
  const [nilai, setNilai] = useState(awal);
  const isian = [
    { kunci: "nama", label: "Nama pelanggan" },
    { kunci: "noHp", label: "Nomor HP", tel: true },
    { kunci: "penerima", label: "Penerima" },
    { kunci: "noHpPenerima", label: "Nomor HP penerima", tel: true },
    { kunci: "alamatLengkap", label: "Alamat kirim", panjang: true },
    { kunci: "patokan", label: "Patokan" },
    {
      kunci: "catatan",
      label: "Alergi, pantangan, atau pesan untuk dapur",
      panjang: true,
    },
  ] as const;

  return (
    <KartuUbah
      bisaDiubah
      formulir={isian.map(({ kunci, label, ...jenis }) => {
        const atribut = {
          onChange: (e: { target: { value: string } }) =>
            setNilai({ ...nilai, [kunci]: e.target.value }),
          value: nilai[kunci],
        };
        return (
          <label className={gayaLabel} key={kunci}>
            {label}
            {"panjang" in jenis ? (
              <textarea {...atribut} className={`${gayaTeksPanjang} mt-1.5`} />
            ) : (
              <input
                {...atribut}
                className={`${gayaIsian} mt-1.5`}
                type={"tel" in jenis ? "tel" : "text"}
              />
            )}
          </label>
        );
      })}
      judul="Data kirim"
      onBuka={() => setNilai(awal())}
      onSimpan={() => {
        const hasil = ubahData(ID_USAHA, langganan.id, {
          pelanggan: { nama: nilai.nama.trim(), noHp: nilai.noHp.trim() },
          tujuan: {
            penerima: nilai.penerima.trim(),
            noHp: nilai.noHpPenerima.trim(),
            alamatLengkap: nilai.alamatLengkap.trim(),
            patokan: nilai.patokan.trim(),
          },
          catatan: nilai.catatan,
        });
        if (hasil.galat) return hasil.galat;
        kabari(hasil, "Data kirim disimpan.");
        onBerubah();
        return null;
      }}
      tombol="Ubah data"
    >
      <dl className="mt-1 grid text-[13px] leading-5">
        <Baris label="Paket" nilai={langganan.paket.nama} />
        <Baris label="Nomor HP" nilai={langganan.pelanggan.noHp} />
        {langganan.tujuan.penerima ? (
          <Baris
            label="Penerima"
            nilai={[langganan.tujuan.penerima, langganan.tujuan.noHp]
              .filter(Boolean)
              .join(", ")}
          />
        ) : null}
        <Baris label="Alamat" nilai={langganan.tujuan.alamatLengkap} />
        <Baris label="Patokan" nilai={langganan.tujuan.patokan} />
        <Baris label="Pantangan" nilai={langganan.catatan} />
      </dl>
      {langganan.nomorPesanan !== null ? (
        <p className="mt-3 text-xs leading-5 text-muted">
          Dari pesanan {langganan.awalanPesanan ?? "#"}
          {langganan.nomorPesanan}
        </p>
      ) : null}
    </KartuUbah>
  );
}

function FormulirAkhiri({
  langganan,
  onTutup,
  onBerubah,
}: {
  langganan: Langganan;
  onTutup: () => void;
  onBerubah: () => void;
}) {
  const [alasan, setAlasan] = useState("");
  return (
    <FormulirIsian
      bahaya
      onSimpan={() => {
        const hasil = akhiriLangganan(ID_USAHA, langganan.id, alasan);
        if (hasil.galat) return hasil.galat;
        kabari(hasil, "Langganan diakhiri.");
        onBerubah();
        return null;
      }}
      onTutup={onTutup}
      simpan="Akhiri langganan"
    >
      <p className="text-[13px] leading-5 text-muted">
        Kiriman yang sudah terkunci tetap dikirim. Sisa {sisaJatah(langganan)}{" "}
        porsi tidak bisa dipakai lagi, dan langganan ini tidak bisa diaktifkan
        kembali.
      </p>
      <label className={gayaLabel}>
        Alasan
        <textarea
          className={`${gayaTeksPanjang} mt-1.5`}
          maxLength={ALASAN_BERHENTI_MAKSIMAL}
          onChange={(e) => setAlasan(e.target.value)}
          value={alasan}
        />
      </label>
    </FormulirIsian>
  );
}
