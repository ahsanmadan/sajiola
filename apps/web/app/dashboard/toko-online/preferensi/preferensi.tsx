"use client";

import { SlidersHorizontal } from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  muatAkses,
  SANDI_MAKSIMAL,
  simpanAkses,
  type AksesToko,
} from "@/app/_pelanggan/akses-toko";
import {
  BERKAS_MAKSIMAL,
  jenisGambar,
  simpanGambar,
} from "@/app/_pelanggan/gambar";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../../_usaha/pengaturan-usaha";
import {
  batasPreferensi,
  hariIni,
  muatPreferensi,
  sedangTutup,
  simpanPreferensi,
  type PreferensiToko,
} from "../../../_usaha/preferensi-toko";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";
import { Bagian, Kartu, Sakelar } from "../../pengaturan/components/potongan";
import { BilahSimpan } from "../bilah-simpan";
import { namaToko } from "../data";
import { pilAbu } from "../gaya";
import { Isian } from "../isian";
import { KartuTautan } from "../kartu-tautan";

type Isi = PreferensiToko & AksesToko;

export function Preferensi() {
  const [toko, setToko] = useState<{ nama: string; alamat: string } | null>(null);
  const [awal, setAwal] = useState<Isi | null>(null);
  const [isi, setIsi] = useState<Isi | null>(null);
  const [dicoba, setDicoba] = useState(false);

  useEffect(() => {
    const p = muatPreferensi(ID_USAHA);
    // Tanggal buka lagi sudah lewat: tokonya sudah buka sendiri.
    const data = {
      ...p,
      ...muatAkses(ID_USAHA),
      tutup: sedangTutup(p),
      bukaLagi: sedangTutup(p) ? p.bukaLagi : "",
    };
    setAwal(data);
    setIsi(data);
    setToko({
      nama: namaToko(),
      alamat: `/usaha/${(muatPengaturanUsaha() ?? pengaturanAwal).slug}`,
    });
  }, []);

  const kepala = (
    <header className="sticky top-0 z-20 flex min-h-14 items-center border-b border-[#ebebeb] bg-white px-4 py-2 md:rounded-t-2xl">
      <DashboardPageHeading
        icon={<SlidersHorizontal aria-hidden="true" size={20} />}
        title="Preferensi"
      />
    </header>
  );

  if (!toko || !awal || !isi) {
    return (
      <>
        {kepala}
        <p className="px-4 py-6 text-[13px] text-[#4a4a4a]" role="status">
          Memuat preferensi
        </p>
      </>
    );
  }

  const ubah = (sebagian: Partial<Isi>) => setIsi({ ...isi, ...sebagian });
  const besok = hariIni(new Date(Date.now() + 86_400_000));
  const galatSandi =
    isi.privat && !isi.sandi.trim() ? "Toko privat wajib punya kata sandi." : null;
  const galatTanggal =
    isi.tutup && isi.bukaLagi && isi.bukaLagi < besok
      ? "Pilih paling cepat besok."
      : null;

  function simpan() {
    if (!isi) return false;
    setDicoba(true);
    if (galatSandi || galatTanggal) {
      document
        .getElementById(galatSandi ? "sandi" : "buka-lagi")
        ?.focus();
      return false;
    }
    const data = {
      ...isi,
      sandi: isi.sandi.trim(),
      bukaLagi: isi.tutup ? isi.bukaLagi : "",
    };
    const akses = simpanAkses(ID_USAHA, data);
    if (!akses || !simpanPreferensi(ID_USAHA, data)) {
      // Jangan sampai akses toko berubah padahal dikabarkan belum tersimpan.
      if (akses && awal) simpanAkses(ID_USAHA, awal);
      toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");
      return false;
    }
    setAwal(data);
    setIsi(data);
    setDicoba(false);
    return true;
  }

  async function pilihGambar(berkas: File | undefined) {
    if (!berkas) return;
    if (!jenisGambar.includes(berkas.type) || berkas.size > BERKAS_MAKSIMAL) {
      toast.error("Pakai gambar PNG, JPG, atau WebP paling besar 10 MB.");
      return;
    }
    try {
      const gambarBagikan = await simpanGambar(berkas, 1200);
      setIsi((kini) => kini && { ...kini, gambarBagikan });
    } catch {
      toast.error("Gambar belum tersimpan. Coba gambar lain.");
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      {kepala}
      <BilahSimpan
        berubah={JSON.stringify(isi) !== JSON.stringify(awal)}
        onBuang={() => {
          setIsi(awal);
          setDicoba(false);
        }}
        onSimpan={simpan}
      />
      <div className="masuk-halaman mx-auto w-full max-w-[832px] px-4 py-6 md:py-8">
        <Bagian judul="Akses toko">
          <Kartu className="p-4">
            <Saklar
              keterangan="Hanya yang punya kata sandi bisa membukanya."
              label="Toko privat"
              nilai={isi.privat}
              onUbah={(privat) => ubah({ privat })}
            />
            <Buka tampil={isi.privat}>
              <Isian
                galat={dicoba ? galatSandi : null}
                id="sandi"
                label="Kata sandi"
                maks={SANDI_MAKSIMAL}
                nilai={isi.sandi}
                onUbah={(sandi) => ubah({ sandi })}
              />
              <Isian
                id="pesan-privat"
                label="Pesan untuk pengunjung"
                maks={batasPreferensi.pesanPrivat}
                nilai={isi.pesanPrivat}
                onUbah={(pesanPrivat) => ubah({ pesanPrivat })}
                panjang
              />
            </Buka>
          </Kartu>
        </Bagian>

        <Bagian judul="Tutup sementara">
          <Kartu className="p-4">
            <Saklar
              keterangan="Menu tetap terlihat, tetapi checkout ditahan."
              label="Tutup toko sementara"
              nilai={isi.tutup}
              onUbah={(tutup) => ubah({ tutup })}
            />
            <Buka tampil={isi.tutup}>
              <Isian
                id="pesan-tutup"
                label="Pesan untuk pengunjung"
                maks={batasPreferensi.pesanTutup}
                nilai={isi.pesanTutup}
                onUbah={(pesanTutup) => ubah({ pesanTutup })}
                panjang
              />
              <Isian
                bantuan="Toko buka otomatis pada tanggal ini. Kosongkan bila ingin membukanya manual."
                galat={galatTanggal}
                id="buka-lagi"
                label="Tanggal buka lagi"
                min={besok}
                nilai={isi.bukaLagi}
                onUbah={(bukaLagi) => ubah({ bukaLagi })}
                type="date"
              />
            </Buka>
          </Kartu>
        </Bagian>

        <Bagian
          judul="Tautan yang dibagikan"
          keterangan="Kartu di aplikasi chat baru berlaku setelah toko tersambung ke server."
        >
          <Kartu className="grid gap-4 p-4 md:grid-cols-2">
            <div className="grid content-start gap-3">
              <div className="flex flex-wrap gap-2">
                <label
                  className={`${pilAbu} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#101010]`}
                >
                  {isi.gambarBagikan ? "Ganti gambar" : "Pilih gambar"}
                  <input
                    accept={jenisGambar.join(",")}
                    className="sr-only"
                    onChange={(e) => {
                      void pilihGambar(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                    type="file"
                  />
                </label>
                {isi.gambarBagikan ? (
                  <button
                    className={pilAbu}
                    onClick={() => ubah({ gambarBagikan: "" })}
                    type="button"
                  >
                    Hapus gambar
                  </button>
                ) : null}
              </div>
              <Isian
                id="judul-bagikan"
                label="Judul"
                maks={batasPreferensi.judulBagikan}
                nilai={isi.judulBagikan}
                onUbah={(judulBagikan) => ubah({ judulBagikan })}
                placeholder={toko.nama}
              />
              <Isian
                id="deskripsi-bagikan"
                label="Keterangan"
                maks={batasPreferensi.deskripsiBagikan}
                nilai={isi.deskripsiBagikan}
                onUbah={(deskripsiBagikan) => ubah({ deskripsiBagikan })}
                panjang
              />
            </div>
            <KartuTautan
              alamat={toko.alamat}
              gambar={isi.gambarBagikan}
              judul={isi.judulBagikan.trim() || toko.nama}
              keterangan={isi.deskripsiBagikan}
            />
          </Kartu>
        </Bagian>
      </div>
    </MotionConfig>
  );
}

function Saklar({
  label,
  keterangan,
  nilai,
  onUbah,
}: {
  label: string;
  keterangan: string;
  nilai: boolean;
  onUbah: (nilai: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span className="text-[13px] leading-5">
        <span className="block font-medium text-[#101010]">{label}</span>
        <span className="block text-[#4a4a4a]">{keterangan}</span>
      </span>
      <Sakelar checked={nilai} label={label} onChange={onUbah} />
    </label>
  );
}

function Buka({ tampil, children }: { tampil: boolean; children: ReactNode }) {
  const diam = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {tampil ? (
        <motion.div
          animate={{ height: "auto", opacity: 1 }}
          className="-mx-1 overflow-hidden px-1"
          exit={{ height: 0, opacity: 0 }}
          initial={{ height: 0, opacity: 0 }}
          transition={{ duration: diam ? 0 : 0.35, ease: [0.2, 0.8, 0, 1] }}
        >
          <div className="grid gap-3 pt-3">{children}</div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
