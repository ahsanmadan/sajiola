"use client";

import {
  ArrowLeft,
  ArrowSquareOut,
  ArrowUUpLeft,
  ArrowUUpRight,
  DeviceMobile,
  Desktop,
  Palette,
  Rows,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useReducer, useRef, useState } from "react";
import { toast } from "sonner";
import { IsianDiTempat } from "@/app/dashboard/components/isian-di-tempat";
import { Toaster } from "@/components/ui/sonner";
import {
  definisiBagian,
  definisiBlok,
  periksaHalaman,
  type Halaman,
} from "@/app/_pelanggan/halaman";
import {
  alamatHalaman,
  muatHalamanLain,
  susunHalaman,
  ubahHalamanLain,
  type HalamanLain,
} from "@/app/_pelanggan/halaman-lain";
import { riwayat, riwayatBaru } from "@/app/_pelanggan/riwayat";
import {
  muatSimpanan,
  simpanHalaman,
  type AksiPratinjau,
  type SimpananHalaman,
} from "@/app/_pelanggan/simpanan-halaman";
import { gantiTema, temaAwal } from "@/app/_pelanggan/tema-awal";
import * as ubahan from "@/app/_pelanggan/ubah-halaman";
import {
  ID_USAHA,
  muatPengaturanUsaha,
} from "@/app/_usaha/pengaturan-usaha";
import { alamatToko, cariToko } from "@/app/toko/components/data-toko";
import { Bingkai, type JenisLayar } from "./bingkai";
import { DaftarBagian } from "./daftar-bagian";
import { Formulir } from "./formulir";
import { PanelTema } from "./panel-tema";
import { fokus, TombolIkon } from "./potongan";
import { TambahBagian } from "./tambah-bagian";
import { RangkaToko } from "@/app/_pelanggan/rangka";
import { jagaGambar } from "@/app/dashboard/galeri/use-galeri";
import { Tulang } from "@/components/ui/rangka";

const contoh = cariToko(ID_USAHA)!.halaman;
const PANEL_TEMA = "panel-tema";
const RINGKASAN = "/dashboard/toko-online";
const DAFTAR_HALAMAN = `${RINGKASAN}/halaman`;

const tombolPil =
  "inline-flex min-h-8 cursor-pointer items-center justify-center rounded-full px-4 text-[13px] leading-5 font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45 max-lg:min-h-11";

/**
 * Isi yang diatur editor: beranda toko, atau halaman tambahan bila `id` diisi.
 * `null` berarti halaman tambahan itu tidak ada.
 */
function muatIsi(id: string | null) {
  const beranda = muatSimpanan(ID_USAHA, contoh);
  if (id === null) return { lain: null, awal: contoh, simpanan: beranda };
  const lain = muatHalamanLain(ID_USAHA).find((h) => h.id === id);
  if (!lain) return null;
  const susun = (bagian: Halaman["bagian"]) =>
    susunHalaman(beranda.terbit ?? contoh, bagian);
  return {
    lain,
    awal: susun([]),
    simpanan: {
      draf: lain.draf && susun(lain.draf),
      terbit: lain.terbit && susun(lain.terbit),
      diterbitkan: null,
    },
  };
}

const sama = (a: Halaman | null, b: Halaman | null) =>
  JSON.stringify(a) === JSON.stringify(b);

const sedangMengetik = (e: KeyboardEvent) =>
  e.target instanceof HTMLElement &&
  (e.target.matches("textarea, input:not([type=radio],[type=color],[type=file])") ||
    e.target.isContentEditable);

export function Editor() {
  const router = useRouter();
  const [r, kirim] = useReducer(riwayat<Halaman>, contoh, riwayatBaru);
  const [awal, setAwal] = useState(contoh);
  const [lain, setLain] = useState<HalamanLain | null>(null);
  const [hilang, setHilang] = useState(false);
  const [simpanan, setSimpanan] = useState<SimpananHalaman | null>(null);
  const [alamat, setAlamat] = useState(alamatToko(ID_USAHA));
  const [pilihan, setPilihan] = useState<string | null>(null);
  const [layar, setLayar] = useState<JenisLayar>("desktop");
  const [lihat, setLihat] = useState(false);
  const [tambah, setTambah] = useState(false);
  const [keluar, setKeluar] = useState(false);
  const [periksa, setPeriksa] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  // Tema yang dipilih di halaman Toko online, dibawa lewat alamat.
  const temaDibawa = useRef<string | null>(null);

  useEffect(() => {
    const cari = new URLSearchParams(window.location.search);
    const muat = muatIsi(cari.get("halaman"));
    if (!muat) {
      setHilang(true);
      return;
    }
    const dimuat = muat.simpanan;
    const isi = dimuat.draf ?? dimuat.terbit ?? muat.awal;
    const slugToko = muatPengaturanUsaha()?.slug ?? ID_USAHA;
    setAwal(muat.awal);
    setLain(muat.lain);
    setSimpanan(dimuat);
    setAlamat(
      muat.lain
        ? alamatHalaman(slugToko, muat.lain.slug)
        : alamatToko(slugToko),
    );
    kirim({ jenis: "mulai", isi });
    // Tema hanya diatur dari beranda.
    const id = muat.lain ? null : cari.get("tema");
    if (id !== null) {
      temaDibawa.current = temaAwal.find((t) => t.id === id)?.id ?? null;
      // Dihapus dari alamat supaya memuat ulang tidak memasangnya lagi.
      window.history.replaceState(null, "", window.location.pathname);
    }
    if (temaDibawa.current) {
      kirim({
        jenis: "ubah",
        isi: gantiTema(isi, temaDibawa.current),
        waktu: Date.now(),
      });
      toast("Tema dipasang, belum disimpan", {
        id: "tema-dibawa",
        action: {
          label: "Urungkan",
          onClick: () => kirim({ jenis: "urungkan" }),
        },
      });
    }
  }, []);

  const halaman = r.kini;
  // Gambar di perubahan yang belum disimpan, termasuk yang bisa diurungkan, tidak boleh terhapus.
  useEffect(() => {
    jagaGambar([r.lalu, r.kini, r.nanti]);
    return () => jagaGambar(null);
  }, [r]);
  const kena = ubahan.cari(halaman, pilihan);
  const temaBuka = pilihan === PANEL_TEMA;
  const terbit = simpanan?.terbit ?? null;
  const belumSimpan =
    simpanan !== null &&
    !sama(halaman, simpanan.draf ?? simpanan.terbit ?? awal);
  const belumTerbit = simpanan !== null && !sama(halaman, terbit);

  function ubah(isi: Halaman, kunci?: string) {
    kirim({ jenis: "ubah", isi, kunci, waktu: Date.now() });
  }

  function pilih(id: string | null) {
    if (lain && (id === halaman.kepala.id || id === halaman.pengumuman.id)) {
      toast("Bagian ini diatur dari beranda toko", {
        id: "ikut-beranda",
        action: {
          label: "Buka beranda",
          onClick: () => window.open("/dashboard/toko-online/atur", "_blank"),
        },
      });
      return;
    }
    setPilihan(id);
    // Di ponsel, memilih dari pratinjau membuka lagi panel pengaturannya.
    if (id) setLihat(false);
  }

  /** Untuk perubahan yang menghasilkan bagian atau blok baru. */
  function pasang(hasil: { halaman: Halaman; id: string } | null) {
    if (!hasil) return;
    ubah(hasil.halaman);
    pilih(hasil.id);
  }

  function hapus(id: string) {
    const label = kena?.blok
      ? definisiBlok[kena.blok.jenis].label
      : kena
        ? definisiBagian[kena.bagian.jenis].label
        : "Bagian";
    ubah(ubahan.hapus(halaman, id));
    setPilihan(kena?.blok ? kena.bagian.id : null);
    toast(`${label} dihapus`, {
      action: { label: "Urungkan", onClick: () => kirim({ jenis: "urungkan" }) },
    });
  }

  /** Tombol cepat di pratinjau. Hanya berlaku untuk yang sedang dipilih. */
  function jalankan(aksi: AksiPratinjau, id: string) {
    if (id !== pilihan || !kena) return;
    if (aksi === "naik") ubah(ubahan.geser(halaman, id, -1));
    else if (aksi === "turun") ubah(ubahan.geser(halaman, id, 1));
    else if (aksi === "gandakan") pasang(ubahan.gandakan(halaman, id));
    else if (aksi === "sembunyi") ubah(ubahan.sembunyikan(halaman, id));
    else if (aksi === "hapus") {
      if (ubahan.bisaHapus(kena)) hapus(id);
    } else setTambah(true);
  }

  function pasangTema(id: string) {
    ubah(gantiTema(halaman, id));
    toast("Tema dipasang", {
      action: { label: "Urungkan", onClick: () => kirim({ jenis: "urungkan" }) },
    });
  }

  function tulis(baru: SimpananHalaman, kabar: string) {
    const tersimpan = lain
      ? ubahHalamanLain(ID_USAHA, [lain.id], {
          draf: baru.draf?.bagian ?? null,
          terbit: baru.terbit?.bagian ?? null,
        })
      : simpanHalaman(ID_USAHA, baru);
    if (!tersimpan) {
      toast.error(
        "Belum tersimpan. Penyimpanan browser penuh atau diblokir. Simpanan sebelumnya tidak berubah.",
      );
      return false;
    }
    setSimpanan(baru);
    kirim({ jenis: "putus" });
    toast.success(kabar);
    return true;
  }

  function simpanDraf() {
    if (!simpanan) return false;
    return tulis(
      { ...simpanan, draf: sama(halaman, terbit) ? null : halaman },
      "Draf disimpan. Pelanggan belum melihat perubahannya.",
    );
  }

  function terbitkan() {
    const temuan = periksaHalaman(halaman)[0];
    setPeriksa(Boolean(temuan));
    if (temuan) {
      pilih(temuan.id);
      toast.error(`Belum diterbitkan. ${temuan.pesan}`);
      return;
    }
    tulis(
      { draf: null, terbit: halaman, diterbitkan: new Date().toISOString() },
      !lain
        ? "Toko diterbitkan di browser ini."
        : lain.terlihat
          ? "Halaman diterbitkan. Tautannya ada di bagian bawah toko."
          : "Halaman diterbitkan, tetapi masih disembunyikan dari toko.",
    );
  }

  useEffect(() => {
    if (!belumSimpan) return;
    const tahan = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", tahan);
    return () => window.removeEventListener("beforeunload", tahan);
  }, [belumSimpan]);

  const pintasan = useRef(simpanDraf);
  pintasan.current = simpanDraf;
  useEffect(() => {
    function tekan(e: KeyboardEvent) {
      if (!e.ctrlKey && !e.metaKey) return;
      const tombol = e.key.toLowerCase();
      if (tombol === "s") {
        e.preventDefault();
        pintasan.current();
      } else if ((tombol === "z" || tombol === "y") && !sedangMengetik(e)) {
        e.preventDefault();
        kirim({
          jenis: tombol === "y" || e.shiftKey ? "ulangi" : "urungkan",
        });
      }
    }
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, []);

  // Panel pengaturan mulai dari atas setiap kali pilihan berganti.
  useEffect(() => {
    // Chrome baru mengembalikan Promise dari scrollTo, jangan sampai ikut
    // dikembalikan karena React menganggapnya fungsi pembersih.
    void panel.current?.scrollTo({ top: 0 });
  }, [pilihan]);

  if (hilang) {
    return (
      <main className="grid min-h-dvh place-content-center justify-items-center gap-4 bg-white px-6 text-center font-sans text-[#101010]">
        <h1 className="text-[20px] leading-7 font-semibold">
          Halaman ini tidak ditemukan
        </h1>
        <p className="max-w-[44ch] text-[14px] leading-5 text-[#4a4a4a]">
          Halamannya mungkin sudah dihapus, atau dibuat di browser lain.
        </p>
        <Link
          className={`${tombolPil} bg-[#1a1a1a] text-white no-underline hover:bg-[#2e2e2e] ${fokus}`}
          href={DAFTAR_HALAMAN}
        >
          Lihat semua halaman
        </Link>
      </main>
    );
  }

  const kembali = lain ? `${DAFTAR_HALAMAN}/${lain.id}` : RINGKASAN;
  const namaToko = halaman.kepala.atur.nama?.trim() || "Toko tanpa nama";
  const judulPanel = temaBuka
    ? "Tema toko"
    : kena?.blok
      ? definisiBlok[kena.blok.jenis].label
      : kena
        ? definisiBagian[kena.bagian.jenis].label
        : "";
  const adaPanel = temaBuka || kena !== null;
  const status = belumSimpan
    ? "Ada perubahan yang belum disimpan"
    : !belumTerbit
      ? "Sudah diterbitkan"
      : simpanan?.draf
        ? "Draf tersimpan, belum diterbitkan"
        : "Belum pernah diterbitkan";

  return (
    <div className="flex h-dvh flex-col bg-[#ebebeb] font-sans text-[13px] leading-5 text-[#101010]">
      <Toaster position="top-center" />
      <header className="flex flex-wrap items-center gap-x-1 gap-y-1 border-b border-[#d9d9d9] bg-white px-2 py-2 text-[#101010] lg:grid lg:h-14 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:px-3">
        <div className="contents lg:flex lg:items-center lg:gap-1">
          <TombolIkon
            label={lain ? "Kembali ke rincian halaman" : "Kembali ke Toko online"}
            onClick={() =>
              belumSimpan ? setKeluar(!keluar) : router.push(kembali)
            }
          >
            <ArrowLeft aria-hidden="true" size={18} />
          </TombolIkon>
          <span
            aria-hidden="true"
            className="mx-1 h-5 w-px bg-[#d9d9d9] max-lg:hidden"
          />
          <button
            aria-pressed={!temaBuka}
            className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 font-medium text-[#303030] hover:bg-[#ebebeb] aria-pressed:bg-[#e3eefb] aria-pressed:text-[#1f5e9e] max-lg:hidden ${fokus}`}
            onClick={() => pilih(null)}
            type="button"
          >
            <Rows aria-hidden="true" size={16} />
            Bagian
          </button>
          {lain ? null : (
            <button
              aria-pressed={temaBuka}
              className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 font-medium text-[#303030] hover:bg-[#ebebeb] aria-pressed:bg-[#e3eefb] aria-pressed:text-[#1f5e9e] max-lg:hidden ${fokus}`}
              onClick={() => pilih(PANEL_TEMA)}
              type="button"
            >
              <Palette aria-hidden="true" size={16} />
              Tema
            </button>
          )}
        </div>
        <div className="contents lg:flex lg:min-w-0 lg:items-center lg:justify-center lg:gap-2">
          <h1 className="min-w-0 max-w-[16rem] truncate text-[13px] font-semibold max-sm:max-w-none max-sm:flex-1">
            {lain?.judul ?? namaToko}
          </h1>
          <span
            aria-live="polite"
            className={`min-w-0 truncate rounded-full px-2 py-[2px] text-[12px] leading-4 max-sm:order-2 max-sm:mr-auto max-sm:whitespace-normal ${simpanan && !belumSimpan && !belumTerbit ? "bg-[#d3f0dd] text-[#0b4a26]" : "bg-[#ececec] text-[#3a3a3a]"}`}
          >
            {simpanan ? (
              status
            ) : (
              <>
                <span className="sr-only">Memuat</span>
                <Tulang className="my-0.5 h-3 w-16" />
              </>
            )}
          </span>
        </div>
        <div className="contents lg:flex lg:items-center lg:justify-self-end lg:gap-1">
          <div className="flex items-center sm:max-lg:ml-auto">
            <TombolIkon
              disabled={r.lalu.length === 0}
              label="Urungkan"
              onClick={() => kirim({ jenis: "urungkan" })}
            >
              <ArrowUUpLeft aria-hidden="true" size={18} />
            </TombolIkon>
            <TombolIkon
              disabled={r.nanti.length === 0}
              label="Ulangi"
              onClick={() => kirim({ jenis: "ulangi" })}
            >
              <ArrowUUpRight aria-hidden="true" size={18} />
            </TombolIkon>
          </div>
          <div
            aria-label="Ukuran pratinjau"
            className="mx-2 flex items-center gap-1 max-lg:hidden"
            role="group"
          >
            <TombolIkon
              aria-pressed={layar === "desktop"}
              className="aria-pressed:bg-[#e3eefb] aria-pressed:text-[#1f5e9e]"
              label="Desktop"
              onClick={() => setLayar("desktop")}
            >
              <Desktop aria-hidden="true" size={18} />
            </TombolIkon>
            <TombolIkon
              aria-pressed={layar === "ponsel"}
              className="aria-pressed:bg-[#e3eefb] aria-pressed:text-[#1f5e9e]"
              label="Ponsel"
              onClick={() => setLayar("ponsel")}
            >
              <DeviceMobile aria-hidden="true" size={18} />
            </TombolIkon>
          </div>
          {/* Halaman tambahan baru punya alamat yang bisa dibuka setelah terbit. */}
          {lain && !(terbit && lain.terlihat) ? null : (
            <a
              aria-label={`Lihat ${lain ? "halaman" : "toko"} yang sudah terbit di tab baru`}
              className={`grid size-8 place-items-center rounded-lg text-[#303030] hover:bg-[#ebebeb] max-lg:size-11 ${fokus}`}
              href={alamat}
              rel="noreferrer"
              target="_blank"
              title={lain ? "Lihat halaman" : "Lihat toko"}
            >
              <ArrowSquareOut aria-hidden="true" size={18} />
            </a>
          )}
          {/* Di ponsel, status dan tombol simpan turun ke baris kedua. */}
          <span aria-hidden="true" className="order-1 basis-full sm:hidden" />
          {belumTerbit && terbit ? (
            <button
              className={`${tombolPil} text-[#101010] hover:bg-[#ebebeb] max-md:hidden ${fokus}`}
              onClick={() => {
                ubah(terbit);
                toast("Kembali ke versi yang terbit", {
                  action: {
                    label: "Urungkan",
                    onClick: () => kirim({ jenis: "urungkan" }),
                  },
                });
              }}
              type="button"
            >
              Buang perubahan
            </button>
          ) : null}
          <button
            className={`${tombolPil} mx-1 border border-[#8a8a8a] bg-white text-[#101010] enabled:hover:bg-[#f3f3f3] max-lg:px-3 max-sm:order-2 ${fokus}`}
            disabled={!belumSimpan}
            onClick={simpanDraf}
            type="button"
          >
            Simpan draf
          </button>
          <button
            className={`${tombolPil} bg-[#1a1a1a] text-white enabled:hover:bg-[#2e2e2e] max-lg:px-3 max-sm:order-2 ${fokus}`}
            disabled={!belumTerbit}
            onClick={terbitkan}
            type="button"
          >
            Terbitkan
          </button>
        </div>
      </header>
      <IsianDiTempat
        buka={keluar}
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-[#d9d9d9] bg-white! px-4! py-3!"
        judul="Simpan perubahan dulu?"
        onTutup={() => setKeluar(false)}
      >
        <p className="min-w-0 flex-1 basis-64">
          <span className="block font-semibold">Simpan perubahan dulu?</span>
          Kalau keluar sekarang, perubahan yang belum disimpan hilang.
        </p>
        <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-1">
          <button
            className={`${tombolPil} bg-[#1a1a1a] text-white hover:bg-[#2e2e2e] ${fokus}`}
            onClick={() => {
              if (simpanDraf()) router.push(kembali);
            }}
            type="button"
          >
            Simpan draf dan keluar
          </button>
          <Link
            className={`${tombolPil} border border-[#8a8a8a] bg-white text-[#101010] no-underline hover:bg-[#f7f7f7] ${fokus}`}
            href={kembali}
          >
            Keluar tanpa menyimpan
          </Link>
          <button
            className={`${tombolPil} text-[#101010] hover:bg-[#f2f2f2] ${fokus}`}
            onClick={() => setKeluar(false)}
            type="button"
          >
            Batal
          </button>
        </div>
      </IsianDiTempat>

      <main
        className={`grid min-h-0 flex-1 gap-0 p-0 lg:grid-cols-[20rem_minmax(0,1fr)] ${adaPanel ? "xl:grid-cols-[18.5rem_minmax(0,1fr)_20rem]" : ""}`}
      >
        <section
          aria-label="Susunan halaman"
          className={`min-h-0 flex-col overflow-hidden border-r border-[#d9d9d9] bg-white ${lihat ? "max-lg:hidden" : ""} ${adaPanel ? "hidden xl:flex" : "flex"}`}
        >
          <DaftarBagian
            halaman={halaman}
            onGeser={(id, arah) => ubah(ubahan.geser(halaman, id, arah))}
            onPilih={pilih}
            onSelesaiGeser={() => kirim({ jenis: "putus" })}
            onSembunyi={(id) => ubah(ubahan.sembunyikan(halaman, id))}
            onTambah={() => setTambah(true)}
            onTambahBlok={(id, jenis) =>
              pasang(ubahan.tambahBlok(halaman, id, jenis))
            }
            onUrutkan={(ids, idBagian) =>
              ubah(ubahan.urutkan(halaman, ids, idBagian), "geser")
            }
            pilihan={pilihan}
          />
          <div
            className={`border-t border-[#e3e3e3] p-2 lg:hidden ${lain ? "hidden" : ""}`}
          >
            <button
              aria-pressed={temaBuka}
              className={`flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-2 font-semibold hover:bg-[#f3f3f3] aria-pressed:bg-[#e3eefb] max-lg:min-h-11 ${fokus}`}
              onClick={() => pilih(PANEL_TEMA)}
              type="button"
            >
              <Palette aria-hidden="true" size={18} />
              Tema: warna dan huruf
            </button>
          </div>
        </section>

        <section
          aria-label="Pratinjau"
          className={`min-h-0 overflow-hidden bg-[#ebebeb] lg:p-3 ${lihat ? "" : "max-lg:hidden"}`}
        >
          <div className="h-full overflow-hidden rounded-xl">
            {simpanan ? (
              <Bingkai
                alamat={alamat}
                halaman={halaman}
                layar={layar}
                onAksi={jalankan}
                onPilih={pilih}
                pilihan={temaBuka ? null : pilihan}
              />
            ) : (
              <RangkaToko />
            )}
          </div>
        </section>

        {adaPanel ? (
          <section
            aria-label={`Atur ${judulPanel}`}
            className={`min-h-0 overflow-y-auto bg-white xl:border-l border-[#d9d9d9] lg:max-xl:order-first ${lihat ? "max-lg:hidden" : ""}`}
            ref={panel}
          >
            <div className="sticky top-0 z-1 flex items-center gap-1 bg-white px-2 py-2">
              <TombolIkon
                className="xl:hidden"
                label="Kembali ke susunan halaman"
                onClick={() => setPilihan(null)}
              >
                <ArrowLeft aria-hidden="true" size={16} />
              </TombolIkon>
              <h2 className="min-w-0 flex-1 truncate px-2 text-[14px] font-semibold">
                {judulPanel}
              </h2>
              <TombolIkon
                className="max-xl:hidden"
                label="Tutup pengaturan"
                onClick={() => setPilihan(null)}
              >
                <X aria-hidden="true" size={16} />
              </TombolIkon>
            </div>
            {temaBuka ? (
              <PanelTema
                halaman={halaman}
                onPasangTema={pasangTema}
                onTema={(tema, kunci) =>
                  ubah(
                    { ...halaman, tema: { ...halaman.tema, ...tema } },
                    `tema-${kunci}`,
                  )
                }
              />
            ) : kena && pilihan ? (
              <Formulir
                galat={
                  periksa
                    ? periksaHalaman(halaman).filter((t) => t.id === pilihan)
                    : []
                }
                halaman={halaman}
                kena={kena}
                key={pilihan}
                onGandakan={() => pasang(ubahan.gandakan(halaman, pilihan))}
                onGeser={(arah) => ubah(ubahan.geser(halaman, pilihan, arah))}
                onHapus={() => hapus(pilihan)}
                onIsi={(baru, kunci) =>
                  ubah(
                    ubahan.isi(halaman, pilihan, baru),
                    `${pilihan}.${kunci}`,
                  )
                }
                onLatar={(latar) =>
                  ubah(ubahan.gantiLatar(halaman, pilihan, latar))
                }
              />
            ) : null}
          </section>
        ) : null}
      </main>

      <button
        aria-pressed={lihat}
        className={`${tombolPil} mx-2 mt-1 mb-[max(0.5rem,env(safe-area-inset-bottom))] bg-[#1a1a1a] text-white lg:hidden ${fokus}`}
        onClick={() => {
          setLayar("ponsel");
          setLihat(!lihat);
        }}
        type="button"
      >
        {lihat ? "Atur lagi" : "Lihat hasil"}
      </button>

      <TambahBagian
        buka={tambah}
        halaman={halaman}
        onPilih={(jenis) => {
          setTambah(false);
          pasang(ubahan.tambahBagian(halaman, jenis, pilihan));
        }}
        onTutup={() => setTambah(false)}
      />
    </div>
  );
}
