"use client";

import { ArrowLeft } from "@phosphor-icons/react";
import { motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  alamatHalaman,
  DESKRIPSI_MAKSIMAL,
  duplikatHalamanLain,
  HALAMAN_MAKSIMAL,
  hapusHalamanLain,
  JUDUL_MAKSIMAL,
  muatHalamanLain,
  periksaAlamat,
  pulihkanHalamanLain,
  statusHalaman,
  ubahHalamanLain,
  type HalamanLain,
} from "@/app/_pelanggan/halaman-lain";
import { LIHAT_SAJA } from "@/app/_pelanggan/simpanan-halaman";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../../../_usaha/pengaturan-usaha";
import { muatPreferensi } from "../../../../_usaha/preferensi-toko";
import { Bagian, Kartu } from "../../../pengaturan/components/potongan";
import { BilahSimpan } from "../../bilah-simpan";
import { alamatEditor, fokus, pilAbu, pilTerang } from "../../gaya";
import { Isian } from "../../isian";
import { KartuTautan } from "../../kartu-tautan";
import { Pratinjau } from "../../pratinjau";
import { Status } from "../status";
import { ikonHapus } from "@/components/ui/sonner";
import { RangkaFormulir } from "../../../components/rangka";

const daftar = "/dashboard/toko-online/halaman";

const isianDari = ({ judul, slug, deskripsi, terlihat }: HalamanLain) => ({
  judul,
  slug,
  deskripsi,
  terlihat,
});

export function RincianHalaman({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<{
    halaman: HalamanLain | null;
    lain: HalamanLain[];
    toko: string;
    gambar: string;
  } | null>(null);
  const [isi, setIsi] = useState<ReturnType<typeof isianDari> | null>(null);

  function muat() {
    const semua = muatHalamanLain(ID_USAHA);
    const halaman = semua.find((h) => h.id === id) ?? null;
    setData({
      halaman,
      lain: semua.filter((h) => h.id !== id),
      toko: (muatPengaturanUsaha() ?? pengaturanAwal).slug,
      gambar: muatPreferensi(ID_USAHA).gambarBagikan,
    });
    setIsi(halaman && isianDari(halaman));
  }

  // Dipasang ulang tiap ganti id (lihat `key` di page.tsx).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(muat, []);

  if (!data) {
    return (
      <RangkaFormulir label="Memuat halaman" />
    );
  }
  const { halaman, lain, toko } = data;
  if (!halaman || !isi) {
    return (
      <div className="flex flex-col items-start gap-3 px-4 py-6 text-[13px] text-[#4a4a4a]">
        <h1 className="text-base font-semibold text-[#101010]">
          Halaman tidak ditemukan
        </h1>
        <p>Halaman ini sudah dihapus atau alamatnya salah.</p>
        <Link className={pilAbu} href={daftar}>
          Kembali ke daftar halaman
        </Link>
      </div>
    );
  }

  const status = statusHalaman(halaman);
  const berubah =
    JSON.stringify(isi) !== JSON.stringify(isianDari(halaman));
  const galatJudul = isi.judul.trim() ? null : "Isi judul halaman.";
  const galatAlamat = periksaAlamat(isi.slug, lain);
  const lihat = alamatHalaman(toko, halaman.slug);
  const ubah = (sebagian: Partial<NonNullable<typeof isi>>) =>
    setIsi({ ...isi, ...sebagian });
  const penuhAtauDiblokir = () =>
    toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");

  function simpan() {
    if (!isi) return false;
    if (galatJudul || galatAlamat) {
      document.getElementById(galatJudul ? "judul" : "alamat")?.focus();
      return false;
    }
    if (!ubahHalamanLain(ID_USAHA, [id], isi)) {
      penuhAtauDiblokir();
      return false;
    }
    muat();
    return true;
  }

  function duplikat() {
    const salinan = duplikatHalamanLain(ID_USAHA, id);
    if (!salinan) {
      toast.error(
        muatHalamanLain(ID_USAHA).length >= HALAMAN_MAKSIMAL
          ? `Sudah ${HALAMAN_MAKSIMAL} halaman. Hapus satu dulu.`
          : "Salinan belum dibuat. Penyimpanan browser penuh atau diblokir.",
      );
      return;
    }
    toast.success("Salinan dibuat sebagai draf");
    router.push(`${daftar}/${salinan.id}`);
  }

  function hapus() {
    const dihapus = hapusHalamanLain(ID_USAHA, [id]);
    if (!dihapus) return penuhAtauDiblokir();
    toast.success("Halaman dihapus", {
      icon: ikonHapus,
      action: {
        label: "Urungkan",
        onClick: () => {
          if (!pulihkanHalamanLain(ID_USAHA, dihapus)) penuhAtauDiblokir();
          // Daftar halaman yang sedang terbuka membaca ulang.
          else window.dispatchEvent(new Event("storage"));
        },
      },
    });
    router.push(daftar);
  }

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center gap-2 border-b border-[#ebebeb] bg-white px-4 py-2 md:rounded-t-2xl">
        <Link
          aria-label="Kembali ke daftar halaman"
          className={`grid size-8 place-items-center rounded-full text-[#101010] hover:bg-[#f2f2f2] max-md:size-11 ${fokus}`}
          href={daftar}
        >
          <ArrowLeft aria-hidden="true" size={16} weight="bold" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-base font-semibold text-[#101010]">
          {halaman.judul}
        </h1>
        <div className="flex items-center justify-end gap-2 max-md:w-full">
          <Status nilai={status} />
          <button
            className={`${pilTerang} disabled:cursor-not-allowed disabled:opacity-50`}
            disabled={berubah}
            onClick={duplikat}
            title={berubah ? "Simpan atau buang perubahan dulu" : undefined}
            type="button"
          >
            Duplikat
          </button>
          {status === "Terlihat" ? (
            <a className={pilTerang} href={lihat} rel="noreferrer" target="_blank">
              Lihat
            </a>
          ) : null}
        </div>
      </header>

      <BilahSimpan
        berubah={berubah}
        onBuang={() => setIsi(isianDari(halaman))}
        onSimpan={simpan}
      />

      <div className="masuk-halaman mx-auto grid w-full max-w-[997px] items-start gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]">
            <Pratinjau alamat={lihat} key={halaman.diperbarui} tanda={LIHAT_SAJA} />
            <div className="absolute inset-x-0 bottom-0 flex justify-center bg-linear-to-t from-black/60 to-transparent p-4 pt-12">
              <Link
                className={pilTerang}
                href={`${alamatEditor}?halaman=${id}`}
              >
                Atur isi halaman
              </Link>
            </div>
          </div>
          <div className="mt-6">
            <Bagian judul="Tautan halaman">
              <Kartu className="grid gap-3 p-4">
                <Isian
                  galat={galatJudul}
                  id="judul"
                  label="Judul"
                  maks={JUDUL_MAKSIMAL}
                  nilai={isi.judul}
                  onUbah={(judul) => ubah({ judul })}
                />
                <Isian
                  awalan={`/usaha/${toko}/`}
                  bantuan={
                    halaman.terbit && isi.slug !== halaman.slug
                      ? "Tautan lama tidak akan terbuka lagi setelah disimpan."
                      : undefined
                  }
                  galat={galatAlamat}
                  id="alamat"
                  label="Alamat"
                  nilai={isi.slug}
                  onUbah={(teks) =>
                    ubah({
                      slug: teks.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
                    })
                  }
                />
                <Isian
                  id="deskripsi"
                  label="Keterangan"
                  maks={DESKRIPSI_MAKSIMAL}
                  nilai={isi.deskripsi}
                  onUbah={(deskripsi) => ubah({ deskripsi })}
                  panjang
                />
              </Kartu>
            </Bagian>
          </div>
        </div>

        <div className="min-w-0">
          <Bagian judul="Tampilan di toko">
            <Kartu className="p-4">
              <fieldset className="m-0 flex rounded-full border-0 bg-[#f0f0f0] p-0.5">
                <legend className="sr-only">Tampilan di toko</legend>
                {[true, false].map((terlihat) => (
                  <label
                    className="relative flex min-h-8 flex-1 cursor-pointer items-center justify-center rounded-full text-[13px] font-medium text-[#101010] has-focus-visible:outline-2 has-focus-visible:outline-[#101010] max-md:min-h-11"
                    key={String(terlihat)}
                  >
                    <input
                      checked={isi.terlihat === terlihat}
                      className="sr-only"
                      name="tampilan"
                      onChange={() => ubah({ terlihat })}
                      type="radio"
                    />
                    {isi.terlihat === terlihat ? (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.18)]"
                        layoutId="tampilan-halaman"
                      />
                    ) : null}
                    <span className="relative">
                      {terlihat ? "Terlihat" : "Tersembunyi"}
                    </span>
                  </label>
                ))}
              </fieldset>
              {status === "Draf" ? (
                <p className="mt-2 text-[12px] leading-[18px] text-[#4a4a4a]">
                  Masih draf. Tampil di toko setelah diterbitkan dari editor.
                </p>
              ) : null}
            </Kartu>
          </Bagian>
          <Bagian judul="Saat tautan dibagikan">
            <KartuTautan
              alamat={alamatHalaman(toko, isi.slug)}
              gambar={data.gambar}
              judul={isi.judul.trim() || halaman.judul}
              keterangan={isi.deskripsi}
            />
          </Bagian>
          <button
            className={`${pilAbu} mt-6 !text-[#8e1f0b]`}
            onClick={hapus}
            type="button"
          >
            Hapus halaman
          </button>
        </div>
      </div>
    </MotionConfig>
  );
}
