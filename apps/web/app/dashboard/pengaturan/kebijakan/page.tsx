"use client";

import {
  FileSecurityIcon,
  JusticeScale01Icon,
  LicenseIcon,
  LockIcon,
  MoneySendSquareIcon,
  TruckDeliveryIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { useState } from "react";
import {
  alamatKebijakan,
  batasAturan,
  belumLengkap,
  jenisKebijakan,
  muatAturan,
  simpanAturan,
  type AturanUsaha,
  type IdKebijakan,
} from "../../../_usaha/aturan-usaha";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import { BilahSimpan } from "../../toko-online/bilah-simpan";
import { BarisUbah } from "../components/baris-ubah";
import { HalamanPengaturan, Keping } from "../components/kerangka";
import { Bagian, Catatan, gayaTeksPanjang, Kartu, TombolPil } from "../components/potongan";
import { useDraf, useUsaha } from "../components/use-draf";
import { contohKebijakan } from "./contoh-kebijakan";

type Kebijakan = AturanUsaha["kebijakan"][IdKebijakan];

const ikon: Record<IdKebijakan, IconSvgElement> = {
  pembatalan: MoneySendSquareIcon,
  pengiriman: TruckDeliveryIcon,
  layanan: LicenseIcon,
  privasi: LockIcon,
  hukum: JusticeScale01Icon,
};

const muatKebijakan = () => muatAturan(ID_USAHA).kebijakan;

function periksa({ isi, tampil }: Kebijakan): string | null {
  if (!tampil) return null;
  if (!isi.trim()) return "Tulis isinya dulu, atau simpan sebagai draf.";
  return belumLengkap(isi)
    ? "Ganti semua bagian dalam kurung siku, misalnya [lama waktu], atau simpan sebagai draf."
    : null;
}

const tulis = ({ isi, tampil }: Kebijakan) =>
  !isi.trim() ? "Belum ditulis" : tampil ? "Tampil di toko" : "Draf, belum tampil";

export default function PengaturanKebijakan() {
  const { isi, ubah, berubah, buang, selesai } = useDraf(muatKebijakan);
  const usaha = useUsaha();
  const [tersimpan, setTersimpan] = useState(0);
  const [buka, setBuka] = useState<{ id: IdKebijakan; lama: Kebijakan } | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [baru, setBaru] = useState<IdKebijakan | null>(null);

  function pasang(id: IdKebijakan, sebagian: Partial<Kebijakan>) {
    if (!isi) return;
    setGalat(null);
    ubah({ [id]: { ...isi[id], ...sebagian } });
  }

  /** Salah bila kebijakan yang terbuka belum benar, jadi tetap terbuka. */
  function tutup(): boolean {
    if (!buka || !isi) return true;
    const kini = isi[buka.id];
    const pesan = periksa(kini);
    setGalat(pesan);
    if (pesan) return false;
    setBaru(kini === buka.lama ? null : buka.id);
    setBuka(null);
    return true;
  }

  function batal() {
    if (buka) ubah({ [buka.id]: buka.lama });
    setGalat(null);
    setBuka(null);
  }

  function simpan() {
    if (!isi || !tutup()) return false;
    const berhasil = simpanAturan(ID_USAHA, { kebijakan: isi });
    if (berhasil) {
      setBaru(null);
      setTersimpan((n) => n + 1);
    }
    return selesai(berhasil, muatKebijakan);
  }

  return (
    <HalamanPengaturan ikon={FileSecurityIcon} judul="Kebijakan" sempit siap={isi !== null}>
      {isi ? (
        <>
          <Bagian
            judul="Kebijakan toko"
            keterangan="Yang ditampilkan punya halaman sendiri, dengan tautan di kaki toko dan di checkout."
          >
            <Kartu>
              {jenisKebijakan.map(({ id, label }) => {
                const k = isi[id];
                return (
                  <BarisUbah
                    baru={baru === id}
                    buka={buka?.id === id}
                    galat={galat}
                    ikon={ikon[id]}
                    key={id}
                    label={label}
                    nilai={tulis(k)}
                    onBatal={batal}
                    onBuka={() => {
                      if (tutup()) setBuka({ id, lama: isi[id] });
                    }}
                    onSelesai={tutup}
                    redup={buka !== null && buka.id !== id}
                  >
                    <textarea
                      aria-invalid={galat ? true : undefined}
                      aria-label={`Isi ${label}`}
                      className={`${gayaTeksPanjang} min-h-64`}
                      maxLength={batasAturan.kebijakan}
                      onChange={(e) => pasang(id, { isi: e.target.value })}
                      placeholder="Tulis isi kebijakan di sini"
                      value={k.isi}
                    />
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
                      <Keping
                        label={`Tampilan ${label}`}
                        nama={`tampil-${id}`}
                        nilai={k.tampil ? "ya" : "tidak"}
                        onUbah={(v) => pasang(id, { tampil: v === "ya" })}
                        pilihan={[
                          { nilai: "tidak", label: "Draf" },
                          { nilai: "ya", label: "Tampil di toko" },
                        ]}
                      />
                      {k.isi.trim() ? null : (
                        <TombolPil onClick={() => pasang(id, { isi: contohKebijakan[id] })}>
                          Mulai dari contoh
                        </TombolPil>
                      )}
                    </div>
                  </BarisUbah>
                );
              })}
            </Kartu>
            <Catatan>
              Contoh kebijakan bukan nasihat hukum. Sesuaikan dengan cara kerja usahamu sebelum
              ditampilkan.
            </Catatan>
          </Bagian>
          {usaha ? <Tautan key={tersimpan} slug={usaha.slug} /> : null}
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
        </>
      ) : null}
    </HalamanPengaturan>
  );
}

/** Halaman kebijakan yang sudah tersimpan dan bisa dibuka pelanggan. */
function Tautan({ slug }: { slug: string }) {
  const [kebijakan] = useState(muatKebijakan);
  const tampil = jenisKebijakan.filter(({ id }) => kebijakan[id].tampil);
  if (tampil.length === 0) return null;
  return (
    <Bagian judul="Lihat di toko">
      <ul className="flex list-none flex-wrap gap-2 p-0">
        {tampil.map(({ id, label }) => (
          <li key={id}>
            <Link
              className="inline-flex h-8 items-center rounded-full bg-[#f1f1f1] px-3.5 text-[13px] font-semibold text-[#101010] no-underline transition-colors hover:bg-[#e7e7e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] max-md:h-10"
              href={alamatKebijakan(slug, id)}
              target="_blank"
            >
              {label}
              <span className="sr-only">, tab baru</span>
            </Link>
          </li>
        ))}
      </ul>
    </Bagian>
  );
}
