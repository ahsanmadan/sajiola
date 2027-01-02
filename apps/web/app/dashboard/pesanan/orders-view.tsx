"use client";

import {
  Add01Icon,
  Cancel01Icon,
  Search01Icon,
  ShoppingBag01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import {
  muatPesanan,
  kelompokDari,
  kelompokPesanan,
  kodePesanan,
  totalPesanan,
  type Pesanan,
} from "../../_usaha/pesanan";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { formatRupiah } from "../menu/menu-utils";
import {
  formatWaktu,
  jadwalKirim,
  labelStatus,
  OrderDetail,
} from "./order-detail";
import { PesananNavigation } from "./pesanan-navigation";
import { RangkaTabel } from "../components/rangka";
import { GarisTab } from "../components/segmen";
import { MuatLagi, useBertahap } from "../components/bertahap";

const tampilanPesanan = ["Semua", ...kelompokPesanan] as const;

type TampilanPesanan = (typeof tampilanPesanan)[number];

const kolom = [
  "Pesanan",
  "Status",
  "Tanggal",
  "Pemesan",
  "Total",
  "Pembayaran",
  "Item",
  "Jadwal kirim",
];

export function OrdersView() {
  const [tampilan, setTampilan] = useState<TampilanPesanan>("Semua");
  const [pencarian, setPencarian] = useState("");

  // null selama belum dibaca: localStorage hanya ada di browser.
  const [pesanan, setPesanan] = useState<Pesanan[] | null>(null);
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const muat = useCallback(() => setPesanan(muatPesanan(ID_USAHA)), []);

  useEffect(() => {
    muat();
    // Tautan dari notifikasi dan Beranda langsung membuka pesanan atau saringannya.
    const alamat = new URLSearchParams(window.location.search);
    setTerbuka(alamat.get("buka"));
    setTampilan(tampilanPesanan.find((t) => t === alamat.get("tampil")) ?? "Semua");
    window.addEventListener("storage", muat);
    return () => window.removeEventListener("storage", muat);
  }, [muat]);

  const kunci = pencarian.trim().toLocaleLowerCase("id-ID");
  const tampil = (pesanan ?? []).filter(
    (p) =>
      (tampilan === "Semua" || kelompokDari(p) === tampilan) &&
      [kodePesanan(p), p.pemesan.nama, ...p.paket.map((i) => i.nama)].some(
        (teks) => teks.toLocaleLowerCase("id-ID").includes(kunci),
      ),
  );
  const dipilih = pesanan?.find((p) => p.id === terbuka);
  const bertahap = useBertahap(`${tampilan}:${kunci}`);

  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <header className="kepala-lekat flex min-h-7 flex-wrap items-center justify-between gap-4">
        <div>
          <DashboardPageHeading
            icon={
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={ShoppingBag01Icon}
                size={20}
                strokeWidth={1.5}
              />
            }
            title="Pesanan"
          />
        </div>
        <Link
          className="inline-flex h-7 items-center justify-center gap-1 rounded-full border border-black bg-black px-2.5 text-xs leading-4 font-medium text-white no-underline transition-colors duration-150 ease-out hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          href="/dashboard/pesanan/draf/baru"
          transitionTypes={["nav-forward"]}
        >
          <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.5} />
          Buat draf pesanan
        </Link>
      </header>

      <PesananNavigation aktif="pesanan" />

      <section className="mt-5">
        <div className="overflow-x-auto border-b border-line">
          <div
            aria-label="Tampilan pesanan"
            className="flex min-w-max items-center gap-1 px-4 pt-3"
            role="group"
          >
            {tampilanPesanan.map((item) => (
              <button
                aria-pressed={tampilan === item}
                className={`relative h-7 px-2.5 pb-0.5 text-xs leading-4 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent motion-reduce:transition-none ${
                  tampilan === item
                    ? "text-ink"
                    : "text-muted hover:text-ink"
                }`}
                key={item}
                onClick={() => setTampilan(item)}
                type="button"
              >
                {item}
                {tampilan === item ? <GarisTab id="tampilan-pesanan" /> : null}
              </button>
            ))}
          </div>
        </div>

        <div className="border-b border-line py-3">
          <div className="flex">
            <label className="flex h-10 min-w-56 flex-1 items-center gap-2 rounded-full border border-line bg-white px-3 focus-within:border-[#8a8a8a]">
              <HugeiconsIcon
                aria-hidden="true"
                className="shrink-0 text-muted"
                icon={Search01Icon}
                size={17}
                strokeWidth={1.5}
              />
              <span className="sr-only">Cari pesanan</span>
              <input
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
                onChange={(event) => setPencarian(event.target.value)}
                placeholder="Cari pesanan"
                type="search"
                value={pencarian}
              />
              {pencarian ? (
                <button
                  aria-label="Hapus pencarian"
                  className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                  onClick={() => setPencarian("")}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
                </button>
              ) : null}
            </label>

          </div>
        </div>

        <div className="overflow-x-auto">
          <table
            aria-busy={pesanan === null}
            className="w-full min-w-[960px] border-separate border-spacing-0 text-left text-[13px]"
          >
            <caption className="sr-only">Daftar pesanan Sajiola</caption>
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                {kolom.map((judul) => (
                  <th className="px-4 py-2.5 font-medium" key={judul} scope="col">
                    {judul}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tampil.slice(0, bertahap.banyak).map((p) => (
                <tr
                  className="cursor-pointer text-ink transition-colors hover:bg-[#fafbfa] motion-reduce:transition-none [&>td]:border-b [&>td]:border-line [&>td]:px-4 [&>td]:py-3"
                  key={p.id}
                  onClick={(event) => {
                    // Fokus ke tombol nomor supaya kembali ke sana saat dialog ditutup.
                    event.currentTarget.querySelector("button")?.focus();
                    setTerbuka(p.id);
                  }}
                >
                  <td>
                    <button
                      aria-label={`Rincian pesanan ${kodePesanan(p)}`}
                      className="cursor-pointer whitespace-nowrap rounded font-medium hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                      type="button"
                    >
                      {kodePesanan(p)}
                    </button>
                  </td>
                  <td>{labelStatus(p)}</td>
                  <td className="whitespace-nowrap">
                    {formatWaktu(p.dibuat, { dateStyle: "medium" })}
                  </td>
                  <td className="max-w-56 truncate">{p.pemesan.nama}</td>
                  <td className="whitespace-nowrap">
                    {formatRupiah(totalPesanan(p))}
                    {p.ongkir === null ? (
                      <span className="block text-xs text-muted">
                        belum termasuk ongkir
                      </span>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap">Belum dibayar</td>
                  <td className="whitespace-nowrap">
                    {p.paket.length} paket,{" "}
                    {p.paket.reduce((n, i) => n + i.jumlahPorsi, 0)} porsi
                  </td>
                  <td className="whitespace-nowrap">{jadwalKirim(p)}</td>
                </tr>
              ))}
              {pesanan === null ? (
                <RangkaTabel kolom={kolom.length} label="Memuat pesanan" />
              ) : null}
            </tbody>
          </table>
        </div>
        <MuatLagi {...bertahap} semua={tampil.length} />
        {pesanan !== null && tampil.length === 0 ? (
          <div aria-live="polite">
            {pesanan.length === 0 ? (
              <DaftarKosong
                aksi={{
                  label: "Buat draf pesanan",
                  href: "/dashboard/pesanan/draf/baru",
                  transitionTypes: ["nav-forward"],
                }}
                gambar="/assets/sajiola-empty-pesanan.svg"
                judul="Belum ada pesanan"
                keterangan="Pesanan yang masuk akan muncul di daftar ini."
              />
            ) : (
              <p className="px-4 py-12 text-center text-sm text-muted">
                {kunci
                  ? "Tidak ada pesanan yang cocok. Coba kata kunci lain."
                  : `Belum ada pesanan: ${tampilan.toLowerCase()}.`}
              </p>
            )}
          </div>
        ) : null}
      </section>

      {dipilih ? (
        <OrderDetail
          key={dipilih.id}
          onBerubah={muat}
          onTutup={() => {
            setTerbuka(null);
            window.history.replaceState(null, "", window.location.pathname);
          }}
          pesanan={dipilih}
        />
      ) : null}
    </div>
  );
}
