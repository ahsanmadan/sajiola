"use client";

import { ImageSquare, Info, SlidersHorizontal } from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  muatAkses,
  SANDI_MAKSIMAL,
  simpanAkses,
  type AksesToko,
} from "@/app/_pelanggan/akses-toko";
import {
  BERKAS_MAKSIMAL,
  GambarToko,
  jenisGambar,
  simpanGambar,
} from "@/app/_pelanggan/gambar";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  alamatPublik,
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
import { Kartu, Sakelar } from "../../pengaturan/components/potongan";
import { BilahSimpan } from "../bilah-simpan";
import { namaToko } from "../data";
import { bilahAtas, fokus, pilTerang } from "../gaya";
import { Isian } from "../isian";
import { RangkaSetelan } from "../../components/rangka";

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
    <header className={bilahAtas}>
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
        <div className="mx-auto w-full max-w-[832px] px-4 py-6 md:py-8">
          <RangkaSetelan label="Memuat preferensi" />
        </div>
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
        <section>
          <Judul info="Siapa yang bisa membuka toko dan kapan pesanan diterima.">Akses toko</Judul>
          <Kartu className="mt-2.5 divide-y divide-[#ebebeb] px-4 sm:px-5">
            <div className="py-4">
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
            </div>
            <div className="py-4">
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
            </div>
          </Kartu>
        </section>

        <section className="mt-8">
          <Judul info="Perkiraan kartu saat tautan dikirim di aplikasi chat. Berlaku setelah toko tersambung ke server.">
            Pratinjau tautan
          </Judul>
          <Kartu className="mt-2.5 grid gap-x-6 gap-y-5 p-4 sm:p-5 md:grid-cols-2">
            <PratinjauTautan
              alamat={toko.alamat}
              gambar={isi.gambarBagikan}
              judul={isi.judulBagikan.trim() || toko.nama}
              keterangan={isi.deskripsiBagikan}
              onHapus={() => ubah({ gambarBagikan: "" })}
              onPilih={(berkas) => void pilihGambar(berkas)}
            />
            <div className="grid content-start gap-2">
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
          </Kartu>
        </section>
      </div>
    </MotionConfig>
  );
}

/** Judul di luar kartu, penjelasannya muncul saat ikonnya disorot atau ditekan. */
function Judul({ info, children }: { info: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className="flex items-center gap-1">
      <h2 className="text-[15px] leading-6 font-semibold text-[#101010]">{children}</h2>
      <span className="group/info relative inline-flex">
        <button
          aria-describedby={id}
          aria-label={`Tentang ${children}`}
          className={`grid size-7 cursor-help place-items-center rounded-full text-[#616161] hover:text-[#101010] max-md:size-10 ${fokus}`}
          type="button"
        >
          <Info aria-hidden="true" size={15} />
        </button>
        <span
          className="pointer-events-none absolute top-[calc(100%+4px)] left-1/2 z-20 w-max max-w-56 origin-top -translate-x-1/2 scale-95 rounded-xl bg-[#101010] px-3 py-1.5 text-xs leading-4 font-medium text-white opacity-0 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/info:scale-100 group-hover/info:opacity-100 group-focus-within/info:scale-100 group-focus-within/info:opacity-100 motion-reduce:transition-none"
          id={id}
          role="tooltip"
        >
          {info}
        </span>
      </span>
    </div>
  );
}

/** Seluruh gambarnya bisa ditekan. Tombolnya muncul saat disorot, atau selalu di layar sentuh. */
function PratinjauTautan({
  alamat,
  gambar,
  judul,
  keterangan,
  onPilih,
  onHapus,
}: {
  alamat: string;
  gambar: string;
  judul: string;
  keterangan: string;
  onPilih: (berkas: File | undefined) => void;
  onHapus: () => void;
}) {
  const saatDisorot =
    "transition-[opacity,background-color,box-shadow] pointer-fine:opacity-0 group-hover/gambar:opacity-100 group-focus-within/gambar:opacity-100";
  return (
    <div className="min-w-0 self-start overflow-hidden rounded-2xl bg-[#f4f5f4]">
      <div className="group/gambar relative aspect-[1.91/1] overflow-hidden bg-[#eaedea]">
        {gambar ? (
          <GambarToko
            alt=""
            className="object-cover"
            fill
            sizes="(min-width: 768px) 380px, 100vw"
            src={gambar}
          />
        ) : (
          <ImageSquare
            aria-hidden="true"
            className="absolute inset-x-0 top-[24%] mx-auto max-md:top-[14%] text-[#9aa39c]"
            size={36}
            weight="light"
          />
        )}
        <label
          className={`absolute inset-0 flex cursor-pointer justify-center has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-[#101010] ${gambar ? "items-center" : "items-end pb-[16%]"}`}
        >
          <span className={`${pilTerang} ${gambar ? saatDisorot : ""}`}>
            {gambar ? "Ganti gambar" : "Tambahkan gambar"}
          </span>
          <input
            accept={jenisGambar.join(",")}
            className="sr-only"
            onChange={(e) => {
              onPilih(e.target.files?.[0]);
              e.target.value = "";
            }}
            type="file"
          />
        </label>
        {gambar ? (
          <button
            className={`absolute top-2 right-2 ${pilTerang} ${saatDisorot}`}
            onClick={onHapus}
            type="button"
          >
            Hapus<span className="sr-only"> gambar</span>
          </button>
        ) : null}
      </div>
      <div className="px-4 py-3 text-[13px] leading-5 wrap-anywhere">
        <p className="line-clamp-2 font-semibold text-[#101010]">{judul}</p>
        {keterangan ? (
          <p className="line-clamp-2 text-[#4a4a4a]">{keterangan}</p>
        ) : null}
        <p className="truncate text-xs text-[#616161]">{alamatPublik(alamat)}</p>
      </div>
    </div>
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
