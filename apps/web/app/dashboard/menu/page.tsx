"use client";

import {
  BowlFood,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import {
  Banner,
  gayaIsian,
  Kartu,
  Sakelar,
  TombolPil,
} from "@/app/dashboard/pengaturan/components/potongan";
import {
  buatKodeMenu,
  formatRupiah,
  menuAwal,
  type JenisLayanan,
  type MenuItem,
} from "./components/data-menu";
import { DialogHapusMenu } from "./components/dialog-hapus-menu";
import { DialogMenu, type DataFormMenu } from "./components/dialog-menu";
import { LencanaLayanan, LencanaStatusMenu } from "./components/lencana-menu";

const KUNCI_PENYIMPANAN = "sajiola_menu_porsi_v1";

type FilterLayanan = "Semua" | JenisLayanan;

const tabLayanan: FilterLayanan[] = [
  "Semua",
  "Langganan",
  "Katering Acara",
  "Keduanya",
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

export default function DashboardMenu() {
  const [daftarMenu, setDaftarMenu] = useState<MenuItem[]>(menuAwal);
  const [sudahMuat, setSudahMuat] = useState(false);
  const [kataKunci, setKataKunci] = useState("");
  const [filterLayanan, setFilterLayanan] = useState<FilterLayanan>("Semua");
  const [hanyaAktif, setHanyaAktif] = useState(false);
  const [dialogFormBuka, setDialogFormBuka] = useState(false);
  const [menuEdit, setMenuEdit] = useState<MenuItem | null>(null);
  const [menuHapus, setMenuHapus] = useState<MenuItem | null>(null);

  useEffect(() => {
    try {
      const tersimpan = window.localStorage.getItem(KUNCI_PENYIMPANAN);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed)) {
          setDaftarMenu(parsed as MenuItem[]);
        }
      }
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia atau korup.
    } finally {
      setSudahMuat(true);
    }
  }, []);

  useEffect(() => {
    if (!sudahMuat) return;
    try {
      window.localStorage.setItem(
        KUNCI_PENYIMPANAN,
        JSON.stringify(daftarMenu),
      );
    } catch {
      // Abaikan kegagalan tulis ke localStorage.
    }
  }, [daftarMenu, sudahMuat]);

  const ringkasan = useMemo(() => {
    const jumlahAktif = daftarMenu.filter((item) => item.aktif).length;
    const jumlahNonaktif = daftarMenu.length - jumlahAktif;
    const kapasitasAktif = daftarMenu
      .filter((item) => item.aktif)
      .reduce((acc, item) => acc + item.kuotaHarian, 0);

    return {
      totalMenu: daftarMenu.length,
      jumlahAktif,
      jumlahNonaktif,
      kapasitasAktif,
    };
  }, [daftarMenu]);

  const hasilFilter = useMemo(() => {
    const cari = kataKunci.trim().toLowerCase();

    return daftarMenu.filter((item) => {
      if (filterLayanan !== "Semua" && item.layanan !== filterLayanan) {
        return false;
      }
      if (hanyaAktif && !item.aktif) {
        return false;
      }
      if (!cari) return true;
      return (
        item.nama.toLowerCase().includes(cari) ||
        item.kode.toLowerCase().includes(cari) ||
        item.kategori.toLowerCase().includes(cari) ||
        item.deskripsi.toLowerCase().includes(cari)
      );
    });
  }, [daftarMenu, filterLayanan, hanyaAktif, kataKunci]);

  function bukaTambah() {
    setMenuEdit(null);
    setDialogFormBuka(true);
  }

  function bukaEdit(menu: MenuItem) {
    setMenuEdit(menu);
    setDialogFormBuka(true);
  }

  function tanganiSimpan(data: DataFormMenu) {
    if (menuEdit) {
      setDaftarMenu((sebelumnya) =>
        sebelumnya.map((item) =>
          item.id === menuEdit.id ? { ...item, ...data } : item,
        ),
      );
    } else {
      const itemBaru: MenuItem = {
        ...data,
        id: `mnu-${Date.now()}`,
        kode: buatKodeMenu(daftarMenu),
      };
      setDaftarMenu((sebelumnya) => [itemBaru, ...sebelumnya]);
    }

    setDialogFormBuka(false);
    setMenuEdit(null);
  }

  function ubahStatusAktif(id: string, aktif: boolean) {
    setDaftarMenu((sebelumnya) =>
      sebelumnya.map((item) => (item.id === id ? { ...item, aktif } : item)),
    );
  }

  function konfirmasiHapus(id: string) {
    setDaftarMenu((sebelumnya) => sebelumnya.filter((item) => item.id !== id));
    setMenuHapus(null);
  }

  return (
    <div className="masuk-halaman mx-auto w-full max-w-[1040px] px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl leading-8 font-semibold tracking-[-0.02em] text-[#101010]">
            Menu dan Porsi
          </h1>
          <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
            Atur daftar menu katering, harga per porsi, kuota harian, dan
            ketersediaan layanan.
          </p>
        </div>
        <TombolPil gelap onClick={bukaTambah}>
          <Plus aria-hidden="true" size={14} weight="bold" />
          Tambah menu
        </TombolPil>
      </div>

      <div className="mt-5">
        <Banner>
          Data menu menggunakan contoh awal dan disimpan di penyimpanan lokal
          browser (localStorage) sampai API backend siap.
        </Banner>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <KartuRingkasan
          keterangan="Termasuk menu nonaktif"
          label="Total menu"
          nilai={String(ringkasan.totalMenu)}
        />
        <KartuRingkasan
          keterangan={`${ringkasan.jumlahNonaktif} menu nonaktif`}
          label="Menu aktif"
          nilai={String(ringkasan.jumlahAktif)}
        />
        <KartuRingkasan
          keterangan="Akumulasi kuota menu aktif"
          label="Kapasitas porsi harian"
          nilai={`${ringkasan.kapasitasAktif} porsi`}
        />
      </div>

      <Kartu className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2f2f2] px-4 py-3">
          <div
            aria-label="Filter jenis layanan"
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
          >
            {tabLayanan.map((tab) => {
              const aktif = filterLayanan === tab;
              return (
                <button
                  aria-selected={aktif}
                  className={`inline-flex h-7 items-center rounded-full px-3 text-[12px] leading-[18px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] ${
                    aktif
                      ? "bg-[#1a1a1a] text-white"
                      : "bg-[#f2f2f2] text-[#4a4a4a] hover:bg-[#e7e7e7] hover:text-[#101010]"
                  }`}
                  key={tab}
                  onClick={() => setFilterLayanan(tab)}
                  role="tab"
                  type="button"
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] leading-[18px] text-[#4a4a4a] select-none">
              <Sakelar
                checked={hanyaAktif}
                label="Tampilkan hanya menu aktif"
                onChange={setHanyaAktif}
              />
              Aktif saja
            </label>

            <div className="relative w-full sm:w-[220px]">
              <MagnifyingGlass
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[#8a8a8a]"
                size={14}
              />
              <input
                aria-label="Cari menu"
                className={`${gayaIsian} pl-8`}
                onChange={(e) => setKataKunci(e.target.value)}
                placeholder="Cari menu atau kategori..."
                type="search"
                value={kataKunci}
              />
            </div>
          </div>
        </div>

        {hasilFilter.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] text-[#4a4a4a]">
              <BowlFood aria-hidden="true" size={20} />
            </span>
            <p className="mt-3 text-[14px] leading-5 font-medium text-[#101010]">
              Tidak ada menu yang cocok
            </p>
            <p className="mt-1 max-w-[36ch] text-[13px] leading-5 text-[#4a4a4a]">
              Coba ubah filter layanan, kata kunci pencarian, atau tambahkan
              menu baru.
            </p>
            {filterLayanan !== "Semua" || hanyaAktif || kataKunci ? (
              <TombolPil
                className="mt-4"
                garis
                onClick={() => {
                  setFilterLayanan("Semua");
                  setHanyaAktif(false);
                  setKataKunci("");
                }}
              >
                Reset filter
              </TombolPil>
            ) : (
              <TombolPil className="mt-4" gelap onClick={bukaTambah}>
                <Plus aria-hidden="true" size={14} weight="bold" />
                Tambah menu
              </TombolPil>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#f2f2f2] text-[12px] leading-[18px] font-medium text-[#4a4a4a]">
                    <th className="px-4 py-2.5">Menu</th>
                    <th className="px-4 py-2.5">Layanan</th>
                    <th className="px-4 py-2.5">Harga / porsi</th>
                    <th className="px-4 py-2.5">Kuota &amp; min.</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2f2f2] text-[13px] leading-5">
                  {hasilFilter.map((item) => (
                    <tr
                      className="transition-colors hover:bg-[#fafafa]"
                      key={item.id}
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#101010]">
                          {item.nama}
                        </p>
                        <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                          {item.kode} · {item.kategori}
                        </p>
                        {item.deskripsi ? (
                          <p className="mt-0.5 line-clamp-1 max-w-[38ch] text-[12px] leading-[18px] text-[#6a6a6a]">
                            {item.deskripsi}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <LencanaLayanan layanan={item.layanan} />
                      </td>
                      <td className="px-4 py-3 font-medium whitespace-nowrap text-[#101010]">
                        {formatRupiah(item.hargaPerPorsi)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="text-[#101010]">
                          {item.kuotaHarian} porsi / hari
                        </p>
                        <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                          Min. {item.minimalPorsi} porsi
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Sakelar
                            checked={item.aktif}
                            label={`Ubah status ${item.nama}`}
                            onChange={(checked) =>
                              ubahStatusAktif(item.id, checked)
                            }
                          />
                          <LencanaStatusMenu aktif={item.aktif} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            aria-label={`Edit ${item.nama}`}
                            className="grid size-8 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                            onClick={() => bukaEdit(item)}
                            type="button"
                          >
                            <PencilSimple aria-hidden="true" size={16} />
                          </button>
                          <button
                            aria-label={`Hapus ${item.nama}`}
                            className="grid size-8 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#fdf2f2] hover:text-[#991b1b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                            onClick={() => setMenuHapus(item)}
                            type="button"
                          >
                            <Trash aria-hidden="true" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-[#f2f2f2] md:hidden">
              {hasilFilter.map((item) => (
                <li className="px-4 py-3.5" key={item.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] leading-5 font-medium text-[#101010]">
                        {item.nama}
                      </p>
                      <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                        {item.kode} · {item.kategori}
                      </p>
                    </div>
                    <LencanaLayanan layanan={item.layanan} />
                  </div>

                  {item.deskripsi ? (
                    <p className="mt-1.5 text-[12px] leading-[18px] text-[#4a4a4a]">
                      {item.deskripsi}
                    </p>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] leading-[18px] text-[#4a4a4a]">
                    <span className="font-medium text-[#101010]">
                      {formatRupiah(item.hargaPerPorsi)} / porsi
                    </span>
                    <span>Kuota {item.kuotaHarian}/hari</span>
                    <span>Min. {item.minimalPorsi} porsi</span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sakelar
                        checked={item.aktif}
                        label={`Ubah status ${item.nama}`}
                        onChange={(checked) =>
                          ubahStatusAktif(item.id, checked)
                        }
                      />
                      <LencanaStatusMenu aktif={item.aktif} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <TombolPil garis onClick={() => bukaEdit(item)}>
                        Edit
                      </TombolPil>
                      <TombolPil
                        className="text-[#991b1b] hover:bg-[#fdf2f2]"
                        garis
                        onClick={() => setMenuHapus(item)}
                      >
                        Hapus
                      </TombolPil>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Kartu>

      <DialogMenu
        buka={dialogFormBuka}
        menuEdit={menuEdit}
        onSimpan={tanganiSimpan}
        onTutup={() => {
          setDialogFormBuka(false);
          setMenuEdit(null);
        }}
      />

      <DialogHapusMenu
        menu={menuHapus}
        onBatal={() => setMenuHapus(null)}
        onKonfirmasi={konfirmasiHapus}
      />
    </div>
  );
}
