"use client";

import { Add01Icon, Store01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog } from "@/components/animate-ui/dialog";
import { DashboardPageHeading } from "../../dashboard/components/dashboard-page-heading";
import {
  Pemisah,
  TombolPil,
} from "../../dashboard/pengaturan/components/potongan";
import {
  BadgeStatus,
  BidangAdmin,
  gayaIsianAdmin,
  gayaIsianAreaAdmin,
  InisialUsaha,
  KeadaanKosong,
  PencarianPil,
  PesanError,
  TabTampilan,
  tombolUtamaAdmin,
} from "../components";
import {
  apiFetch,
  formatTanggal,
  LABEL_STATUS,
  type PemilikKatering,
  type StatusPemilik,
} from "../lib";

type FilterStatus = "semua" | StatusPemilik;

const TAB_STATUS: { nilai: FilterStatus; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "menunggu", label: "Menunggu verifikasi" },
  { nilai: "aktif", label: "Aktif" },
  { nilai: "ditangguhkan", label: "Ditangguhkan" },
  { nilai: "ditolak", label: "Ditolak" },
];

const AKSI: Record<
  StatusPemilik,
  { label: string; status: StatusPemilik; gelap?: boolean }[]
> = {
  menunggu: [
    { label: "Setujui & aktifkan", status: "aktif", gelap: true },
    { label: "Tolak", status: "ditolak" },
  ],
  aktif: [{ label: "Tangguhkan", status: "ditangguhkan" }],
  ditangguhkan: [
    { label: "Aktifkan lagi", status: "aktif", gelap: true },
    { label: "Tolak", status: "ditolak" },
  ],
  ditolak: [{ label: "Tinjau ulang", status: "menunggu" }],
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
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("semua");
  const [terpilih, setTerpilih] = useState<PemilikKatering | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<{
    pemilik: PemilikKatering;
    status: StatusPemilik;
    label: string;
  } | null>(null);
  const [catatan, setCatatan] = useState("");
  const [proses, setProses] = useState(false);
  const [tampilForm, setTampilForm] = useState(false);
  const [form, setForm] = useState(FORM_KOSONG);

  const muat = useCallback(async () => {
    const params = new URLSearchParams();
    if (cari.trim()) params.set("q", cari.trim());
    if (filterStatus !== "semua") params.set("status", filterStatus);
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
    if (
      statusAwal &&
      TAB_STATUS.some((tab) => tab.nilai === statusAwal)
    ) {
      setFilterStatus(statusAwal as FilterStatus);
    }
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
      toast.success(
        `Akun ${hasil.namaUsaha} sekarang berstatus "${LABEL_STATUS[hasil.status]}".`,
        { position: "top-center" },
      );
      setTerpilih(hasil);
      setKonfirmasi(null);
      setCatatan("");
      await muat();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Aksi gagal.", {
        position: "top-center",
      });
    } finally {
      setProses(false);
    }
  }

  async function tambahPemilik(e: React.FormEvent) {
    e.preventDefault();
    setProses(true);
    try {
      const hasil = await apiFetch<PemilikKatering>("/admin/pemilik", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success(
        `Akun ${hasil.namaUsaha} ditambahkan dengan status "${LABEL_STATUS[hasil.status]}".`,
        { position: "top-center" },
      );
      setForm(FORM_KOSONG);
      setTampilForm(false);
      await muat();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menambah akun.",
        { position: "top-center" },
      );
    } finally {
      setProses(false);
    }
  }

  if (error) return <PesanError pesan={error} />;

  return (
    <div className="masuk-halaman px-5 py-4 sm:px-6 sm:py-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Store01Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Pemilik Katering"
        />
        <button
          className={tombolUtamaAdmin}
          onClick={() => setTampilForm(true)}
          type="button"
        >
          <HugeiconsIcon
            aria-hidden="true"
            icon={Add01Icon}
            size={14}
            strokeWidth={1.5}
          />
          Tambah pemilik
        </button>
      </header>

      <section aria-label="Daftar pemilik katering" className="mt-5">
        <TabTampilan
          aktif={filterStatus}
          label="Filter status akun pemilik"
          onPilih={setFilterStatus}
          pilihan={TAB_STATUS}
        />

        <div className="border-b border-line py-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <PencarianPil
              id="cari-pemilik"
              label="Cari pemilik katering"
              nilai={cari}
              onChange={setCari}
              placeholder="Cari nama pemilik, usaha, email, atau kota"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table
            aria-busy={daftar === null}
            className="w-full min-w-[820px] border-separate border-spacing-0 text-left text-[13px]"
          >
            <caption className="sr-only">
              Daftar akun pemilik katering di platform Sajiola
            </caption>
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                <th className="rounded-l-lg px-3 py-2.5 font-medium" scope="col">
                  Usaha katering
                </th>
                <th className="px-3 py-2.5 font-medium" scope="col">
                  Pemilik
                </th>
                <th className="px-3 py-2.5 font-medium" scope="col">
                  Kota
                </th>
                <th className="px-3 py-2.5 font-medium" scope="col">
                  Tanggal daftar
                </th>
                <th className="rounded-r-lg px-3 py-2.5 font-medium" scope="col">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {daftar === null ? (
                <tr>
                  <td
                    className="h-36 border-b border-line text-center text-sm text-muted"
                    colSpan={5}
                    role="status"
                  >
                    Memuat pemilik katering…
                  </td>
                </tr>
              ) : daftar.length === 0 ? (
                <tr>
                  <td className="border-b border-line" colSpan={5}>
                    <KeadaanKosong
                      judul={
                        cari.trim() || filterStatus !== "semua"
                          ? "Tidak ada pemilik yang cocok"
                          : "Belum ada pemilik katering"
                      }
                      keterangan={
                        cari.trim() || filterStatus !== "semua"
                          ? "Ubah pencarian atau filter status."
                          : "Akun pemilik katering yang terdaftar akan muncul di daftar ini."
                      }
                    />
                  </td>
                </tr>
              ) : (
                daftar.map((p) => (
                  <tr
                    className={`cursor-pointer transition-colors hover:bg-[#fafbfa] motion-reduce:transition-none ${
                      terpilih?.id === p.id ? "bg-[#f7f8f7]" : ""
                    }`}
                    key={p.id}
                    onClick={() => setTerpilih(p)}
                  >
                    <td className="border-b border-line px-3 py-3">
                      <span className="flex items-center gap-3">
                        <InisialUsaha nama={p.namaUsaha} />
                        <button
                          className="text-left font-medium text-ink hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTerpilih(p);
                          }}
                          type="button"
                        >
                          {p.namaUsaha}
                        </button>
                      </span>
                    </td>
                    <td className="border-b border-line px-3 py-3 text-ink">
                      {p.namaPemilik}
                      <span className="block max-w-64 truncate text-xs text-muted">
                        {p.email}
                      </span>
                    </td>
                    <td className="border-b border-line px-3 py-3 text-ink">
                      {p.kota}
                    </td>
                    <td className="whitespace-nowrap border-b border-line px-3 py-3 text-ink">
                      {formatTanggal(p.tanggalDaftar)}
                    </td>
                    <td className="border-b border-line px-3 py-3">
                      <BadgeStatus status={p.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog
        buka={tampilForm}
        judul="Tambah akun pemilik katering"
        lebar
        onTutup={() => setTampilForm(false)}
      >
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={tambahPemilik}
        >
          <BidangAdmin label="Nama pemilik">
            <input
              className={gayaIsianAdmin}
              onChange={(e) =>
                setForm({ ...form, namaPemilik: e.target.value })
              }
              required
              value={form.namaPemilik}
            />
          </BidangAdmin>
          <BidangAdmin label="Nama usaha katering">
            <input
              className={gayaIsianAdmin}
              onChange={(e) =>
                setForm({ ...form, namaUsaha: e.target.value })
              }
              required
              value={form.namaUsaha}
            />
          </BidangAdmin>
          <BidangAdmin label="Email">
            <input
              className={gayaIsianAdmin}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              type="email"
              value={form.email}
            />
          </BidangAdmin>
          <BidangAdmin label="Telepon / WhatsApp">
            <input
              className={gayaIsianAdmin}
              onChange={(e) =>
                setForm({ ...form, telepon: e.target.value })
              }
              required
              value={form.telepon}
            />
          </BidangAdmin>
          <BidangAdmin label="Kota">
            <input
              className={gayaIsianAdmin}
              onChange={(e) => setForm({ ...form, kota: e.target.value })}
              required
              value={form.kota}
            />
          </BidangAdmin>
          <BidangAdmin label="Alamat">
            <input
              className={gayaIsianAdmin}
              onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              value={form.alamat}
            />
          </BidangAdmin>
          <div className="sm:col-span-2">
            <BidangAdmin label="Catatan verifikasi (opsional)">
              <input
                className={gayaIsianAdmin}
                onChange={(e) =>
                  setForm({ ...form, catatanVerifikasi: e.target.value })
                }
                value={form.catatanVerifikasi}
              />
            </BidangAdmin>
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
              {proses ? "Menyimpan…" : "Simpan akun pemilik"}
            </TombolPil>
          </div>
        </form>
      </Dialog>

      <Dialog
        buka={terpilih !== null && konfirmasi === null}
        judul={terpilih?.namaUsaha ?? "Detail pemilik katering"}
        onTutup={() => setTerpilih(null)}
        footer={
          terpilih ? (
            <>
              {AKSI[terpilih.status].map((aksi) => (
                <TombolPil
                  gelap={aksi.gelap}
                  garis={!aksi.gelap}
                  key={aksi.status}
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
                </TombolPil>
              ))}
            </>
          ) : null
        }
      >
        {terpilih ? (
          <div>
            <div className="flex items-center gap-3">
              <InisialUsaha nama={terpilih.namaUsaha} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] leading-5 font-semibold text-[#101010]">
                  {terpilih.namaPemilik}
                </p>
                <p className="truncate text-[13px] leading-5 text-[#4a4a4a]">
                  Terdaftar {formatTanggal(terpilih.tanggalDaftar)}
                </p>
              </div>
              <BadgeStatus status={terpilih.status} />
            </div>
            <div className="mt-4">
              <Pemisah />
            </div>
            <dl className="mt-4 grid gap-x-6 gap-y-4 text-[13px] leading-5 sm:grid-cols-2">
              <div>
                <dt className="text-[#4a4a4a]">Email</dt>
                <dd className="mt-0.5 font-medium break-all text-[#101010]">
                  {terpilih.email}
                </dd>
              </div>
              <div>
                <dt className="text-[#4a4a4a]">Telepon / WhatsApp</dt>
                <dd className="mt-0.5 font-medium text-[#101010]">
                  {terpilih.telepon}
                </dd>
              </div>
              <div>
                <dt className="text-[#4a4a4a]">Kota</dt>
                <dd className="mt-0.5 font-medium text-[#101010]">
                  {terpilih.kota}
                </dd>
              </div>
              <div>
                <dt className="text-[#4a4a4a]">Alamat</dt>
                <dd className="mt-0.5 font-medium text-[#101010]">
                  {terpilih.alamat || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#4a4a4a]">Catatan verifikasi</dt>
                <dd className="mt-0.5 text-[#101010]">
                  {terpilih.catatanVerifikasi || "—"}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        buka={konfirmasi !== null}
        judul={
          konfirmasi
            ? `${konfirmasi.label} — ${konfirmasi.pemilik.namaUsaha}?`
            : "Konfirmasi perubahan status"
        }
        onTutup={() => setKonfirmasi(null)}
        footer={
          <>
            <TombolPil
              disabled={proses}
              garis
              onClick={() => setKonfirmasi(null)}
            >
              Batal
            </TombolPil>
            <TombolPil disabled={proses} gelap onClick={jalankanAksi}>
              {proses ? "Memproses…" : "Ya, lanjutkan"}
            </TombolPil>
          </>
        }
      >
        {konfirmasi ? (
          <div>
            <p className="text-[13px] leading-5 text-[#4a4a4a]">
              Status akun berubah dari{" "}
              <strong className="text-[#101010]">
                {LABEL_STATUS[konfirmasi.pemilik.status]}
              </strong>{" "}
              menjadi{" "}
              <strong className="text-[#101010]">
                {LABEL_STATUS[konfirmasi.status]}
              </strong>
              .
            </p>
            <div className="mt-4">
              <BidangAdmin label="Catatan verifikasi">
                <textarea
                  className={gayaIsianAreaAdmin}
                  onChange={(e) => setCatatan(e.target.value)}
                  rows={3}
                  value={catatan}
                />
              </BidangAdmin>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
