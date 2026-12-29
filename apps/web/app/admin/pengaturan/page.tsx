"use client";

import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Bell,
  CalendarCheck,
  CreditCard,
  EnvelopeSimple,
  MapPin,
  Package,
  ShieldCheck,
  Storefront,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { useEffect, useState, type ComponentType } from "react";
import { toast } from "sonner";
import { DashboardPageHeading } from "../../dashboard/components/dashboard-page-heading";
import {
  Bagian,
  Banner,
  Baris,
  Catatan,
  Kartu,
  Pemisah,
  Sakelar,
  TombolPil,
} from "../../dashboard/pengaturan/components/potongan";
import {
  BidangAdmin,
  gayaIsianAdmin,
  gayaIsianAreaAdmin,
  KerangkaMemuat,
  PesanError,
} from "../components";
import { apiFetch, formatRupiah, type PengaturanPlatform } from "../lib";

type IkonBaris = ComponentType<{ className?: string; size?: number }>;

function BarisSakelar({
  ikon,
  judul,
  keterangan,
  nilai,
  onChange,
}: {
  ikon: IkonBaris;
  judul: string;
  keterangan?: string;
  nilai: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <Baris
      ikon={ikon}
      judul={judul}
      keterangan={keterangan}
      kanan={
        <Sakelar checked={nilai} label={judul} onChange={onChange} />
      }
    />
  );
}

export default function AdminPengaturanPage() {
  const [data, setData] = useState<PengaturanPlatform | null>(null);
  const [metodeTeks, setMetodeTeks] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [proses, setProses] = useState(false);

  useEffect(() => {
    apiFetch<PengaturanPlatform>("/admin/pengaturan")
      .then((hasil) => {
        setData(hasil);
        setMetodeTeks(hasil.pembayaran.metodeDiterima.join("\n"));
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <PesanError pesan={error} />;
  if (!data) {
    return <KerangkaMemuat label="Memuat pengaturan platform…" />;
  }

  const ubah = <K extends keyof PengaturanPlatform>(
    bagian: K,
    patch: Partial<PengaturanPlatform[K]>,
  ) => setData({ ...data, [bagian]: { ...data[bagian], ...patch } });

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setProses(true);
    try {
      const hasil = await apiFetch<PengaturanPlatform>("/admin/pengaturan", {
        method: "PATCH",
        body: JSON.stringify({
          ...data,
          pembayaran: {
            ...data.pembayaran,
            metodeDiterima: metodeTeks
              .split("\n")
              .map((m) => m.trim())
              .filter(Boolean),
          },
        }),
      });
      setData(hasil);
      setMetodeTeks(hasil.pembayaran.metodeDiterima.join("\n"));
      toast.success("Perubahan disimpan", {
        position: "top-center",
        duration: 2800,
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
        { position: "top-center" },
      );
    } finally {
      setProses(false);
    }
  }

  const tombolSimpan = (
    <TombolPil disabled={proses} gelap type="submit">
      {proses ? "Menyimpan…" : "Simpan"}
    </TombolPil>
  );

  return (
    <form
      className="masuk-halaman mx-auto w-full max-w-[784px] px-5 py-10 sm:px-8"
      onSubmit={simpan}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Settings01Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Pengaturan"
        />
        {tombolSimpan}
      </div>

      <div className="mt-6">
        <Banner>
          Pengaturan level admin Sajiola, berlaku untuk seluruh platform —
          bukan satu usaha katering. Harga paket langganan diatur di halaman
          Paket &amp; Harga Langganan.
        </Banner>
      </div>

      <Bagian
        judul="Umum"
        keterangan="Identitas dan kontak platform Sajiola."
      >
        <Kartu>
          <Baris
            ikon={Storefront}
            judul="Profil platform"
            keterangan="Nama, kontak, dan jam operasional yang ditampilkan ke pengguna."
            bawah={
              <div className="grid gap-4 sm:grid-cols-2">
                <BidangAdmin label="Nama platform">
                  <input
                    className={gayaIsianAdmin}
                    onChange={(e) =>
                      ubah("umum", { namaPlatform: e.target.value })
                    }
                    value={data.umum.namaPlatform}
                  />
                </BidangAdmin>
                <BidangAdmin label="Email kontak">
                  <input
                    className={gayaIsianAdmin}
                    onChange={(e) =>
                      ubah("umum", { emailKontak: e.target.value })
                    }
                    type="email"
                    value={data.umum.emailKontak}
                  />
                </BidangAdmin>
                <BidangAdmin label="Telepon / WhatsApp">
                  <input
                    className={gayaIsianAdmin}
                    onChange={(e) =>
                      ubah("umum", { teleponWhatsapp: e.target.value })
                    }
                    value={data.umum.teleponWhatsapp}
                  />
                </BidangAdmin>
                <BidangAdmin label="Jam operasional">
                  <input
                    className={gayaIsianAdmin}
                    onChange={(e) =>
                      ubah("umum", { jamOperasional: e.target.value })
                    }
                    value={data.umum.jamOperasional}
                  />
                </BidangAdmin>
                <div className="sm:col-span-2">
                  <BidangAdmin label="Alamat">
                    <input
                      className={gayaIsianAdmin}
                      onChange={(e) =>
                        ubah("umum", { alamat: e.target.value })
                      }
                      value={data.umum.alamat}
                    />
                  </BidangAdmin>
                </div>
              </div>
            }
          />
        </Kartu>
      </Bagian>

      <Bagian
        judul="Layanan"
        keterangan="Layanan katering yang tersedia di platform dan aturan pemesanannya."
      >
        <Kartu>
          <BarisSakelar
            ikon={Package}
            judul="Katering Langganan aktif"
            keterangan="Pemilik katering bisa menerima pesanan langganan."
            nilai={data.layanan.kateringLanggananAktif}
            onChange={(v) => ubah("layanan", { kateringLanggananAktif: v })}
          />
          <Pemisah />
          <BarisSakelar
            ikon={CalendarCheck}
            judul="Katering Acara aktif"
            keterangan="Pemilik katering bisa menerima pesanan acara."
            nilai={data.layanan.kateringAcaraAktif}
            onChange={(v) => ubah("layanan", { kateringAcaraAktif: v })}
          />
          <Pemisah />
          <Baris
            ikon={MapPin}
            judul="Aturan pemesanan"
            keterangan="Cutoff, kapasitas, uang muka, dan tenggat pelunasan."
            bawah={
              <div className="grid gap-4 sm:grid-cols-2">
                <BidangAdmin
                  bantuan="Batas akhir pemesanan, mis. 20.00 WIB H-1."
                  label="Cutoff pemesanan"
                >
                  <input
                    className={gayaIsianAdmin}
                    onChange={(e) =>
                      ubah("layanan", { cutoffPemesanan: e.target.value })
                    }
                    value={data.layanan.cutoffPemesanan}
                  />
                </BidangAdmin>
                <BidangAdmin label="Kapasitas default (porsi per hari)">
                  <input
                    className={gayaIsianAdmin}
                    min={0}
                    onChange={(e) =>
                      ubah("layanan", {
                        kapasitasDefault: Number(e.target.value),
                      })
                    }
                    type="number"
                    value={data.layanan.kapasitasDefault}
                  />
                </BidangAdmin>
                <BidangAdmin
                  bantuan="Persentase uang muka dari total pesanan acara."
                  label="DP katering acara (%)"
                >
                  <input
                    className={gayaIsianAdmin}
                    max={100}
                    min={0}
                    onChange={(e) =>
                      ubah("layanan", {
                        dpAcaraPersen: Number(e.target.value),
                      })
                    }
                    type="number"
                    value={data.layanan.dpAcaraPersen}
                  />
                </BidangAdmin>
                <BidangAdmin label="Tenggat pelunasan (hari sebelum acara)">
                  <input
                    className={gayaIsianAdmin}
                    min={0}
                    onChange={(e) =>
                      ubah("layanan", {
                        tenggatPelunasanHari: Number(e.target.value),
                      })
                    }
                    type="number"
                    value={data.layanan.tenggatPelunasanHari}
                  />
                </BidangAdmin>
              </div>
            }
          />
        </Kartu>
      </Bagian>

      <Bagian
        judul="Pembayaran"
        keterangan="Metode pembayaran, tujuan transfer, pajak, dan biaya layanan platform."
      >
        <Kartu>
          <Baris
            ikon={CreditCard}
            judul="Pembayaran platform"
            keterangan="Ditampilkan ke pembayar saat checkout."
            bawah={
              <div className="grid gap-4 sm:grid-cols-2">
                <BidangAdmin
                  bantuan="Satu metode per baris, mis. Transfer bank, QRIS, E-wallet."
                  label="Metode pembayaran yang diterima"
                >
                  <textarea
                    className={gayaIsianAreaAdmin}
                    onChange={(e) => setMetodeTeks(e.target.value)}
                    rows={4}
                    value={metodeTeks}
                  />
                </BidangAdmin>
                <BidangAdmin
                  bantuan="Teks saja yang ditampilkan ke pembayar."
                  label="Info rekening / e-wallet tujuan"
                >
                  <textarea
                    className={gayaIsianAreaAdmin}
                    onChange={(e) =>
                      ubah("pembayaran", { infoRekening: e.target.value })
                    }
                    rows={4}
                    value={data.pembayaran.infoRekening}
                  />
                </BidangAdmin>
                <BidangAdmin label="Pajak (%)">
                  <input
                    className={gayaIsianAdmin}
                    max={100}
                    min={0}
                    onChange={(e) =>
                      ubah("pembayaran", {
                        pajakPersen: Number(e.target.value),
                      })
                    }
                    step="0.1"
                    type="number"
                    value={data.pembayaran.pajakPersen}
                  />
                </BidangAdmin>
                <BidangAdmin
                  bantuan={`Tampil sebagai ${formatRupiah(data.pembayaran.biayaLayanan || 0)}`}
                  label="Biaya layanan (Rp)"
                >
                  <input
                    className={gayaIsianAdmin}
                    min={0}
                    onChange={(e) =>
                      ubah("pembayaran", {
                        biayaLayanan: Number(e.target.value),
                      })
                    }
                    step={500}
                    type="number"
                    value={data.pembayaran.biayaLayanan}
                  />
                </BidangAdmin>
              </div>
            }
          />
        </Kartu>
      </Bagian>

      <Bagian
        judul="Akun & verifikasi pemilik"
        keterangan="Cara akun pemilik katering baru diterima di platform."
      >
        <Kartu>
          <BarisSakelar
            ikon={ShieldCheck}
            judul="Persetujuan pemilik baru otomatis"
            keterangan="Kalau aktif, akun pemilik baru langsung berstatus Aktif tanpa menunggu verifikasi admin. Kalau nonaktif, akun masuk antrean Menunggu verifikasi."
            nilai={data.akunVerifikasi.persetujuanOtomatis}
            onChange={(v) =>
              ubah("akunVerifikasi", { persetujuanOtomatis: v })
            }
          />
          <Pemisah />
          <Baris
            ikon={ShieldCheck}
            judul="Syarat dokumen verifikasi"
            keterangan="Dokumen yang wajib disiapkan pemilik katering."
            bawah={
              <BidangAdmin label="Syarat dokumen">
                <textarea
                  className={gayaIsianAreaAdmin}
                  onChange={(e) =>
                    ubah("akunVerifikasi", { syaratDokumen: e.target.value })
                  }
                  rows={3}
                  value={data.akunVerifikasi.syaratDokumen}
                />
              </BidangAdmin>
            }
          />
        </Kartu>
      </Bagian>

      <Bagian
        judul="Notifikasi admin"
        keterangan="Tujuan dan jenis notifikasi untuk admin platform."
      >
        <Kartu>
          <Baris
            ikon={EnvelopeSimple}
            judul="Kontak notifikasi"
            keterangan="Email dan WhatsApp yang menerima notifikasi admin."
            bawah={
              <div className="grid gap-4 sm:grid-cols-2">
                <BidangAdmin label="Email admin">
                  <input
                    className={gayaIsianAdmin}
                    onChange={(e) =>
                      ubah("notifikasi", { emailAdmin: e.target.value })
                    }
                    type="email"
                    value={data.notifikasi.emailAdmin}
                  />
                </BidangAdmin>
                <BidangAdmin label="WhatsApp admin">
                  <input
                    className={gayaIsianAdmin}
                    onChange={(e) =>
                      ubah("notifikasi", { whatsappAdmin: e.target.value })
                    }
                    value={data.notifikasi.whatsappAdmin}
                  />
                </BidangAdmin>
              </div>
            }
          />
          <Pemisah />
          <BarisSakelar
            ikon={Bell}
            judul="Notifikasi pendaftar pemilik baru"
            nilai={data.notifikasi.notifikasiPendaftarBaru}
            onChange={(v) =>
              ubah("notifikasi", { notifikasiPendaftarBaru: v })
            }
          />
          <Pemisah />
          <BarisSakelar
            ikon={WhatsappLogo}
            judul="Notifikasi pembayaran masuk"
            nilai={data.notifikasi.notifikasiPembayaran}
            onChange={(v) =>
              ubah("notifikasi", { notifikasiPembayaran: v })
            }
          />
        </Kartu>
        <Catatan>
          Pengiriman notifikasi email/WhatsApp belum terhubung ke penyedia
          mana pun; pengaturan ini baru tersimpan sebagai konfigurasi.
        </Catatan>
      </Bagian>

      <div className="mt-8 flex justify-end">{tombolSimpan}</div>
    </form>
  );
}
