"use client";

import {
  BowlFood,
  CheckCircle,
  MagnifyingGlass,
  Plus,
  ShoppingBag,
} from "@phosphor-icons/react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  formatRupiah,
  katalogAwal,
  KUNCI_KERANJANG,
  type ItemKeranjang,
  type JenisLayananToko,
  type MenuKatalog,
} from "./components/data-toko";
import { DialogDetailMenu } from "./components/dialog-detail-menu";
import { DrawerKeranjang } from "./components/drawer-keranjang";

type FilterLayanan = "Semua" | JenisLayananToko;

const daftarFilter: FilterLayanan[] = [
  "Semua",
  "Langganan",
  "Katering Acara",
  "Keduanya",
];

const langkahPesan = [
  {
    nomor: "1",
    judul: "Pilih menu & jumlah porsi",
    keterangan:
      "Jelajahi paket Langganan harian atau Katering Acara tanpa perlu login terlebih dahulu.",
  },
  {
    nomor: "2",
    judul: "Masuk & atur alamat kirim",
    keterangan:
      "Simpan alamat lengkap, titik lokasi pengantaran, dan catatan alergi atau pantangan makan.",
  },
  {
    nomor: "3",
    judul: "Konfirmasi jadwal & pantau",
    keterangan:
      "Atur jadwal kirim rutin atau tanggal acara, lalu pantau status pesanan dari akun Anda.",
  },
];

function BadgeLayanan({ layanan }: { layanan: JenisLayananToko }) {
  const gaya =
    layanan === "Langganan"
      ? "bg-[#cdf0cd] text-[#0f5f1f]"
      : layanan === "Katering Acara"
        ? "bg-[#e8f4fb] text-[#1b5e8a]"
        : "bg-[#fef3c7] text-[#854d0e]";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${gaya}`}
    >
      {layanan}
    </span>
  );
}

export default function HalamanToko() {
  const [filterLayanan, setFilterLayanan] = useState<FilterLayanan>("Semua");
  const [kataKunci, setKataKunci] = useState("");
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [sudahMuat, setSudahMuat] = useState(false);
  const [drawerBuka, setDrawerBuka] = useState(false);
  const [menuDetail, setMenuDetail] = useState<MenuKatalog | null>(null);
  const [notifikasi, setNotifikasi] = useState("");

  useEffect(() => {
    try {
      const tersimpan = window.localStorage.getItem(KUNCI_KERANJANG);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed)) {
          setKeranjang(parsed as ItemKeranjang[]);
        }
      }
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia.
    } finally {
      setSudahMuat(true);
    }
  }, []);

  useEffect(() => {
    if (!sudahMuat) return;
    try {
      window.localStorage.setItem(KUNCI_KERANJANG, JSON.stringify(keranjang));
    } catch {
      // Abaikan kegagalan tulis ke localStorage.
    }
  }, [keranjang, sudahMuat]);

  useEffect(() => {
    if (!notifikasi) return;
    const timer = window.setTimeout(() => setNotifikasi(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notifikasi]);

  const hasilFilter = useMemo(() => {
    const cari = kataKunci.trim().toLowerCase();

    return katalogAwal.filter((menu) => {
      if (filterLayanan !== "Semua" && menu.layanan !== filterLayanan) {
        return false;
      }
      if (!cari) return true;
      return (
        menu.nama.toLowerCase().includes(cari) ||
        menu.kategori.toLowerCase().includes(cari) ||
        menu.ringkasan.toLowerCase().includes(cari)
      );
    });
  }, [filterLayanan, kataKunci]);

  const totalItemKeranjang = useMemo(
    () => keranjang.length,
    [keranjang],
  );

  function tambahKeKeranjang(
    menu: MenuKatalog,
    jumlahPorsi: number,
    catatan: string,
  ) {
    setKeranjang((sebelumnya) => {
      const ada = sebelumnya.find((item) => item.menuId === menu.id);
      if (ada) {
        return sebelumnya.map((item) =>
          item.menuId === menu.id
            ? {
                ...item,
                jumlahPorsi: item.jumlahPorsi + jumlahPorsi,
                catatan: catatan || item.catatan,
              }
            : item,
        );
      }
      return [...sebelumnya, { menuId: menu.id, jumlahPorsi, catatan }];
    });
    setMenuDetail(null);
    setNotifikasi(`${menu.nama} ditambahkan ke keranjang.`);
  }

  function ubahJumlahKeranjang(menuId: string, delta: number) {
    const menu = katalogAwal.find((item) => item.id === menuId);
    const batasMinimal = menu?.minimalPorsi ?? 1;

    setKeranjang((sebelumnya) =>
      sebelumnya.map((item) =>
        item.menuId === menuId
          ? {
              ...item,
              jumlahPorsi: Math.max(batasMinimal, item.jumlahPorsi + delta),
            }
          : item,
      ),
    );
  }

  function hapusItemKeranjang(menuId: string) {
    setKeranjang((sebelumnya) =>
      sebelumnya.filter((item) => item.menuId !== menuId),
    );
  }

  return (
    <div className="min-h-dvh bg-white text-[#17231b]">
      <header className="sticky top-0 z-20 border-b border-[#e5e9e5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[4.5rem] w-[calc(100%-2rem)] max-w-[1200px] items-center justify-between gap-4 sm:w-[calc(100%-3rem)]">
          <div className="flex items-center gap-6">
            <Link
              aria-label="Sajiola, katalog pelanggan"
              className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#015f1d]"
              href="/toko"
            >
              <Image
                alt="Sajiola"
                className="block h-auto w-[7.5rem] sm:w-[8.25rem]"
                height={105}
                src="/assets/sajiola-wordmark-hijau-tua.png"
                width={268}
              />
            </Link>
            <nav
              aria-label="Navigasi toko pelanggan"
              className="hidden items-center gap-5 text-[14px] font-medium text-[#5d685f] sm:flex"
            >
              <a
                className="no-underline transition-colors hover:text-[#015f1d]"
                href="#katalog"
              >
                Katalog
              </a>
              <a
                className="no-underline transition-colors hover:text-[#015f1d]"
                href="#cara-pesan"
              >
                Cara pesan
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              className="rounded-full px-3.5 py-2 text-[14px] font-medium text-[#101010] no-underline transition-colors hover:bg-[#f2f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
              href="/masuk"
            >
              Masuk
            </Link>
            <button
              aria-label={`Buka keranjang (${totalItemKeranjang} menu)`}
              className="relative inline-flex h-10 items-center gap-2 rounded-full bg-[#101010] px-4 text-[14px] font-semibold text-white hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
              onClick={() => setDrawerBuka(true)}
              type="button"
            >
              <ShoppingBag aria-hidden="true" size={17} />
              <span className="hidden sm:inline">Keranjang</span>
              {totalItemKeranjang > 0 ? (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#cdf0cd] px-1.5 py-0.5 text-[11px] font-bold text-[#015f1d]">
                  {totalItemKeranjang}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto w-[calc(100%-2rem)] max-w-[1200px] pt-10 pb-8 sm:w-[calc(100%-3rem)] sm:pt-14 sm:pb-12">
          <div className="rounded-[24px] bg-[#f4f7f4] px-6 py-10 sm:px-12 sm:py-14">
            <p className="text-[13px] font-semibold tracking-wide text-[#015f1d] uppercase">
              Katalog Pelanggan Sajiola
            </p>
            <h1 className="mt-3 max-w-[20ch] text-balance text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] font-medium tracking-[-0.04em] text-[#101010]">
              Pesan katering harian dan acara lebih praktis.
            </h1>
            <p className="mt-4 max-w-[58ch] text-[15px] leading-7 text-[#465249] sm:text-[16px]">
              Jelajahi pilihan paket Langganan berbasis porsi maupun Katering
              Acara tanpa perlu login terlebih dahulu. Tambahkan ke keranjang
              dan lanjutkan saat Anda siap.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                className="inline-flex h-11 items-center rounded-full bg-[#015f1d] px-6 text-[14px] font-semibold text-white no-underline transition-colors hover:bg-[#014d18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                href="#katalog"
              >
                Lihat daftar menu
              </a>
              <button
                className="inline-flex h-11 items-center rounded-full border border-[#c4cbc4] bg-white px-6 text-[14px] font-semibold text-[#101010] hover:bg-[#f2f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                onClick={() => setFilterLayanan("Langganan")}
                type="button"
              >
                Cari paket langganan
              </button>
            </div>
            <p className="mt-5 text-[12px] text-[#5d685f]">
              Prototype frontend: menu dan harga menggunakan data contoh lokal
              di browser.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="katalog"
          className="mx-auto w-[calc(100%-2rem)] max-w-[1200px] py-6 sm:w-[calc(100%-3rem)] sm:py-10"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                className="scroll-mt-24 text-[24px] leading-8 font-semibold tracking-[-0.02em] text-[#101010] sm:text-[28px]"
                id="katalog"
              >
                Pilihan Menu
              </h2>
              <p className="mt-1 text-[14px] text-[#5d685f]">
                Menampilkan {hasilFilter.length} paket katering
              </p>
            </div>

            <div className="relative w-full sm:w-[280px]">
              <MagnifyingGlass
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6a756c]"
                size={16}
              />
              <input
                aria-label="Cari menu katering"
                className="h-10 w-full rounded-full border border-[#d8ded8] bg-white pr-4 pl-10 text-[14px] text-[#101010] placeholder:text-[#7c867e] focus-visible:border-[#015f1d] focus-visible:outline-none"
                onChange={(e) => setKataKunci(e.target.value)}
                placeholder="Cari menu atau kategori..."
                type="search"
                value={kataKunci}
              />
            </div>
          </div>

          <div
            aria-label="Filter jenis layanan"
            className="mt-5 flex flex-wrap gap-2"
            role="tablist"
          >
            {daftarFilter.map((tab) => {
              const aktif = filterLayanan === tab;
              return (
                <button
                  aria-selected={aktif}
                  className={`relative inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d] ${
                    aktif
                      ? "text-white"
                      : "bg-[#f2f4f2] text-[#465249] hover:bg-[#e5eae5] hover:text-[#101010]"
                  }`}
                  key={tab}
                  onClick={() => setFilterLayanan(tab)}
                  role="tab"
                  type="button"
                >
                  {aktif ? (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-[#101010]"
                      layoutId="filter-layanan-toko"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                    />
                  ) : null}
                  <span className="relative z-[1]">{tab}</span>
                </button>
              );
            })}
          </div>

          {hasilFilter.length === 0 ? (
            <div className="mt-8 flex flex-col items-center rounded-[20px] border border-[#e5e9e5] px-6 py-16 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-[#f2f4f2] text-[#5d685f]">
                <BowlFood aria-hidden="true" size={24} />
              </span>
              <p className="mt-4 text-[16px] font-medium text-[#101010]">
                Menu tidak ditemukan
              </p>
              <p className="mt-1 max-w-[36ch] text-[14px] text-[#5d685f]">
                Coba ubah kata kunci pencarian atau pilih kategori layanan lain.
              </p>
              <button
                className="mt-5 h-9 rounded-full border border-[#d8ded8] bg-white px-5 text-[13px] font-medium text-[#101010] hover:bg-[#f2f4f2]"
                onClick={() => {
                  setFilterLayanan("Semua");
                  setKataKunci("");
                }}
                type="button"
              >
                Reset filter
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {hasilFilter.map((menu) => (
                <article
                  className="group flex flex-col overflow-hidden rounded-[20px] border border-[#e5e9e5] bg-white transition-shadow hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)]"
                  key={menu.id}
                >
                  <button
                    className="block w-full overflow-hidden bg-[#f2f4f2] text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#015f1d]"
                    onClick={() => setMenuDetail(menu)}
                    type="button"
                  >
                    <Image
                      alt={menu.altGambar}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                      height={320}
                      src={menu.gambar}
                      width={512}
                    />
                  </button>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <BadgeLayanan layanan={menu.layanan} />
                      <span className="text-[12px] text-[#5d685f]">
                        Min. {menu.minimalPorsi} porsi
                      </span>
                    </div>

                    <h3 className="mt-3 text-[16px] leading-6 font-semibold text-[#101010]">
                      <button
                        className="text-left hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                        onClick={() => setMenuDetail(menu)}
                        type="button"
                      >
                        {menu.nama}
                      </button>
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-[#5d685f]">
                      {menu.ringkasan}
                    </p>

                    <div className="mt-auto pt-4">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[17px] font-semibold text-[#101010]">
                          {formatRupiah(menu.hargaPerPorsi)}
                        </span>
                        <span className="text-[12px] text-[#5d685f]">
                          {menu.labelPorsi}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          className="inline-flex h-9 flex-1 items-center justify-center rounded-full border border-[#d8ded8] bg-white px-4 text-[13px] font-medium text-[#101010] hover:bg-[#f2f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                          onClick={() => setMenuDetail(menu)}
                          type="button"
                        >
                          Lihat detail
                        </button>
                        <button
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-full bg-[#015f1d] px-4 text-[13px] font-semibold text-white hover:bg-[#014d18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                          onClick={() =>
                            tambahKeKeranjang(menu, menu.minimalPorsi, "")
                          }
                          type="button"
                        >
                          <Plus aria-hidden="true" size={14} weight="bold" />
                          Tambah
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section
          aria-labelledby="cara-pesan"
          className="mx-auto w-[calc(100%-2rem)] max-w-[1200px] py-12 sm:w-[calc(100%-3rem)] sm:py-16"
        >
          <h2
            className="scroll-mt-24 text-[24px] leading-8 font-semibold tracking-[-0.02em] text-[#101010]"
            id="cara-pesan"
          >
            Cara pesan di Sajiola
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {langkahPesan.map((langkah) => (
              <div
                className="rounded-[20px] border border-[#e5e9e5] bg-[#fafbfa] p-5"
                key={langkah.nomor}
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#015f1d] text-[13px] font-semibold text-white">
                  {langkah.nomor}
                </span>
                <h3 className="mt-3 text-[15px] font-semibold text-[#101010]">
                  {langkah.judul}
                </h3>
                <p className="mt-1.5 text-[13px] leading-5 text-[#5d685f]">
                  {langkah.keterangan}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5e9e5] bg-white">
        <div className="mx-auto flex w-[calc(100%-2rem)] max-w-[1200px] flex-wrap items-center justify-between gap-4 py-8 sm:w-[calc(100%-3rem)]">
          <div className="flex items-center gap-3">
            <Image
              alt="Sajiola"
              className="size-8"
              height={64}
              src="/assets/sajiola-inisial-hijau-tua.png"
              width={64}
            />
            <p className="text-[13px] text-[#5d685f]">
              Sajiola — Katalog Pelanggan (prototype tampilan lokal)
            </p>
          </div>
          <Link
            className="text-[13px] font-medium text-[#015f1d] no-underline hover:underline"
            href="/"
          >
            Kembali ke beranda
          </Link>
        </div>
      </footer>

      {notifikasi ? (
        <div
          className="fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full bg-[#101010] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
          role="status"
        >
          <CheckCircle
            aria-hidden="true"
            className="text-[#7ee787]"
            size={18}
            weight="fill"
          />
          <span>{notifikasi}</span>
        </div>
      ) : null}

      <DialogDetailMenu
        menu={menuDetail}
        onTambah={tambahKeKeranjang}
        onTutup={() => setMenuDetail(null)}
      />

      <DrawerKeranjang
        buka={drawerBuka}
        katalog={katalogAwal}
        keranjang={keranjang}
        onHapusItem={hapusItemKeranjang}
        onKosongkan={() => setKeranjang([])}
        onTutup={() => setDrawerBuka(false)}
        onUbahJumlah={ubahJumlahKeranjang}
      />
    </div>
  );
}
