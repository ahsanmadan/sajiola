"use client";

import {
  CaretRight,
  CircleDashed,
  DotsThree,
  LinkSimple,
  LockSimple,
  MapPin,
  Package,
  Storefront,
} from "@phosphor-icons/react";
import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { IsianDiTempat } from "../components/isian-di-tempat";
import { PilihJam } from "../components/pilih-jam";
import {
  muatPengaturanUsaha,
  pengaturanAwal,
  periksaSlug,
  pilihanStatusLayanan,
  rapikanSlug,
  simpanPengaturanUsaha,
  WILAYAH_MAKSIMAL,
  type PengaturanUsaha,
  type StatusLayanan,
} from "../../_usaha/pengaturan-usaha";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { BidangPilih } from "./components/bidang-pilih";
import { HalamanLogAktivitas } from "./components/log-aktivitas";
import { MenuPilihan } from "./components/menu-pilihan";
import {
  HalamanLogPerubahan,
  HalamanPekerjakanMitra,
  HalamanPusatBantuan,
  SumberDaya,
  type SubHalamanUmum,
} from "./components/sumber-daya";
import {
  Bagian,
  Baris,
  Catatan,
  gayaIsian,
  Kartu,
  Lencana,
  Pemisah,
  TombolPil,
} from "./components/potongan";

const kartu =
  "rounded-[20px] shadow-[0_0_2px_rgba(0,0,0,0.24),0_2px_12px_rgba(0,0,0,0.02),0_4px_16px_rgba(0,0,0,0.02),0_4px_48px_rgba(0,0,0,0.02)]";

const langkah = ["Tambahkan detail bisnis", "Tambahkan menu"];

function PilihStatus({
  label,
  nilai,
  onChange,
}: {
  label: string;
  nilai: string;
  onChange: (nilai: StatusLayanan) => void;
}) {
  return (
    <MenuPilihan
      kanan
      pilihan={pilihanStatusLayanan.map((opsi) => ({
        label: opsi,
        onPilih: () => onChange(opsi),
      }))}
      pemicu={(props) => (
        <button
          {...props}
          aria-label={label}
          className="inline-flex items-center gap-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
          type="button"
        >
          <Lencana hijau={nilai === "Aktif"}>{nilai}</Lencana>
        </button>
      )}
    />
  );
}

export default function DashboardPengaturan() {
  const [usaha, setUsaha] = useState(pengaturanAwal);
  const { slug, statusLangganan, statusAcara } = usaha;
  const wilayah = usaha.wilayah || "Belum diatur";
  const [slugDraft, setSlugDraft] = useState("");
  const [galatSlug, setGalatSlug] = useState<string | null>(null);
  const [dialogSlug, setDialogSlug] = useState(false);
  const [wilayahDraft, setWilayahDraft] = useState("");
  const [dialogWilayah, setDialogWilayah] = useState(false);
  const [cutoff, setCutoff] = useState("");
  const [modeKapasitas, setModeKapasitas] = useState("Harian");
  const [kuota, setKuota] = useState("");
  const [subhalaman, setSubhalaman] = useState<SubHalamanUmum | null>(null);

  useEffect(() => {
    const tersimpan = muatPengaturanUsaha();
    if (tersimpan) setUsaha(tersimpan);
  }, []);

  // Layar hanya berubah bila simpanan berhasil.
  function ubahUsaha(perubahan: Partial<PengaturanUsaha>) {
    const baru = { ...usaha, ...perubahan };
    if (!simpanPengaturanUsaha(baru)) {
      toast.error("Gagal menyimpan. Penyimpanan browser penuh atau diblokir.");
      return false;
    }
    setUsaha(baru);
    return true;
  }

  if (subhalaman === "log-perubahan") {
    return <HalamanLogPerubahan onKembali={() => setSubhalaman(null)} />;
  }

  if (subhalaman === "pusat-bantuan") {
    return <HalamanPusatBantuan onKembali={() => setSubhalaman(null)} />;
  }

  if (subhalaman === "pekerjakan-mitra") {
    return <HalamanPekerjakanMitra onKembali={() => setSubhalaman(null)} />;
  }

  if (subhalaman === "log-aktivitas") {
    return <HalamanLogAktivitas onKembali={() => setSubhalaman(null)} />;
  }

  return (
    <div className="masuk-halaman mx-auto w-full max-w-[784px] px-8 py-10">
      <DashboardPageHeading
        icon={
          <HugeiconsIcon
            aria-hidden="true"
            color="currentColor"
            icon={Settings01Icon}
            size={20}
            strokeWidth={1.5}
          />
        }
        title="Pengaturan"
      />

      <section
        aria-labelledby="langkah-usaha"
        className={`mt-4 ${kartu} bg-[#f7f7f7] p-1`}
      >
        <div className="flex h-12 items-center gap-3 px-5">
          <LockSimple aria-hidden="true" size={16} className="text-[#4a4a4a]" />
          <h2
            className="text-[13px] leading-5 font-semibold text-[#101010]"
            id="langkah-usaha"
          >
            2 langkah untuk menyiapkan usaha anda
          </h2>
          {/* TBD: isi manfaat belum ditentukan, tombol ini belum membuka apa pun. */}
          <button
            className="ml-auto rounded-lg px-2 py-1 text-[13px] leading-5 font-semibold text-[#101010] hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
            type="button"
          >
            Lihat manfaat
          </button>
        </div>

        <ul className="overflow-hidden rounded-2xl bg-white shadow-[0_0_2px_rgba(0,0,0,0.12)]">
          {langkah.map((judul, urutan) => (
            <li key={judul}>
              {urutan > 0 ? (
                <div aria-hidden="true" className="mx-4 h-px bg-[#f2f2f2]" />
              ) : null}
              {/* TBD: tujuan tiap langkah belum ditentukan. */}
              <button
                className="flex h-12 w-full items-center gap-4 px-4 text-left text-[13px] leading-5 text-[#101010] hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
                type="button"
              >
                <CircleDashed
                  aria-hidden="true"
                  className="shrink-0 text-[#6b6b6b]"
                  size={16}
                />
                <span className="min-w-0 flex-1 truncate">{judul}</span>
                <CaretRight
                  aria-hidden="true"
                  className="shrink-0 text-[#101010]"
                  size={16}
                />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="kontak-usaha" className="mt-8">
        <h2
          className="text-[15px] leading-5 font-semibold text-[#101010]"
          id="kontak-usaha"
        >
          Detail kontak usaha
        </h2>
        <div className={`mt-3 overflow-hidden ${kartu} bg-white`}>
          <div className="flex items-center gap-3 px-4 py-4">
            <Storefront
              aria-hidden="true"
              className="shrink-0 text-[#4a4a4a]"
              size={20}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-5 text-[#101010]">
                Ahsan Ramadan
              </p>
              <p className="truncate text-[13px] leading-5 text-[#4a4a4a]">
                ahsanramadan0@gmail.com · Tidak ada nomor telepon
              </p>
            </div>
            <CaretRight
              aria-hidden="true"
              className="shrink-0 text-[#4a4a4a]"
              size={16}
            />
          </div>
          <div aria-hidden="true" className="mx-4 h-px bg-[#e3e3e3]" />
          <div className="flex items-center gap-3 px-4 py-4">
            <MapPin
              aria-hidden="true"
              className="shrink-0 text-[#4a4a4a]"
              size={20}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-5 text-[#101010]">
                Alamat usaha
              </p>
              <p className="text-[13px] leading-5 text-[#4a4a4a]">
                Belum diisi
              </p>
            </div>
            <CaretRight
              aria-hidden="true"
              className="shrink-0 text-[#4a4a4a]"
              size={16}
            />
          </div>
        </div>
      </section>

      <Bagian judul="Profil dan halaman usaha">
        <Kartu>
          <Baris
            ikon={LinkSimple}
            judul="Halaman publik"
            keterangan={`sajiola.id/usaha/${slug}`}
            kanan={
              <TombolPil
                aria-expanded={dialogSlug}
                onClick={() => {
                  setSlugDraft(slug);
                  setGalatSlug(null);
                  setDialogSlug((buka) => !buka);
                }}
              >
                Ubah
              </TombolPil>
            }
          />
          <IsianDiTempat
            buka={dialogSlug}
            judul="Ubah halaman publik"
            onTutup={() => setDialogSlug(false)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialogSlug(false)}>
                  Batal
                </TombolPil>
                <TombolPil
                  disabled={!slugDraft.trim()}
                  gelap
                  onClick={() => {
                    const bersih = rapikanSlug(slugDraft);
                    const galat = periksaSlug(bersih);
                    setGalatSlug(galat);
                    if (!galat && ubahUsaha({ slug: bersih })) setDialogSlug(false);
                  }}
                >
                  Simpan
                </TombolPil>
              </>
            }
          >
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="slug-usaha"
            >
              Slug halaman publik
            </label>
            <input
              className={`mt-1.5 ${gayaIsian}`}
              aria-describedby={galatSlug ? "galat-slug" : undefined}
              aria-invalid={galatSlug ? true : undefined}
              id="slug-usaha"
              onChange={(e) => {
                setSlugDraft(e.target.value);
                setGalatSlug(null);
              }}
              placeholder="nama-usaha"
              type="text"
              value={slugDraft}
            />
            {galatSlug ? (
              <p
                className="mt-1 text-[12px] leading-[18px] text-[#b42318]"
                id="galat-slug"
                role="alert"
              >
                {galatSlug}
              </p>
            ) : null}
            <p className="mt-2 text-[13px] leading-5 text-[#4a4a4a]">
              Tautan: sajiola.id/usaha/{rapikanSlug(slugDraft) || "..."}
            </p>
          </IsianDiTempat>
          <Pemisah />
          <Baris
            ikon={MapPin}
            judul="Wilayah layanan"
            keterangan={wilayah}
            kanan={
              <TombolPil
                aria-expanded={dialogWilayah}
                onClick={() => {
                  setWilayahDraft(usaha.wilayah);
                  setDialogWilayah((buka) => !buka);
                }}
              >
                Atur
              </TombolPil>
            }
          />
          <IsianDiTempat
            buka={dialogWilayah}
            judul="Wilayah layanan"
            onTutup={() => setDialogWilayah(false)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialogWilayah(false)}>
                  Batal
                </TombolPil>
                <TombolPil
                  gelap
                  onClick={() => {
                    if (ubahUsaha({ wilayah: wilayahDraft.trim() }))
                      setDialogWilayah(false);
                  }}
                >
                  Simpan
                </TombolPil>
              </>
            }
          >
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="wilayah-layanan"
            >
              Wilayah layanan
            </label>
            <input
              className={`mt-1.5 ${gayaIsian}`}
              id="wilayah-layanan"
              maxLength={WILAYAH_MAKSIMAL}
              onChange={(e) => setWilayahDraft(e.target.value)}
              placeholder="Contoh: Kota Bandung"
              type="text"
              value={wilayahDraft}
            />
            <Catatan>
              Aturan wilayah layanan belum ditetapkan (TBD). Area pengantaran
              rinci diatur di halaman Lokasi.
            </Catatan>
          </IsianDiTempat>
        </Kartu>
        <Catatan>
          Profil wajib valid sebelum layanan dapat aktif. Verifikasi usaha belum
          ditetapkan (TBD).
        </Catatan>
      </Bagian>

      <Bagian
        judul="Layanan"
        keterangan="Pesanan baru hanya masuk saat layanan Aktif dan konfigurasi minimum valid. Menonaktifkan layanan tidak membatalkan transaksi berjalan."
      >
        <Kartu>
          <Baris
            ikon={Storefront}
            judul="Katering Langganan"
            keterangan={
              statusLangganan === "Aktif"
                ? "Menerima pesanan baru"
                : "Tidak menerima pesanan baru"
            }
            kanan={
              <PilihStatus
                label="Status Katering Langganan"
                nilai={statusLangganan}
                onChange={(nilai) => ubahUsaha({ statusLangganan: nilai })}
              />
            }
          />
          <Pemisah />
          <Baris
            ikon={Package}
            judul="Katering Acara"
            keterangan={
              statusAcara === "Aktif"
                ? "Menerima pesanan baru"
                : "Tidak menerima pesanan baru"
            }
            kanan={
              <PilihStatus
                label="Status Katering Acara"
                nilai={statusAcara}
                onChange={(nilai) => ubahUsaha({ statusAcara: nilai })}
              />
            }
          />
        </Kartu>
        <Catatan>
          Kriteria konfigurasi minimum per layanan belum ditetapkan (TBD).
        </Catatan>
      </Bagian>

      <section aria-labelledby="default-usaha" className="mt-8">
        <h2
          className="text-[15px] leading-5 font-semibold text-[#101010]"
          id="default-usaha"
        >
          Pengaturan default
        </h2>
        <div className={`mt-3 overflow-hidden ${kartu} bg-white`}>
          <div className="flex flex-wrap items-center gap-4 px-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-5 text-[#101010]">
                Tampilan mata uang
              </p>
              <p className="text-[13px] leading-5 text-[#4a4a4a]">
                Mata uang untuk harga menu dan pembayaran
              </p>
            </div>
            <span className="rounded-lg bg-[#f2f2f2] px-2.5 py-1.5 text-[13px] leading-5 text-[#101010]">
              Rupiah Indonesia (IDR)
            </span>
            <button
              aria-label="Tindakan mata uang"
              className="grid size-8 place-items-center rounded-lg text-[#101010] hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
              type="button"
            >
              <DotsThree aria-hidden="true" size={20} weight="bold" />
            </button>
          </div>

          <div aria-hidden="true" className="mx-4 h-px bg-[#e3e3e3]" />

          <div className="flex flex-col gap-4 px-4 py-4">
            <BidangPilih
              id="zona-waktu"
              keterangan="Dipakai untuk jadwal langganan dan batas pemesanan."
              label="Zona waktu"
              nilai="(GMT+07:00) Jakarta"
              pilihan={[
                "(GMT+07:00) Jakarta",
                "(GMT+08:00) Makassar",
                "(GMT+09:00) Jayapura",
              ]}
            />

            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="cutoff-pemesanan"
              >
                Cutoff pemesanan
              </label>
              <PilihJam
                className="mt-1.5"
                id="cutoff-pemesanan"
                nilai={cutoff}
                onUbah={setCutoff}
              />
              <p className="mt-1 text-[12px] leading-[18px] text-[#4a4a4a]">
                Dievaluasi dalam zona waktu usaha. Nilai cutoff dan titik lock
                tepat belum ditetapkan (TBD).
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <BidangPilih
                id="kapasitas-mode"
                label="Mode kapasitas"
                nilai={modeKapasitas}
                onChange={setModeKapasitas}
                pilihan={["Harian", "Per slot"]}
              />
              <div>
                <label
                  className="block text-[13px] leading-5 font-medium text-[#101010]"
                  htmlFor="kapasitas-kuota"
                >
                  Besar kuota
                </label>
                <input
                  className={`mt-1.5 ${gayaIsian}`}
                  id="kapasitas-kuota"
                  inputMode="numeric"
                  onChange={(e) => setKuota(e.target.value)}
                  placeholder="Belum diatur"
                  type="text"
                  value={kuota}
                />
              </div>
            </div>
            <p className="-mt-2 text-[12px] leading-[18px] text-[#4a4a4a]">
              Kapasitas dipakai bersama oleh Katering Langganan dan Katering
              Acara. Definisi slot dan perpindahan mode belum ditetapkan (TBD).
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <BidangPilih
                id="sistem-unit"
                label="Sistem unit"
                nilai="Sistem metrik"
                pilihan={["Sistem metrik", "Sistem imperial"]}
              />
              <BidangPilih
                id="unit-berat"
                label="Unit berat bahan"
                nilai="Kilogram (kg)"
                pilihan={["Kilogram (kg)", "Gram (g)"]}
              />
            </div>
          </div>
        </div>
      </section>

      <SumberDaya onBuka={setSubhalaman} />

    </div>
  );
}
