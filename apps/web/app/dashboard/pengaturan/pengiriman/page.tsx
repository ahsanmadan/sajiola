"use client";

import {
  CaretDown,
  CaretUp,
  Info,
  MapPin,
  Motorcycle,
  Plus,
  Storefront,
  Truck,
} from "@phosphor-icons/react";
import { TruckDeliveryIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { BidangPilih } from "../components/bidang-pilih";
import { HalamanPengaturan } from "../components/halaman-pengaturan";
import { MenuPilihan } from "../components/menu-pilihan";
import {
  Bagian,
  Banner,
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

type Zona = { nama: string; tarif: string };
type Kemasan = { nama: string; ukuran: string; berat: string };
type Dokumen = { nama: string; tanggal: string };

function BarisAkordeon({
  judul,
  keterangan,
  ringkasan,
  buka,
  onToggle,
  children,
}: {
  judul: string;
  keterangan: string;
  ringkasan: string;
  buka: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div>
      <button
        aria-expanded={buka}
        className="flex w-full items-start gap-3 px-4 py-[10px] text-left transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
        onClick={onToggle}
        type="button"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] leading-5 text-[#101010]">
            {judul}
          </span>
          <span className="block text-[13px] leading-5 text-[#4a4a4a]">
            {keterangan}
          </span>
        </span>
        <span className="shrink-0 pt-0.5 text-[13px] leading-5 text-[#4a4a4a]">
          {ringkasan}
        </span>
        {buka ? (
          <CaretUp
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[#4a4a4a]"
            size={16}
          />
        ) : (
          <CaretDown
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[#4a4a4a]"
            size={16}
          />
        )}
      </button>
      {buka ? <div className="px-4 pb-3">{children}</div> : null}
    </div>
  );
}

export default function PengaturanPengiriman() {
  const [tampilan, setTampilan] = useState<
    "utama" | "kurirEksternal" | "ambilSendiri"
  >("utama");
  const [opsiBuka, setOpsiBuka] = useState(true);
  const [bukaAkordeon, setBukaAkordeon] = useState({
    estimasi: false,
    kemasan: false,
    kurir: false,
  });
  const [estimasiAktif, setEstimasiAktif] = useState(false);
  const [zona, setZona] = useState<Zona[]>([
    { nama: "Area layanan", tarif: "Standar" },
  ]);
  const [kemasan, setKemasan] = useState<Kemasan[]>([
    { nama: "Kotak katering", ukuran: "30 × 20 × 15 cm", berat: "0 kg" },
  ]);
  const [dokumen, setDokumen] = useState<Dokumen[]>([
    { nama: "Slip pesanan", tanggal: "Belum dimodifikasi" },
    { nama: "Invois", tanggal: "Belum dimodifikasi" },
  ]);
  const [urut, setUrut] = useState<{ kolom: "nama" | "tanggal"; naik: boolean }>({
    kolom: "nama",
    naik: true,
  });
  const [dialog, setDialog] = useState<
    "aturZona" | "tambahZona" | "tambahKemasan" | "kurir" | "editDokumen" | null
  >(null);
  const [dokumenDiedit, setDokumenDiedit] = useState<Dokumen | null>(null);
  const [zonaBaru, setZonaBaru] = useState({ nama: "", tarif: "" });
  const [kemasanBaru, setKemasanBaru] = useState({
    nama: "",
    ukuran: "",
    berat: "",
  });

  function toggleAkordeon(kunci: keyof typeof bukaAkordeon) {
    setBukaAkordeon((nilai) => ({ ...nilai, [kunci]: !nilai[kunci] }));
  }

  function buatDokumen(nama: string) {
    setDokumen((daftar) =>
      daftar.some((d) => d.nama === nama)
        ? daftar
        : [...daftar, { nama, tanggal: "Belum dimodifikasi" }],
    );
  }

  const dokumenTampil = [...dokumen].sort((a, b) => {
    const hasil = a[urut.kolom].localeCompare(b[urut.kolom]);
    return urut.naik ? hasil : -hasil;
  });

  if (tampilan === "kurirEksternal") {
    return (
      <SubHalaman
        induk="Pengiriman dan pengantaran"
        judul="Kurir eksternal"
        keterangan="Kirim pesanan ke pelanggan lewat layanan kurir pihak ketiga"
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <Baris
            ikon={MapPin}
            judul="Dapur utama"
            keterangan="Indonesia"
            kanan={
              <span className="text-[13px] leading-5 text-[#4a4a4a]">
                Tidak menawarkan kurir eksternal
              </span>
            }
          />
        </Kartu>
      </SubHalaman>
    );
  }

  if (tampilan === "ambilSendiri") {
    return (
      <SubHalaman
        induk="Pengiriman dan pengantaran"
        judul="Ambil sendiri"
        onKembali={() => setTampilan("utama")}
      >
        <Bagian judul="Lokasi Anda">
          <Banner>
            Anda dapat menawarkan pengambilan pesanan di dapur. Pilih lokasi
            untuk menyiapkan jadwal pengambilan.
          </Banner>
          <Kartu className="mt-3">
            <Baris
              ikon={MapPin}
              judul="Dapur utama"
              keterangan="Indonesia"
              kanan={
                <span className="text-[13px] leading-5 text-[#4a4a4a]">
                  Tidak menawarkan pengambilan
                </span>
              }
            />
          </Kartu>
          <Kartu className="mt-3">
            <p className="px-4 py-3 text-[13px] leading-5 text-[#4a4a4a]">
              Anda memerlukan beberapa lokasi aktif untuk mengatur jadwal
              pengambilan per lokasi.
            </p>
          </Kartu>
        </Bagian>
      </SubHalaman>
    );
  }

  return (
    <HalamanPengaturan
      ikon={
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={TruckDeliveryIcon}
          size={20}
          strokeWidth={1.5}
        />
      }
      judul="Pengiriman dan pengantaran"
    >
      <Bagian judul="Pengiriman">
        <Kartu>
          <button
            aria-expanded={opsiBuka}
            className="flex w-full items-start gap-3 px-4 py-[10px] text-left transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
            onClick={() => setOpsiBuka((nilai) => !nilai)}
            type="button"
          >
            <Truck
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#4a4a4a]"
              size={20}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] leading-5 text-[#101010]">
                Opsi pengiriman
              </span>
              <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                Kelola tujuan pengiriman dan biayanya
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1 pt-0.5 text-[13px] leading-5 text-[#4a4a4a]">
              {zona.length} zona
              {opsiBuka ? (
                <CaretUp aria-hidden="true" size={16} />
              ) : (
                <CaretDown aria-hidden="true" size={16} />
              )}
            </span>
          </button>

          {opsiBuka ? (
            <>
              <div className="px-4 pb-3">
                <div className="rounded-xl border border-[#e3e3e3] p-3">
                  <div className="flex items-start gap-2">
                    <Info
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-[#101010]"
                      size={16}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] leading-5 font-semibold text-[#101010]">
                        Tarif pengantaran diatur per zona
                      </p>
                      <p className="text-[13px] leading-5 text-[#4a4a4a]">
                        Tarif pengantaran Anda tidak berubah, hanya area layanan
                        yang diatur di sini.
                      </p>
                    </div>
                    <TombolPil onClick={() => setDialog("aturZona")}>
                      Atur zona
                    </TombolPil>
                  </div>

                  {zona.map((item) => (
                    <div
                      className="mt-3 flex items-center gap-3 border-t border-[#f2f2f2] pt-3"
                      key={item.nama}
                    >
                      <MapPin
                        aria-hidden="true"
                        className="shrink-0 text-[#4a4a4a]"
                        size={20}
                      />
                      <span className="min-w-0 flex-1 truncate text-[13px] leading-5 text-[#101010]">
                        {item.nama}
                      </span>
                      <Lencana>{item.tarif}</Lencana>
                    </div>
                  ))}

                  <div className="mt-3">
                    <TombolPil onClick={() => setDialog("tambahZona")}>
                      <Plus aria-hidden="true" size={14} weight="bold" />
                      Zona
                    </TombolPil>
                  </div>
                </div>
              </div>

              <Pemisah />

              <BarisAkordeon
                buka={bukaAkordeon.estimasi}
                judul="Estimasi pengantaran"
                keterangan="Tampilkan kepada pelanggan kapan pesanan diperkirakan tiba"
                onToggle={() => toggleAkordeon("estimasi")}
                ringkasan={estimasiAktif ? "Aktif" : "Nonaktif"}
              >
                <div className="flex items-start gap-3 rounded-xl border border-[#e3e3e3] p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-5 text-[#101010]">
                      Estimasi pengantaran
                    </p>
                    <p className="text-[13px] leading-5 text-[#4a4a4a]">
                      Tampilkan perkiraan waktu tiba kepada pelanggan saat
                      checkout
                    </p>
                  </div>
                  <Sakelar
                    checked={estimasiAktif}
                    label="Estimasi pengantaran"
                    onChange={setEstimasiAktif}
                  />
                </div>
              </BarisAkordeon>

              <Pemisah />

              <BarisAkordeon
                buka={bukaAkordeon.kemasan}
                judul="Kemasan"
                keterangan="Atur ukuran kemasan untuk estimasi biaya pengantaran"
                onToggle={() => toggleAkordeon("kemasan")}
                ringkasan={`${kemasan.length} kemasan`}
              >
                <div className="rounded-xl border border-[#e3e3e3] p-3">
                  {kemasan.map((item, urutan) => (
                    <div
                      className={urutan > 0 ? "mt-3 border-t border-[#f2f2f2] pt-3" : ""}
                      key={item.nama}
                    >
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] leading-5 text-[#101010]">
                            {item.nama}
                          </p>
                          <p className="text-[13px] leading-5 text-[#4a4a4a]">
                            {item.ukuran}, {item.berat}
                          </p>
                        </div>
                        {urutan === 0 ? <Lencana>Bawaan usaha</Lencana> : null}
                      </div>
                    </div>
                  ))}
                  <div className="mt-3">
                    <TombolPil onClick={() => setDialog("tambahKemasan")}>
                      Tambahkan kemasan
                    </TombolPil>
                  </div>
                </div>
              </BarisAkordeon>

              <Pemisah />

              <BarisAkordeon
                buka={bukaAkordeon.kurir}
                judul="Kurir"
                keterangan="Hubungkan layanan kurir untuk memakai tarif pengantaran sendiri"
                onToggle={() => toggleAkordeon("kurir")}
                ringkasan="Belum terhubung"
              >
                <div className="rounded-xl border border-[#e3e3e3] p-3">
                  <p className="text-[13px] leading-5 text-[#4a4a4a]">
                    Hubungkan layanan kurir eksternal untuk menggunakan tarif
                    pengantaran dari kurir tersebut.
                  </p>
                  <div className="mt-3">
                    <TombolPil onClick={() => setDialog("kurir")}>
                      Hubungkan kurir
                    </TombolPil>
                  </div>
                  <div className="mt-3 border-t border-[#f2f2f2] pt-3">
                    <p className="text-[13px] leading-5 text-[#101010]">
                      Kurir internal
                    </p>
                    <p className="text-[13px] leading-5 text-[#4a4a4a]">
                      Undang Kurir dan tugaskan pengantaran secara manual per
                      jadwal. Mencabut tugas langsung mencabut kewenangannya.
                    </p>
                    <Link
                      className="mt-2 inline-block text-[13px] leading-5 font-semibold text-[#101010] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                      href="/dashboard/pengaturan/pengguna"
                    >
                      Kelola Kurir di Pengguna
                    </Link>
                  </div>
                </div>
              </BarisAkordeon>
            </>
          ) : null}
        </Kartu>
      </Bagian>

      <Bagian judul="Metode penyerahan tambahan">
        <Kartu>
          <Baris
            ikon={Motorcycle}
            judul="Kurir eksternal"
            kanan={<Lencana>Nonaktif</Lencana>}
            panah
            onClick={() => setTampilan("kurirEksternal")}
          />
          <Pemisah />
          <Baris
            ikon={Storefront}
            judul="Ambil sendiri"
            kanan={<Lencana>Nonaktif</Lencana>}
            panah
            onClick={() => setTampilan("ambilSendiri")}
          />
        </Kartu>
      </Bagian>

      <Bagian
        judul="Dokumen"
        aksi={
          <MenuPilihan
            kanan
            pilihan={[
              { label: "Slip pesanan", onPilih: () => buatDokumen("Slip pesanan") },
              { label: "Invois", onPilih: () => buatDokumen("Invois") },
              {
                label: "Label pengantaran",
                onPilih: () => buatDokumen("Label pengantaran"),
              },
            ]}
            pemicu={(props) => (
              <TombolPil {...props}>Buat dokumen</TombolPil>
            )}
          />
        }
      >
        <Kartu>
          <div className="px-1 py-1">
            <div className="grid grid-cols-[minmax(0,1fr)_200px] items-center gap-3 rounded-lg bg-[#f7f7f7] px-3 py-2 text-[13px] leading-5 font-medium text-[#4a4a4a]">
              <button
                className="flex items-center gap-1 text-left uppercase focus-visible:outline-2 focus-visible:outline-[#101010]"
                onClick={() =>
                  setUrut((n) =>
                    n.kolom === "nama"
                      ? { kolom: "nama", naik: !n.naik }
                      : { kolom: "nama", naik: true },
                  )
                }
                type="button"
              >
                Nama
                {urut.kolom === "nama" ? (
                  urut.naik ? (
                    <CaretUp aria-hidden="true" size={12} />
                  ) : (
                    <CaretDown aria-hidden="true" size={12} />
                  )
                ) : null}
              </button>
              <button
                className="flex items-center gap-1 text-left uppercase focus-visible:outline-2 focus-visible:outline-[#101010]"
                onClick={() =>
                  setUrut((n) =>
                    n.kolom === "tanggal"
                      ? { kolom: "tanggal", naik: !n.naik }
                      : { kolom: "tanggal", naik: true },
                  )
                }
                type="button"
              >
                Tanggal dimodifikasi
                {urut.kolom === "tanggal" ? (
                  urut.naik ? (
                    <CaretUp aria-hidden="true" size={12} />
                  ) : (
                    <CaretDown aria-hidden="true" size={12} />
                  )
                ) : null}
              </button>
            </div>
            {dokumenTampil.map((item) => (
              <button
                className="grid w-full grid-cols-[minmax(0,1fr)_200px] items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] leading-5 transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
                key={item.nama}
                onClick={() => {
                  setDokumenDiedit(item);
                  setDialog("editDokumen");
                }}
                type="button"
              >
                <span className="truncate text-[#101010]">{item.nama}</span>
                <span className="text-[#4a4a4a]">{item.tanggal}</span>
              </button>
            ))}
          </div>
        </Kartu>
      </Bagian>

      {dialog === "aturZona" ? (
        <Dialog
          buka
          judul="Atur zona"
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
            id="cakupan-layanan"
            keterangan="Area yang dilayani untuk tarif pengantaran."
            label="Cakupan layanan"
            nilai="Radius dari dapur"
            pilihan={["Radius dari dapur", "Kecamatan", "Kode pos"]}
          />
          <Catatan>Detail tarif per zona belum ditetapkan (TBD).</Catatan>
        </Dialog>
      ) : null}

      {dialog === "tambahZona" ? (
        <Dialog
          buka
          judul="Tambahkan zona"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialog(null)}>
                Batal
              </TombolPil>
              <TombolPil
                disabled={!zonaBaru.nama.trim()}
                gelap
                onClick={() => {
                  if (zonaBaru.nama.trim()) {
                    setZona((daftar) => [
                      ...daftar,
                      {
                        nama: zonaBaru.nama.trim(),
                        tarif: zonaBaru.tarif.trim() || "Standar",
                      },
                    ]);
                  }
                  setZonaBaru({ nama: "", tarif: "" });
                  setDialog(null);
                }}
              >
                Simpan
              </TombolPil>
            </>
          }
        >
          <div>
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="nama-zona"
            >
              Nama zona
            </label>
            <input
              className={`mt-1.5 ${gayaIsian}`}
              id="nama-zona"
              onChange={(e) =>
                setZonaBaru((nilai) => ({ ...nilai, nama: e.target.value }))
              }
              placeholder="Contoh: Kecamatan Sukajadi"
              type="text"
              value={zonaBaru.nama}
            />
          </div>
          <div className="mt-4">
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="tarif-zona"
            >
              Tarif pengantaran (Rp)
            </label>
            <input
              className={`mt-1.5 ${gayaIsian}`}
              id="tarif-zona"
              inputMode="numeric"
              onChange={(e) =>
                setZonaBaru((nilai) => ({ ...nilai, tarif: e.target.value }))
              }
              placeholder="Belum diatur"
              type="text"
              value={zonaBaru.tarif}
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="jam-antar-mulai"
              >
                Jam pengantaran mulai
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                defaultValue=""
                id="jam-antar-mulai"
                type="time"
              />
            </div>
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="jam-antar-selesai"
              >
                Jam pengantaran selesai
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                defaultValue=""
                id="jam-antar-selesai"
                type="time"
              />
            </div>
          </div>
          <div className="mt-4">
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="pengecualian-zona"
            >
              Aturan pengecualian
            </label>
            <textarea
              className="mt-1.5 min-h-20 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
              defaultValue=""
              id="pengecualian-zona"
              placeholder="Belum ditetapkan (TBD)"
            />
          </div>
          <Catatan>
            Jam pengantaran, biaya, wilayah, dan aturan pengecualian masih
            berstatus TBD. Nilai jam dan pengecualian belum disimpan.
          </Catatan>
        </Dialog>
      ) : null}

      {dialog === "tambahKemasan" ? (
        <Dialog
          buka
          judul="Tambahkan kemasan"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialog(null)}>
                Batal
              </TombolPil>
              <TombolPil
                disabled={!kemasanBaru.nama.trim()}
                gelap
                onClick={() => {
                  if (kemasanBaru.nama.trim()) {
                    setKemasan((daftar) => [
                      ...daftar,
                      {
                        nama: kemasanBaru.nama.trim(),
                        ukuran: kemasanBaru.ukuran.trim() || "Belum diisi",
                        berat: kemasanBaru.berat.trim() || "0 kg",
                      },
                    ]);
                  }
                  setKemasanBaru({ nama: "", ukuran: "", berat: "" });
                  setDialog(null);
                }}
              >
                Simpan
              </TombolPil>
            </>
          }
        >
          <div>
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="nama-kemasan"
            >
              Nama kemasan
            </label>
            <input
              className={`mt-1.5 ${gayaIsian}`}
              id="nama-kemasan"
              onChange={(e) =>
                setKemasanBaru((nilai) => ({ ...nilai, nama: e.target.value }))
              }
              placeholder="Contoh: Kotak nasi"
              type="text"
              value={kemasanBaru.nama}
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="ukuran-kemasan"
              >
                Ukuran (cm)
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="ukuran-kemasan"
                onChange={(e) =>
                  setKemasanBaru((nilai) => ({
                    ...nilai,
                    ukuran: e.target.value,
                  }))
                }
                placeholder="30 × 20 × 15"
                type="text"
                value={kemasanBaru.ukuran}
              />
            </div>
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="berat-kemasan"
              >
                Berat
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="berat-kemasan"
                onChange={(e) =>
                  setKemasanBaru((nilai) => ({ ...nilai, berat: e.target.value }))
                }
                placeholder="0 kg"
                type="text"
                value={kemasanBaru.berat}
              />
            </div>
          </div>
        </Dialog>
      ) : null}

      {dialog === "kurir" ? (
        <Dialog
          buka
          judul="Hubungkan kurir eksternal"
          onTutup={() => setDialog(null)}
          footer={
            <TombolPil gelap onClick={() => setDialog(null)}>
              Tutup
            </TombolPil>
          }
        >
          <p className="text-[13px] leading-5 text-[#4a4a4a]">
            Integrasi layanan kurir eksternal belum ditentukan (TBD).
          </p>
        </Dialog>
      ) : null}

      {dialog === "editDokumen" && dokumenDiedit ? (
        <Dialog
          buka
          judul={dokumenDiedit.nama}
          onTutup={() => setDialog(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialog(null)}>
                Batal
              </TombolPil>
              <TombolPil
                gelap
                onClick={() => {
                  setDokumen((daftar) =>
                    daftar.map((d) =>
                      d.nama === dokumenDiedit.nama
                        ? { ...d, tanggal: "Baru saja diubah" }
                        : d,
                    ),
                  );
                  setDialog(null);
                }}
              >
                Simpan
              </TombolPil>
            </>
          }
        >
          <div>
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="isi-dokumen"
            >
              Isi dokumen
            </label>
            <textarea
              className="mt-1.5 min-h-32 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
              defaultValue=""
              id="isi-dokumen"
              placeholder="Belum dimodifikasi"
            />
          </div>
          <Catatan>Editor dokumen belum tersedia (TBD).</Catatan>
        </Dialog>
      ) : null}
    </HalamanPengaturan>
  );
}
