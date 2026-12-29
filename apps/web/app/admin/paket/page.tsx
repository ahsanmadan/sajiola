"use client";

import {
  Add01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  PencilEdit02Icon,
  RepeatIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog } from "@/components/animate-ui/dialog";
import { DashboardPageHeading } from "../../dashboard/components/dashboard-page-heading";
import {
  Bagian,
  Baris,
  Kartu,
  Pemisah,
  Sakelar,
  TombolPil,
} from "../../dashboard/pengaturan/components/potongan";
import {
  BidangAdmin,
  gayaIsianAdmin,
  gayaIsianAreaAdmin,
  KeadaanKosong,
  KerangkaMemuat,
  LencanaAdmin,
  PesanError,
  tombolUtamaAdmin,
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
  const [proses, setProses] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormPaket>(FORM_KOSONG);
  const [tampilForm, setTampilForm] = useState(false);
  const [hapusPaket, setHapusPaket] = useState<PaketLangganan | null>(null);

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
      toast.success(
        `Paket "${hasil.nama}" tersimpan dengan harga ${formatRupiah(hasil.harga)} ${hasil.periodeLabel}.`,
        { position: "top-center" },
      );
      setTampilForm(false);
      setEditId(null);
      await muat();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan paket.",
        { position: "top-center" },
      );
    } finally {
      setProses(false);
    }
  }

  async function ubahAktif(p: PaketLangganan, aktif: boolean) {
    setProses(true);
    try {
      const hasil = await apiFetch<PaketLangganan>(
        `/admin/paket-langganan/${p.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ aktif }),
        },
      );
      toast.success(
        `Paket "${hasil.nama}" sekarang ${hasil.aktif ? "aktif" : "nonaktif"}.`,
        { position: "top-center" },
      );
      await muat();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah paket.",
        { position: "top-center" },
      );
    } finally {
      setProses(false);
    }
  }

  async function hapus() {
    if (!hapusPaket) return;
    setProses(true);
    try {
      await apiFetch(`/admin/paket-langganan/${hapusPaket.id}`, {
        method: "DELETE",
      });
      toast.success(`Paket "${hapusPaket.nama}" terhapus.`, {
        position: "top-center",
      });
      setHapusPaket(null);
      await muat();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus paket.",
        { position: "top-center" },
      );
    } finally {
      setProses(false);
    }
  }

  if (error) return <PesanError pesan={error} />;
  if (daftar === null) {
    return <KerangkaMemuat label="Memuat paket langganan…" />;
  }

  const hargaPratinjau = Number(form.harga);

  return (
    <div className="masuk-halaman px-5 py-4 sm:px-6 sm:py-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={RepeatIcon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Paket & Harga Langganan"
        />
        <button
          className={tombolUtamaAdmin}
          onClick={mulaiTambah}
          type="button"
        >
          <HugeiconsIcon
            aria-hidden="true"
            icon={Add01Icon}
            size={14}
            strokeWidth={1.5}
          />
          Tambah paket
        </button>
      </header>

      <div className="mt-8">
        <Bagian
          judul="Paket langganan pemilik katering"
          keterangan="Atur paket beserta harganya. Perubahan tersimpan di backend dan langsung berlaku."
        >
          {daftar.length === 0 ? (
            <Kartu>
              <KeadaanKosong
                judul="Belum ada paket langganan"
                keterangan="Tambahkan paket pertama beserta harganya untuk pemilik katering."
                aksi={
                  <button
                    className={tombolUtamaAdmin}
                    onClick={mulaiTambah}
                    type="button"
                  >
                    <HugeiconsIcon
                      aria-hidden="true"
                      icon={Add01Icon}
                      size={14}
                      strokeWidth={1.5}
                    />
                    Tambah paket
                  </button>
                }
              />
            </Kartu>
          ) : (
            <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
              {daftar.map((p) => (
                <Kartu className={p.aktif ? "" : "opacity-70"} key={p.id}>
                  <div className="px-4 pt-4 pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[15px] leading-5 font-semibold text-[#101010]">
                        {p.nama}
                      </h2>
                      <LencanaAdmin hijau={p.aktif}>
                        {p.aktif ? "Aktif" : "Nonaktif"}
                      </LencanaAdmin>
                    </div>
                    <p className="mt-2">
                      <span className="text-[26px] leading-8 font-semibold tracking-[-0.025em] text-ink">
                        {formatRupiah(p.harga)}
                      </span>{" "}
                      <span className="text-[13px] leading-5 text-[#4a4a4a]">
                        {p.periodeLabel} · {p.durasiHari} hari
                      </span>
                    </p>
                    {p.deskripsi ? (
                      <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
                        {p.deskripsi}
                      </p>
                    ) : null}
                  </div>
                  {p.fitur.length > 0 ? (
                    <>
                      <Pemisah />
                      <ul className="space-y-2 px-4 py-3">
                        {p.fitur.map((f) => (
                          <li
                            className="flex items-start gap-2 text-[13px] leading-5 text-[#101010]"
                            key={f}
                          >
                            <HugeiconsIcon
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-[#35684a]"
                              color="currentColor"
                              icon={CheckmarkCircle02Icon}
                              size={16}
                              strokeWidth={1.5}
                            />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                  <Pemisah />
                  <Baris
                    ikon={(props) => (
                      <HugeiconsIcon
                        aria-hidden="true"
                        color="currentColor"
                        icon={RepeatIcon}
                        size={props.size ?? 20}
                        strokeWidth={1.5}
                      />
                    )}
                    judul="Paket aktif"
                    keterangan="Bisa dipilih pemilik katering"
                    kanan={
                      <Sakelar
                        checked={p.aktif}
                        label={`Aktifkan paket ${p.nama}`}
                        onChange={(aktif) => void ubahAktif(p, aktif)}
                      />
                    }
                  />
                  <div className="flex flex-wrap gap-2 px-4 pt-1 pb-4">
                    <TombolPil
                      disabled={proses}
                      gelap
                      onClick={() => mulaiEdit(p)}
                    >
                      <HugeiconsIcon
                        aria-hidden="true"
                        icon={PencilEdit02Icon}
                        size={14}
                        strokeWidth={1.5}
                      />
                      Ubah harga / paket
                    </TombolPil>
                    <TombolPil
                      disabled={proses}
                      garis
                      onClick={() => setHapusPaket(p)}
                    >
                      <HugeiconsIcon
                        aria-hidden="true"
                        icon={Delete02Icon}
                        size={14}
                        strokeWidth={1.5}
                      />
                      Hapus
                    </TombolPil>
                  </div>
                </Kartu>
              ))}
            </div>
          )}
        </Bagian>
      </div>

      <Dialog
        buka={tampilForm}
        judul={editId ? "Ubah paket langganan" : "Tambah paket langganan"}
        lebar
        onTutup={() => setTampilForm(false)}
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={simpan}>
          <BidangAdmin label="Nama paket">
            <input
              className={gayaIsianAdmin}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="mis. Dasar"
              required
              value={form.nama}
            />
          </BidangAdmin>
          <BidangAdmin
            bantuan={
              Number.isFinite(hargaPratinjau) && form.harga !== ""
                ? `Tampil sebagai ${formatRupiah(hargaPratinjau)} ${form.periodeLabel}`
                : "Isi angka saja, tanpa titik/koma. Contoh: 99000"
            }
            label="Harga langganan (Rp)"
          >
            <input
              className={gayaIsianAdmin}
              min={0}
              onChange={(e) => setForm({ ...form, harga: e.target.value })}
              placeholder="99000"
              required
              step={1000}
              type="number"
              value={form.harga}
            />
          </BidangAdmin>
          <BidangAdmin label="Durasi (hari)">
            <input
              className={gayaIsianAdmin}
              min={1}
              onChange={(e) =>
                setForm({ ...form, durasiHari: e.target.value })
              }
              required
              type="number"
              value={form.durasiHari}
            />
          </BidangAdmin>
          <BidangAdmin label="Label periode">
            <input
              className={gayaIsianAdmin}
              onChange={(e) =>
                setForm({ ...form, periodeLabel: e.target.value })
              }
              placeholder="per bulan"
              value={form.periodeLabel}
            />
          </BidangAdmin>
          <div className="sm:col-span-2">
            <BidangAdmin label="Deskripsi">
              <textarea
                className={gayaIsianAreaAdmin}
                onChange={(e) =>
                  setForm({ ...form, deskripsi: e.target.value })
                }
                rows={2}
                value={form.deskripsi}
              />
            </BidangAdmin>
          </div>
          <div className="sm:col-span-2">
            <BidangAdmin bantuan="Satu fitur per baris." label="Fitur paket">
              <textarea
                className={gayaIsianAreaAdmin}
                onChange={(e) => setForm({ ...form, fitur: e.target.value })}
                placeholder={"Dashboard usaha\nKatalog menu dan porsi"}
                rows={4}
                value={form.fitur}
              />
            </BidangAdmin>
          </div>
          <BidangAdmin label="Urutan tampil">
            <input
              className={gayaIsianAdmin}
              min={0}
              onChange={(e) => setForm({ ...form, urutan: e.target.value })}
              type="number"
              value={form.urutan}
            />
          </BidangAdmin>
          <div className="flex items-center justify-between gap-4 self-end pb-1">
            <span className="text-[13px] leading-5 text-[#101010]">
              Paket aktif
              <span className="block text-[12px] leading-[18px] text-[#4a4a4a]">
                Bisa dipilih pemilik katering
              </span>
            </span>
            <Sakelar
              checked={form.aktif}
              label="Paket aktif"
              onChange={(aktif) => setForm({ ...form, aktif })}
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <TombolPil
              disabled={proses}
              garis
              onClick={() => setTampilForm(false)}
            >
              Batal
            </TombolPil>
            <TombolPil disabled={proses} gelap type="submit">
              {proses ? "Menyimpan…" : "Simpan paket"}
            </TombolPil>
          </div>
        </form>
      </Dialog>

      <Dialog
        buka={hapusPaket !== null}
        judul={
          hapusPaket ? `Hapus paket "${hapusPaket.nama}"?` : "Hapus paket"
        }
        onTutup={() => setHapusPaket(null)}
        footer={
          <>
            <TombolPil
              disabled={proses}
              garis
              onClick={() => setHapusPaket(null)}
            >
              Batal
            </TombolPil>
            <TombolPil disabled={proses} gelap onClick={hapus}>
              {proses ? "Menghapus…" : "Ya, hapus"}
            </TombolPil>
          </>
        }
      >
        <p className="text-[13px] leading-5 text-[#4a4a4a]">
          Tindakan ini permanen. Paket yang terhapus tidak bisa dipilih lagi
          oleh pemilik katering.
        </p>
      </Dialog>
    </div>
  );
}
