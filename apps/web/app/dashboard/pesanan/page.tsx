"use client";

import {
  CalendarBlank,
  Eye,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Receipt,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import {
  Banner,
  gayaIsian,
  Kartu,
  TombolPil,
} from "@/app/dashboard/pengaturan/components/potongan";
import {
  buatKodePesanan,
  formatRupiah,
  formatTanggal,
  hitungSisaTagihan,
  pesananAwal,
  type PesananAcara,
  type StatusPembayaran,
  type StatusProduksi,
} from "./components/data-pesanan";
import { DialogDetailPesanan } from "./components/dialog-detail-pesanan";
import {
  DialogPesanan,
  type DataFormPesanan,
} from "./components/dialog-pesanan";
import {
  LencanaPembayaran,
  LencanaProduksi,
} from "./components/lencana-pesanan";

type FilterPembayaran = "Semua" | StatusPembayaran;

const tabFilter: FilterPembayaran[] = [
  "Semua",
  "Belum DP",
  "DP Dibayar",
  "Lunas",
];

function KartuRingkasan({
  label,
  nilai,
  keterangan,
}: {
  label: string;
  nilai: string;
  keterangan: string;
}) {
  return (
    <Kartu className="px-4 py-3.5">
      <p className="text-[12px] leading-[18px] text-[#4a4a4a]">{label}</p>
      <p className="mt-1 text-[22px] leading-7 font-semibold tracking-[-0.02em] text-[#101010]">
        {nilai}
      </p>
      <p className="mt-0.5 text-[12px] leading-[18px] text-[#4a4a4a]">
        {keterangan}
      </p>
    </Kartu>
  );
}

export default function DashboardPesanan() {
  const [daftarPesanan, setDaftarPesanan] =
    useState<PesananAcara[]>(pesananAwal);
  const [kataKunci, setKataKunci] = useState("");
  const [filterPembayaran, setFilterPembayaran] =
    useState<FilterPembayaran>("Semua");
  const [dialogFormBuka, setDialogFormBuka] = useState(false);
  const [pesananEdit, setPesananEdit] = useState<PesananAcara | null>(null);
  const [idDetail, setIdDetail] = useState<string | null>(null);

  const pesananDetail = useMemo(
    () => daftarPesanan.find((item) => item.id === idDetail) ?? null,
    [daftarPesanan, idDetail],
  );

  const ringkasan = useMemo(() => {
    const totalPorsi = daftarPesanan
      .filter((item) => item.statusProduksi !== "Selesai")
      .reduce((acc, item) => acc + item.jumlahPorsi, 0);
    const perluPelunasan = daftarPesanan.filter(
      (item) => item.statusPembayaran !== "Lunas",
    ).length;
    const totalPiutang = daftarPesanan.reduce(
      (acc, item) => acc + hitungSisaTagihan(item),
      0,
    );

    return {
      totalPesanan: daftarPesanan.length,
      totalPorsi,
      perluPelunasan,
      totalPiutang,
    };
  }, [daftarPesanan]);

  const hasilFilter = useMemo(() => {
    const cari = kataKunci.trim().toLowerCase();

    return [...daftarPesanan]
      .sort((a, b) => a.tanggalKirim.localeCompare(b.tanggalKirim))
      .filter((item) => {
        if (
          filterPembayaran !== "Semua" &&
          item.statusPembayaran !== filterPembayaran
        ) {
          return false;
        }
        if (!cari) return true;
        return (
          item.kode.toLowerCase().includes(cari) ||
          item.namaAcara.toLowerCase().includes(cari) ||
          item.pelanggan.toLowerCase().includes(cari) ||
          item.paket.toLowerCase().includes(cari)
        );
      });
  }, [daftarPesanan, filterPembayaran, kataKunci]);

  function bukaTambah() {
    setPesananEdit(null);
    setDialogFormBuka(true);
  }

  function bukaEdit(pesanan: PesananAcara) {
    setIdDetail(null);
    setPesananEdit(pesanan);
    setDialogFormBuka(true);
  }

  function tanganiSimpan(data: DataFormPesanan) {
    if (pesananEdit) {
      setDaftarPesanan((sebelumnya) =>
        sebelumnya.map((item) =>
          item.id === pesananEdit.id ? { ...item, ...data } : item,
        ),
      );
    } else {
      const idBaru = `psn-${Date.now()}`;
      const pesananBaru: PesananAcara = {
        ...data,
        id: idBaru,
        kode: buatKodePesanan(daftarPesanan),
      };
      setDaftarPesanan((sebelumnya) => [pesananBaru, ...sebelumnya]);
    }

    setDialogFormBuka(false);
    setPesananEdit(null);
  }

  function ubahStatusPembayaran(id: string, status: StatusPembayaran) {
    setDaftarPesanan((sebelumnya) =>
      sebelumnya.map((item) => {
        if (item.id !== id) return item;

        const nominalDp =
          status === "Lunas"
            ? item.totalHarga
            : status === "DP Dibayar"
              ? Math.round(item.totalHarga * 0.5)
              : 0;
        const statusProduksi: StatusProduksi =
          status === "Lunas"
            ? item.statusProduksi === "Menunggu Pelunasan"
              ? "Siap Diproduksi"
              : item.statusProduksi
            : "Menunggu Pelunasan";

        return {
          ...item,
          statusPembayaran: status,
          nominalDp,
          statusProduksi,
        };
      }),
    );
  }

  function ubahStatusProduksi(id: string, status: StatusProduksi) {
    setDaftarPesanan((sebelumnya) =>
      sebelumnya.map((item) =>
        item.id === id ? { ...item, statusProduksi: status } : item,
      ),
    );
  }

  function hapusPesanan(id: string) {
    setDaftarPesanan((sebelumnya) =>
      sebelumnya.filter((item) => item.id !== id),
    );
    setIdDetail(null);
  }

  return (
    <div className="masuk-halaman mx-auto w-full max-w-[1040px] px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl leading-8 font-semibold tracking-[-0.02em] text-[#101010]">
            Pesanan Acara
          </h1>
          <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
            Kelola jadwal kirim, jumlah porsi, serta status DP dan pelunasan
            katering acara.
          </p>
        </div>
        <TombolPil gelap onClick={bukaTambah}>
          <Plus aria-hidden="true" size={14} weight="bold" />
          Buat pesanan
        </TombolPil>
      </div>

      <div className="mt-5">
        <Banner>
          Data yang tampil merupakan contoh lokal untuk preview antarmuka.
          Produksi dimulai setelah pelunasan diverifikasi.
        </Banner>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <KartuRingkasan
          keterangan="Termasuk pesanan yang sudah selesai"
          label="Total pesanan acara"
          nilai={String(ringkasan.totalPesanan)}
        />
        <KartuRingkasan
          keterangan="Pesanan aktif & terjadwal"
          label="Porsi perlu disiapkan"
          nilai={`${ringkasan.totalPorsi} porsi`}
        />
        <KartuRingkasan
          keterangan={`${ringkasan.perluPelunasan} pesanan belum lunas`}
          label="Sisa tagihan berjalan"
          nilai={formatRupiah(ringkasan.totalPiutang)}
        />
      </div>

      <Kartu className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2f2f2] px-4 py-3">
          <div
            aria-label="Filter status pembayaran"
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
          >
            {tabFilter.map((tab) => {
              const aktif = filterPembayaran === tab;
              return (
                <button
                  aria-selected={aktif}
                  className={`inline-flex h-7 items-center rounded-full px-3 text-[12px] leading-[18px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] ${
                    aktif
                      ? "bg-[#1a1a1a] text-white"
                      : "bg-[#f2f2f2] text-[#4a4a4a] hover:bg-[#e7e7e7] hover:text-[#101010]"
                  }`}
                  key={tab}
                  onClick={() => setFilterPembayaran(tab)}
                  role="tab"
                  type="button"
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-[240px]">
            <MagnifyingGlass
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[#8a8a8a]"
              size={14}
            />
            <input
              aria-label="Cari pesanan acara"
              className={`${gayaIsian} pl-8`}
              onChange={(e) => setKataKunci(e.target.value)}
              placeholder="Cari acara, pelanggan, kode..."
              type="search"
              value={kataKunci}
            />
          </div>
        </div>

        {hasilFilter.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] text-[#4a4a4a]">
              <Receipt aria-hidden="true" size={20} />
            </span>
            <p className="mt-3 text-[14px] leading-5 font-medium text-[#101010]">
              Tidak ada pesanan yang cocok
            </p>
            <p className="mt-1 max-w-[36ch] text-[13px] leading-5 text-[#4a4a4a]">
              Coba ubah kata kunci pencarian atau filter status pembayaran, atau
              buat pesanan acara baru.
            </p>
            {filterPembayaran !== "Semua" || kataKunci ? (
              <TombolPil
                className="mt-4"
                garis
                onClick={() => {
                  setFilterPembayaran("Semua");
                  setKataKunci("");
                }}
              >
                Reset filter
              </TombolPil>
            ) : (
              <TombolPil className="mt-4" gelap onClick={bukaTambah}>
                <Plus aria-hidden="true" size={14} weight="bold" />
                Buat pesanan
              </TombolPil>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#f2f2f2] text-[12px] leading-[18px] font-medium text-[#4a4a4a]">
                    <th className="px-4 py-2.5">Acara &amp; Pelanggan</th>
                    <th className="px-4 py-2.5">Tanggal kirim</th>
                    <th className="px-4 py-2.5">Porsi</th>
                    <th className="px-4 py-2.5">Pembayaran</th>
                    <th className="px-4 py-2.5">Produksi</th>
                    <th className="px-4 py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2f2f2] text-[13px] leading-5">
                  {hasilFilter.map((item) => {
                    const sisa = hitungSisaTagihan(item);

                    return (
                      <tr
                        className="transition-colors hover:bg-[#fafafa]"
                        key={item.id}
                      >
                        <td className="px-4 py-3">
                          <button
                            className="block text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                            onClick={() => setIdDetail(item.id)}
                            type="button"
                          >
                            <p className="font-medium text-[#101010] hover:underline">
                              {item.namaAcara}
                            </p>
                            <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                              {item.kode} · {item.pelanggan}
                            </p>
                          </button>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="text-[#101010]">
                            {formatTanggal(item.tanggalKirim)}
                          </p>
                          <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                            {item.jamKirim} WIB
                          </p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-medium text-[#101010]">
                            {item.jumlahPorsi} porsi
                          </p>
                          <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                            {item.paket}
                          </p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <LencanaPembayaran status={item.statusPembayaran} />
                          <p className="mt-1 text-[12px] leading-[18px] text-[#4a4a4a]">
                            {sisa === 0
                              ? formatRupiah(item.totalHarga)
                              : `Sisa ${formatRupiah(sisa)}`}
                          </p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <LencanaProduksi status={item.statusProduksi} />
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              aria-label={`Lihat detail ${item.namaAcara}`}
                              className="grid size-8 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                              onClick={() => setIdDetail(item.id)}
                              type="button"
                            >
                              <Eye aria-hidden="true" size={16} />
                            </button>
                            <button
                              aria-label={`Edit ${item.namaAcara}`}
                              className="grid size-8 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                              onClick={() => bukaEdit(item)}
                              type="button"
                            >
                              <PencilSimple aria-hidden="true" size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-[#f2f2f2] md:hidden">
              {hasilFilter.map((item) => {
                const sisa = hitungSisaTagihan(item);

                return (
                  <li className="px-4 py-3.5" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13px] leading-5 font-medium text-[#101010]">
                          {item.namaAcara}
                        </p>
                        <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                          {item.kode} · {item.pelanggan}
                        </p>
                      </div>
                      <LencanaPembayaran status={item.statusPembayaran} />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] leading-[18px] text-[#4a4a4a]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarBlank aria-hidden="true" size={14} />
                        {formatTanggal(item.tanggalKirim)} · {item.jamKirim}
                      </span>
                      <span>
                        {item.jumlahPorsi} porsi · {item.paket}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <LencanaProduksi status={item.statusProduksi} />
                        <span className="text-[12px] leading-[18px] font-medium text-[#101010]">
                          {sisa === 0
                            ? formatRupiah(item.totalHarga)
                            : `Sisa ${formatRupiah(sisa)}`}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <TombolPil garis onClick={() => setIdDetail(item.id)}>
                          Detail
                        </TombolPil>
                        <TombolPil onClick={() => bukaEdit(item)}>
                          Edit
                        </TombolPil>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Kartu>

      <DialogPesanan
        buka={dialogFormBuka}
        onSimpan={tanganiSimpan}
        onTutup={() => {
          setDialogFormBuka(false);
          setPesananEdit(null);
        }}
        pesananEdit={pesananEdit}
      />

      <DialogDetailPesanan
        onEdit={bukaEdit}
        onHapus={hapusPesanan}
        onTutup={() => setIdDetail(null)}
        onUbahPembayaran={ubahStatusPembayaran}
        onUbahProduksi={ubahStatusProduksi}
        pesanan={pesananDetail}
      />
    </div>
  );
}
