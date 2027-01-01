"use client";

import {
  CaretLeft,
  Check,
  Funnel,
  Storefront,
  X,
} from "@phosphor-icons/react";
import { ChartLineData01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";
import { IsianDiTempat } from "../../components/isian-di-tempat";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";
import { BidangPilih } from "./bidang-pilih";
import { Catatan, TombolPil } from "./potongan";

type Aktivitas = {
  id: number;
  tanggal: string;
  hari: number;
  pelaku: string;
  tipeAktor: "Pengguna" | "Aplikasi";
  sumber: string;
  tindakan: "Dibuat" | "Diakses" | "Diubah" | "Dihapus";
  sumberDaya: string;
  perubahan: string;
};

const dataAktivitas: Aktivitas[] = [
  {
    id: 1,
    tanggal: "Hari ini pukul 09.42",
    hari: 0,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diakses",
    sumberDaya: "Halaman Umum",
    perubahan: "-",
  },
  {
    id: 2,
    tanggal: "Hari ini pukul 09.15",
    hari: 0,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diubah",
    sumberDaya: "Profil usaha: halaman publik",
    perubahan: "-",
  },
  {
    id: 3,
    tanggal: "Hari ini pukul 08.05",
    hari: 0,
    pelaku: "Sistem",
    tipeAktor: "Aplikasi",
    sumber: "Penjadwal langganan",
    tindakan: "Dibuat",
    sumberDaya: "Tagihan langganan mingguan",
    perubahan: "-",
  },
  {
    id: 4,
    tanggal: "Kemarin pukul 17.21",
    hari: 1,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diubah",
    sumberDaya: "Layanan: Katering Langganan",
    perubahan: "-",
  },
  {
    id: 5,
    tanggal: "Kemarin pukul 17.20",
    hari: 1,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diubah",
    sumberDaya: "Layanan: Katering Acara",
    perubahan: "-",
  },
  {
    id: 6,
    tanggal: "Kemarin pukul 15.02",
    hari: 1,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Dibuat",
    sumberDaya: "Menu: Paket harian seimbang",
    perubahan: "-",
  },
  {
    id: 7,
    tanggal: "Kemarin pukul 13.44",
    hari: 1,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diubah",
    sumberDaya: "Pengiriman: Kurir internal",
    perubahan: "-",
  },
  {
    id: 8,
    tanggal: "Kemarin pukul 11.10",
    hari: 1,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Dibuat",
    sumberDaya: "Lokasi: Dapur utama",
    perubahan: "-",
  },
  {
    id: 9,
    tanggal: "Kemarin pukul 09.00",
    hari: 1,
    pelaku: "Sistem",
    tipeAktor: "Aplikasi",
    sumber: "Penjadwal langganan",
    tindakan: "Dibuat",
    sumberDaya: "Pengingat pengantaran",
    perubahan: "-",
  },
  {
    id: 10,
    tanggal: "Senin pukul 18.30",
    hari: 2,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diubah",
    sumberDaya: "Pembayaran: Kanal Xendit",
    perubahan: "-",
  },
  {
    id: 11,
    tanggal: "Senin pukul 16.12",
    hari: 2,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diubah",
    sumberDaya: "Notifikasi: Pengirim WhatsApp",
    perubahan: "-",
  },
  {
    id: 12,
    tanggal: "Senin pukul 14.05",
    hari: 2,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Dibuat",
    sumberDaya: "Pengguna: Staf Dapur",
    perubahan: "-",
  },
  {
    id: 13,
    tanggal: "Senin pukul 10.25",
    hari: 2,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Diakses",
    sumberDaya: "Log aktivitas usaha",
    perubahan: "-",
  },
  {
    id: 14,
    tanggal: "Minggu pukul 20.00",
    hari: 3,
    pelaku: "Sistem",
    tipeAktor: "Aplikasi",
    sumber: "Penjadwal langganan",
    tindakan: "Diubah",
    sumberDaya: "Langganan: Siti Aminah",
    perubahan: "-",
  },
  {
    id: 15,
    tanggal: "Minggu pukul 08.10",
    hari: 3,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Dihapus",
    sumberDaya: "Menu: Paket lama",
    perubahan: "-",
  },
  {
    id: 16,
    tanggal: "Sabtu pukul 12.00",
    hari: 4,
    pelaku: "Ahsan Ramadan",
    tipeAktor: "Pengguna",
    sumber: "Admin Sajiola",
    tindakan: "Dibuat",
    sumberDaya: "Kebijakan: Kebijakan privasi",
    perubahan: "-",
  },
];

const bidangFilter = [
  "Tindakan",
  "Pelaku",
  "Tipe aktor",
  "Sumber",
  "Rentang tanggal",
  "Sumber daya",
] as const;

type BidangFilter = (typeof bidangFilter)[number];
type Operator = "adalah" | "bukan";
type Filter = { bidang: BidangFilter; nilai: string[]; operator: Operator };

function opsiBidang(bidang: BidangFilter): string[] {
  const unik = (daftar: string[]) =>
    [...new Set(daftar)].sort((a, b) => a.localeCompare(b, "id"));

  switch (bidang) {
    case "Tindakan":
      return unik(dataAktivitas.map((baris) => baris.tindakan));
    case "Pelaku":
      return unik(dataAktivitas.map((baris) => baris.pelaku));
    case "Tipe aktor":
      return unik(dataAktivitas.map((baris) => baris.tipeAktor));
    case "Sumber":
      return unik(dataAktivitas.map((baris) => baris.sumber));
    case "Rentang tanggal":
      return ["Hari ini", "7 hari terakhir", "30 hari terakhir"];
    case "Sumber daya":
      return unik(dataAktivitas.map((baris) => baris.sumberDaya));
  }
}

function cocokFilter(baris: Aktivitas, filter: Filter | null): boolean {
  if (!filter || filter.nilai.length === 0) return true;

  let cocok = false;
  switch (filter.bidang) {
    case "Tindakan":
      cocok = filter.nilai.includes(baris.tindakan);
      break;
    case "Pelaku":
      cocok = filter.nilai.includes(baris.pelaku);
      break;
    case "Tipe aktor":
      cocok = filter.nilai.includes(baris.tipeAktor);
      break;
    case "Sumber":
      cocok = filter.nilai.includes(baris.sumber);
      break;
    case "Sumber daya":
      cocok = filter.nilai.includes(baris.sumberDaya);
      break;
    case "Rentang tanggal":
      cocok = filter.nilai.some((nilai) => {
        if (nilai === "Hari ini") return baris.hari === 0;
        if (nilai === "7 hari terakhir") return baris.hari <= 6;
        return baris.hari <= 29;
      });
      break;
  }

  return filter.operator === "adalah" ? cocok : !cocok;
}

function unduhCsv(baris: Aktivitas[], namaFile: string) {
  const kolom = [
    "Tanggal",
    "Pelaku",
    "Tipe aktor",
    "Sumber",
    "Tindakan",
    "Sumber daya",
    "Perubahan",
  ];
  const isi = [
    kolom,
    ...baris.map((item) => [
      item.tanggal,
      item.pelaku,
      item.tipeAktor,
      item.sumber,
      item.tindakan,
      item.sumberDaya,
      item.perubahan,
    ]),
  ];
  const teks = isi
    .map((sel) => sel.map((nilai) => `"${nilai.replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const blob = new Blob([`\uFEFF${teks}`], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const tautan = document.createElement("a");
  tautan.href = url;
  tautan.download = namaFile;
  document.body.appendChild(tautan);
  tautan.click();
  tautan.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function HalamanLogAktivitas({
  onKembali,
}: {
  onKembali: () => void;
}) {
  const [filter, setFilter] = useState<Filter | null>(null);
  const [panel, setPanel] = useState<"daftar" | "nilai" | null>(null);
  const [bidangAktif, setBidangAktif] = useState<BidangFilter>("Tindakan");
  const [operator, setOperator] = useState<Operator>("adalah");
  const [dialogEkspor, setDialogEkspor] = useState(false);
  const [rentangEkspor, setRentangEkspor] = useState("Semua data");
  const wadahFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel) return;

    function tutupDiLuar(event: PointerEvent) {
      if (
        wadahFilterRef.current &&
        !wadahFilterRef.current.contains(event.target as Node)
      ) {
        setPanel(null);
      }
    }
    function tutupDenganEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setPanel(null);
    }

    document.addEventListener("pointerdown", tutupDiLuar);
    document.addEventListener("keydown", tutupDenganEscape);
    return () => {
      document.removeEventListener("pointerdown", tutupDiLuar);
      document.removeEventListener("keydown", tutupDenganEscape);
    };
  }, [panel]);

  const dataTersaring = dataAktivitas.filter((baris) =>
    cocokFilter(baris, filter),
  );

  function pilihBidang(bidang: BidangFilter) {
    setBidangAktif(bidang);
    setOperator(filter?.bidang === bidang ? filter.operator : "adalah");
    setPanel("nilai");
  }

  function toggleNilai(nilai: string) {
    setFilter((lama) => {
      const dasar =
        lama && lama.bidang === bidangAktif
          ? lama
          : { bidang: bidangAktif, nilai: [], operator };
      const ada = dasar.nilai.includes(nilai);
      const nilaiBaru = ada
        ? dasar.nilai.filter((item) => item !== nilai)
        : [...dasar.nilai, nilai];
      if (nilaiBaru.length === 0) return null;
      return { ...dasar, nilai: nilaiBaru, operator };
    });
  }

  function pilihOperator(operatorBaru: Operator) {
    setOperator(operatorBaru);
    if (filter && filter.bidang === bidangAktif) {
      setFilter({ ...filter, operator: operatorBaru });
    }
  }

  function ekspor() {
    const dataEkspor = dataTersaring.filter((baris) => {
      if (rentangEkspor === "7 hari terakhir") return baris.hari <= 6;
      if (rentangEkspor === "30 hari terakhir") return baris.hari <= 29;
      return true;
    });
    unduhCsv(dataEkspor, "log-aktivitas-usaha-aisyah-food-healthy.csv");
    setDialogEkspor(false);
  }

  return (
    <div className="masuk-halaman px-4 pt-4 pb-10">
      <div className="kepala-lekat flex items-center gap-2">
        <button
          aria-label="Kembali ke Umum"
          className="grid size-7 shrink-0 place-items-center rounded-full border border-[#e3e3e3] bg-white text-[#101010] shadow-[0_0_2px_rgba(0,0,0,0.24),0_1px_4px_rgba(0,0,0,0.06)] transition-colors hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
          onClick={onKembali}
          type="button"
        >
          <CaretLeft aria-hidden="true" size={16} weight="bold" />
        </button>
        <button
          className="inline-flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-[13px] leading-5 text-[#4a4a4a] transition-colors hover:bg-[#f7f7f7] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
          onClick={onKembali}
          type="button"
        >
          <Storefront aria-hidden="true" size={16} />
          Umum
        </button>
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
          title="Log aktivitas usaha"
        />
        <TombolPil
          className="ml-auto"
          aria-expanded={dialogEkspor}
          garis
          onClick={() => setDialogEkspor((buka) => !buka)}
        >
          Ekspor
        </TombolPil>
      </div>
      <IsianDiTempat
        buka={dialogEkspor}
        className="mt-3 rounded-[20px] border border-line"
        judul="Ekspor log aktivitas"
        onTutup={() => setDialogEkspor(false)}
        footer={
          <>
            <TombolPil garis onClick={() => setDialogEkspor(false)}>
              Batal
            </TombolPil>
            <TombolPil gelap onClick={ekspor}>
              Ekspor
            </TombolPil>
          </>
        }
      >
        <div className="grid gap-4">
          <BidangPilih
            id="rentang-ekspor"
            label="Rentang tanggal"
            nilai={rentangEkspor}
            onChange={setRentangEkspor}
            pilihan={["7 hari terakhir", "30 hari terakhir", "Semua data"]}
          />
          <div>
            <p className="text-[13px] leading-5 font-medium text-[#101010]">
              Format
            </p>
            <p className="mt-1.5 rounded-lg bg-[#f2f2f2] px-3 py-2 text-[13px] leading-5 text-[#4a4a4a]">
              CSV (.csv)
            </p>
          </div>
        </div>
        <Catatan>
          Ekspor memakai data contoh yang sedang tampil di tabel.
        </Catatan>
      </IsianDiTempat>

      <div className="relative mt-4" ref={wadahFilterRef}>
        <button
          aria-expanded={panel !== null}
          className={`flex min-h-8 w-full items-center gap-2 rounded-full border border-[#e3e3e3] bg-white px-3 text-left text-[13px] leading-5 text-[#4a4a4a] shadow-[0_0_2px_rgba(0,0,0,0.12)] transition-colors hover:border-[#c9c9c9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] ${
            filter ? "pr-10 text-[#101010]" : ""
          }`}
          onClick={() => setPanel((lama) => (lama ? null : "daftar"))}
          type="button"
        >
          <Funnel aria-hidden="true" className="shrink-0" size={14} />
          {filter ? (
            <span className="flex min-w-0 flex-wrap items-center gap-1">
              <span>
                {filter.bidang} {filter.operator}
              </span>
              <span className="font-medium text-[#101010]">
                {filter.nilai.join(", ")}
              </span>
            </span>
          ) : (
            <span>Filter aktivitas</span>
          )}
        </button>

        {filter ? (
          <button
            aria-label="Hapus filter"
            className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-[#4a4a4a] transition-colors hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
            onClick={() => {
              setFilter(null);
              setPanel(null);
            }}
            type="button"
          >
            <X aria-hidden="true" size={13} weight="bold" />
          </button>
        ) : null}

        {panel ? (
          <div className="absolute top-full left-0 z-30 mt-1 w-[260px] overflow-hidden rounded-2xl border border-line bg-white p-1 shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
            {panel === "daftar" ? (
              <ul>
                {bidangFilter.map((bidang) => (
                  <li key={bidang}>
                    <button
                      className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-[13px] leading-5 text-[#101010] transition-colors hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
                      onClick={() => pilihBidang(bidang)}
                      type="button"
                    >
                      {bidang}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] leading-5 text-[#4a4a4a]">
                  <button
                    aria-label="Kembali ke daftar filter"
                    className="grid size-5 shrink-0 place-items-center rounded text-[#4a4a4a] transition-colors hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-[#101010]"
                    onClick={() => setPanel("daftar")}
                    type="button"
                  >
                    <CaretLeft aria-hidden="true" size={12} weight="bold" />
                  </button>
                  <span>
                    {bidangAktif} {operator}
                  </span>
                </div>

                <div className="max-h-64 overflow-y-auto">
                  {opsiBidang(bidangAktif).map((opsi) => {
                    const aktif =
                      filter?.bidang === bidangAktif &&
                      filter.nilai.includes(opsi);
                    return (
                      <button
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] leading-5 text-[#101010] transition-colors hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
                        key={opsi}
                        onClick={() => toggleNilai(opsi)}
                        type="button"
                      >
                        <span
                          className={`grid size-4 shrink-0 place-items-center rounded border ${
                            aktif
                              ? "border-[#101010] bg-[#101010] text-white"
                              : "border-[#c9c9c9] bg-white"
                          }`}
                        >
                          {aktif ? (
                            <Check
                              aria-hidden="true"
                              size={10}
                              weight="bold"
                            />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1">{opsi}</span>
                      </button>
                    );
                  })}
                </div>

                <div aria-hidden="true" className="my-1 h-px bg-[#f2f2f2]" />

                {(["adalah", "bukan"] as const).map((pilihanOperator) => (
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] leading-5 text-[#101010] transition-colors hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
                    key={pilihanOperator}
                    onClick={() => pilihOperator(pilihanOperator)}
                    type="button"
                  >
                    <span className="grid size-4 shrink-0 place-items-center">
                      {operator === pilihanOperator ? (
                        <Check aria-hidden="true" size={12} weight="bold" />
                      ) : null}
                    </span>
                    <span className="capitalize">{pilihanOperator}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        ) : null}
      </div>

      <div className="mt-3 overflow-x-auto">
        <table
          aria-label="Log aktivitas usaha"
          className="w-full min-w-[980px] table-fixed border-separate border-spacing-0 text-left"
        >
          <colgroup>
            <col className="w-[10%]" />
            <col className="w-[13%]" />
            <col className="w-[10%]" />
            <col className="w-[11%]" />
            <col className="w-[7%]" />
            <col className="w-[24%]" />
            <col className="w-[25%]" />
          </colgroup>
          <thead>
            <tr className="bg-[#f7f7f7] text-[12px] leading-5 font-medium text-[#4a4a4a]">
              <th className="rounded-l-[10px] px-2 py-1.5 pl-3">Tanggal</th>
              <th className="px-2 py-1.5">Pelaku</th>
              <th className="px-2 py-1.5">Tipe aktor</th>
              <th className="px-2 py-1.5">Sumber</th>
              <th className="px-2 py-1.5">Tindakan</th>
              <th className="px-2 py-1.5">Sumber daya</th>
              <th className="rounded-r-[10px] px-2 py-1.5 pr-3">Perubahan</th>
            </tr>
          </thead>
          <tbody>
            {dataTersaring.length > 0 ? (
              dataTersaring.map((baris) => (
                <tr
                  className="text-[13px] leading-5 text-[#101010] transition-colors hover:bg-[#fafafa]"
                  key={baris.id}
                >
                  <td className="border-b border-[#f2f2f2] px-2 py-2 pl-3">
                    {baris.tanggal}
                  </td>
                  <td className="border-b border-[#f2f2f2] px-2 py-2">
                    {baris.pelaku}
                  </td>
                  <td className="border-b border-[#f2f2f2] px-2 py-2">
                    {baris.tipeAktor}
                  </td>
                  <td className="border-b border-[#f2f2f2] px-2 py-2">
                    {baris.sumber}
                  </td>
                  <td className="border-b border-[#f2f2f2] px-2 py-2">
                    {baris.tindakan}
                  </td>
                  <td className="border-b border-[#f2f2f2] px-2 py-2">
                    {baris.sumberDaya}
                  </td>
                  <td className="border-b border-[#f2f2f2] px-2 py-2 pr-3">
                    {baris.perubahan}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="border-b border-[#f2f2f2] px-3 py-6 text-center text-[13px] leading-5 text-[#4a4a4a]"
                  colSpan={7}
                >
                  Tidak ada aktivitas yang cocok dengan filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Catatan className="mt-3">
        Data di atas masih berupa contoh. Pencatatan aktivitas nyata dan
        riwayat perubahan otomatis belum tersedia (TBD).
      </Catatan>

    </div>
  );
}
