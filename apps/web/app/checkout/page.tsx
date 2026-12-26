"use client";

import {
  ArrowSquareOut,
  CalendarBlank,
  CheckCircle,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash,
} from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  alamatDefault,
  formatRupiah,
  katalogCheckout,
  keranjangContoh,
  KUNCI_AKUN,
  KUNCI_KERANJANG,
  ONGKIR_STANDAR,
  opsiJamKirim,
  tanggalBesokIso,
  tautanGoogleMaps,
  type AlamatCheckout,
  type ItemKeranjangCheckout,
  type OpsiPembayaran,
} from "./components/data-checkout";
import {
  KartuRingkasanBayar,
  type ItemRingkasan,
} from "./components/kartu-ringkasan-bayar";

interface PesananTerkonfirmasi {
  kode: string;
  alamatLabel: string;
  tanggalKirim: string;
  jamKirim: string;
  opsiBayar: OpsiPembayaran;
  totalTagihan: number;
  bayarSekarang: number;
}

export default function HalamanCheckoutPelanggan() {
  const [keranjang, setKeranjang] = useState<ItemKeranjangCheckout[]>([]);
  const [pakaiContoh, setPakaiContoh] = useState(false);
  const [daftarAlamat, setDaftarAlamat] =
    useState<AlamatCheckout[]>(alamatDefault);
  const [idAlamatDipilih, setIdAlamatDipilih] = useState<string>(
    alamatDefault[0].id,
  );
  const [tanggalKirim, setTanggalKirim] = useState<string>(() =>
    tanggalBesokIso(),
  );
  const [jamKirim, setJamKirim] = useState<string>("11:30");
  const [catatanPantangan, setCatatanPantangan] = useState<string>("");
  const [opsiBayar, setOpsiBayar] = useState<OpsiPembayaran>("DP 50%");
  const [galat, setGalat] = useState("");
  const [pesananSelesai, setPesananSelesai] =
    useState<PesananTerkonfirmasi | null>(null);

  useEffect(() => {
    try {
      const rawKeranjang = window.localStorage.getItem(KUNCI_KERANJANG);
      if (rawKeranjang) {
        const parsed = JSON.parse(rawKeranjang);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setKeranjang(parsed as ItemKeranjangCheckout[]);
        } else {
          setKeranjang(keranjangContoh);
          setPakaiContoh(true);
        }
      } else {
        setKeranjang(keranjangContoh);
        setPakaiContoh(true);
      }

      const rawAkun = window.localStorage.getItem(KUNCI_AKUN);
      if (rawAkun) {
        const parsedAkun = JSON.parse(rawAkun) as {
          alamat?: AlamatCheckout[];
          profil?: { pantangan?: string[] };
        };
        if (Array.isArray(parsedAkun.alamat) && parsedAkun.alamat.length > 0) {
          setDaftarAlamat(parsedAkun.alamat);
          const utama =
            parsedAkun.alamat.find((a) => a.utama) ?? parsedAkun.alamat[0];
          setIdAlamatDipilih(utama.id);
        }
        if (
          Array.isArray(parsedAkun.profil?.pantangan) &&
          parsedAkun.profil.pantangan.length > 0
        ) {
          setCatatanPantangan(parsedAkun.profil.pantangan.join(", "));
        }
      }
    } catch {
      setKeranjang(keranjangContoh);
      setPakaiContoh(true);
    }
  }, []);

  const itemLengkap: ItemRingkasan[] = useMemo(
    () =>
      keranjang
        .map((item) => {
          const menu = katalogCheckout.find((m) => m.id === item.menuId);
          if (!menu) return null;
          return {
            ...item,
            menu,
            subtotal: menu.hargaPerPorsi * item.jumlahPorsi,
          };
        })
        .filter((item): item is ItemRingkasan => item !== null),
    [keranjang],
  );

  const alamatDipilih = useMemo(
    () =>
      daftarAlamat.find((a) => a.id === idAlamatDipilih) ?? daftarAlamat[0],
    [daftarAlamat, idAlamatDipilih],
  );

  function simpanKeranjangLokal(daftarBaru: ItemKeranjangCheckout[]) {
    if (pakaiContoh) return;
    try {
      window.localStorage.setItem(KUNCI_KERANJANG, JSON.stringify(daftarBaru));
    } catch {
      // Abaikan kegagalan tulis ke localStorage.
    }
  }

  function ubahJumlah(menuId: string, delta: number) {
    const menu = katalogCheckout.find((m) => m.id === menuId);
    const minimal = menu?.minimalPorsi ?? 1;
    setKeranjang((sebelumnya) => {
      const baru = sebelumnya.map((item) =>
        item.menuId === menuId
          ? {
              ...item,
              jumlahPorsi: Math.max(minimal, item.jumlahPorsi + delta),
            }
          : item,
      );
      simpanKeranjangLokal(baru);
      return baru;
    });
  }

  function hapusItem(menuId: string) {
    setKeranjang((sebelumnya) => {
      const baru = sebelumnya.filter((item) => item.menuId !== menuId);
      simpanKeranjangLokal(baru);
      return baru;
    });
  }

  function tanganiKonfirmasi() {
    if (!alamatDipilih) {
      setGalat("Pilih alamat pengantaran terlebih dahulu.");
      return;
    }
    if (!tanggalKirim) {
      setGalat("Pilih tanggal kirim terlebih dahulu.");
      return;
    }
    if (itemLengkap.length === 0) {
      setGalat("Keranjang masih kosong.");
      return;
    }

    const subtotal = itemLengkap.reduce((acc, item) => acc + item.subtotal, 0);
    const totalTagihan = subtotal + ONGKIR_STANDAR;
    const bayarSekarang =
      opsiBayar === "DP 50%" ? Math.round(totalTagihan * 0.5) : totalTagihan;

    try {
      if (!pakaiContoh) {
        window.localStorage.removeItem(KUNCI_KERANJANG);
      }
    } catch {
      // Abaikan error penyimpanan.
    }

    setGalat("");
    setPesananSelesai({
      kode: `SJL-${String(Date.now()).slice(-6)}`,
      alamatLabel: `${alamatDipilih.label} — ${alamatDipilih.alamatLengkap}`,
      tanggalKirim,
      jamKirim,
      opsiBayar,
      totalTagihan,
      bayarSekarang,
    });
  }

  return (
    <div className="min-h-dvh bg-[#fafbfa] text-[#17231b]">
      <header className="sticky top-0 z-20 border-b border-[#e5e9e5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[4.5rem] w-[calc(100%-2rem)] max-w-[1120px] items-center justify-between gap-4 sm:w-[calc(100%-3rem)]">
          <Link
            aria-label="Sajiola, ke katalog"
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

          <div className="flex items-center gap-2.5">
            <Link
              className="rounded-full border border-[#d8ded8] bg-white px-4 py-2 text-[13px] font-medium text-[#101010] no-underline hover:bg-[#f2f4f2]"
              href="/toko"
            >
              Kembali ke katalog
            </Link>
            <Link
              className="rounded-full bg-[#101010] px-4 py-2 text-[13px] font-semibold text-white no-underline hover:bg-[#2a2a2a]"
              href="/akun"
            >
              Akun saya
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-[calc(100%-2rem)] max-w-[1120px] py-8 sm:w-[calc(100%-3rem)] sm:py-10">
        {pesananSelesai ? (
          <section className="mx-auto max-w-[600px] rounded-[24px] border border-[#d8e6dc] bg-white p-6 text-center sm:p-8">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#cdf0cd] text-[#015f1d]">
              <CheckCircle aria-hidden="true" size={32} weight="fill" />
            </span>
            <h1 className="mt-4 text-[22px] font-semibold text-[#101010]">
              Pesanan Simulasi Diterima
            </h1>
            <p className="mt-1.5 text-[14px] text-[#5d685f]">
              Kode pesanan{" "}
              <span className="font-semibold text-[#101010]">
                {pesananSelesai.kode}
              </span>{" "}
              berhasil dicatat sebagai simulasi checkout lokal.
            </p>

            <dl className="mt-6 space-y-2 rounded-2xl bg-[#f7f9f7] p-4 text-left text-[13px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#5d685f]">Tujuan kirim</dt>
                <dd className="text-right font-medium text-[#101010]">
                  {pesananSelesai.alamatLabel}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5d685f]">Jadwal kirim</dt>
                <dd className="font-medium text-[#101010]">
                  {pesananSelesai.tanggalKirim} · {pesananSelesai.jamKirim} WIB
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5d685f]">Skema bayar</dt>
                <dd className="font-medium text-[#101010]">
                  {pesananSelesai.opsiBayar}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#e5e9e5] pt-2">
                <dt className="font-semibold text-[#101010]">
                  Nominal dibayar
                </dt>
                <dd className="font-bold text-[#015f1d]">
                  {formatRupiah(pesananSelesai.bayarSekarang)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                className="inline-flex h-10 items-center rounded-full bg-[#015f1d] px-6 text-[13px] font-semibold text-white no-underline hover:bg-[#014d18]"
                href="/akun"
              >
                Pantau di Akun Saya
              </Link>
              <Link
                className="inline-flex h-10 items-center rounded-full border border-[#d8ded8] bg-white px-6 text-[13px] font-medium text-[#101010] no-underline hover:bg-[#f2f4f2]"
                href="/toko"
              >
                Pesan menu lagi
              </Link>
            </div>
          </section>
        ) : (
          <>
            <div>
              <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.02em] text-[#101010]">
                Checkout Pelanggan
              </h1>
              <p className="mt-1 text-[13px] text-[#5d685f]">
                Periksa alamat pengantaran, atur tanggal kirim, dan pilih skema
                pembayaran.
              </p>
            </div>

            {pakaiContoh ? (
              <p className="mt-4 rounded-2xl border border-[#d8e6dc] bg-[#f1f7f2] px-4 py-2.5 text-[12px] leading-5 text-[#234d35]">
                Keranjang lokal Anda masih kosong, sehingga halaman ini
                menampilkan 1 menu contoh agar alur checkout dapat langsung
                diuji.
              </p>
            ) : null}

            {galat ? (
              <div
                className="mt-4 rounded-2xl border border-[#f5c2c7] bg-[#fdf2f2] px-4 py-2.5 text-[13px] text-[#991b1b]"
                role="alert"
              >
                {galat}
              </div>
            ) : null}

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="space-y-6">
                <section className="rounded-[20px] border border-[#e5e9e5] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-[#101010]">
                      1. Alamat Pengiriman
                    </h2>
                    <Link
                      className="text-[13px] font-medium text-[#015f1d] no-underline hover:underline"
                      href="/akun"
                    >
                      Kelola di Buku Alamat
                    </Link>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {daftarAlamat.map((alamat) => {
                      const dipilih = alamat.id === alamatDipilih?.id;
                      return (
                        <label
                          className={`flex cursor-pointer flex-col rounded-2xl border p-3.5 transition-colors ${
                            dipilih
                              ? "border-[#015f1d] bg-[#f7faf7]"
                              : "border-[#e5e9e5] bg-white hover:bg-[#fafbfa]"
                          }`}
                          key={alamat.id}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#101010]">
                              <MapPin
                                aria-hidden="true"
                                className="text-[#015f1d]"
                                size={15}
                                weight="fill"
                              />
                              {alamat.label}
                            </span>
                            <input
                              checked={dipilih}
                              className="size-4 accent-[#015f1d]"
                              name="alamat-pengiriman"
                              onChange={() => setIdAlamatDipilih(alamat.id)}
                              type="radio"
                            />
                          </div>
                          <p className="mt-1.5 text-[13px] font-medium text-[#101010]">
                            {alamat.penerima}
                            {alamat.noHp ? ` · ${alamat.noHp}` : ""}
                          </p>
                          <p className="mt-1 text-[12px] leading-5 text-[#465249]">
                            {alamat.alamatLengkap}
                          </p>
                          {alamat.patokan ? (
                            <p className="mt-0.5 text-[11px] text-[#5d685f]">
                              Patokan: {alamat.patokan}
                            </p>
                          ) : null}
                          <a
                            className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-medium text-[#015f1d] no-underline hover:underline"
                            href={tautanGoogleMaps(alamat)}
                            onClick={(e) => e.stopPropagation()}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            Buka di Google Maps
                            <ArrowSquareOut aria-hidden="true" size={12} />
                          </a>
                        </label>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-[20px] border border-[#e5e9e5] bg-white p-5">
                  <h2 className="text-[16px] font-semibold text-[#101010]">
                    2. Jadwal Kirim &amp; Catatan Pantangan
                  </h2>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        className="block text-[13px] font-medium text-[#101010]"
                        htmlFor="tanggal-checkout"
                      >
                        Tanggal acara / mulai kirim
                      </label>
                      <div className="relative mt-1.5">
                        <CalendarBlank
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#5d685f]"
                          size={16}
                        />
                        <input
                          className="h-10 w-full rounded-xl border border-[#d8ded8] bg-white pr-3 pl-9 text-[13px] text-[#101010] focus-visible:border-[#015f1d] focus-visible:outline-none"
                          id="tanggal-checkout"
                          onChange={(e) => setTanggalKirim(e.target.value)}
                          type="date"
                          value={tanggalKirim}
                        />
                      </div>
                    </div>

                    <div>
                      <p className="text-[13px] font-medium text-[#101010]">
                        Pilih jam kirim
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {opsiJamKirim.map((jam) => {
                          const aktif = jamKirim === jam;
                          return (
                            <button
                              className={`h-10 rounded-xl border px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d] ${
                                aktif
                                  ? "border-[#015f1d] bg-[#015f1d] text-white"
                                  : "border-[#d8ded8] bg-white text-[#465249] hover:bg-[#f2f4f2]"
                              }`}
                              key={jam}
                              onClick={() => setJamKirim(jam)}
                              type="button"
                            >
                              {jam}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        className="block text-[13px] font-medium text-[#101010]"
                        htmlFor="pantangan-checkout"
                      >
                        Catatan alergi / pantangan untuk dapur (opsional)
                      </label>
                      <textarea
                        className="mt-1.5 w-full rounded-xl border border-[#d8ded8] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#015f1d] focus-visible:outline-none"
                        id="pantangan-checkout"
                        onChange={(e) => setCatatanPantangan(e.target.value)}
                        placeholder="Contoh: tanpa kacang, sambal dipisah, tidak pedas"
                        rows={2}
                        value={catatanPantangan}
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-[20px] border border-[#e5e9e5] bg-white p-5">
                  <h2 className="text-[16px] font-semibold text-[#101010]">
                    3. Daftar Menu Pesanan
                  </h2>

                  {itemLengkap.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-dashed border-[#d8ded8] px-4 py-8 text-center">
                      <ShoppingBag
                        aria-hidden="true"
                        className="mx-auto text-[#5d685f]"
                        size={24}
                      />
                      <p className="mt-2 text-[14px] font-medium text-[#101010]">
                        Keranjang masih kosong
                      </p>
                      <Link
                        className="mt-3 inline-flex h-9 items-center rounded-full bg-[#015f1d] px-4 text-[13px] font-semibold text-white no-underline hover:bg-[#014d18]"
                        href="/toko"
                      >
                        Pilih menu di katalog
                      </Link>
                    </div>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#eef1ee]">
                      {itemLengkap.map((item) => (
                        <li
                          className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                          key={item.menuId}
                        >
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium text-[#101010]">
                              {item.menu.nama}
                            </p>
                            <p className="text-[12px] text-[#5d685f]">
                              {item.menu.layanan} ·{" "}
                              {formatRupiah(item.menu.hargaPerPorsi)}{" "}
                              {item.menu.labelPorsi}
                            </p>
                            {item.catatan ? (
                              <p className="mt-1 text-[12px] text-[#465249]">
                                Catatan: {item.catatan}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="inline-flex items-center rounded-full border border-[#d8ded8] bg-white p-0.5">
                              <button
                                aria-label={`Kurangi porsi ${item.menu.nama}`}
                                className="grid size-7 place-items-center rounded-full text-[#101010] hover:bg-[#f2f4f2] disabled:opacity-40"
                                disabled={
                                  item.jumlahPorsi <= item.menu.minimalPorsi
                                }
                                onClick={() => ubahJumlah(item.menuId, -1)}
                                type="button"
                              >
                                <Minus aria-hidden="true" size={13} />
                              </button>
                              <span className="min-w-9 text-center text-[13px] font-medium text-[#101010]">
                                {item.jumlahPorsi}
                              </span>
                              <button
                                aria-label={`Tambah porsi ${item.menu.nama}`}
                                className="grid size-7 place-items-center rounded-full text-[#101010] hover:bg-[#f2f4f2]"
                                onClick={() => ubahJumlah(item.menuId, 1)}
                                type="button"
                              >
                                <Plus aria-hidden="true" size={13} />
                              </button>
                            </div>

                            <span className="min-w-24 text-right text-[14px] font-semibold text-[#101010]">
                              {formatRupiah(item.subtotal)}
                            </span>

                            <button
                              aria-label={`Hapus ${item.menu.nama}`}
                              className="grid size-7 place-items-center rounded-lg text-[#6a6a6a] hover:bg-[#fdf2f2] hover:text-[#991b1b]"
                              onClick={() => hapusItem(item.menuId)}
                              type="button"
                            >
                              <Trash aria-hidden="true" size={15} />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              <KartuRingkasanBayar
                itemLengkap={itemLengkap}
                nonaktif={itemLengkap.length === 0}
                onKonfirmasi={tanganiKonfirmasi}
                onUbahOpsiBayar={setOpsiBayar}
                opsiBayar={opsiBayar}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
