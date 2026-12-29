"use client";

import { useEffect, useState } from "react";
import {
  Bidang,
  Kartu,
  Memuat,
  PesanError,
  Tombol,
  kelasInput,
} from "../components";
import {
  apiFetch,
  formatRupiah,
  type PengaturanPlatform,
} from "../lib";

function Sakelar({
  label,
  keterangan,
  nilai,
  onChange,
}: {
  label: string;
  keterangan?: string;
  nilai: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start justify-between gap-4 py-1">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {keterangan ? (
          <span className="block text-xs text-muted">{keterangan}</span>
        ) : null}
      </span>
      <input
        type="checkbox"
        className="mt-1 h-4 w-4 shrink-0 accent-[#35684a]"
        checked={nilai}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}

export default function AdminPengaturanPage() {
  const [data, setData] = useState<PengaturanPlatform | null>(null);
  const [metodeTeks, setMetodeTeks] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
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
  if (!data) return <Memuat label="Memuat pengaturan platform…" />;

  const ubah = <K extends keyof PengaturanPlatform>(
    bagian: K,
    patch: Partial<PengaturanPlatform[K]>,
  ) => setData({ ...data, [bagian]: { ...data[bagian], ...patch } });

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setProses(true);
    setPesan(null);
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
      setPesan("Pengaturan platform tersimpan di backend.");
    } catch (err) {
      setPesan(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
      );
    } finally {
      setProses(false);
    }
  }

  return (
    <form onSubmit={simpan} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Pengaturan Platform</h1>
          <p className="mt-1 text-sm text-muted">
            Pengaturan level admin Sajiola (berlaku untuk seluruh platform,
            bukan satu usaha katering). Harga paket langganan diatur di
            halaman Paket &amp; Harga Langganan.
          </p>
        </div>
        <Tombol type="submit" disabled={proses}>
          {proses ? "Menyimpan…" : "Simpan semua pengaturan"}
        </Tombol>
      </div>

      {pesan ? (
        <p
          role="status"
          className="rounded-xl border border-line bg-white px-4 py-3 text-sm"
        >
          {pesan}
        </p>
      ) : null}

      <Kartu judul="Umum">
        <div className="grid gap-4 sm:grid-cols-2">
          <Bidang label="Nama platform">
            <input
              className={kelasInput}
              value={data.umum.namaPlatform}
              onChange={(e) => ubah("umum", { namaPlatform: e.target.value })}
            />
          </Bidang>
          <Bidang label="Email kontak">
            <input
              type="email"
              className={kelasInput}
              value={data.umum.emailKontak}
              onChange={(e) => ubah("umum", { emailKontak: e.target.value })}
            />
          </Bidang>
          <Bidang label="Telepon / WhatsApp">
            <input
              className={kelasInput}
              value={data.umum.teleponWhatsapp}
              onChange={(e) =>
                ubah("umum", { teleponWhatsapp: e.target.value })
              }
            />
          </Bidang>
          <Bidang label="Jam operasional">
            <input
              className={kelasInput}
              value={data.umum.jamOperasional}
              onChange={(e) =>
                ubah("umum", { jamOperasional: e.target.value })
              }
            />
          </Bidang>
          <div className="sm:col-span-2">
            <Bidang label="Alamat">
              <input
                className={kelasInput}
                value={data.umum.alamat}
                onChange={(e) => ubah("umum", { alamat: e.target.value })}
              />
            </Bidang>
          </div>
        </div>
      </Kartu>

      <Kartu judul="Layanan">
        <div className="divide-y divide-line">
          <Sakelar
            label="Katering Langganan aktif"
            keterangan="Pemilik katering bisa menerima pesanan langganan."
            nilai={data.layanan.kateringLanggananAktif}
            onChange={(v) => ubah("layanan", { kateringLanggananAktif: v })}
          />
          <Sakelar
            label="Katering Acara aktif"
            keterangan="Pemilik katering bisa menerima pesanan acara."
            nilai={data.layanan.kateringAcaraAktif}
            onChange={(v) => ubah("layanan", { kateringAcaraAktif: v })}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Bidang
            label="Cutoff pemesanan"
            bantuan="Batas akhir pemesanan, mis. 20.00 WIB H-1."
          >
            <input
              className={kelasInput}
              value={data.layanan.cutoffPemesanan}
              onChange={(e) =>
                ubah("layanan", { cutoffPemesanan: e.target.value })
              }
            />
          </Bidang>
          <Bidang label="Kapasitas default (porsi per hari)">
            <input
              type="number"
              min={0}
              className={kelasInput}
              value={data.layanan.kapasitasDefault}
              onChange={(e) =>
                ubah("layanan", { kapasitasDefault: Number(e.target.value) })
              }
            />
          </Bidang>
          <Bidang
            label="DP katering acara (%)"
            bantuan="Persentase uang muka dari total pesanan acara."
          >
            <input
              type="number"
              min={0}
              max={100}
              className={kelasInput}
              value={data.layanan.dpAcaraPersen}
              onChange={(e) =>
                ubah("layanan", { dpAcaraPersen: Number(e.target.value) })
              }
            />
          </Bidang>
          <Bidang
            label="Tenggat pelunasan (hari sebelum acara)"
          >
            <input
              type="number"
              min={0}
              className={kelasInput}
              value={data.layanan.tenggatPelunasanHari}
              onChange={(e) =>
                ubah("layanan", {
                  tenggatPelunasanHari: Number(e.target.value),
                })
              }
            />
          </Bidang>
        </div>
      </Kartu>

      <Kartu judul="Pembayaran">
        <div className="grid gap-4 sm:grid-cols-2">
          <Bidang
            label="Metode pembayaran yang diterima"
            bantuan="Satu metode per baris, mis. Transfer bank, QRIS, E-wallet."
          >
            <textarea
              className={kelasInput}
              rows={4}
              value={metodeTeks}
              onChange={(e) => setMetodeTeks(e.target.value)}
            />
          </Bidang>
          <Bidang
            label="Info rekening / e-wallet tujuan"
            bantuan="Teks saja yang ditampilkan ke pembayar."
          >
            <textarea
              className={kelasInput}
              rows={4}
              value={data.pembayaran.infoRekening}
              onChange={(e) =>
                ubah("pembayaran", { infoRekening: e.target.value })
              }
            />
          </Bidang>
          <Bidang label="Pajak (%)">
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              className={kelasInput}
              value={data.pembayaran.pajakPersen}
              onChange={(e) =>
                ubah("pembayaran", { pajakPersen: Number(e.target.value) })
              }
            />
          </Bidang>
          <Bidang
            label="Biaya layanan (Rp)"
            bantuan={`Tampil sebagai ${formatRupiah(data.pembayaran.biayaLayanan || 0)}`}
          >
            <input
              type="number"
              min={0}
              step={500}
              className={kelasInput}
              value={data.pembayaran.biayaLayanan}
              onChange={(e) =>
                ubah("pembayaran", { biayaLayanan: Number(e.target.value) })
              }
            />
          </Bidang>
        </div>
      </Kartu>

      <Kartu judul="Akun & verifikasi pemilik">
        <Sakelar
          label="Persetujuan pemilik baru otomatis"
          keterangan="Kalau aktif, akun pemilik baru langsung berstatus Aktif tanpa menunggu verifikasi admin. Kalau nonaktif, akun masuk antrean Menunggu verifikasi."
          nilai={data.akunVerifikasi.persetujuanOtomatis}
          onChange={(v) => ubah("akunVerifikasi", { persetujuanOtomatis: v })}
        />
        <div className="mt-4">
          <Bidang label="Syarat dokumen verifikasi">
            <textarea
              className={kelasInput}
              rows={3}
              value={data.akunVerifikasi.syaratDokumen}
              onChange={(e) =>
                ubah("akunVerifikasi", { syaratDokumen: e.target.value })
              }
            />
          </Bidang>
        </div>
      </Kartu>

      <Kartu judul="Notifikasi admin">
        <div className="grid gap-4 sm:grid-cols-2">
          <Bidang label="Email admin">
            <input
              type="email"
              className={kelasInput}
              value={data.notifikasi.emailAdmin}
              onChange={(e) =>
                ubah("notifikasi", { emailAdmin: e.target.value })
              }
            />
          </Bidang>
          <Bidang label="WhatsApp admin">
            <input
              className={kelasInput}
              value={data.notifikasi.whatsappAdmin}
              onChange={(e) =>
                ubah("notifikasi", { whatsappAdmin: e.target.value })
              }
            />
          </Bidang>
        </div>
        <div className="mt-2 divide-y divide-line">
          <Sakelar
            label="Notifikasi pendaftar pemilik baru"
            nilai={data.notifikasi.notifikasiPendaftarBaru}
            onChange={(v) =>
              ubah("notifikasi", { notifikasiPendaftarBaru: v })
            }
          />
          <Sakelar
            label="Notifikasi pembayaran masuk"
            nilai={data.notifikasi.notifikasiPembayaran}
            onChange={(v) =>
              ubah("notifikasi", { notifikasiPembayaran: v })
            }
          />
        </div>
        <p className="mt-3 text-xs text-muted">
          Catatan: pengiriman notifikasi email/WhatsApp belum terhubung ke
          penyedia mana pun; pengaturan ini baru tersimpan sebagai konfigurasi.
        </p>
      </Kartu>

      <div className="flex justify-end">
        <Tombol type="submit" disabled={proses}>
          {proses ? "Menyimpan…" : "Simpan semua pengaturan"}
        </Tombol>
      </div>
    </form>
  );
}
