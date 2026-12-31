"use client";

import {
  Call02Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  GlobalIcon,
  KitchenUtensilsIcon,
  Location01Icon,
  Mail01Icon,
  MinusSignIcon,
  PlusSignIcon,
  Settings01Icon,
  Store01Icon,
  Tag01Icon,
  TruckDeliveryIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Package, Storefront } from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import {
  batasAturan,
  emailSah,
  muatAturan,
  rapikanAwalan,
  simpanAturan,
  teleponSah,
  zonaWaktu,
  type Zona,
} from "../../_usaha/aturan-usaha";
import { aturBatas, batasSekarang, muatLangganan } from "../../_usaha/langganan";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
  pilihanStatusLayanan,
  simpanPengaturanUsaha,
  WILAYAH_MAKSIMAL,
  type PengaturanUsaha,
  type StatusLayanan,
} from "../../_usaha/pengaturan-usaha";
import { kodePesanan, muatPesanan } from "../../_usaha/pesanan";
import { PilihJam } from "../components/pilih-jam";
import { BilahSimpan } from "../toko-online/bilah-simpan";
import { muatIdentitas, simpanIdentitas } from "../toko-online/data";
import { BarisUbah } from "./components/baris-ubah";
import { AngkaGulir, HalamanPengaturan, Keping } from "./components/kerangka";
import { HalamanLogAktivitas } from "./components/log-aktivitas";
import { MenuPilihan } from "./components/menu-pilihan";
import {
  Bagian,
  Baris,
  Catatan,
  gayaIsian,
  gayaTeksPanjang,
  Kartu,
  Lencana,
  Pemisah,
} from "./components/potongan";
import {
  HalamanLogPerubahan,
  HalamanPekerjakanMitra,
  HalamanPusatBantuan,
  SumberDaya,
  type SubHalamanUmum,
} from "./components/sumber-daya";
import { useDraf } from "./components/use-draf";

const NAMA_MAKSIMAL = 60;
const jamUmum = ["12:00", "15:00", "16:00", "18:00", "20:00", "21:00"];
const jamTeks = (jam: string) => jam.replace(":", ".");

function muatUmum() {
  const { slug: _slug, ...usaha } = muatPengaturanUsaha() ?? pengaturanAwal;
  const aturan = muatAturan(ID_USAHA);
  return {
    nama: muatIdentitas().nama,
    ...aturan.kontak,
    wilayah: usaha.wilayah,
    awalan: aturan.awalanPesanan,
    terima: aturan.terimaOtomatis ? "otomatis" : "periksa",
    zona: aturan.zona as string,
    batas: batasSekarang(muatLangganan(ID_USAHA)),
    kapasitas: aturan.kapasitas === null ? "" : String(aturan.kapasitas),
  };
}
type Umum = ReturnType<typeof muatUmum>;
type Kunci = keyof Umum;

const caraTerima = [
  { nilai: "periksa", label: "Diperiksa dulu" },
  { nilai: "otomatis", label: "Diterima otomatis" },
];
const labelDari = (
  pilihan: readonly { nilai: string; label: string }[],
  nilai: string,
) => pilihan.find((p) => p.nilai === nilai)?.label ?? nilai;

const kelompok: {
  judul: string;
  keterangan?: string;
  baris: { kunci: Kunci; label: string; ikon: IconSvgElement }[];
}[] = [
  {
    judul: "Kontak usaha",
    keterangan: "Nama tampil di kepala toko. Kontak yang diisi tampil di kaki toko.",
    baris: [
      { kunci: "nama", label: "Nama usaha", ikon: Store01Icon },
      { kunci: "email", label: "Email", ikon: Mail01Icon },
      { kunci: "telepon", label: "Nomor telepon", ikon: Call02Icon },
      { kunci: "alamat", label: "Alamat usaha", ikon: Location01Icon },
      { kunci: "wilayah", label: "Wilayah layanan", ikon: TruckDeliveryIcon },
    ],
  },
  {
    judul: "Pesanan",
    baris: [
      { kunci: "awalan", label: "Nomor pesanan", ikon: Tag01Icon },
      { kunci: "terima", label: "Pesanan baru", ikon: CheckmarkCircle02Icon },
    ],
  },
  {
    judul: "Dapur",
    baris: [
      { kunci: "zona", label: "Zona waktu", ikon: GlobalIcon },
      { kunci: "batas", label: "Batas jam pesan", ikon: Clock01Icon },
      { kunci: "kapasitas", label: "Kapasitas sehari", ikon: KitchenUtensilsIcon },
    ],
  },
];

function periksa(kunci: Kunci, isi: Umum): string | null {
  const nilai = isi[kunci].trim();
  if (kunci === "nama" && !nilai) return "Isi nama usaha.";
  if (kunci === "email" && nilai && !emailSah(nilai))
    return "Tulis email seperti nama@contoh.id.";
  if (kunci === "telepon" && nilai && !teleponSah(nilai))
    return "Isi nomor telepon, 8 angka atau lebih.";
  if (kunci === "batas" && !nilai) return "Pilih jam batas pesan.";
  if (kunci === "kapasitas" && nilai === "0")
    return "Isi paling sedikit 1 porsi, atau pilih tanpa batas.";
  return null;
}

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
          className="inline-flex cursor-pointer items-center gap-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
          type="button"
        >
          <Lencana hijau={nilai === "Aktif"}>{nilai}</Lencana>
        </button>
      )}
    />
  );
}

const ambilLayanan = () => {
  const { statusLangganan, statusAcara } = muatPengaturanUsaha() ?? pengaturanAwal;
  return { statusLangganan, statusAcara };
};

/** Status layanan langsung tersimpan saat dipilih, seperti sakelar. */
function Layanan() {
  const { isi, ubah, selesai } = useDraf(ambilLayanan);
  if (!isi) return null;
  function pilih(baru: Partial<PengaturanUsaha>) {
    if (selesai(simpanPengaturanUsaha({ ...(muatPengaturanUsaha() ?? pengaturanAwal), ...baru }))) {
      ubah(baru);
    }
  }
  const baris = [
    { judul: "Katering Langganan", ikon: Storefront, kunci: "statusLangganan" },
    { judul: "Katering Acara", ikon: Package, kunci: "statusAcara" },
  ] as const;
  return (
    <Bagian
      judul="Layanan"
      keterangan="Pesanan baru hanya masuk saat layanannya Aktif. Mematikan layanan tidak membatalkan pesanan yang berjalan."
    >
      <Kartu>
        {baris.map(({ judul, ikon, kunci }, i) => (
          <div key={kunci}>
            {i > 0 ? <Pemisah /> : null}
            <Baris
              ikon={ikon}
              judul={judul}
              kanan={
                <PilihStatus
                  label={`Status ${judul}`}
                  nilai={isi[kunci]}
                  onChange={(nilai) => pilih({ [kunci]: nilai })}
                />
              }
              keterangan={
                isi[kunci] === "Aktif"
                  ? "Menerima pesanan baru"
                  : "Tidak menerima pesanan baru"
              }
            />
          </div>
        ))}
      </Kartu>
    </Bagian>
  );
}

export default function DashboardPengaturan() {
  const { isi, ubah, berubah, buang, selesai } = useDraf(muatUmum);
  const [buka, setBuka] = useState<{ kunci: Kunci; lama: string } | null>(null);
  const [baru, setBaru] = useState<Kunci | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [subhalaman, setSubhalaman] = useState<SubHalamanUmum | null>(null);

  if (subhalaman) {
    const Halaman = {
      "log-perubahan": HalamanLogPerubahan,
      "pusat-bantuan": HalamanPusatBantuan,
      "pekerjakan-mitra": HalamanPekerjakanMitra,
      "log-aktivitas": HalamanLogAktivitas,
    }[subhalaman];
    return <Halaman onKembali={() => setSubhalaman(null)} />;
  }

  /** Salah bila baris yang terbuka belum benar, jadi tetap terbuka. */
  function tutup(): boolean {
    if (!buka || !isi) return true;
    const pesan = periksa(buka.kunci, isi);
    setGalat(pesan);
    if (pesan) return false;
    setBaru(isi[buka.kunci] === buka.lama ? null : buka.kunci);
    setBuka(null);
    return true;
  }

  function batal() {
    if (buka) ubah({ [buka.kunci]: buka.lama });
    setGalat(null);
    setBuka(null);
  }

  function simpan() {
    if (!isi || !tutup()) return false;
    const usaha = muatPengaturanUsaha() ?? pengaturanAwal;
    const batasLama = batasSekarang(muatLangganan(ID_USAHA));
    const berhasil =
      simpanAturan(ID_USAHA, {
        kontak: { email: isi.email, telepon: isi.telepon, alamat: isi.alamat },
        awalanPesanan: isi.awalan,
        terimaOtomatis: isi.terima === "otomatis",
        zona: isi.zona as Zona,
        kapasitas: isi.kapasitas ? Number(isi.kapasitas) : null,
      }) &&
      simpanIdentitas({ nama: isi.nama.trim() }) &&
      (usaha.wilayah === isi.wilayah.trim() ||
        simpanPengaturanUsaha({ ...usaha, wilayah: isi.wilayah.trim() })) &&
      (batasLama === isi.batas || !aturBatas(ID_USAHA, isi.batas).galat);
    if (berhasil) setBaru(null);
    return selesai(berhasil);
  }

  const contohKode = (n: number) =>
    isi ? kodePesanan({ awalan: isi.awalan, nomor: n }) : "";
  const nomorBerikut = isi ? (muatPesanan(ID_USAHA)[0]?.nomor ?? 1000) + 1 : 1001;

  function tulis(kunci: Kunci): string {
    if (!isi) return "";
    if (kunci === "awalan")
      return [0, 1, 2].map((n) => contohKode(nomorBerikut + n)).join(", ");
    if (kunci === "terima") return labelDari(caraTerima, isi.terima);
    if (kunci === "zona") return labelDari(zonaWaktu, isi.zona);
    if (kunci === "batas") return `Untuk besok, tutup jam ${jamTeks(isi.batas)}`;
    if (kunci === "kapasitas")
      return isi.kapasitas ? `${isi.kapasitas} porsi` : "Tanpa batas";
    return isi[kunci] || "Belum diisi";
  }

  function isian(kunci: Kunci, label: string): ReactNode {
    if (!isi) return null;
    const pasang = (nilai: string) => {
      setGalat(null);
      ubah({ [kunci]: nilai });
    };
    const sifat = {
      "aria-invalid": galat ? true : undefined,
      "aria-label": label,
      onChange: (e: { target: { value: string } }) => pasang(e.target.value),
      value: isi[kunci],
    };
    switch (kunci) {
      case "alamat":
        return (
          <textarea
            {...sifat}
            className={`${gayaTeksPanjang} min-h-20`}
            maxLength={batasAturan.alamat}
            placeholder="Jalan, kelurahan, kota"
          />
        );
      case "terima":
        return (
          <>
            <Keping label={label} nama={kunci} nilai={isi.terima} onUbah={pasang} pilihan={caraTerima} />
            <Catatan>
              {isi.terima === "otomatis"
                ? "Pesanan langsung diterima. Kamu tinggal mengisi ongkirnya."
                : "Kamu memutuskan setiap pesanan di halaman Pesanan."}
            </Catatan>
          </>
        );
      case "zona":
        return (
          <>
            <Keping label={label} nama={kunci} nilai={isi.zona} onUbah={pasang} pilihan={zonaWaktu} />
            <Catatan>Checkout memakai jam ini untuk menutup pesanan.</Catatan>
          </>
        );
      case "batas":
        return (
          <>
            <Keping
              label={label}
              nama={kunci}
              nilai={isi.batas}
              onUbah={pasang}
              pilihan={jamUmum.map((jam) => ({ nilai: jam, label: jamTeks(jam) }))}
            />
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-[#4a4a4a]">
              <label htmlFor="jam-lain">Jam lain</label>
              <PilihJam className="max-w-32" id="jam-lain" nilai={isi.batas} onUbah={pasang} />
            </div>
            <Catatan>
              Pesanan dan perubahan langganan untuk besok ditutup pada jam ini.
            </Catatan>
          </>
        );
      case "kapasitas": {
        const angka = Number(isi.kapasitas || 0);
        const geser = (n: number) =>
          pasang(String(Math.min(batasAturan.kapasitas, Math.max(1, angka + n))));
        const tombol =
          "grid size-8 cursor-pointer place-items-center rounded-full bg-[#f1f1f1] text-[#101010] transition-[background-color,scale] hover:bg-[#e3e3e3] active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-10 motion-reduce:transition-none";
        return (
          <>
            <Keping
              label={label}
              nama={kunci}
              nilai={isi.kapasitas ? "batas" : "bebas"}
              onUbah={(v) => pasang(v === "batas" ? "80" : "")}
              pilihan={[
                { nilai: "bebas", label: "Tanpa batas" },
                { nilai: "batas", label: "Dibatasi" },
              ]}
            />
            {isi.kapasitas ? (
              <div className="mt-3 flex items-center gap-2 text-[13px] text-[#4a4a4a]">
                <button aria-label="Kurangi 5 porsi" className={tombol} onClick={() => geser(-5)} type="button">
                  <HugeiconsIcon aria-hidden="true" icon={MinusSignIcon} size={15} strokeWidth={2} />
                </button>
                <input
                  aria-invalid={galat ? true : undefined}
                  aria-label="Porsi sehari"
                  className={`${gayaIsian} w-20! text-center tabular-nums`}
                  inputMode="numeric"
                  onChange={(e) =>
                    pasang(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 4) || "0")
                  }
                  value={isi.kapasitas}
                />
                <button aria-label="Tambah 5 porsi" className={tombol} onClick={() => geser(5)} type="button">
                  <HugeiconsIcon aria-hidden="true" icon={PlusSignIcon} size={15} strokeWidth={2} />
                </button>
                porsi
              </div>
            ) : null}
            <Catatan>
              Checkout menolak pesanan acara yang melewati batas ini. Porsi
              langganan hari itu ikut dihitung.
            </Catatan>
          </>
        );
      }
      case "awalan":
        return (
          <>
            <input
              {...sifat}
              className={`${gayaIsian} max-w-40`}
              maxLength={batasAturan.awalan}
              onChange={(e) => pasang(rapikanAwalan(e.target.value))}
              placeholder="AFH-"
            />
            <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 text-[13px] text-[#4a4a4a]">
              Pesanan berikutnya:
              <AngkaGulir className="font-semibold text-[#101010]">
                {contohKode(nomorBerikut)}
              </AngkaGulir>
            </p>
          </>
        );
      default:
        return (
          <input
            {...sifat}
            autoComplete="off"
            className={gayaIsian}
            maxLength={
              { nama: NAMA_MAKSIMAL, email: batasAturan.email, telepon: batasAturan.telepon, wilayah: WILAYAH_MAKSIMAL }[
                kunci
              ]
            }
            placeholder={
              { nama: "Nama usaha", email: "nama@contoh.id", telepon: "0812...", wilayah: "Contoh: Kota Bandung" }[
                kunci
              ]
            }
            type={kunci === "email" ? "email" : kunci === "telepon" ? "tel" : "text"}
          />
        );
    }
  }

  return (
    <HalamanPengaturan ikon={Settings01Icon} judul="Umum" sempit siap={isi !== null}>
      {isi
        ? kelompok.map((k) => (
            <Bagian judul={k.judul} keterangan={k.keterangan} key={k.judul}>
              <Kartu>
                {k.baris.map(({ kunci, label, ikon }) => (
                  <BarisUbah
                    baru={baru === kunci}
                    buka={buka?.kunci === kunci}
                    galat={galat}
                    ikon={ikon}
                    key={kunci}
                    label={label}
                    nilai={tulis(kunci)}
                    onBatal={batal}
                    onBuka={() => {
                      if (tutup()) setBuka({ kunci, lama: isi[kunci] });
                    }}
                    onSelesai={tutup}
                    redup={buka !== null && buka.kunci !== kunci}
                  >
                    {isian(kunci, label)}
                  </BarisUbah>
                ))}
              </Kartu>
            </Bagian>
          ))
        : null}
      <Layanan />
      <SumberDaya onBuka={setSubhalaman} />
      {isi ? (
        <BilahSimpan
          berubah={berubah}
          onBuang={() => {
            setBuka(null);
            setGalat(null);
            setBaru(null);
            buang();
          }}
          onSimpan={simpan}
        />
      ) : null}
    </HalamanPengaturan>
  );
}
