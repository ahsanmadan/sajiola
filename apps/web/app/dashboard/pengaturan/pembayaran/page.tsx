"use client";

import {
  Bank,
  Clock,
  CreditCard,
  MagnifyingGlass,
  Plus,
  Receipt,
  Timer,
  Wallet,
} from "@phosphor-icons/react";
import { CreditCardIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { BidangPilih } from "../components/bidang-pilih";
import { HalamanPengaturan } from "../components/halaman-pengaturan";
import {
  Bagian,
  Banner,
  Baris,
  Catatan,
  gayaIsian,
  Kartu,
  KotakAbu,
  Lencana,
  Pemisah,
  TombolPil,
} from "../components/potongan";
import { SubHalaman } from "../components/sub-halaman";

const metodeManualPilihan = [
  "Transfer bank",
  "Bayar di tempat (COD)",
  "Pembayaran luar aplikasi",
  "Metode kustom baru",
];

const kanalXendit = [
  "AKULAKU",
  "ATOME",
  "BRI_DIRECT_DEBIT",
  "CARDS",
  "DANA",
  "GOPAY",
  "GOPAY_RECURRING",
  "INDODANA",
  "JENIUSPAY",
  "KREDIVO",
  "LINKAJA",
  "OVO",
  "QRIS",
  "SHOPEEPAY",
];

export default function PengaturanPembayaran() {
  const [tampilan, setTampilan] = useState<
    "utama" | "penyedia" | "metode" | "xendit"
  >("utama");
  const [tab, setTab] = useState<"metode" | "penyedia">("metode");
  const [dialogManual, setDialogManual] = useState(false);
  const [pilihanManual, setPilihanManual] = useState("");
  const [metodeManual, setMetodeManual] = useState<string[]>([]);
  const [dialogKatalog, setDialogKatalog] = useState(false);
  const [dialogKonfigurasi, setDialogKonfigurasi] = useState<
    "rekening" | "batas" | "uangMuka" | "verifikasi" | "sla" | null
  >(null);
  const [dialogXendit, setDialogXendit] = useState(false);

  if (tampilan === "penyedia") {
    return (
      <SubHalaman
        induk="Pembayaran"
        judul="Pilih penyedia"
        keterangan="Penyedia yang memungkinkan Anda menerima pembayaran dengan tarif yang ditetapkan oleh pihak ketiga."
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <Baris
            ikon={Wallet}
            judul="Xendit"
            keterangan="Biaya pemrosesan ditetapkan oleh Xendit"
            kanan={<TombolPil onClick={() => setDialogXendit(true)}>Pilih</TombolPil>}
          />
        </Kartu>
        <Catatan>Penyedia pembayaran lain belum ditentukan (TBD).</Catatan>

        {dialogXendit ? (
          <Dialog
            buka
            judul="Hubungkan Xendit"
            onTutup={() => setDialogXendit(false)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialogXendit(false)}>
                  Batal
                </TombolPil>
                <TombolPil
                  gelap
                  onClick={() => {
                    setDialogXendit(false);
                    setTampilan("utama");
                  }}
                >
                  Pilih Xendit
                </TombolPil>
              </>
            }
          >
            <Banner>
              Pengaturan akun Xendit belum selesai. Integrasi pembayaran Xendit
              belum dibuat (TBD).
            </Banner>
          </Dialog>
        ) : null}
      </SubHalaman>
    );
  }

  if (tampilan === "metode") {
    return (
      <SubHalaman
        induk="Pembayaran"
        judul="Tambahkan metode pembayaran"
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <div className="p-3">
            <div className="flex items-center gap-1 text-[13px] leading-5">
              <button
                className={`rounded-full px-3 py-1 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] ${
                  tab === "metode"
                    ? "bg-[#e3e3e3] text-[#101010]"
                    : "text-[#4a4a4a] hover:bg-[#f7f7f7]"
                }`}
                onClick={() => setTab("metode")}
                type="button"
              >
                Cari berdasarkan metode pembayaran
              </button>
              <button
                className={`rounded-full px-3 py-1 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] ${
                  tab === "penyedia"
                    ? "bg-[#e3e3e3] text-[#101010]"
                    : "text-[#4a4a4a] hover:bg-[#f7f7f7]"
                }`}
                onClick={() => setTab("penyedia")}
                type="button"
              >
                Cari berdasarkan penyedia
              </button>
            </div>
            <div className="mt-3 flex h-8 items-center gap-2 rounded-lg border border-[#d9d9d9] bg-white px-3 focus-within:border-[#101010]">
              <MagnifyingGlass
                aria-hidden="true"
                className="shrink-0 text-[#4a4a4a]"
                size={16}
              />
              <input
                aria-label="Cari metode pembayaran"
                className="min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-[#101010] outline-none placeholder:text-[#8a8a8a]"
                placeholder="Cari"
                type="search"
              />
            </div>
          </div>
        </Kartu>
        <p className="mt-6 text-center text-[13px] leading-5 text-[#4a4a4a]">
          Tidak ada metode pembayaran lain yang tersedia. Penyedia lain belum
          ditentukan (TBD).
        </p>
      </SubHalaman>
    );
  }

  if (tampilan === "xendit") {
    return (
      <SubHalaman
        induk="Pembayaran"
        judul="Xendit"
        keterangan="Terima pembayaran daring melalui Xendit"
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <Baris
            ikon={CreditCard}
            judul="Xendit"
            kanan={<Lencana>Pengaturan belum selesai</Lencana>}
            panah
            bawah={
              <Banner>
                Selesaikan pengaturan akun Xendit Anda untuk mulai menerima
                pembayaran dari Xendit.
              </Banner>
            }
          />
        </Kartu>
        <div className="mt-4 flex justify-end gap-2">
          <TombolPil garis onClick={() => setTampilan("utama")}>
            Batal
          </TombolPil>
          <TombolPil gelap onClick={() => setDialogXendit(true)}>
            Hubungkan
          </TombolPil>
        </div>
        {dialogXendit ? (
          <Dialog
            buka
            judul="Hubungkan Xendit"
            onTutup={() => setDialogXendit(false)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialogXendit(false)}>
                  Batal
                </TombolPil>
                <TombolPil gelap onClick={() => setDialogXendit(false)}>
                  Simpan
                </TombolPil>
              </>
            }
          >
            <Banner>
              Integrasi pembayaran Xendit belum dibuat (TBD).
            </Banner>
          </Dialog>
        ) : null}

        <Bagian
          judul="Kanal Xendit sandbox"
          keterangan="Hanya kanal Indonesia/IDR yang mendukung refund penuh yang ditawarkan."
        >
          <Kartu>
            <div className="flex flex-wrap gap-2 p-4">
              {kanalXendit.map((kanal) => (
                <Lencana key={kanal}>{kanal}</Lencana>
              ))}
            </div>
          </Kartu>
          <Catatan>
            Ketersediaan aktual tiap kanal pada akun Test Mode perlu
            diverifikasi (TBD).
          </Catatan>
        </Bagian>
      </SubHalaman>
    );
  }

  return (
    <HalamanPengaturan
      aksi={<TombolPil garis onClick={() => setDialogKatalog(true)}>Lihat katalog</TombolPil>}
      ikon={
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={CreditCardIcon}
          size={20}
          strokeWidth={1.5}
        />
      }
      judul="Pembayaran"
    >
      <Bagian
        judul="Penyedia pembayaran"
        keterangan="Penyedia yang memungkinkan Anda menerima pembayaran dengan tarif yang ditetapkan oleh pihak ketiga."
      >
        <Kartu>
          <div className="px-3 py-3">
            <TombolPil onClick={() => setTampilan("penyedia")}>
              Pilih penyedia
            </TombolPil>
          </div>
        </Kartu>
      </Bagian>

      <Bagian
        judul="Cara pembayaran lainnya"
        keterangan="Tawarkan metode yang diproses di luar aplikasi atau melalui integrasi pembayaran khusus"
        aksi={
          <TombolPil onClick={() => setTampilan("metode")}>
            <Plus aria-hidden="true" size={14} weight="bold" />
            Metode
          </TombolPil>
        }
      >
        <Kartu>
          <Baris
            ikon={CreditCard}
            judul="Xendit"
            kanan={<Lencana>Pengaturan belum selesai</Lencana>}
            panah
            bawah={
              <Banner>
                Selesaikan pengaturan akun Xendit Anda untuk mulai menerima
                pembayaran dari Xendit.
              </Banner>
            }
            onClick={() => setTampilan("xendit")}
          />
        </Kartu>
      </Bagian>

      <Bagian
        judul="Metode pembayaran manual"
        keterangan="Terima pembayaran di luar aplikasi, seperti transfer bank atau bayar di tempat"
      >
        {metodeManual.length > 0 ? (
          <Kartu className="mb-3">
            {metodeManual.map((metode, urutan) => (
              <div key={metode}>
                {urutan > 0 ? <Pemisah /> : null}
                <Baris ikon={Bank} judul={metode} kanan={<Lencana hijau>Aktif</Lencana>} />
              </div>
            ))}
          </Kartu>
        ) : null}
        <div className="grid place-items-center rounded-[20px] border border-dashed border-[#d4d4d4] p-3">
          <TombolPil onClick={() => setDialogManual(true)}>
            <Plus aria-hidden="true" size={14} weight="bold" />
            Metode
          </TombolPil>
        </div>
      </Bagian>

      <Bagian judul="Konfigurasi pembayaran">
        <Kartu>
          <Baris
            ikon={Bank}
            judul="Rekening penerima"
            keterangan="Rekening yang dipakai pelanggan untuk transfer"
            panah
            onClick={() => setDialogKonfigurasi("rekening")}
          />
          <Pemisah />
          <Baris
            ikon={Receipt}
            judul="Batas waktu pembayaran"
            keterangan="Batas waktu pelanggan menyelesaikan pembayaran"
            panah
            onClick={() => setDialogKonfigurasi("batas")}
          />
          <Pemisah />
          <Baris
            ikon={Wallet}
            judul="Uang muka dan pelunasan"
            keterangan="Aturan pembayaran bertahap untuk pesanan"
            panah
            onClick={() => setDialogKonfigurasi("uangMuka")}
          />
          <Pemisah />
          <Baris
            ikon={Clock}
            judul="Verification window DP"
            keterangan="Durasi sejak permintaan DP dikirim, sama dengan tenggat DP per order"
            panah
            onClick={() => setDialogKonfigurasi("verifikasi")}
          />
          <Pemisah />
          <Baris
            ikon={Timer}
            judul="SLA keputusan pembatalan dan refund"
            keterangan="Batas waktu Pemilik memutuskan permintaan pelanggan"
            panah
            onClick={() => setDialogKonfigurasi("sla")}
          />
        </Kartu>
      </Bagian>

      {dialogManual ? (
        <Dialog
          buka
          judul="Tambahkan metode pembayaran manual"
          onTutup={() => setDialogManual(false)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogManual(false)}>
                Batal
              </TombolPil>
              <TombolPil
                disabled={!pilihanManual}
                gelap
                onClick={() => {
                  if (!pilihanManual) return;
                  setMetodeManual((daftar) =>
                    daftar.includes(pilihanManual)
                      ? daftar
                      : [...daftar, pilihanManual],
                  );
                  setPilihanManual("");
                  setDialogManual(false);
                }}
              >
                Simpan
              </TombolPil>
            </>
          }
        >
          <BidangPilih
            id="metode-manual"
            label="Metode *"
            onChange={setPilihanManual}
            placeholder="Pilih metode"
            pilihan={metodeManualPilihan}
          />
        </Dialog>
      ) : null}

      {dialogKonfigurasi === "rekening" ? (
        <Dialog
          buka
          judul="Rekening penerima"
          onTutup={() => setDialogKonfigurasi(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogKonfigurasi(null)}>
                Batal
              </TombolPil>
              <TombolPil gelap onClick={() => setDialogKonfigurasi(null)}>
                Simpan
              </TombolPil>
            </>
          }
        >
          <div className="grid gap-4">
            <BidangPilih
              id="bank-penerima"
              label="Bank"
              nilai="BCA"
              pilihan={[
                "BCA",
                "BRI",
                "Bank Mandiri",
                "BNI",
                "Bank Syariah Indonesia",
              ]}
            />
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="nomor-rekening"
              >
                Nomor rekening
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="nomor-rekening"
                inputMode="numeric"
                placeholder="Belum diisi"
                type="text"
              />
            </div>
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="atas-nama"
              >
                Atas nama
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                defaultValue="Aisyah Food Healthy"
                id="atas-nama"
                type="text"
              />
            </div>
          </div>
          <Catatan>Penyimpanan rekening belum tersedia (TBD).</Catatan>
        </Dialog>
      ) : null}

      {dialogKonfigurasi === "batas" ? (
        <Dialog
          buka
          judul="Batas waktu pembayaran"
          onTutup={() => setDialogKonfigurasi(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogKonfigurasi(null)}>
                Batal
              </TombolPil>
              <TombolPil gelap onClick={() => setDialogKonfigurasi(null)}>
                Simpan
              </TombolPil>
            </>
          }
        >
          <BidangPilih
            id="batas-waktu"
            keterangan="Pelanggan harus menyelesaikan pembayaran sebelum batas waktu berakhir."
            label="Batas waktu"
            nilai="24 jam"
            pilihan={["1 jam", "3 jam", "6 jam", "12 jam", "24 jam", "48 jam"]}
          />
          <Catatan>Nilai bawaan belum ditetapkan (TBD).</Catatan>
        </Dialog>
      ) : null}

      {dialogKonfigurasi === "uangMuka" ? (
        <Dialog
          buka
          judul="Uang muka dan pelunasan"
          onTutup={() => setDialogKonfigurasi(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogKonfigurasi(null)}>
                Batal
              </TombolPil>
              <TombolPil gelap onClick={() => setDialogKonfigurasi(null)}>
                Simpan
              </TombolPil>
            </>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="persen-uang-muka"
              >
                Uang muka (%)
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                defaultValue="50"
                id="persen-uang-muka"
                inputMode="numeric"
                type="text"
              />
            </div>
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="persen-pelunasan"
              >
                Pelunasan (%)
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                defaultValue="50"
                id="persen-pelunasan"
                inputMode="numeric"
                type="text"
              />
            </div>
          </div>
          <Catatan>Aturan pembayaran bertahap belum ditetapkan (TBD).</Catatan>
        </Dialog>
      ) : null}

      {dialogKonfigurasi === "verifikasi" ? (
        <Dialog
          buka
          judul="Verification window DP"
          onTutup={() => setDialogKonfigurasi(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogKonfigurasi(null)}>
                Batal
              </TombolPil>
              <TombolPil gelap onClick={() => setDialogKonfigurasi(null)}>
                Simpan
              </TombolPil>
            </>
          }
        >
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="durasi-verifikasi"
          >
            Durasi window per usaha
          </label>
          <input
            className={`mt-1.5 ${gayaIsian}`}
            id="durasi-verifikasi"
            inputMode="numeric"
            placeholder="Belum diatur"
            type="text"
          />
          <Catatan>
            Dihitung sejak permintaan DP dikirim. Nilai default per usaha dan
            penanganan setelah durasi terlewati belum ditetapkan (TBD).
          </Catatan>
        </Dialog>
      ) : null}

      {dialogKonfigurasi === "sla" ? (
        <Dialog
          buka
          judul="SLA keputusan pembatalan dan refund"
          onTutup={() => setDialogKonfigurasi(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogKonfigurasi(null)}>
                Batal
              </TombolPil>
              <TombolPil gelap onClick={() => setDialogKonfigurasi(null)}>
                Simpan
              </TombolPil>
            </>
          }
        >
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="sla-keputusan"
          >
            Batas waktu keputusan per usaha
          </label>
          <input
            className={`mt-1.5 ${gayaIsian}`}
            id="sla-keputusan"
            inputMode="numeric"
            placeholder="Belum diatur"
            type="text"
          />
          <Catatan>
            Angka SLA keputusan pembatalan dan refund belum ditetapkan (TBD).
            SLA tidak boleh mengubah hak kuota pelanggan secara diam-diam.
          </Catatan>
        </Dialog>
      ) : null}

      {dialogKatalog ? (
        <Dialog
          buka
          judul="Katalog publik"
          onTutup={() => setDialogKatalog(false)}
          footer={
            <TombolPil gelap onClick={() => setDialogKatalog(false)}>
              Tutup
            </TombolPil>
          }
        >
          <KotakAbu>sajiola.id/usaha/aisyah-food-healthy</KotakAbu>
          <Catatan>
            Halaman katalog publik belum dibuat (TBD), jadi tautan ini belum bisa
            dibuka.
          </Catatan>
        </Dialog>
      ) : null}
    </HalamanPengaturan>
  );
}
