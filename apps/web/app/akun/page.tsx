"use client";

import {
  ArrowSquareOut,
  CheckCircle,
  MapPin,
  PencilSimple,
  Plus,
  Trash,
  User,
  X,
} from "@phosphor-icons/react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  alamatAwal,
  KUNCI_AKUN,
  langgananAwal,
  profilAwal,
  riwayatAwal,
  tautanGoogleMaps,
  type AlamatPelanggan,
  type DataAkunTersimpan,
  type LanggananAktif,
  type ProfilPelanggan,
} from "./components/data-akun";
import {
  DialogAlamat,
  DialogHapusAlamat,
  type DataFormAlamat,
} from "./components/dialog-alamat";
import { KartuLangganan } from "./components/kartu-langganan";
import { TimelinePesanan } from "./components/timeline-pesanan";

type TabAkun = "semua" | "profil" | "alamat" | "pesanan";

const daftarTab: { id: TabAkun; label: string }[] = [
  { id: "semua", label: "Ringkasan" },
  { id: "profil", label: "Profil & Pantangan" },
  { id: "alamat", label: "Buku Alamat" },
  { id: "pesanan", label: "Pesanan & Langganan" },
];

const gayaInput =
  "mt-1.5 h-10 w-full rounded-xl border border-[#d8ded8] bg-white px-3 text-[13px] text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#015f1d] focus-visible:outline-none";

export default function HalamanAkunPelanggan() {
  const [tabAktif, setTabAktif] = useState<TabAkun>("semua");
  const [profil, setProfil] = useState<ProfilPelanggan>(profilAwal);
  const [daftarAlamat, setDaftarAlamat] =
    useState<AlamatPelanggan[]>(alamatAwal);
  const [langganan, setLangganan] = useState<LanggananAktif>(langgananAwal);
  const [sudahMuat, setSudahMuat] = useState(false);

  const [pantanganBaru, setPantanganBaru] = useState("");
  const [dialogAlamatBuka, setDialogAlamatBuka] = useState(false);
  const [alamatEdit, setAlamatEdit] = useState<AlamatPelanggan | null>(null);
  const [alamatHapus, setAlamatHapus] = useState<AlamatPelanggan | null>(null);
  const [notifikasi, setNotifikasi] = useState("");

  useEffect(() => {
    try {
      const tersimpan = window.localStorage.getItem(KUNCI_AKUN);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan) as Partial<DataAkunTersimpan>;
        if (parsed.profil) setProfil(parsed.profil);
        if (Array.isArray(parsed.alamat)) setDaftarAlamat(parsed.alamat);
        if (parsed.langganan) setLangganan(parsed.langganan);
      }
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia.
    } finally {
      setSudahMuat(true);
    }
  }, []);

  useEffect(() => {
    if (!sudahMuat) return;
    try {
      const data: DataAkunTersimpan = {
        profil,
        alamat: daftarAlamat,
        langganan,
      };
      window.localStorage.setItem(KUNCI_AKUN, JSON.stringify(data));
    } catch {
      // Abaikan kegagalan tulis ke localStorage.
    }
  }, [daftarAlamat, langganan, profil, sudahMuat]);

  useEffect(() => {
    if (!notifikasi) return;
    const timer = window.setTimeout(() => setNotifikasi(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notifikasi]);

  function simpanProfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotifikasi("Profil pelanggan berhasil diperbarui.");
  }

  function tambahPantangan() {
    const nilai = pantanganBaru.trim();
    if (!nilai) return;
    if (
      profil.pantangan.some(
        (item) => item.toLowerCase() === nilai.toLowerCase(),
      )
    ) {
      setPantanganBaru("");
      return;
    }
    setProfil((sebelumnya) => ({
      ...sebelumnya,
      pantangan: [...sebelumnya.pantangan, nilai],
    }));
    setPantanganBaru("");
  }

  function hapusPantangan(item: string) {
    setProfil((sebelumnya) => ({
      ...sebelumnya,
      pantangan: sebelumnya.pantangan.filter((p) => p !== item),
    }));
  }

  function simpanAlamat(data: DataFormAlamat) {
    if (alamatEdit) {
      setDaftarAlamat((sebelumnya) =>
        sebelumnya.map((item) => {
          if (item.id === alamatEdit.id) return { ...item, ...data };
          return data.utama ? { ...item, utama: false } : item;
        }),
      );
      setNotifikasi(`Alamat "${data.label}" diperbarui.`);
    } else {
      const baru: AlamatPelanggan = {
        ...data,
        id: `alm-${Date.now()}`,
        utama: daftarAlamat.length === 0 ? true : data.utama,
      };
      setDaftarAlamat((sebelumnya) => [
        baru,
        ...sebelumnya.map((item) =>
          baru.utama ? { ...item, utama: false } : item,
        ),
      ]);
      setNotifikasi(`Alamat "${data.label}" ditambahkan.`);
    }

    setDialogAlamatBuka(false);
    setAlamatEdit(null);
  }

  function jadikanUtama(id: string) {
    setDaftarAlamat((sebelumnya) =>
      sebelumnya.map((item) => ({ ...item, utama: item.id === id })),
    );
    setNotifikasi("Alamat pengantaran utama diperbarui.");
  }

  function hapusAlamat(id: string) {
    setDaftarAlamat((sebelumnya) => {
      const sisa = sebelumnya.filter((item) => item.id !== id);
      if (sisa.length > 0 && !sisa.some((item) => item.utama)) {
        sisa[0] = { ...sisa[0], utama: true };
      }
      return sisa;
    });
    setAlamatHapus(null);
    setNotifikasi("Alamat dihapus.");
  }

  function toggleStatusLangganan() {
    setLangganan((sebelumnya) => {
      const statusBaru =
        sebelumnya.status === "Aktif" ? "Dijeda" : "Aktif";
      setNotifikasi(
        statusBaru === "Dijeda"
          ? "Langganan dijeda sementara."
          : "Langganan dilanjutkan kembali.",
      );
      return { ...sebelumnya, status: statusBaru };
    });
  }

  function toggleLewatiTanggal(jadwalId: string) {
    setLangganan((sebelumnya) => ({
      ...sebelumnya,
      jadwalMendatang: sebelumnya.jadwalMendatang.map((item) =>
        item.id === jadwalId ? { ...item, dilewati: !item.dilewati } : item,
      ),
    }));
  }

  const tampilProfil = tabAktif === "semua" || tabAktif === "profil";
  const tampilAlamat = tabAktif === "semua" || tabAktif === "alamat";
  const tampilPesanan = tabAktif === "semua" || tabAktif === "pesanan";

  return (
    <div className="min-h-dvh bg-[#fafbfa] text-[#17231b]">
      <header className="sticky top-0 z-20 border-b border-[#e5e9e5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[4.5rem] w-[calc(100%-2rem)] max-w-[1120px] items-center justify-between gap-4 sm:w-[calc(100%-3rem)]">
          <div className="flex items-center gap-6">
            <Link
              aria-label="Sajiola, ke katalog"
              className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#015f1d]"
              href="/toko"
            >
              <Image
                alt="Sajiola"
                className="block h-auto w-[7.5rem] sm:w-[8.25rem]"
                height={105}
                src="/assets/sajiola-wordmark-hijau-tua.png"
                width={268}
              />
            </Link>
            <nav
              aria-label="Navigasi akun pelanggan"
              className="hidden items-center gap-5 text-[14px] font-medium text-[#5d685f] sm:flex"
            >
              <Link
                className="no-underline transition-colors hover:text-[#015f1d]"
                href="/toko"
              >
                Katalog
              </Link>
              <span className="text-[#015f1d]">Akun Saya</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              className="rounded-full border border-[#d8ded8] bg-white px-4 py-2 text-[13px] font-medium text-[#101010] no-underline hover:bg-[#f2f4f2]"
              href="/toko"
            >
              Lihat katalog
            </Link>
            <Link
              className="rounded-full bg-[#101010] px-4 py-2 text-[13px] font-semibold text-white no-underline hover:bg-[#2a2a2a]"
              href="/masuk"
            >
              Ganti akun
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-[calc(100%-2rem)] max-w-[1120px] py-8 sm:w-[calc(100%-3rem)] sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#dce9de] text-[#015f1d]">
              <User aria-hidden="true" size={24} weight="fill" />
            </span>
            <div>
              <h1 className="text-[22px] leading-7 font-semibold tracking-[-0.02em] text-[#101010] sm:text-[26px]">
                Halo, {profil.nama}
              </h1>
              <p className="text-[13px] text-[#5d685f]">
                Kelola profil, buku alamat Google Maps, langganan, dan riwayat
                pesanan Anda.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-4 rounded-2xl border border-[#d8e6dc] bg-[#f1f7f2] px-4 py-2.5 text-[12px] leading-5 text-[#234d35]">
          Prototype frontend: seluruh perubahan profil, pantangan, alamat, dan
          jadwal disimpan sementara di browser (localStorage).
        </p>

        <div
          aria-label="Menu bagian akun"
          className="mt-6 flex flex-wrap gap-2"
          role="tablist"
        >
          {daftarTab.map((tab) => {
            const aktif = tabAktif === tab.id;
            return (
              <button
                aria-selected={aktif}
                className={`relative inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d] ${
                  aktif
                    ? "text-white"
                    : "bg-white text-[#465249] ring-1 ring-[#e5e9e5] hover:bg-[#f2f4f2] hover:text-[#101010]"
                }`}
                key={tab.id}
                onClick={() => setTabAktif(tab.id)}
                role="tab"
                type="button"
              >
                {aktif ? (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#015f1d]"
                    layoutId="tab-akun-pelanggan"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                ) : null}
                <span className="relative z-[1]">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 space-y-6">
          {tampilProfil ? (
            <section className="rounded-[20px] border border-[#e5e9e5] bg-white p-5 sm:p-6">
              <h2 className="text-[16px] font-semibold text-[#101010]">
                Profil &amp; Catatan Pantangan
              </h2>
              <p className="mt-0.5 text-[13px] text-[#5d685f]">
                Catatan alergi atau pantangan akan membantu dapur menyiapkan
                pesanan Anda.
              </p>

              <form className="mt-5 space-y-4" onSubmit={simpanProfil}>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      className="block text-[13px] font-medium text-[#101010]"
                      htmlFor="profil-nama"
                    >
                      Nama lengkap
                    </label>
                    <input
                      className={gayaInput}
                      id="profil-nama"
                      onChange={(e) =>
                        setProfil((p) => ({ ...p, nama: e.target.value }))
                      }
                      type="text"
                      value={profil.nama}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-[13px] font-medium text-[#101010]"
                      htmlFor="profil-email"
                    >
                      Email
                    </label>
                    <input
                      className={gayaInput}
                      id="profil-email"
                      onChange={(e) =>
                        setProfil((p) => ({ ...p, email: e.target.value }))
                      }
                      type="email"
                      value={profil.email}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-[13px] font-medium text-[#101010]"
                      htmlFor="profil-hp"
                    >
                      Nomor HP / WhatsApp
                    </label>
                    <input
                      className={gayaInput}
                      id="profil-hp"
                      onChange={(e) =>
                        setProfil((p) => ({ ...p, noHp: e.target.value }))
                      }
                      type="text"
                      value={profil.noHp}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-[13px] font-medium text-[#101010]"
                    htmlFor="tambah-pantangan"
                  >
                    Alergi / pantangan makan
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profil.pantangan.map((item) => (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f4f2] px-3 py-1 text-[12px] font-medium text-[#101010]"
                        key={item}
                      >
                        {item}
                        <button
                          aria-label={`Hapus pantangan ${item}`}
                          className="rounded-full text-[#5d685f] hover:text-[#101010]"
                          onClick={() => hapusPantangan(item)}
                          type="button"
                        >
                          <X aria-hidden="true" size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-2.5 flex max-w-[420px] gap-2">
                    <input
                      className="h-9 flex-1 rounded-full border border-[#d8ded8] bg-white px-3.5 text-[13px] text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#015f1d] focus-visible:outline-none"
                      id="tambah-pantangan"
                      onChange={(e) => setPantanganBaru(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          tambahPantangan();
                        }
                      }}
                      placeholder="Tambah catatan, mis. Alergi Seafood"
                      type="text"
                      value={pantanganBaru}
                    />
                    <button
                      className="h-9 rounded-full border border-[#d8ded8] bg-white px-4 text-[13px] font-medium text-[#101010] hover:bg-[#f2f4f2]"
                      onClick={tambahPantangan}
                      type="button"
                    >
                      Tambah
                    </button>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    className="h-9 rounded-full bg-[#015f1d] px-5 text-[13px] font-semibold text-white hover:bg-[#014d18]"
                    type="submit"
                  >
                    Simpan profil
                  </button>
                </div>
              </form>
            </section>
          ) : null}

          {tampilAlamat ? (
            <section className="rounded-[20px] border border-[#e5e9e5] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#101010]">
                    Buku Alamat (Google Maps)
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#5d685f]">
                    Simpan alamat pengantaran beserta titik koordinat agar
                    pengiriman lebih akurat.
                  </p>
                </div>
                <button
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#101010] px-4 text-[13px] font-semibold text-white hover:bg-[#2a2a2a]"
                  onClick={() => {
                    setAlamatEdit(null);
                    setDialogAlamatBuka(true);
                  }}
                  type="button"
                >
                  <Plus aria-hidden="true" size={14} weight="bold" />
                  Tambah alamat
                </button>
              </div>

              {daftarAlamat.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-[#d8ded8] px-4 py-8 text-center">
                  <p className="text-[14px] font-medium text-[#101010]">
                    Belum ada alamat tersimpan
                  </p>
                  <p className="mt-1 text-[13px] text-[#5d685f]">
                    Tambahkan alamat rumah, kantor, atau lokasi acara Anda.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {daftarAlamat.map((alamat) => (
                    <article
                      className={`flex flex-col rounded-2xl border p-4 ${
                        alamat.utama
                          ? "border-[#015f1d] bg-[#f7faf7]"
                          : "border-[#e5e9e5] bg-white"
                      }`}
                      key={alamat.id}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <MapPin
                            aria-hidden="true"
                            className="shrink-0 text-[#015f1d]"
                            size={18}
                            weight="fill"
                          />
                          <h3 className="text-[14px] font-semibold text-[#101010]">
                            {alamat.label}
                          </h3>
                          {alamat.utama ? (
                            <span className="rounded-full bg-[#cdf0cd] px-2.5 py-0.5 text-[11px] font-semibold text-[#0f5f1f]">
                              Utama
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            aria-label={`Edit alamat ${alamat.label}`}
                            className="grid size-7 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#e8ede8] hover:text-[#101010]"
                            onClick={() => {
                              setAlamatEdit(alamat);
                              setDialogAlamatBuka(true);
                            }}
                            type="button"
                          >
                            <PencilSimple aria-hidden="true" size={15} />
                          </button>
                          <button
                            aria-label={`Hapus alamat ${alamat.label}`}
                            className="grid size-7 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#fdf2f2] hover:text-[#991b1b]"
                            onClick={() => setAlamatHapus(alamat)}
                            type="button"
                          >
                            <Trash aria-hidden="true" size={15} />
                          </button>
                        </div>
                      </div>

                      <p className="mt-2 text-[13px] font-medium text-[#101010]">
                        {alamat.penerima}
                        {alamat.noHp ? ` · ${alamat.noHp}` : ""}
                      </p>
                      <p className="mt-1 text-[13px] leading-5 text-[#465249]">
                        {alamat.alamatLengkap}
                      </p>
                      {alamat.patokan ? (
                        <p className="mt-1 text-[12px] text-[#5d685f]">
                          Patokan: {alamat.patokan}
                        </p>
                      ) : null}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                        <a
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#d8ded8] bg-white px-3 text-[12px] font-medium text-[#015f1d] no-underline hover:bg-[#f2f4f2]"
                          href={tautanGoogleMaps(alamat)}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          Buka di Google Maps
                          <ArrowSquareOut aria-hidden="true" size={13} />
                        </a>

                        {!alamat.utama ? (
                          <button
                            className="h-8 rounded-full px-3 text-[12px] font-medium text-[#465249] hover:bg-[#e8ede8] hover:text-[#101010]"
                            onClick={() => jadikanUtama(alamat.id)}
                            type="button"
                          >
                            Jadikan utama
                          </button>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {tampilPesanan ? (
            <div className="space-y-6">
              <KartuLangganan
                langganan={langganan}
                onToggleLewati={toggleLewatiTanggal}
                onToggleStatus={toggleStatusLangganan}
              />

              <section className="space-y-3">
                <h2 className="text-[16px] font-semibold text-[#101010]">
                  Riwayat &amp; Timeline Pesanan
                </h2>
                <div className="space-y-4">
                  {riwayatAwal.map((pesanan) => (
                    <TimelinePesanan key={pesanan.id} pesanan={pesanan} />
                  ))}
                </div>
              </section>
            </div>
          ) : null}
        </div>
      </main>

      {notifikasi ? (
        <div
          className="fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full bg-[#101010] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
          role="status"
        >
          <CheckCircle
            aria-hidden="true"
            className="text-[#7ee787]"
            size={18}
            weight="fill"
          />
          <span>{notifikasi}</span>
        </div>
      ) : null}

      <DialogAlamat
        alamatEdit={alamatEdit}
        buka={dialogAlamatBuka}
        onSimpan={simpanAlamat}
        onTutup={() => {
          setDialogAlamatBuka(false);
          setAlamatEdit(null);
        }}
      />

      <DialogHapusAlamat
        alamat={alamatHapus}
        onBatal={() => setAlamatHapus(null)}
        onKonfirmasi={hapusAlamat}
      />
    </div>
  );
}
