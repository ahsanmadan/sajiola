"use client";

import {
  CalendarCheck,
  CaretUpDown,
  Clock,
  Columns,
  MagnifyingGlass,
  MapPin,
  Plus,
  Storefront,
  Trash,
} from "@phosphor-icons/react";
import { Location01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { BidangPilih } from "../components/bidang-pilih";
import { HalamanPengaturan } from "../components/halaman-pengaturan";
import { MenuPilihan } from "../components/menu-pilihan";
import {
  Bagian,
  Baris,
  Catatan,
  gayaIsian,
  Kartu,
  Lencana,
  Pemisah,
  Sakelar,
  TombolPil,
} from "../components/potongan";
import { SubHalaman } from "../components/sub-halaman";
import { useMenuCatalog } from "../../menu/menu-catalog";

type Lokasi = {
  nama: string;
  negara: string;
  status: string;
  utama: boolean;
  alamat: string;
};

const lokasiAwal: Lokasi[] = [
  {
    nama: "Dapur utama",
    negara: "Indonesia",
    status: "Aktif",
    utama: true,
    alamat: "Belum diisi",
  },
];

export default function PengaturanLokasi() {
  const { addLocation, locations, ready } = useMenuCatalog();
  const [daftar, setDaftar] = useState(lokasiAwal);
  const [filter, setFilter] = useState("Semua");
  const [cari, setCari] = useState("");
  const [tampilan, setTampilan] = useState<"utama" | "tambah" | "detail">(
    "utama",
  );
  const [terpilih, setTerpilih] = useState<Lokasi>(lokasiAwal[0]);
  const [dialog, setDialog] = useState<
    "area" | "jam" | "alamat" | "hariLibur" | null
  >(null);
  const [daftarLibur, setDaftarLibur] = useState<
    { tanggal: string; nama: string }[]
  >([]);
  const [tanggalLibur, setTanggalLibur] = useState("");
  const [namaLibur, setNamaLibur] = useState("");
  const [namaBaru, setNamaBaru] = useState("");
  const [alamatBaru, setAlamatBaru] = useState("");
  const [dapurFisikBaru, setDapurFisikBaru] = useState(true);
  const [utamaBaru, setUtamaBaru] = useState(false);
  const [errorLokasi, setErrorLokasi] = useState("");

  useEffect(() => {
    if (!ready) return;
    const tersimpan: Lokasi[] = locations.map((lokasi) => ({
      nama: lokasi.name,
      negara: "Indonesia",
      status: "Aktif",
      utama: lokasi.isPrimary,
      alamat: "Belum diisi",
    }));
    setDaftar(tersimpan);
    setTerpilih(tersimpan.find((lokasi) => lokasi.utama) ?? tersimpan[0]);
  }, [locations, ready]);

  const tampil = daftar.filter((item) => {
    const cocokFilter = filter === "Semua" || item.status === filter;
    const cocokCari = item.nama.toLowerCase().includes(cari.toLowerCase());
    return cocokFilter && cocokCari;
  });

  function perbaruiTerpilih(nilai: Partial<Lokasi>) {
    setTerpilih((lama) => ({ ...lama, ...nilai }));
    setDaftar((semua) =>
      semua.map((item) =>
        item.nama === terpilih.nama ? { ...item, ...nilai } : item,
      ),
    );
  }

  if (tampilan === "tambah") {
    return (
      <SubHalaman
        induk="Lokasi"
        judul="Tambah lokasi"
        onKembali={() => setTampilan("utama")}
      >
        <Bagian judul="Detail lokasi">
          <Kartu>
            <div className="px-4 py-3">
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="nama-lokasi"
              >
                Nama lokasi
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="nama-lokasi"
                onChange={(e) => setNamaBaru(e.target.value)}
                placeholder="Contoh: Dapur cabang"
                type="text"
                value={namaBaru}
              />
            </div>
            <Pemisah />
            <div className="px-4 py-3">
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="alamat-lokasi"
              >
                Alamat
              </label>
              <textarea
                className="mt-1.5 min-h-20 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
                id="alamat-lokasi"
                onChange={(e) => setAlamatBaru(e.target.value)}
                placeholder="Belum diisi"
                value={alamatBaru}
              />
            </div>
          </Kartu>
        </Bagian>

        <Bagian judul="Dapur fisik">
          <Kartu>
            <Baris
              ikon={Storefront}
              judul="Dapur fisik"
              keterangan="Tampilkan lokasi dapur ini di katalog publik dan saat checkout"
              kanan={
                <Sakelar
                  checked={dapurFisikBaru}
                  label="Dapur fisik"
                  onChange={setDapurFisikBaru}
                />
              }
            />
            <Pemisah />
            <Baris
              ikon={Storefront}
              judul="Gunakan sebagai dapur utama"
              keterangan="Pesanan online diproses dari lokasi ini"
              kanan={
                <Sakelar
                  checked={utamaBaru}
                  label="Gunakan sebagai dapur utama"
                  onChange={setUtamaBaru}
                />
              }
            />
          </Kartu>
        </Bagian>

        <div className="mt-6 flex justify-end gap-2">
          <TombolPil garis onClick={() => setTampilan("utama")}>
            Batal
          </TombolPil>
          <TombolPil
            disabled={!namaBaru.trim()}
            gelap
            onClick={() => {
              if (!namaBaru.trim()) return;
              if (!addLocation(namaBaru, utamaBaru)) {
                setErrorLokasi("Nama lokasi ini sudah digunakan.");
                return;
              }
              setDaftar((semua) => [
                ...semua.map((item) => ({
                  ...item,
                  utama: utamaBaru ? false : item.utama,
                })),
                {
                  nama: namaBaru.trim(),
                  negara: "Indonesia",
                  status: "Aktif",
                  utama: utamaBaru,
                  alamat: alamatBaru.trim() || "Belum diisi",
                },
              ]);
              setNamaBaru("");
              setAlamatBaru("");
              setUtamaBaru(false);
              setErrorLokasi("");
              setTampilan("utama");
            }}
          >
            Simpan
          </TombolPil>
        </div>
        {errorLokasi ? (
          <p className="mt-2 text-[13px] text-red-700" role="alert">
            {errorLokasi}
          </p>
        ) : null}
      </SubHalaman>
    );
  }

  if (tampilan === "detail") {
    return (
      <SubHalaman
        aksi={
          <>
            <Lencana hijau>{terpilih.status}</Lencana>
            {terpilih.utama ? <Lencana>Default</Lencana> : null}
          </>
        }
        induk="Lokasi"
        judul={terpilih.nama}
        onKembali={() => setTampilan("utama")}
      >
        <Bagian judul="Alamat">
          <Kartu>
            <Baris
              ikon={MapPin}
              judul="Alamat"
              keterangan={terpilih.alamat}
              kanan={
                <TombolPil onClick={() => setDialog("alamat")}>Ubah</TombolPil>
              }
            />
          </Kartu>
        </Bagian>

        <Bagian judul="Dapur fisik">
          <Kartu>
            <Baris
              ikon={Storefront}
              judul="Tampilkan lokasi dapur fisik ini"
              keterangan="Tampilkan di katalog publik dan saat checkout"
              kanan={<Sakelar label="Tampilkan lokasi dapur fisik ini" />}
            />
          </Kartu>
          {terpilih.utama ? (
            <Catatan className="mt-3">
              Ini adalah lokasi default Anda. Untuk mengubah dapur utama, pilih
              lokasi utama lain terlebih dahulu.
            </Catatan>
          ) : null}
        </Bagian>

        <Bagian judul="Metode penyerahan">
          <Kartu>
            <Baris
              ikon={MapPin}
              judul="Pengantaran"
              kanan={<Lencana hijau>Aktif</Lencana>}
            />
            <Pemisah />
            <Baris
              ikon={Storefront}
              judul="Ambil sendiri"
              kanan={<Lencana>Nonaktif</Lencana>}
            />
            <Pemisah />
            <Baris
              ikon={MapPin}
              judul="Kurir eksternal"
              kanan={<Lencana>Nonaktif</Lencana>}
            />
          </Kartu>
        </Bagian>

        <Bagian judul="Jam operasional">
          <Kartu>
            <Baris
              ikon={Clock}
              judul="Jam operasional"
              keterangan="Dipakai untuk jadwal pengantaran dan pengambilan"
              kanan={<TombolPil onClick={() => setDialog("jam")}>Atur</TombolPil>}
            />
          </Kartu>
        </Bagian>

        {dialog === "alamat" ? (
          <Dialog
            buka
            judul="Ubah alamat"
            onTutup={() => setDialog(null)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialog(null)}>
                  Batal
                </TombolPil>
                <TombolPil
                  gelap
                  onClick={() => {
                    setDialog(null);
                  }}
                >
                  Simpan
                </TombolPil>
              </>
            }
          >
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="ubah-alamat"
            >
              Alamat lengkap
            </label>
            <textarea
              className="mt-1.5 min-h-24 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
              defaultValue={terpilih.alamat === "Belum diisi" ? "" : terpilih.alamat}
              id="ubah-alamat"
              onBlur={(e) =>
                perbaruiTerpilih({
                  alamat: e.target.value.trim() || "Belum diisi",
                })
              }
              placeholder="Belum diisi"
            />
            <Catatan>Penyimpanan alamat belum tersedia (TBD).</Catatan>
          </Dialog>
        ) : null}

        {dialog === "jam" ? (
          <Dialog
            buka
            judul="Jam operasional"
            onTutup={() => setDialog(null)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialog(null)}>
                  Batal
                </TombolPil>
                <TombolPil gelap onClick={() => setDialog(null)}>
                  Simpan
                </TombolPil>
              </>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  className="block text-[13px] leading-5 font-medium text-[#101010]"
                  htmlFor="jam-buka"
                >
                  Jam buka
                </label>
                <input
                  className={`mt-1.5 ${gayaIsian}`}
                  defaultValue="08:00"
                  id="jam-buka"
                  type="time"
                />
              </div>
              <div>
                <label
                  className="block text-[13px] leading-5 font-medium text-[#101010]"
                  htmlFor="jam-tutup"
                >
                  Jam tutup
                </label>
                <input
                  className={`mt-1.5 ${gayaIsian}`}
                  defaultValue="17:00"
                  id="jam-tutup"
                  type="time"
                />
              </div>
            </div>
            <Catatan>Jadwal per hari belum ditetapkan (TBD).</Catatan>
          </Dialog>
        ) : null}
      </SubHalaman>
    );
  }

  return (
    <HalamanPengaturan
      ikon={
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={Location01Icon}
          size={20}
          strokeWidth={1.5}
        />
      }
      judul="Lokasi"
    >
      <Bagian
        judul="Semua lokasi"
        keterangan="Menggunakan 1 dari 2 lokasi aktif yang tersedia"
        aksi={
          <TombolPil onClick={() => setTampilan("tambah")}>
            <Plus aria-hidden="true" size={14} weight="bold" />
            Tambah lokasi
          </TombolPil>
        }
      >
        <Kartu>
          <div className="flex items-center gap-3 px-3 py-2">
            <MenuPilihan
              pilihan={["Semua", "Aktif", "Nonaktif"].map((opsi) => ({
                label: opsi,
                onPilih: () => setFilter(opsi),
              }))}
              pemicu={(props) => (
                <button
                  {...props}
                  className="inline-flex items-center gap-1 rounded-lg px-1 py-0.5 text-[13px] leading-5 font-medium text-[#101010] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-[#101010]"
                  type="button"
                >
                  {filter}
                  <CaretUpDown aria-hidden="true" size={14} />
                </button>
              )}
            />
            <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] leading-5 text-[#4a4a4a]">
              <MagnifyingGlass aria-hidden="true" size={16} />
              <input
                aria-label="Cari dan filter lokasi"
                className="min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-[#101010] outline-none placeholder:text-[#4a4a4a]"
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari dan filter"
                type="search"
                value={cari}
              />
            </div>
            <Columns
              aria-hidden="true"
              className="shrink-0 text-[#4a4a4a]"
              size={18}
            />
          </div>

          <div className="px-1 pb-1">
            <div className="grid grid-cols-[minmax(0,1fr)_120px] items-center gap-3 rounded-lg bg-[#f7f7f7] px-3 py-2 text-[13px] leading-5 font-medium text-[#4a4a4a]">
              <span className="flex items-center gap-1">
                Lokasi
                <span aria-hidden="true">↑</span>
              </span>
              <span>Status</span>
            </div>
            {tampil.length === 0 ? (
              <p className="px-3 py-3 text-[13px] leading-5 text-[#4a4a4a]">
                Tidak ada lokasi yang cocok.
              </p>
            ) : (
              tampil.map((item) => (
                <button
                  className="grid w-full grid-cols-[minmax(0,1fr)_120px] items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
                  key={item.nama}
                  onClick={() => {
                    setTerpilih(item);
                    setTampilan("detail");
                  }}
                  type="button"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] leading-5 text-[#101010]">
                      {item.nama}
                    </span>
                    <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                      {item.negara}
                    </span>
                  </span>
                  <span>
                    <Lencana hijau={item.status === "Aktif"}>
                      {item.status}
                    </Lencana>
                  </span>
                </button>
              ))
            )}
          </div>
        </Kartu>
      </Bagian>

      <Bagian
        judul="Area pengantaran"
        keterangan="Atur wilayah yang dilayani kurir dari dapur Anda"
        info
      >
        <Kartu>
          <Baris
            ikon={MapPin}
            judul="Area pengantaran"
            keterangan="Belum diatur"
            kanan={
              <TombolPil onClick={() => setDialog("area")}>Buka</TombolPil>
            }
          />
        </Kartu>
      </Bagian>

      <Bagian
        judul="Kalender dan hari libur"
        keterangan="Hari libur dan pengecualian kalender tenant dipakai saat validasi jadwal langganan dan pengantaran."
      >
        <Kartu>
          <Baris
            ikon={CalendarCheck}
            judul="Hari libur dan pengecualian"
            keterangan={
              daftarLibur.length === 0
                ? "Belum diatur"
                : `${daftarLibur.length} hari libur tercatat`
            }
            kanan={
              <TombolPil onClick={() => setDialog("hariLibur")}>Atur</TombolPil>
            }
          />
        </Kartu>
      </Bagian>

      {dialog === "hariLibur" ? (
        <Dialog
          buka
          judul="Hari libur dan pengecualian"
          onTutup={() => setDialog(null)}
          footer={
            <TombolPil gelap onClick={() => setDialog(null)}>
              Tutup
            </TombolPil>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="tanggal-libur"
              >
                Tanggal
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="tanggal-libur"
                onChange={(e) => setTanggalLibur(e.target.value)}
                type="date"
                value={tanggalLibur}
              />
            </div>
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="nama-libur"
              >
                Keterangan
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="nama-libur"
                onChange={(e) => setNamaLibur(e.target.value)}
                placeholder="Contoh: Libur nasional"
                type="text"
                value={namaLibur}
              />
            </div>
          </div>
          <div className="mt-3">
            <TombolPil
              disabled={!tanggalLibur}
              onClick={() => {
                if (!tanggalLibur) return;
                setDaftarLibur((daftar) => [
                  ...daftar,
                  {
                    tanggal: tanggalLibur,
                    nama: namaLibur.trim() || "Hari libur",
                  },
                ]);
                setTanggalLibur("");
                setNamaLibur("");
              }}
            >
              <Plus aria-hidden="true" size={14} weight="bold" />
              Tambah
            </TombolPil>
          </div>
          {daftarLibur.length > 0 ? (
            <ul className="mt-3 overflow-hidden rounded-xl border border-[#f2f2f2]">
              {daftarLibur.map((item, urutan) => (
                <li
                  className={`flex items-center gap-3 px-3 py-2 text-[13px] leading-5 ${
                    urutan > 0 ? "border-t border-[#f2f2f2]" : ""
                  }`}
                  key={`${item.tanggal}-${urutan}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[#101010]">{item.nama}</span>
                    <span className="block text-[#4a4a4a]">
                      {item.tanggal}
                    </span>
                  </span>
                  <button
                    aria-label={`Hapus ${item.nama}`}
                    className="grid size-7 shrink-0 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                    onClick={() =>
                      setDaftarLibur((daftar) =>
                        daftar.filter((_, i) => i !== urutan),
                      )
                    }
                    type="button"
                  >
                    <Trash aria-hidden="true" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Catatan>
            Aturan kalender libur, pengecualian, dan horizon penjadwalan belum
            ditetapkan (TBD). Data ini belum disimpan ke mana pun.
          </Catatan>
        </Dialog>
      ) : null}

      {dialog === "area" ? (
        <Dialog
          buka
          judul="Area pengantaran"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialog(null)}>
                Batal
              </TombolPil>
              <TombolPil gelap onClick={() => setDialog(null)}>
                Simpan
              </TombolPil>
            </>
          }
        >
          <BidangPilih
            id="area-cakupan"
            keterangan="Wilayah yang dilayani kurir dari dapur utama."
            label="Cakupan layanan"
            nilai="Radius dari dapur"
            pilihan={["Radius dari dapur", "Kecamatan", "Kode pos"]}
          />
          <Catatan>Batas wilayah belum ditetapkan (TBD).</Catatan>
        </Dialog>
      ) : null}
    </HalamanPengaturan>
  );
}
