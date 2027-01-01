"use client";

import {
  ArrowDownRight01Icon,
  ArrowUpRight01Icon,
  ChartLineData01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import {
  hitungAnalitik,
  periksaRentang,
  perubahan,
  pilihanRentang,
  porsiMendatang,
  rentangDari,
  rentangSebelum,
  type Analitik,
  type IdMetrik,
  type IdRentang,
  type Metrik,
  type Peringkat,
  type PorsiHari,
  type Rentang,
} from "../../_usaha/analitik";
import { dataContoh } from "../../_usaha/contoh";
import { tanggalIso } from "../../_usaha/langganan";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { muatPesanan } from "../../_usaha/pesanan";
import { gayaKartu } from "../components/bagian-formulir";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { alamatHarian, Galat, tombolPutih, useLangganan } from "../langganan/bagian";
import { formatRupiah } from "../menu/menu-utils";
import {
  angka,
  hariPendek,
  persen,
  rupiahRingkas,
  tanggalPendek,
  tulisHari,
  tulisRentang,
} from "./format";
import { Grafik, judulTitik } from "./grafik";
import { PilihRentang } from "./pilih-rentang";
import { Rangka, Tulang } from "../components/rangka";

const daftarMetrik: {
  id: IdMetrik;
  label: string;
  tulis: (n: number) => string;
  /** Ditulis setelah angkanya di keterangan grafik. */
  satuan: string;
  tulisSumbu: (n: number) => string;
}[] = [
  { id: "nilai", label: "Nilai pesanan", tulis: formatRupiah, satuan: "", tulisSumbu: rupiahRingkas },
  { id: "pesanan", label: "Pesanan masuk", tulis: angka, satuan: " pesanan", tulisSumbu: angka },
  { id: "porsi", label: "Porsi terkirim", tulis: angka, satuan: " porsi", tulisSumbu: angka },
  { id: "pelanggan", label: "Pemesan", tulis: angka, satuan: " orang", tulisSumbu: angka },
];

const gayaJudul = "text-[15px] leading-6 font-semibold text-ink";
const gayaTautan =
  "rounded font-medium text-ink underline decoration-[#b5bdb5] underline-offset-2 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function Kartu({
  judul,
  keterangan,
  children,
  className = "",
}: {
  judul: string;
  keterangan?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${gayaKartu} flex flex-col p-4 sm:p-5 ${className}`}>
      <h2 className={gayaJudul}>{judul}</h2>
      {keterangan ? (
        <p className="text-[13px] leading-5 text-muted">{keterangan}</p>
      ) : null}
      {children}
    </section>
  );
}

const Kosong = ({ children }: { children: ReactNode }) => (
  <p className="grid flex-1 place-items-center py-10 text-center text-[13px] leading-5 text-muted">
    <span>{children}</span>
  </p>
);

function Perubahan({ metrik }: { metrik: Metrik }) {
  const ubah = perubahan(metrik);
  if (ubah === null) {
    return <span className="text-xs leading-5 whitespace-nowrap text-muted">Tanpa pembanding</span>;
  }
  const arah = Math.round(ubah * 100);
  if (arah === 0) return <span className="text-xs leading-5 text-muted">Tetap</span>;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs leading-5 font-medium tabular-nums ${
        arah > 0 ? "text-[#1c6b3a]" : "text-[#a33535]"
      }`}
    >
      <HugeiconsIcon
        aria-hidden="true"
        icon={arah > 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon}
        size={14}
        strokeWidth={2}
      />
      <span className="sr-only">{arah > 0 ? "naik" : "turun"} </span>
      {persen(Math.abs(ubah))}
    </span>
  );
}

function PanelUtama({
  analitik,
  rentang,
  kini,
}: {
  analitik: Analitik;
  rentang: Rentang;
  kini: Date;
}) {
  const [id, setId] = useState<IdMetrik>("nilai");
  const [tabel, setTabel] = useState(false);
  const diam = useReducedMotion();
  const pilihan = daftarMetrik.find((m) => m.id === id)!;
  const metrik = analitik.metrik[id];
  const lalu = rentangSebelum(rentang);

  return (
    <section aria-label="Ringkasan" className={`${gayaKartu} overflow-hidden`}>
      <div
        aria-label="Angka di grafik"
        className="grid grid-cols-2 border-b border-line max-lg:[&>*:nth-child(-n+2)]:border-b lg:grid-cols-[1.5fr_1fr_1fr_1fr]"
        role="group"
      >
        {daftarMetrik.map((m) => {
          const aktif = m.id === id;
          return (
            <button
              aria-pressed={aktif}
              className={`relative flex min-w-0 cursor-pointer flex-col items-start border-line px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-lg:odd:border-r lg:not-last:border-r motion-reduce:transition-none ${
                aktif ? "bg-white" : "bg-[#fafbfa] hover:bg-[#f3f5f3]"
              }`}
              key={m.id}
              onClick={() => setId(m.id)}
              type="button"
            >
              <span className={`block text-[13px] leading-5 ${aktif ? "font-medium text-ink" : "text-muted"}`}>
                {m.label}
              </span>
              <span className="mt-1 block text-[22px] leading-7 font-semibold tracking-[-0.02em] whitespace-nowrap text-ink max-sm:text-lg">
                {m.tulis(analitik.metrik[m.id].nilai)}
              </span>
              <Perubahan metrik={analitik.metrik[m.id]} />
              {aktif ? (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-[-1px] h-0.5 bg-[#2f7d4f]"
                  layoutId="laporan-metrik"
                  transition={diam ? { duration: 0 } : { duration: 0.3, ease: [0.2, 0.8, 0, 1] }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="px-4 pt-3 pb-4 sm:px-5">
        <div className="flex items-start justify-between gap-x-4">
          <ul className="flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-5 text-muted">
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-[#2f7d4f]" />
              {tulisRentang(rentang)}
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-3 rounded-[3px] bg-[#d3dbd5]" />
              {tulisRentang(lalu)}
            </li>
          </ul>
          <button
            aria-pressed={tabel}
            className="inline-flex h-7 shrink-0 cursor-pointer items-center rounded-full border border-line px-2.5 text-xs font-medium text-ink hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-pressed:bg-[#eceeec] max-md:h-10 max-md:px-3.5"
            onClick={() => setTabel(!tabel)}
            type="button"
          >
            Tabel
          </button>
        </div>
        {tabel ? (
          <div className="mt-2 h-[336px] overflow-auto rounded-xl border border-line max-sm:h-[264px]" tabIndex={0}>
            <table className="w-full text-[13px] leading-5">
              <caption className="sr-only">{pilihan.label}</caption>
              <thead className="sticky top-0 bg-[#f3f4f3] text-muted">
                <tr className="[&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
                  <th className="text-left" scope="col">Tanggal</th>
                  <th className="text-right" scope="col">{pilihan.label}</th>
                  <th className="text-right" scope="col">Sebelumnya</th>
                </tr>
              </thead>
              <tbody className="text-ink tabular-nums">
                {analitik.titik.map((t, i) => (
                  <tr className="border-t border-line [&>*]:px-3 [&>*]:py-2" key={t.dari}>
                    <th className="text-left font-normal" scope="row">{judulTitik(t)}</th>
                    <td className="text-right">{pilihan.tulis(metrik.seri[i]!)}</td>
                    <td className="text-right text-muted">
                      {pilihan.tulis(metrik.seriSebelum[i]!)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-2">
            <Grafik
              id={id}
              belumSelesai={rentang.sampai === tanggalIso(kini)}
              label={pilihan.label}
              metrik={metrik}
              titik={analitik.titik}
              titikSebelum={analitik.titikSebelum}
              tulis={(n) => pilihan.tulis(n) + pilihan.satuan}
              tulisSumbu={pilihan.tulisSumbu}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function Rincian({ rincian }: { rincian: Analitik["rincian"] }) {
  const isi: [string, number][] = [
    ["Langganan", rincian.langganan],
    ["Katering acara", rincian.acara],
    ...(rincian.keduanya > 0
      ? [["Menu untuk keduanya", rincian.keduanya] as [string, number]]
      : []),
    ["Ongkir", rincian.ongkir],
    ...(rincian.pajak > 0
      ? [["Pajak", rincian.pajak] as [string, number]]
      : []),
  ];
  return (
    <Kartu judul="Rincian nilai pesanan">
      <dl className="mt-3 text-[13px] leading-5 [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-2 [&_dd]:text-right [&_dd]:tabular-nums">
        {isi.map(([nama, nilai]) => (
          <div key={nama}>
            <dt className="text-muted">{nama}</dt>
            <dd className="text-ink">{formatRupiah(nilai)}</dd>
          </div>
        ))}
        <div className="border-t border-line font-semibold text-ink">
          <dt>Total</dt>
          <dd>{formatRupiah(rincian.total)}</dd>
        </div>
        <div className="mt-3">
          <dt className="text-muted">Rata-rata per pesanan</dt>
          <dd className="text-ink">
            {rincian.rataRata === null ? "Belum ada" : formatRupiah(rincian.rataRata)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Menunggu konfirmasi</dt>
          <dd className="text-ink">
            {rincian.menunggu.jumlah > 0 ? (
              <Link className={gayaTautan} href="/dashboard/pesanan">
                {rincian.menunggu.jumlah} pesanan
              </Link>
            ) : (
              "Tidak ada"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Ditolak</dt>
          <dd className="text-ink">
            {rincian.ditolak.jumlah > 0 ? `${rincian.ditolak.jumlah} pesanan` : "Tidak ada"}
          </dd>
        </div>
      </dl>
      <p className="mt-auto border-t border-line pt-3 text-xs leading-[18px] text-muted">
        Dihitung dari pesanan yang diterima. Pembayaran belum tercatat di
        Sajiola, jadi angka ini bukan uang masuk.
      </p>
    </Kartu>
  );
}

/** Daftar dengan batang tipis di belakang tiap baris, sepanjang nilainya. */
function DaftarPeringkat({
  daftar,
  satuan,
  kosong,
}: {
  daftar: Peringkat[];
  satuan: (p: Peringkat) => string;
  kosong: string;
}) {
  const [semua, setSemua] = useState(false);
  if (daftar.length === 0) return <Kosong>{kosong}</Kosong>;
  const terbesar = Math.max(1, daftar[0]!.nilai);
  return (
    <>
      <ol className="mt-3 grid gap-1">
        {(semua ? daftar : daftar.slice(0, 6)).map((p) => (
          <li
            className="relative isolate flex min-h-9 items-center justify-between gap-4 px-2.5 py-1.5 text-[13px] leading-5"
            key={p.id}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 -z-10 min-w-1 rounded-r-[4px] rounded-l-[2px] bg-[#e3efe6] transition-[width] duration-500 ease-[cubic-bezier(0.2,0.8,0,1)] starting:w-0! motion-reduce:transition-none"
              style={{ width: `${(p.nilai / terbesar) * 100}%` }}
            />
            <span className="min-w-0 wrap-anywhere text-ink">{p.nama}</span>
            <span className="shrink-0 text-right tabular-nums">
              <span className="font-medium text-ink">{formatRupiah(p.nilai)}</span>
              <span className="ml-3 inline-block min-w-20 text-[#4c584f] max-sm:ml-0 max-sm:block">
                {satuan(p)}
              </span>
            </span>
          </li>
        ))}
      </ol>
      {daftar.length > 6 ? (
        <button
          className={`${tombolPutih} mt-3 self-start`}
          onClick={() => setSemua(!semua)}
          type="button"
        >
          {semua ? "Tampilkan 6 teratas" : `Tampilkan semua ${daftar.length}`}
        </button>
      ) : null}
    </>
  );
}

function PorsiMendatang({ hari }: { hari: PorsiHari[] }) {
  const total = (h: PorsiHari) => h.langganan + h.acara;
  const sibuk = hari.reduce((a, b) => (total(b) > total(a) ? b : a));
  const terbesar = total(sibuk);
  return (
    <Kartu
      judul="Porsi 7 hari ke depan"
      keterangan={
        terbesar === 0
          ? undefined
          : `Paling banyak ${tulisHari(sibuk.tanggal)}, ${angka(terbesar)} porsi${sibuk.menu ? `. Terbanyak ${sibuk.menu}` : ""}.`
      }
    >
      {terbesar === 0 ? (
        <Kosong>Belum ada porsi yang dijadwalkan minggu ini.</Kosong>
      ) : (
        <>
          <ol className="mt-4 grid grid-cols-7 border-b border-[#cdd4cd]">
            {hari.map((h) => {
              const isi = [
                [h.acara, "bg-[#d9822b]"],
                [h.langganan, "bg-[#2f7d4f]"],
              ].filter(([n]) => (n as number) > 0) as [number, string][];
              return (
                <li className="min-w-0" key={h.tanggal}>
                  <Link
                    aria-label={`${tulisHari(h.tanggal)}: ${total(h)} porsi, ${h.langganan} langganan dan ${h.acara} acara. Buka jadwal.`}
                    className="group/hari relative flex flex-col items-center rounded-t-lg text-xs leading-5 no-underline hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                    href={alamatHarian(h.tanggal)}
                  >
                    <span className="flex h-[156px] w-6 flex-col items-center justify-end gap-0.5 max-sm:w-5">
                      <span className={`tabular-nums ${total(h) > 0 ? "font-medium text-ink" : "text-muted"}`}>
                        {total(h)}
                      </span>
                      {isi.map(([n, warna], i) => (
                        <span
                          className={`w-full shrink-0 transition-[height] duration-500 ease-[cubic-bezier(0.2,0.8,0,1)] starting:h-0! motion-reduce:transition-none ${i === 0 ? "rounded-t-[4px]" : ""} ${warna}`}
                          key={warna}
                          style={{ height: Math.max(3, (n / terbesar) * 130) }}
                        />
                      ))}
                    </span>
                    {total(h) > 0 ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-max -translate-x-1/2 rounded-xl bg-[#101010] px-3 py-2 text-left text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] md:group-hover/hari:block md:group-focus-visible/hari:block"
                      >
                        <span className="block font-semibold">{total(h)} porsi</span>
                        <span className="block text-white/80">
                          {h.langganan} langganan, {h.acara} acara
                        </span>
                        {h.menu ? (
                          <span className="block text-white/80">Terbanyak {h.menu}</span>
                        ) : null}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ol>
          <div aria-hidden="true" className="mt-2 grid grid-cols-7 text-center text-xs leading-4 text-muted">
            {hari.map((h, i) => (
              <span key={h.tanggal}>
                <span className={`block ${i === 0 ? "font-medium text-ink" : ""}`}>
                  {i === 0 ? "Hari ini" : hariPendek(h.tanggal)}
                </span>
                <span className="tabular-nums max-sm:text-[11px]">{tanggalPendek(h.tanggal)}</span>
              </span>
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs leading-5 text-muted">
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-[#2f7d4f]" />
              Langganan, {angka(hari.reduce((n, h) => n + h.langganan, 0))} porsi
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-[#d9822b]" />
              Katering acara, {angka(hari.reduce((n, h) => n + h.acara, 0))} porsi
            </li>
          </ul>
        </>
      )}
    </Kartu>
  );
}

function Pengiriman({ kiriman }: { kiriman: Analitik["kiriman"] }) {
  const total = kiriman.terkirim + kiriman.gagal;
  return (
    <Kartu judul="Kiriman langganan">
      {total === 0 ? (
        <Kosong>
          Belum ada kiriman yang ditandai di periode ini.{" "}
          <Link className={gayaTautan} href="/dashboard/langganan">
            Buka jadwal
          </Link>
        </Kosong>
      ) : (
        <>
          <p className="mt-3 text-[32px] leading-9 font-semibold tracking-[-0.03em] text-ink">
            {persen(kiriman.terkirim / total, 1)}
          </p>
          <p className="text-[13px] leading-5 text-muted">
            {angka(kiriman.terkirim)} dari {angka(total)} kiriman sampai
          </p>
          <div aria-hidden="true" className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full">
            {kiriman.terkirim > 0 ? (
              <span className="bg-[#2f7d4f]" style={{ flexGrow: kiriman.terkirim }} />
            ) : null}
            {kiriman.gagal > 0 ? (
              <span className="min-w-1 bg-[#b42318]" style={{ flexGrow: kiriman.gagal }} />
            ) : null}
          </div>
          <h3 className="mt-5 text-[13px] leading-5 font-medium text-ink">
            {kiriman.gagal > 0 ? `${angka(kiriman.gagal)} gagal, karena` : "Tidak ada yang gagal"}
          </h3>
          <ul className="mt-1 text-[13px] leading-5">
            {kiriman.alasan.slice(0, 5).map((a) => (
              <li className="flex justify-between gap-4 border-b border-line py-2 last:border-0" key={a.teks}>
                <span className="min-w-0 wrap-anywhere text-ink">{a.teks}</span>
                <span className="text-muted tabular-nums">{a.jumlah}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Kartu>
  );
}

function rentangDariAlamat(
  params: URLSearchParams,
  kini: Date,
): { id: IdRentang | null; rentang: Rentang } {
  const sendiri = { dari: params.get("dari") ?? "", sampai: params.get("sampai") ?? "" };
  if (!periksaRentang(sendiri, kini)) return { id: null, rentang: sendiri };
  const id = pilihanRentang.find((p) => p.id === params.get("rentang"))?.id ?? "30";
  return { id, rentang: rentangDari(id, kini) };
}

export function LaporanView() {
  const router = useRouter();
  const params = useSearchParams();
  const { isi } = useLangganan();
  const contoh = params.has("contoh");
  const sumber = useMemo(() => {
    if (!isi) return null;
    return contoh
      ? dataContoh(isi.kini)
      : { pesanan: muatPesanan(ID_USAHA), data: isi.data };
  }, [isi, contoh]);
  const alamat = params.toString();
  const hasil = useMemo(() => {
    if (!isi || !sumber) return null;
    const { id, rentang } = rentangDariAlamat(new URLSearchParams(alamat), isi.kini);
    return {
      id,
      rentang,
      analitik: hitungAnalitik(sumber.pesanan, sumber.data, rentang),
      mendatang: porsiMendatang(sumber.pesanan, sumber.data, isi.kini),
    };
  }, [isi, sumber, alamat]);

  function ke(isian: Record<string, string>, denganContoh = contoh) {
    const tujuan = new URLSearchParams(isian);
    if (denganContoh) tujuan.set("contoh", "1");
    router.replace(`/dashboard/laporan${tujuan.size ? `?${tujuan}` : ""}`, { scroll: false });
  }

  const kosong =
    sumber !== null && sumber.pesanan.length === 0 && sumber.data.langganan.length === 0;

  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <header className="kepala-lekat flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={ChartLineData01Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Laporan"
        />
        {isi && hasil && !kosong ? (
          <PilihRentang
            id={hasil.id}
            kini={isi.kini}
            onPilih={(p) =>
              ke(typeof p === "string" ? { rentang: p } : { dari: p.dari, sampai: p.sampai })
            }
            rentang={hasil.rentang}
          />
        ) : null}
      </header>

      {isi?.galat ? (
        <div className="mt-4">
          <Galat>{isi.galat}</Galat>
        </div>
      ) : null}
      {contoh ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl bg-[#fdf0d5] px-4 py-2.5 text-[13px] leading-5 text-[#6b4700]">
          <p>
            <strong className="font-semibold">Data contoh.</strong> Semua angka
            di halaman ini karangan, bukan data usahamu.
          </p>
          <button className={tombolPutih} onClick={() => ke({}, false)} type="button">
            Tutup contoh
          </button>
        </div>
      ) : null}

      {!isi || !hasil ? (
        <Rangka className="mt-4 grid gap-4" label="Menghitung laporan">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <Tulang className="h-[420px] rounded-[20px]" />
            <Tulang className="h-[420px] rounded-[20px] max-xl:h-48" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Tulang className="h-56 rounded-[20px]" />
            <Tulang className="h-56 rounded-[20px]" />
          </div>
        </Rangka>
      ) : kosong ? (
        <DaftarKosong
          aksi={{ label: "Lihat dengan data contoh", onClick: () => ke({}, true) }}
          gambar="/assets/sajiola-empty-laporan.svg"
          judul="Belum ada yang bisa dihitung"
          keterangan="Laporan terisi sendiri setelah ada pesanan atau langganan."
        />
      ) : (
        <div className="mt-4 grid gap-4">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <PanelUtama analitik={hasil.analitik} kini={isi.kini} rentang={hasil.rentang} />
            <Rincian rincian={hasil.analitik.rincian} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Kartu judul="Menu terlaris" keterangan="Dari pesanan yang diterima">
              <DaftarPeringkat
                daftar={hasil.analitik.menu}
                kosong="Belum ada pesanan diterima di periode ini."
                satuan={(p) => `${angka(p.porsi)} porsi`}
              />
            </Kartu>
            <Kartu judul="Pemesan teratas" keterangan="Dari pesanan yang diterima">
              <DaftarPeringkat
                daftar={hasil.analitik.pelanggan}
                kosong="Belum ada pesanan diterima di periode ini."
                satuan={(p) => `${angka(p.pesanan)} pesanan`}
              />
            </Kartu>
          </div>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <PorsiMendatang hari={hasil.mendatang} />
            <Pengiriman kiriman={hasil.analitik.kiriman} />
          </div>
        </div>
      )}
    </div>
  );
}
