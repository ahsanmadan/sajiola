"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bidang,
  Kartu,
  Memuat,
  PesanError,
  Tombol,
  kelasInput,
} from "../components";
import { apiFetch, formatRupiah, type PaketLangganan } from "../lib";

interface FormPaket {
  nama: string;
  harga: string;
  durasiHari: string;
  periodeLabel: string;
  deskripsi: string;
  fitur: string;
  aktif: boolean;
  urutan: string;
}

const FORM_KOSONG: FormPaket = {
  nama: "",
  harga: "",
  durasiHari: "30",
  periodeLabel: "per bulan",
  deskripsi: "",
  fitur: "",
  aktif: true,
  urutan: "99",
};

function keForm(p: PaketLangganan): FormPaket {
  return {
    nama: p.nama,
    harga: String(p.harga),
    durasiHari: String(p.durasiHari),
    periodeLabel: p.periodeLabel,
    deskripsi: p.deskripsi,
    fitur: p.fitur.join("\n"),
    aktif: p.aktif,
    urutan: String(p.urutan),
  };
}

export default function AdminPaketPage() {
  const [daftar, setDaftar] = useState<PaketLangganan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [proses, setProses] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormPaket>(FORM_KOSONG);
  const [tampilForm, setTampilForm] = useState(false);

  const muat = useCallback(async () => {
    setDaftar(await apiFetch<PaketLangganan[]>("/admin/paket-langganan"));
  }, []);

  useEffect(() => {
    muat().catch((e: Error) => setError(e.message));
  }, [muat]);

  function mulaiTambah() {
    setEditId(null);
    setForm(FORM_KOSONG);
    setTampilForm(true);
  }

  function mulaiEdit(p: PaketLangganan) {
    setEditId(p.id);
    setForm(keForm(p));
    setTampilForm(true);
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setProses(true);
    setPesan(null);
    const body = {
      nama: form.nama,
      harga: Number(form.harga),
      durasiHari: Number(form.durasiHari),
      periodeLabel: form.periodeLabel,
      deskripsi: form.deskripsi,
      fitur: form.fitur.split("\n").map((f) => f.trim()).filter(Boolean),
      aktif: form.aktif,
      urutan: Number(form.urutan),
    };
    try {
      const hasil = editId
        ? await apiFetch<PaketLangganan>(`/admin/paket-langganan/${editId}`, {
            method: "PATCH",
            body: JSON.stringify(body),
          })
        : await apiFetch<PaketLangganan>("/admin/paket-langganan", {
            method: "POST",
            body: JSON.stringify(body),
          });
      setPesan(
        `Paket "${hasil.nama}" tersimpan dengan harga ${formatRupiah(hasil.harga)} ${hasil.periodeLabel}.`,
      );
      setTampilForm(false);
      setEditId(null);
      await muat();
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Gagal menyimpan paket.");
    } finally {
      setProses(false);
    }
  }

  async function ubahAktif(p: PaketLangganan) {
    setProses(true);
    setPesan(null);
    try {
      const hasil = await apiFetch<PaketLangganan>(
        `/admin/paket-langganan/${p.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ aktif: !p.aktif }),
        },
      );
      setPesan(
        `Paket "${hasil.nama}" sekarang ${hasil.aktif ? "aktif" : "nonaktif"}.`,
      );
      await muat();
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Gagal mengubah paket.");
    } finally {
      setProses(false);
    }
  }

  async function hapus(p: PaketLangganan) {
    if (!window.confirm(`Hapus paket "${p.nama}"? Tindakan ini permanen.`)) {
      return;
    }
    setProses(true);
    setPesan(null);
    try {
      await apiFetch(`/admin/paket-langganan/${p.id}`, { method: "DELETE" });
      setPesan(`Paket "${p.nama}" terhapus.`);
      await muat();
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Gagal menghapus paket.");
    } finally {
      setProses(false);
    }
  }

  if (error) return <PesanError pesan={error} />;

  const hargaPratinjau = Number(form.harga);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Paket &amp; Harga Langganan</h1>
          <p className="mt-1 text-sm text-muted">
            Atur paket langganan untuk pemilik katering beserta harganya.
            Perubahan tersimpan di backend dan langsung berlaku.
          </p>
        </div>
        <Tombol onClick={mulaiTambah}>+ Tambah paket</Tombol>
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
        <Kartu
          judul={editId ? "Ubah paket langganan" : "Tambah paket langganan"}
        >
          <form onSubmit={simpan} className="grid gap-4 sm:grid-cols-2">
            <Bidang label="Nama paket">
              <input
                required
                className={kelasInput}
                placeholder="mis. Dasar"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
              />
            </Bidang>
            <Bidang
              label="Harga langganan (Rp)"
              bantuan={
                Number.isFinite(hargaPratinjau) && form.harga !== ""
                  ? `Tampil sebagai ${formatRupiah(hargaPratinjau)} ${form.periodeLabel}`
                  : "Isi angka saja, tanpa titik/koma. Contoh: 99000"
              }
            >
              <input
                required
                type="number"
                min={0}
                step={1000}
                className={kelasInput}
                placeholder="99000"
                value={form.harga}
                onChange={(e) => setForm({ ...form, harga: e.target.value })}
              />
            </Bidang>
            <Bidang label="Durasi (hari)">
              <input
                required
                type="number"
                min={1}
                className={kelasInput}
                value={form.durasiHari}
                onChange={(e) =>
                  setForm({ ...form, durasiHari: e.target.value })
                }
              />
            </Bidang>
            <Bidang label="Label periode">
              <input
                className={kelasInput}
                placeholder="per bulan"
                value={form.periodeLabel}
                onChange={(e) =>
                  setForm({ ...form, periodeLabel: e.target.value })
                }
              />
            </Bidang>
            <div className="sm:col-span-2">
              <Bidang label="Deskripsi">
                <textarea
                  className={kelasInput}
                  rows={2}
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm({ ...form, deskripsi: e.target.value })
                  }
                />
              </Bidang>
            </div>
            <div className="sm:col-span-2">
              <Bidang
                label="Fitur paket"
                bantuan="Satu fitur per baris."
              >
                <textarea
                  className={kelasInput}
                  rows={4}
                  placeholder={"Dashboard usaha\nKatalog menu dan porsi"}
                  value={form.fitur}
                  onChange={(e) =>
                    setForm({ ...form, fitur: e.target.value })
                  }
                />
              </Bidang>
            </div>
            <Bidang label="Urutan tampil">
              <input
                type="number"
                min={0}
                className={kelasInput}
                value={form.urutan}
                onChange={(e) => setForm({ ...form, urutan: e.target.value })}
              />
            </Bidang>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input
                type="checkbox"
                checked={form.aktif}
                onChange={(e) =>
                  setForm({ ...form, aktif: e.target.checked })
                }
              />
              Paket aktif (bisa dipilih pemilik katering)
            </label>
            <div className="flex gap-2 sm:col-span-2">
              <Tombol type="submit" disabled={proses}>
                {proses ? "Menyimpan…" : "Simpan paket"}
              </Tombol>
              <Tombol
                varian="biasa"
                disabled={proses}
                onClick={() => setTampilForm(false)}
              >
                Batal
              </Tombol>
            </div>
          </form>
        </Kartu>
      ) : null}

      {daftar === null ? (
        <Memuat label="Memuat paket langganan…" />
      ) : daftar.length === 0 ? (
        <Kartu>
          <p className="text-sm text-muted">
            Belum ada paket langganan. Klik “+ Tambah paket” untuk membuat
            paket pertama beserta harganya.
          </p>
        </Kartu>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {daftar.map((p) => (
            <article
              key={p.id}
              className={`rounded-2xl border border-line bg-white p-5 ${
                p.aktif ? "" : "opacity-60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-semibold">{p.nama}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    p.aktif
                      ? "bg-accent-soft text-accent-strong"
                      : "bg-[#eeeeee] text-muted"
                  }`}
                >
                  {p.aktif ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <p className="mt-2">
                <span className="text-2xl font-semibold">
                  {formatRupiah(p.harga)}
                </span>{" "}
                <span className="text-sm text-muted">
                  {p.periodeLabel} · {p.durasiHari} hari
                </span>
              </p>
              {p.deskripsi ? (
                <p className="mt-2 text-sm text-muted">{p.deskripsi}</p>
              ) : null}
              {p.fitur.length > 0 ? (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                  {p.fitur.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <Tombol varian="biasa" disabled={proses} onClick={() => mulaiEdit(p)}>
                  Ubah harga / paket
                </Tombol>
                <Tombol varian="biasa" disabled={proses} onClick={() => ubahAktif(p)}>
                  {p.aktif ? "Nonaktifkan" : "Aktifkan"}
                </Tombol>
                <Tombol varian="bahaya" disabled={proses} onClick={() => hapus(p)}>
                  Hapus
                </Tombol>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
