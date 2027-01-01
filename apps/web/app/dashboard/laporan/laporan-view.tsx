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
  type PorsiHari,
  type Rentang,
} from "../../_usaha/analitik";
import { dataContoh, fotoContoh } from "../../_usaha/contoh";
import { tanggalIso } from "../../_usaha/langganan";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { muatPesanan } from "../../_usaha/pesanan";
import { gayaKartu } from "../components/bagian-formulir";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { Galat, tombolPutih, useLangganan } from "../langganan/bagian";
import { useMenuCatalog } from "../menu/menu-catalog";
import { formatRupiah } from "../menu/menu-utils";
import { BatangPorsi, totalHari } from "./batang-porsi";
import { angka, persen, tulisHari, tulisRentang } from "./format";
import { Grafik, judulTitik, puncakSeri } from "./grafik";
import { Nota } from "./nota";
import { PilihRentang } from "./pilih-rentang";
import { Podium } from "./podium";
import { Rangka, Tulang } from "../components/rangka";

const daftarMetrik: {
  id: IdMetrik;
  label: string;
  tulis: (n: number) => string;
  /** Ditulis setelah angkanya di keterangan grafik. */
  satuan: string;
}[] = [
  { id: "nilai", label: "Nilai pesanan", tulis: formatRupiah, satuan: "" },
  { id: "pesanan", label: "Pesanan masuk", tulis: angka, satuan: " pesanan" },
  { id: "porsi", label: "Porsi terkirim", tulis: angka, satuan: " porsi" },
  { id: "pelanggan", label: "Pemesan", tulis: angka, satuan: " orang" },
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
  const puncak = puncakSeri(metrik.seri);

  return (
    <section aria-label="Ringkasan" className={`${gayaKartu} relative flex flex-col p-4 sm:p-5`}>
      <div
        aria-label="Angka di grafik"
        className="flex gap-x-7 max-sm:grid max-sm:grid-cols-2 max-sm:gap-y-3 sm:pr-20"
        role="group"
      >
        {daftarMetrik.map((m) => {
          const aktif = m.id === id;
          return (
            <button
              aria-pressed={aktif}
              className={`group/metrik flex min-w-0 cursor-pointer flex-col items-start rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none ${
                aktif ? "text-ink" : "text-[#6b6b6b] hover:text-ink"
              }`}
              key={m.id}
              onClick={() => setId(m.id)}
              type="button"
            >
              <span aria-hidden="true" className="relative mb-1.5 size-2.5 rounded-full bg-[#dcdcd8]">
                {aktif ? (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-maskot"
                    layoutId="laporan-metrik"
                    transition={diam ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                ) : null}
              </span>
              <span className={`text-[13px] leading-5 ${aktif ? "font-medium" : ""}`}>{m.label}</span>
              <span className="text-[22px] leading-7 font-semibold tracking-[-0.03em] whitespace-nowrap tabular-nums max-sm:text-lg">
                {m.tulis(analitik.metrik[m.id].nilai)}
              </span>
              <Perubahan metrik={analitik.metrik[m.id]} />
            </button>
          );
        })}
      </div>
      <button
        aria-pressed={tabel}
        className="absolute top-5 right-5 inline-flex h-8 cursor-pointer items-center rounded-full border border-line bg-white px-3 text-[13px] font-medium text-ink hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-pressed:border-[#101010] aria-pressed:bg-[#101010] aria-pressed:text-white max-sm:top-auto max-sm:right-4 max-sm:bottom-4 max-sm:h-10 max-sm:px-3.5"
        onClick={() => setTabel(!tabel)}
        type="button"
      >
        Tabel
      </button>
      <div className="relative mt-5 min-h-[264px] flex-1 sm:min-h-[320px]">
        {tabel ? (
          <div className="absolute inset-0 overflow-auto rounded-xl border border-line" tabIndex={0}>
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
          <Grafik
            belumSelesai={rentang.sampai === tanggalIso(kini)}
            label={pilihan.label}
            metrik={metrik}
            titik={analitik.titik}
            titikSebelum={analitik.titikSebelum}
            tulis={(n) => pilihan.tulis(n) + pilihan.satuan}
          />
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-[18px] gap-y-1 text-[13px] leading-5 text-[#4a4a4a] max-sm:min-h-10 max-sm:flex-col max-sm:pr-20">
        {[
          ["bg-[#101010]", tulisRentang(rentang)],
          ["bg-[#c6c6c2]", tulisRentang(lalu)],
          ...(puncak === null
            ? []
            : [["bg-maskot", `Tertinggi ${pilihan.tulis(metrik.seri[puncak]!)}`]]),
        ].map(([warna, teks]) => (
          <li className="flex items-center gap-[7px]" key={warna}>
            <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${warna}`} />
            {teks}
          </li>
        ))}
      </ul>
    </section>
  );
}

function PorsiMendatang({
  hari,
  foto,
}: {
  hari: PorsiHari[];
  foto: (namaMenu: string) => string | undefined;
}) {
  const sibuk = hari.reduce((a, b) => (totalHari(b) > totalHari(a) ? b : a));
  const terbesar = totalHari(sibuk);
  return (
    <Kartu
      judul="Porsi 7 hari ke depan"
      keterangan={
        terbesar === 0 ? undefined : `Paling banyak ${tulisHari(sibuk.tanggal)}, ${angka(terbesar)} porsi`
      }
    >
      {terbesar === 0 ? (
        <Kosong>Belum ada porsi yang dijadwalkan minggu ini.</Kosong>
      ) : (
        <BatangPorsi foto={foto} hari={hari} />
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
        <div className="mt-3.5 grid flex-1 grid-cols-[104px_minmax(0,1fr)] gap-[18px]">
          <div className="relative flex min-h-[250px] flex-col gap-0.5 overflow-hidden rounded-2xl">
            {kiriman.gagal > 0 ? (
              <span aria-hidden="true" className="min-h-3 bg-maskot" style={{ flexGrow: kiriman.gagal }} />
            ) : null}
            {kiriman.terkirim > 0 ? (
              <span aria-hidden="true" className="min-h-[78px] bg-[#101010]" style={{ flexGrow: kiriman.terkirim }} />
            ) : null}
            <p className="absolute inset-x-0 bottom-0 p-3 text-[13px] leading-5 font-medium text-white">
              <span className="block text-4xl leading-[38px] font-semibold tracking-[-0.05em] tabular-nums">
                {angka(kiriman.terkirim)}
              </span>
              sampai
            </p>
          </div>
          <div className="flex min-w-0 flex-col">
            <p className="text-[32px] leading-9 font-semibold tracking-[-0.045em] text-ink">
              {persen(kiriman.terkirim / total, 1)}
            </p>
            <p className="text-[13px] leading-5 text-[#4a4a4a]">dari {angka(total)} kiriman</p>
            <h3 className="mt-auto pt-4 pb-2 text-[13px] leading-5 font-medium text-ink">
              {kiriman.gagal > 0 ? `${angka(kiriman.gagal)} gagal, karena` : "Tidak ada yang gagal"}
            </h3>
            <ul className="text-[13px] leading-5">
              {kiriman.alasan.slice(0, 5).map((a) => (
                <li className="border-t border-[#ededed] py-2 last:pb-0" key={a.teks}>
                  <span className="flex items-center gap-2 text-xl leading-6 font-semibold text-ink tabular-nums">
                    <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-maskot" />
                    {angka(a.jumlah)}
                  </span>
                  <span className="block wrap-anywhere text-ink">{a.teks}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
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
  const { menus } = useMenuCatalog();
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
            <Tulang className="h-[376px] rounded-[20px]" />
            <Tulang className="h-[376px] rounded-[20px]" />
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
            <Nota rentang={hasil.rentang} rincian={hasil.analitik.rincian} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-2" key={tulisRentang(hasil.rentang)}>
            <Kartu judul="Menu terlaris">
              {hasil.analitik.menu.length === 0 ? (
                <Kosong>Belum ada pesanan diterima di periode ini.</Kosong>
              ) : (
                <Podium
                  daftar={hasil.analitik.menu}
                  foto={(p) =>
                    contoh ? fotoContoh(p.nama) : menus.find((m) => m.id === p.id)?.imageDataUrl
                  }
                  satuan={(p) => `${angka(p.porsi)} porsi`}
                  sebutan="menu"
                />
              )}
            </Kartu>
            <Kartu judul="Pemesan teratas">
              {hasil.analitik.pelanggan.length === 0 ? (
                <Kosong>Belum ada pesanan diterima di periode ini.</Kosong>
              ) : (
                <Podium
                  daftar={hasil.analitik.pelanggan}
                  satuan={(p) => `${angka(p.pesanan)} pesanan`}
                  sebutan="pemesan"
                />
              )}
            </Kartu>
          </div>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <PorsiMendatang
              foto={(nama) =>
                contoh ? fotoContoh(nama) : menus.find((m) => m.name === nama)?.imageDataUrl
              }
              hari={hasil.mendatang}
            />
            <Pengiriman kiriman={hasil.analitik.kiriman} />
          </div>
        </div>
      )}
    </div>
  );
}
