"use client";

import {
  Bell,
  CalendarCheck,
  Clock,
  Code,
  Motorcycle,
  User,
  Users,
} from "@phosphor-icons/react";
import { Notification03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { IsianDiTempat } from "../../components/isian-di-tempat";
import { BidangPilih } from "../components/bidang-pilih";
import { HalamanPengaturan } from "../components/halaman-pengaturan";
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

function BarisNotifikasi({
  judul,
  keterangan,
  aktif = true,
}: {
  judul: string;
  keterangan: string;
  aktif?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-[10px]">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-5 text-[#101010]">{judul}</p>
        <p className="text-[13px] leading-5 text-[#4a4a4a]">{keterangan}</p>
      </div>
      <div className="shrink-0 pt-0.5">
        <Sakelar aktif={aktif} label={judul} />
      </div>
    </div>
  );
}

export default function PengaturanNotifikasi() {
  const [tampilan, setTampilan] = useState<
    | "utama"
    | "pelanggan"
    | "staf"
    | "kurir"
    | "langganan"
    | "webhook"
    | "riwayat"
  >("utama");
  const [modePengirim, setModePengirim] = useState(
    "WhatsApp dikelola platform",
  );
  const [dialogWebhook, setDialogWebhook] = useState(false);
  const [urlWebhook, setUrlWebhook] = useState("");
  const [peristiwaWebhook, setPeristiwaWebhook] = useState("Pesanan baru");
  const [daftarWebhook, setDaftarWebhook] = useState<
    { url: string; peristiwa: string }[]
  >([]);

  if (tampilan === "pelanggan") {
    return (
      <SubHalaman
        induk="Notifikasi"
        judul="Notifikasi pelanggan"
        keterangan="Beri tahu pelanggan tentang aktivitas pesanan dan akun"
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <BarisNotifikasi
            judul="Konfirmasi pesanan"
            keterangan="Dikirim saat pelanggan melakukan pemesanan"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Konfirmasi pengantaran"
            keterangan="Dikirim saat pesanan ditandai sudah diantar"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pesanan siap diambil"
            keterangan="Dikirim saat pesanan siap diambil sendiri"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pesanan dibatalkan"
            keterangan="Dikirim jika pelanggan membatalkan pesanannya"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Invois pesanan"
            keterangan="Dikirim saat pesanan memiliki sisa pembayaran"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pengembalian dana pesanan"
            keterangan="Dikirim jika dana pesanan dikembalikan"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pengingat pembayaran"
            keterangan="Dikirim saat batas waktu pembayaran mendekat"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Langganan aktif"
            keterangan="Dikirim saat langganan pelanggan aktif"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pause dan Resume langganan"
            keterangan="Dikirim saat pelanggan menjeda atau melanjutkan langganan"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pengingat cutoff"
            keterangan="Dikirim sebelum batas waktu perubahan jadwal"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Jatah hampir habis"
            keterangan="Dikirim saat sisa jatah langganan menipis"
          />
        </Kartu>
        <Catatan>
          Penerima final dan waktu pengiriman per event belum ditetapkan (TBD).
        </Catatan>
      </SubHalaman>
    );
  }

  if (tampilan === "staf") {
    return (
      <SubHalaman
        induk="Notifikasi"
        judul="Notifikasi staf"
        keterangan="Beri tahu anggota staf tentang peristiwa pesanan baru"
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <BarisNotifikasi
            judul="Ringkasan pesanan harian"
            keterangan="Dikirim setiap hari pukul 09.00 WIB"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pesanan baru"
            keterangan="Dikirim saat pelanggan membuat pesanan"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Permintaan perubahan pesanan"
            keterangan="Dikirim saat pelanggan meminta perubahan pada pesanan"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pembayaran diterima"
            keterangan="Dikirim saat pembayaran pesanan dikonfirmasi"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Draf pesanan baru"
            keterangan="Dikirim saat pelanggan menyimpan draf pesanan. Hanya dikirim ke pemilik usaha"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Kurir ditugaskan"
            keterangan="Dikirim saat pengantaran ditugaskan ke Kurir internal"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Gagal antar dilaporkan"
            keterangan="Dikirim saat Kurir melaporkan pengantaran gagal"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Insiden gagal antar diselesaikan"
            keterangan="Dikirim saat keputusan insiden dicatat"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Update penting Katering Acara"
            keterangan="Dikirim saat ada perubahan penting pada pesanan acara"
          />
        </Kartu>
        <Catatan>
          Penerima final dan waktu pengiriman per event belum ditetapkan (TBD).
        </Catatan>
        <Kartu className="mt-3">
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="min-w-0 flex-1 text-[13px] leading-5 text-[#101010]">
              Ahsan Ramadan · ahsanramadan0@gmail.com
            </span>
            <span className="shrink-0 text-[13px] leading-5 text-[#4a4a4a]">
              Semua pesanan
            </span>
          </div>
        </Kartu>
      </SubHalaman>
    );
  }

  if (tampilan === "kurir") {
    return (
      <SubHalaman
        induk="Notifikasi"
        judul="Notifikasi kurir"
        keterangan="Beri tahu kurir saat pesanan siap diantar"
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <BarisNotifikasi
            judul="Permintaan pengantaran"
            keterangan="Dikirim ke kurir saat pesanan siap diantar"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pesanan dijadwalkan"
            keterangan="Dikirim saat pesanan dijadwalkan untuk pengantaran"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Pesanan terkirim"
            keterangan="Dikirim saat kurir mengonfirmasi pesanan sudah diterima pelanggan"
          />
          <Pemisah />
          <BarisNotifikasi
            judul="Kurir ditugaskan"
            keterangan="Dikirim saat Anda ditugaskan mengantar pesanan"
          />
        </Kartu>
      </SubHalaman>
    );
  }

  if (tampilan === "langganan") {
    return (
      <SubHalaman
        induk="Notifikasi"
        judul="Pengingat langganan"
        keterangan="Kirim pengingat sebelum jadwal langganan berikutnya"
        onKembali={() => setTampilan("utama")}
      >
        <Bagian judul="Waktu pengingat">
          <BidangPilih
            id="waktu-pengingat"
            keterangan="Pengingat dikirim sebelum jadwal langganan berikutnya."
            label="Kirim pengingat"
            nilai="H-1"
            pilihan={["H-1", "H-2", "H-3", "H-7"]}
          />
        </Bagian>
        <Bagian judul="Status">
          <Kartu>
            <BarisNotifikasi
              judul="Aktifkan pengingat langganan"
              keterangan="Kirim pengingat ke pelanggan langganan"
            />
          </Kartu>
          <Catatan>
            Mesin langganan masih simulasi, pengingat belum benar-benar dikirim
            (TBD).
          </Catatan>
        </Bagian>
      </SubHalaman>
    );
  }

  if (tampilan === "riwayat") {
    return (
      <SubHalaman
        induk="Notifikasi"
        judul="Riwayat dan pemakaian"
        keterangan="Riwayat pengiriman, kegagalan, dan pemakaian biaya saldo simulasi"
        onKembali={() => setTampilan("utama")}
      >
        <Bagian judul="Saldo simulasi">
          <Kartu>
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-5 text-[#101010]">
                  Saldo platform
                </p>
                <p className="text-[13px] leading-5 text-[#4a4a4a]">
                  Tidak ada transaksi uang nyata
                </p>
              </div>
              <Lencana>SIMULASI</Lencana>
            </div>
            <Pemisah />
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-5 text-[#101010]">
                  Pemakaian biaya
                </p>
                <p className="text-[13px] leading-5 text-[#4a4a4a]">
                  Belum ada pemakaian tercatat
                </p>
              </div>
              <span className="shrink-0 text-[13px] leading-5 text-[#4a4a4a]">
                Rp0
              </span>
            </div>
          </Kartu>
          <Catatan>
            Ledger kredit, reservasi, pembebanan, dan pelepasan hanya simulasi.
            Tarif, retry, dan retensi log belum ditetapkan (TBD).
          </Catatan>
        </Bagian>

        <Bagian judul="Riwayat pengiriman">
          <Kartu>
            <p className="px-4 py-3 text-[13px] leading-5 text-[#4a4a4a]">
              Belum ada riwayat pengiriman notifikasi. Pengiriman memakai mock
              provider, belum ada provider nyata (TBD).
            </p>
          </Kartu>
        </Bagian>
      </SubHalaman>
    );
  }

  if (tampilan === "webhook") {
    return (
      <SubHalaman
        aksi={
          <TombolPil
            aria-expanded={dialogWebhook}
            onClick={() => setDialogWebhook((buka) => !buka)}
          >
            Buat rahasia baru
          </TombolPil>
        }
        induk="Notifikasi"
        judul="Webhook"
        keterangan="Kirim notifikasi JSON tentang peristiwa usaha ke sebuah URL"
        onKembali={() => setTampilan("utama")}
      >
        <Kartu>
          <IsianDiTempat
            buka={dialogWebhook}
            className="border-b border-line"
            judul="Buat langganan webhook"
            onTutup={() => setDialogWebhook(false)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialogWebhook(false)}>
                  Batal
                </TombolPil>
                <TombolPil
                  disabled={!urlWebhook.trim().startsWith("http")}
                  gelap
                  onClick={() => {
                    const url = urlWebhook.trim();
                    if (!url.startsWith("http")) return;
                    setDaftarWebhook((daftar) => [
                      ...daftar,
                      { url, peristiwa: peristiwaWebhook },
                    ]);
                    setUrlWebhook("");
                    setDialogWebhook(false);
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
                htmlFor="url-webhook"
              >
                URL tujuan
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="url-webhook"
                onChange={(e) => setUrlWebhook(e.target.value)}
                placeholder="https://contoh.com/webhook"
                type="url"
                value={urlWebhook}
              />
            </div>
            <div className="mt-4">
              <BidangPilih
                id="peristiwa-webhook"
                label="Peristiwa"
                nilai="Pesanan baru"
                onChange={setPeristiwaWebhook}
                pilihan={["Pesanan baru", "Pembayaran diterima", "Pesanan diantar"]}
              />
            </div>
          </IsianDiTempat>
          {daftarWebhook.length === 0 ? (
            <p className="px-4 py-3 text-[13px] leading-5 text-[#4a4a4a]">
              Belum ada langganan webhook di halaman ini yang menggunakan rahasia
              ini.
            </p>
          ) : (
            daftarWebhook.map((item, urutan) => (
              <div key={`${item.url}-${urutan}`}>
                {urutan > 0 ? <Pemisah /> : null}
                <div className="flex items-center gap-3 px-4 py-[10px]">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] leading-5 text-[#101010]">
                      {item.url}
                    </p>
                    <p className="text-[13px] leading-5 text-[#4a4a4a]">
                      {item.peristiwa}
                    </p>
                  </div>
                  <Lencana hijau>Aktif</Lencana>
                </div>
              </div>
            ))
          )}
        </Kartu>
        <Catatan>Pengiriman webhook belum tersedia (TBD).</Catatan>

      </SubHalaman>
    );
  }

  return (
    <HalamanPengaturan
      ikon={
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={Notification03Icon}
          size={20}
          strokeWidth={1.5}
        />
      }
      judul="Notifikasi"
    >
      <Bagian
        judul="Email pengirim"
        keterangan="Email yang digunakan usaha Anda untuk mengirim dan menerima email dari pelanggan"
      >
        <Banner>
          Domain publik seperti Gmail tidak mendukung pengiriman kustom.
          Pelanggan akan melihat email Anda sebagai{" "}
          <span className="font-semibold">pesan@sajiola.id</span>. Untuk
          pengenalan merek yang lebih baik, gunakan domain kustom atau buat
          yang baru.
        </Banner>
        <Kartu className="mt-3">
          <div className="p-3">
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="email-pengirim"
            >
              Pengaturan email pengirim
            </label>
            <input
              className={`mt-1.5 ${gayaIsian}`}
              defaultValue="ahsanramadan0@gmail.com"
              id="email-pengirim"
              type="email"
            />
          </div>
        </Kartu>
      </Bagian>

      <Bagian judul="Mode pengirim">
        <Kartu>
          <div className="p-3">
            <BidangPilih
              id="mode-pengirim"
              keterangan="Event dan template notifikasi tetap memakai katalog yang disediakan Sajiola."
              label="Mode pengirim WhatsApp"
              nilai={modePengirim}
              onChange={setModePengirim}
              pilihan={[
                "WhatsApp API milik usaha",
                "WhatsApp dikelola platform",
              ]}
            />
          </div>
        </Kartu>
        <Catatan>
          Implementasi proyek memakai mock provider. Koneksi WhatsApp nyata dan
          saldo prabayar masih simulasi atau belum ditetapkan (TBD).
        </Catatan>
      </Bagian>

      <Bagian judul="Pengaturan notifikasi">
        <Kartu>
          <Baris
            ikon={User}
            judul="Notifikasi pelanggan"
            keterangan="Beri tahu pelanggan tentang aktivitas pesanan dan akun"
            panah
            onClick={() => setTampilan("pelanggan")}
          />
          <Pemisah />
          <Baris
            ikon={Users}
            judul="Notifikasi staf"
            keterangan="Beri tahu anggota staf tentang peristiwa pesanan baru"
            panah
            onClick={() => setTampilan("staf")}
          />
          <Pemisah />
          <Baris
            ikon={Motorcycle}
            judul="Notifikasi kurir"
            keterangan="Beri tahu kurir saat pesanan siap diantar"
            panah
            onClick={() => setTampilan("kurir")}
          />
        </Kartu>

        <Kartu className="mt-3">
          <Baris
            ikon={CalendarCheck}
            judul="Pengingat langganan"
            keterangan="Kirim pengingat sebelum jadwal langganan berikutnya"
            panah
            onClick={() => setTampilan("langganan")}
          />
        </Kartu>

        <Kartu className="mt-3">
          <Baris
            ikon={Clock}
            judul="Riwayat dan pemakaian"
            keterangan="Lihat riwayat pengiriman, kegagalan, dan pemakaian biaya simulasi"
            panah
            onClick={() => setTampilan("riwayat")}
          />
        </Kartu>

        <Kartu className="mt-3">
          <Baris
            ikon={Code}
            judul="Webhook"
            keterangan="Kirim notifikasi JSON tentang peristiwa usaha ke sebuah URL"
            panah
            onClick={() => setTampilan("webhook")}
          />
        </Kartu>
      </Bagian>
    </HalamanPengaturan>
  );
}
