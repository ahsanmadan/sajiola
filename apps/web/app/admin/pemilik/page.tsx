"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BadgeStatus,
  Bidang,
  Kartu,
  Memuat,
  PesanError,
  Tombol,
  kelasInput,
} from "../components";
import {
  apiFetch,
  formatTanggal,
  LABEL_STATUS,
  type PemilikKatering,
  type StatusPemilik,
} from "../lib";

const AKSI: Record<
  StatusPemilik,
  { label: string; status: StatusPemilik; varian: "utama" | "biasa" | "bahaya" }[]
> = {
  menunggu: [
    { label: "Setujui & aktifkan", status: "aktif", varian: "utama" },
    { label: "Tolak", status: "ditolak", varian: "bahaya" },
  ],
  aktif: [
    { label: "Tangguhkan", status: "ditangguhkan", varian: "bahaya" },
  ],
  ditangguhkan: [
    { label: "Aktifkan lagi", status: "aktif", varian: "utama" },
    { label: "Tolak", status: "ditolak", varian: "bahaya" },
  ],
  ditolak: [
    { label: "Tinjau ulang", status: "menunggu", varian: "biasa" },
  ],
};

const FORM_KOSONG = {
  namaPemilik: "",
  namaUsaha: "",
  email: "",
  telepon: "",
  kota: "",
  alamat: "",
  catatanVerifikasi: "",
};

export default function AdminPemilikPage() {
  const [daftar, setDaftar] = useState<PemilikKatering[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [terpilih, setTerpilih] = useState<PemilikKatering | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<{
    pemilik: PemilikKatering;
    status: StatusPemilik;
    label: string;
  } | null>(null);
  const [catatan, setCatatan] = useState("");
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [tampilForm, setTampilForm] = useState(false);
  const [form, setForm] = useState(FORM_KOSONG);

  const muat = useCallback(async () => {
    const params = new URLSearchParams();
    if (cari.trim()) params.set("q", cari.trim());
    if (filterStatus) params.set("status", filterStatus);
    const query = params.toString();
    const data = await apiFetch<PemilikKatering[]>(
      `/admin/pemilik${query ? `?${query}` : ""}`,
    );
    setDaftar(data);
    setTerpilih((sebelumnya) =>
      sebelumnya
        ? (data.find((p) => p.id === sebelumnya.id) ?? sebelumnya)
        : null,
    );
  }, [cari, filterStatus]);

  useEffect(() => {
    const statusAwal = new URLSearchParams(window.location.search).get(
      "status",
    );
    if (statusAwal) setFilterStatus(statusAwal);
  }, []);

  useEffect(() => {
    let batal = false;
    muat().catch((e: Error) => {
      if (!batal) setError(e.message);
    });
    return () => {
      batal = true;
    };
  }, [muat]);

  async function jalankanAksi() {
    if (!konfirmasi) return;
    setProses(true);
    setPesan(null);
    try {
      const hasil = await apiFetch<PemilikKatering>(
        `/admin/pemilik/${konfirmasi.pemilik.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: konfirmasi.status,
            catatanVerifikasi: catatan,
          }),
        },
      );
      setPesan(
        `Akun ${hasil.namaUsaha} sekarang berstatus "${LABEL_STATUS[hasil.status]}".`,
      );
      setTerpilih(hasil);
      setKonfirmasi(null);
      setCatatan("");
      await muat();
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Aksi gagal.");
    } finally {
      setProses(false);
    }
  }

  async function tambahPemilik(e: React.FormEvent) {
    e.preventDefault();
    setProses(true);
    setPesan(null);
    try {
      const hasil = await apiFetch<PemilikKatering>("/admin/pemilik", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setPesan(
        `Akun ${hasil.namaUsaha} ditambahkan dengan status "${LABEL_STATUS[hasil.status]}".`,
      );
      setForm(FORM_KOSONG);
      setTampilForm(false);
      await muat();
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Gagal menambah akun.");
    } finally {
      setProses(false);
    }
  }

  if (error) return <PesanError pesan={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Pemilik Katering</h1>
          <p className="mt-1 text-sm text-muted">
            Akun usaha katering yang terdaftar di platform Sajiola. Setujui,
            tangguhkan, atau tolak akun dari sini.
          </p>
        </div>
        <Tombol onClick={() => setTampilForm((v) => !v)}>
          {tampilForm ? "Tutup form" : "+ Tambah pemilik"}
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

      {tampilForm ? (
        <Kartu judul="Tambah akun pemilik katering">
          <form
            onSubmit={tambahPemilik}
            className="grid gap-4 sm:grid-cols-2"
          >
            <Bidang label="Nama pemilik">
              <input
                required
                className={kelasInput}
                value={form.namaPemilik}
                onChange={(e) =>
                  setForm({ ...form, namaPemilik: e.target.value })
                }
              />
            </Bidang>
            <Bidang label="Nama usaha katering">
              <input
                required
                className={kelasInput}
                value={form.namaUsaha}
                onChange={(e) =>
                  setForm({ ...form, namaUsaha: e.target.value })
                }
              />
            </Bidang>
            <Bidang label="Email">
              <input
                required
                type="email"
                className={kelasInput}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Bidang>
            <Bidang label="Telepon / WhatsApp">
              <input
                required
                className={kelasInput}
                value={form.telepon}
                onChange={(e) =>
                  setForm({ ...form, telepon: e.target.value })
                }
              />
            </Bidang>
            <Bidang label="Kota">
              <input
                required
                className={kelasInput}
                value={form.kota}
                onChange={(e) => setForm({ ...form, kota: e.target.value })}
              />
            </Bidang>
            <Bidang label="Alamat">
              <input
                className={kelasInput}
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              />
            </Bidang>
            <div className="sm:col-span-2">
              <Bidang label="Catatan verifikasi (opsional)">
                <input
                  className={kelasInput}
                  value={form.catatanVerifikasi}
                  onChange={(e) =>
                    setForm({ ...form, catatanVerifikasi: e.target.value })
                  }
                />
              </Bidang>
            </div>
            <div>
              <Tombol type="submit" disabled={proses}>
                {proses ? "Menyimpan…" : "Simpan akun pemilik"}
              </Tombol>
            </div>
          </form>
        </Kartu>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Cari nama pemilik, usaha, email, kota…"
          aria-label="Cari pemilik katering"
          className={`${kelasInput} max-w-sm`}
          value={cari}
          onChange={(e) => setCari(e.target.value)}
        />
        <select
          aria-label="Filter status akun"
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">Semua status</option>
          {(Object.keys(LABEL_STATUS) as StatusPemilik[]).map((s) => (
            <option key={s} value={s}>
              {LABEL_STATUS[s]}
            </option>
          ))}
        </select>
      </div>

      {daftar === null ? (
        <Memuat label="Memuat daftar pemilik katering…" />
      ) : daftar.length === 0 ? (
        <Kartu>
          <p className="text-sm text-muted">
            Tidak ada akun pemilik yang cocok dengan pencarian/filter ini.
          </p>
        </Kartu>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="px-4 py-3 font-medium">Usaha katering</th>
                <th className="px-4 py-3 font-medium">Pemilik</th>
                <th className="px-4 py-3 font-medium">Kota</th>
                <th className="px-4 py-3 font-medium">Tanggal daftar</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((p) => (
                <tr
                  key={p.id}
                  className={`border-b border-line last:border-0 ${
                    terpilih?.id === p.id ? "bg-accent-soft/40" : ""
                  }`}
                >
                  <td className="px-4 py-3 font-medium">{p.namaUsaha}</td>
                  <td className="px-4 py-3">
                    {p.namaPemilik}
                    <span className="block text-xs text-muted">{p.email}</span>
                  </td>
                  <td className="px-4 py-3">{p.kota}</td>
                  <td className="px-4 py-3">{formatTanggal(p.tanggalDaftar)}</td>
                  <td className="px-4 py-3">
                    <BadgeStatus status={p.status} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      className="font-medium text-accent underline"
                      onClick={() => setTerpilih(p)}
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {terpilih ? (
        <Kartu
          judul={terpilih.namaUsaha}
          keterangan={`Pemilik: ${terpilih.namaPemilik} · terdaftar ${formatTanggal(terpilih.tanggalDaftar)}`}
        >
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Email</dt>
              <dd>{terpilih.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Telepon / WhatsApp</dt>
              <dd>{terpilih.telepon}</dd>
            </div>
            <div>
              <dt className="text-muted">Kota</dt>
              <dd>{terpilih.kota}</dd>
            </div>
            <div>
              <dt className="text-muted">Alamat</dt>
              <dd>{terpilih.alamat || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted">Status akun</dt>
              <dd>
                <BadgeStatus status={terpilih.status} />
              </dd>
            </div>
            <div>
              <dt className="text-muted">Catatan verifikasi</dt>
              <dd>{terpilih.catatanVerifikasi || "—"}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            {AKSI[terpilih.status].map((aksi) => (
              <Tombol
                key={aksi.status}
                varian={aksi.varian}
                onClick={() => {
                  setCatatan(terpilih.catatanVerifikasi);
                  setKonfirmasi({
                    pemilik: terpilih,
                    status: aksi.status,
                    label: aksi.label,
                  });
                }}
              >
                {aksi.label}
              </Tombol>
            ))}
            <Tombol varian="biasa" onClick={() => setTerpilih(null)}>
              Tutup detail
            </Tombol>
          </div>
        </Kartu>
      ) : null}

      {konfirmasi ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi perubahan status"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5">
            <h2 className="text-base font-semibold">
              {konfirmasi.label} — {konfirmasi.pemilik.namaUsaha}?
            </h2>
            <p className="mt-2 text-sm text-muted">
              Status akun berubah dari{" "}
              <strong>{LABEL_STATUS[konfirmasi.pemilik.status]}</strong>{" "}
              menjadi <strong>{LABEL_STATUS[konfirmasi.status]}</strong>.
            </p>
            <div className="mt-4">
              <Bidang label="Catatan verifikasi">
                <textarea
                  className={kelasInput}
                  rows={3}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                />
              </Bidang>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Tombol
                varian="biasa"
                disabled={proses}
                onClick={() => setKonfirmasi(null)}
              >
                Batal
              </Tombol>
              <Tombol disabled={proses} onClick={jalankanAksi}>
                {proses ? "Memproses…" : "Ya, lanjutkan"}
              </Tombol>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
