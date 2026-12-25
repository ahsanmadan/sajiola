"use client";

import {
  Bell,
  CalendarBlank,
  Camera,
  CaretLeft,
  Check,
  CheckCircle,
  Copy,
  House,
  MapPin,
  Note,
  Package,
  Phone,
  User,
  Warning,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import {
  ALASAN_GAGAL,
  buatDataAwal,
  jamSekarang,
  muatDataKurir,
  simpanDataKurir,
  statusTugas,
  type DataKurir,
  type TugasKurir,
} from "./kurir-data";
import { KurirJadwal } from "./kurir-jadwal";
import { KurirKabar } from "./kurir-kabar";
import { KurirPeta } from "./kurir-peta";
import { KurirProfil } from "./kurir-profil";
import { KurirRiwayat } from "./kurir-riwayat";

type TabName = "beranda" | "riwayat" | "jadwal" | "kabar" | "profil";
type FlowName = "tugas" | "bukti" | "gagal" | "beres" | "gagalBeres";

const TAB_ORDER: Record<TabName, number> = {
  beranda: 0,
  riwayat: 1,
  jadwal: 2,
  kabar: 3,
  profil: 4,
};
const FLOW_ORDER: Record<FlowName, number> = {
  tugas: 0,
  bukti: 1,
  gagal: 1,
  beres: 2,
  gagalBeres: 2,
};
const SLIDE_PX = 48;
const EASE_OUT: [number, number, number, number] = [0.2, 0.8, 0, 1];
const EASE_LEAVE: [number, number, number, number] = [0.4, 0, 1, 1];

export function KurirApp() {
  const [data, setData] = useState<DataKurir>(() => buatDataAwal());
  const [tab, setTab] = useState<TabName>("beranda");
  const [hoverTab, setHoverTab] = useState<TabName | null>(null);
  const [flow, setFlow] = useState<FlowName>("tugas");
  const [arah, setArah] = useState<1 | -1>(1);
  const [activeId, setActiveId] = useState<string>("");
  const [lastDoneId, setLastDoneId] = useState<string>("");
  const [isiTerbuka, setIsiTerbuka] = useState(false);
  const [hariDipilih, setHariDipilih] = useState(0);
  const [modalTelepon, setModalTelepon] = useState(false);
  const [modalSlip, setModalSlip] = useState(false);
  const [inputTelepon, setInputTelepon] = useState("");
  const [rincianId, setRincianId] = useState<string | null>(null);
  const [jumlahGagal, setJumlahGagal] = useState<string>("");
  const [pesanToast, setPesanToast] = useState<string>("");

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fotoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setData(muatDataKurir());
  }, []);

  function tampilToast(pesan: string) {
    setPesanToast(pesan);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setPesanToast(""), 2200);
  }

  function salinAlamat(alamat: string) {
    if (!alamat) return;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(alamat)
        .then(() => tampilToast("Alamat disalin"))
        .catch(() => {
          salinFallback(alamat);
        });
      return;
    }
    salinFallback(alamat);
  }

  function salinFallback(teks: string) {
    try {
      const el = document.createElement("textarea");
      el.value = teks;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      tampilToast("Alamat disalin");
    } catch {
      tampilToast("Gagal menyalin alamat");
    }
  }

  function perbaruiData(updater: (prev: DataKurir) => DataKurir) {
    setData((prev) => {
      const next = updater(prev);
      simpanDataKurir(next);
      return next;
    });
  }

  const { usaha, kurir, pengaturan, tugasList } = data;
  const kabarDibaca = pengaturan.kabarDibaca;
  function setKabarDibaca(nilai: boolean) {
    perbaruiData((prev) => ({
      ...prev,
      pengaturan: { ...prev.pengaturan, kabarDibaca: nilai },
    }));
  }

  function tugasSaya(hariOffset?: number): TugasKurir[] {
    if (!kurir.aktif || kurir.peran !== "Kurir internal") return [];
    return tugasList.filter((t) => {
      if (t.kurir !== kurir.email) return false;
      if (typeof hariOffset === "number" && t.hariOffset !== hariOffset)
        return false;
      return true;
    });
  }

  const tugasHariIni = tugasSaya(0);

  const tugasAktif: TugasKurir | null = (() => {
    if (!tugasHariIni.length) return null;
    const sedangJalan = tugasHariIni.find((t) => t.tahap === "antar");
    if (sedangJalan) return sedangJalan;
    const terpilih = tugasHariIni.find(
      (t) => t.id === activeId && t.tahap === "ambil",
    );
    if (terpilih) return terpilih;
    return tugasHariIni.find((t) => t.tahap === "ambil") ?? null;
  })();

  const tugasLainnya = tugasHariIni.filter(
    (t) => !tugasAktif || t.id !== tugasAktif.id,
  );

  function ubahTugas(id: string, patch: Partial<TugasKurir>) {
    perbaruiData((prev) => ({
      ...prev,
      tugasList: prev.tugasList.map((t) =>
        t.id === id ? { ...t, ...patch } : t,
      ),
    }));
  }

  function pindahTab(tujuan: TabName) {
    if (tujuan === tab && flow === "tugas") return;
    setArah(TAB_ORDER[tujuan] >= TAB_ORDER[tab] ? 1 : -1);
    setTab(tujuan);
    setFlow("tugas");
  }

  function pindahFlow(tujuan: FlowName) {
    setArah(FLOW_ORDER[tujuan] >= FLOW_ORDER[flow] ? 1 : -1);
    setFlow(tujuan);
  }

  function kembaliKeBeranda() {
    setArah(-1);
    setTab("beranda");
    setFlow("tugas");
    setIsiTerbuka(false);
  }

  function mulaiAntar() {
    if (!tugasAktif || tugasAktif.tahap !== "ambil") return;
    setArah(1);
    ubahTugas(tugasAktif.id, { tahap: "antar" });
    setFlow("tugas");
    tampilToast("Lanjut antar");
  }

  function pilihTugasAktif(id: string) {
    const sedangJalan = tugasHariIni.find((t) => t.tahap === "antar");
    if (sedangJalan && sedangJalan.id !== id) {
      tampilToast("Selesaikan tugas aktif dulu");
      return;
    }
    setActiveId(id);
    setIsiTerbuka(false);
    setTab("beranda");
    setFlow("tugas");
  }

  function handleFoto(e: ChangeEvent<HTMLInputElement>) {
    if (!tugasAktif) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      tampilToast("Foto terlalu besar");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      ubahTugas(tugasAktif.id, { fotoUrl: String(reader.result ?? "") });
    };
    reader.readAsDataURL(file);
  }

  function kirimBukti() {
    if (!tugasAktif || tugasAktif.tahap !== "antar") return;
    const nama = tugasAktif.penerima.trim();
    if (!nama) {
      tampilToast("Isi nama penerima");
      return;
    }
    ubahTugas(tugasAktif.id, {
      penerima: nama,
      tahap: "selesai",
      riwayat: {
        status: "diterima",
        gagal: 0,
        waktu: jamSekarang(),
        penerima: nama,
        alasan: "",
        catatan: "",
        fotoUrl: tugasAktif.fotoUrl,
      },
    });
    setLastDoneId(tugasAktif.id);
    pindahFlow("beres");
  }

  function kirimGagal() {
    if (!tugasAktif || tugasAktif.tahap !== "antar") return;
    const angka = Number(jumlahGagal);
    if (!Number.isInteger(angka) || angka < 1 || angka > tugasAktif.porsi) {
      tampilToast(`Isi 1–${tugasAktif.porsi} porsi`);
      return;
    }
    ubahTugas(tugasAktif.id, {
      tahap: "gagal",
      riwayat: {
        status: "gagal",
        gagal: angka,
        waktu: jamSekarang(),
        penerima: "",
        alasan: ALASAN_GAGAL[tugasAktif.alasanIdx] ?? ALASAN_GAGAL[0],
        catatan: tugasAktif.catatanGagal.trim(),
        fotoUrl: "",
      },
    });
    setLastDoneId(tugasAktif.id);
    pindahFlow("gagalBeres");
  }

  const semuaRiwayat = tugasSaya().filter(
    (t) => t.tahap === "selesai" || t.tahap === "gagal",
  );
  const rincianTugas = rincianId
    ? tugasList.find((t) => t.id === rincianId) ?? null
    : null;

  const navItems: { id: TabName; label: string; Icon: typeof House }[] = [
    { id: "beranda", label: "Beranda", Icon: House },
    { id: "riwayat", label: "Riwayat", Icon: CheckCircle },
    { id: "jadwal", label: "Jadwal", Icon: CalendarBlank },
    { id: "kabar", label: "Kabar", Icon: Bell },
    { id: "profil", label: "Profil", Icon: User },
  ];

  const sisaBelum = tugasHariIni.filter(
    (t) => t.tahap === "ambil" || t.tahap === "antar",
  ).length;
  const urutanAktif = tugasHariIni.length - sisaBelum + 1;

  return (
    <MotionConfig reducedMotion="user">
      {/* Shell penuh: header + menu atas di desktop, header + menu bawah di HP, susunan konten seragam */}
      <div
        className="flex h-dvh w-full overflow-hidden bg-[#0a0a0a] lg:p-2"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 35% at 50% 100%, rgba(70,131,17,0.34), rgba(176,202,16,0.08) 50%, rgba(10,10,10,0) 80%)",
        }}
      >
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#f6f8f6] text-[#17231b] lg:rounded-[18px] lg:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.45)]">
          {/* Header (HP & desktop) */}
          <header
            className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-3 px-4 text-white lg:px-6"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 60% 120% at 10% 100%, rgba(70,131,17,0.32), rgba(10,10,10,0) 70%), linear-gradient(180deg, #121312 0%, #0a0a0a 100%)",
            }}
          >
            <button
              aria-label="Ke Beranda"
              className="flex shrink-0 items-center gap-2.5 rounded-lg p-1 text-left transition-opacity hover:opacity-90"
              onClick={() => pindahTab("beranda")}
              type="button"
            >
              <img
                alt="Sajiola"
                className="block h-auto w-[26px] shrink-0"
                src="/assets/sajiola-inisial-hijau-muda.png"
              />
            </button>

            <button
              aria-label="Buka profil"
              className="flex min-w-0 items-center gap-2.5 rounded-xl px-2 py-1 text-right transition-colors hover:bg-white/[0.08]"
              onClick={() => pindahTab("profil")}
              type="button"
            >
              <span className="min-w-0 text-right">
                <span className="block truncate text-[13px] leading-tight font-medium text-white">
                  {kurir.nama}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white ring-1 ring-white/10"
              >
                {kurir.inisial}
              </span>
            </button>
          </header>

          {/* Konten */}
          <main className="relative flex flex-1 flex-col overflow-y-auto overflow-x-clip bg-[#f6f8f6]">
            <AnimatePresence custom={arah} initial={false} mode="wait">
              <motion.div
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: { duration: 0.32, ease: EASE_OUT },
                }}
                className="flex flex-1 flex-col lg:min-h-0"
                custom={arah}
                exit={{
                  opacity: 0,
                  x: -arah * SLIDE_PX,
                  transition: { duration: 0.16, ease: EASE_LEAVE },
                }}
                initial={{ opacity: 0, x: arah * SLIDE_PX }}
                key={`${tab}-${flow}-${tugasAktif?.id ?? "none"}`}
              >
                {/* BERANDA */}
                {tab === "beranda" && flow === "tugas" ? (
                  !tugasHariIni.length ? (
                    <div className="mx-auto my-auto w-full max-w-[460px] p-4">
                      <section className="rounded-[20px] bg-white p-8 text-center shadow-[0_0_2px_rgba(0,0,0,0.16)]">
                        <h2 className="text-base font-semibold text-[#101010]">
                          Belum ada tugas
                        </h2>
                      </section>
                    </div>
                  ) : !tugasAktif ? (
                    <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-4 p-4 lg:py-6">
                      <div className="flex items-center gap-2 text-[#101010]">
                        <House size={20} />
                        <h1 className="text-base font-semibold tracking-[-0.02em] lg:text-lg">
                          Beranda
                        </h1>
                      </div>

                      <section className="rounded-[16px] border border-[#e3e7e3] bg-white p-4">
                        <div className="flex items-center gap-3">
                          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#cdf0cd] text-[#0f5f1f]">
                            <Check size={22} weight="bold" />
                          </span>
                          <div>
                            <h2 className="text-sm font-semibold text-[#101010]">
                              Semua tugas hari ini beres
                            </h2>
                            <p className="text-xs text-[#5d685f]">
                              {
                                tugasHariIni.filter(
                                  (t) => t.tahap === "selesai",
                                ).length
                              }{" "}
                              terkirim ·{" "}
                              {
                                tugasHariIni.filter(
                                  (t) => t.tahap === "gagal",
                                ).length
                              }{" "}
                              gagal antar ·{" "}
                              {tugasHariIni.reduce(
                                (acc, t) => acc + t.porsi,
                                0,
                              )}{" "}
                              porsi
                            </p>
                          </div>
                        </div>
                      </section>

                      <section className="overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
                        <h2 className="border-b border-[#edf0ed] px-4 py-3 text-sm font-semibold text-[#101010]">
                          Tugas hari ini
                        </h2>
                        <div className="divide-y divide-[#f0f2f0]">
                          {tugasHariIni.map((t) => (
                            <button
                              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-[#fafbfa]"
                              key={t.id}
                              onClick={() => setRincianId(t.id)}
                              type="button"
                            >
                              <span className="min-w-0">
                                <strong className="block truncate text-sm font-semibold text-[#101010]">
                                  {t.nama}
                                </strong>
                                <span className="block truncate text-xs text-[#5d685f]">
                                  Tiba {t.jamTiba} · {t.porsi} porsi · Zona{" "}
                                  {t.zona}
                                </span>
                              </span>
                              <span
                                className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                  t.tahap === "selesai"
                                    ? "bg-[#cdf0cd] text-[#0f5f1f]"
                                    : "bg-[#fdecea] text-[#b42318]"
                                }`}
                              >
                                {statusTugas(t)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </section>

                      {tugasSaya(1).length ? (
                        <section className="overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
                          <h2 className="border-b border-[#edf0ed] px-4 py-3 text-sm font-semibold text-[#101010]">
                            Besok
                          </h2>
                          <div className="divide-y divide-[#f0f2f0]">
                            {tugasSaya(1).map((t) => (
                              <button
                                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-[#fafbfa]"
                                key={t.id}
                                onClick={() => setRincianId(t.id)}
                                type="button"
                              >
                                <span className="min-w-0">
                                  <strong className="block truncate text-sm font-semibold text-[#101010]">
                                    {t.nama}
                                  </strong>
                                  <span className="block truncate text-xs text-[#5d685f]">
                                    Tiba {t.jamTiba} · {t.porsi} porsi ·
                                    Zona {t.zona}
                                  </span>
                                </span>
                                <span className="shrink-0 rounded-md bg-[#f1f2f1] px-2 py-0.5 text-[11px] font-semibold text-[#4a4a4a]">
                                  {statusTugas(t)}
                                </span>
                              </button>
                            ))}
                          </div>
                        </section>
                      ) : null}

                      <div className="flex gap-2">
                        <button
                          className="h-11 flex-1 rounded-full bg-gradient-to-b from-[#262626] to-[#0c0c0c] text-sm font-semibold text-white"
                          onClick={() => pindahTab("jadwal")}
                          type="button"
                        >
                          Lihat Jadwal
                        </button>
                        <button
                          className="h-11 flex-1 rounded-full border border-[#d9d9d9] bg-white text-sm font-semibold text-[#101010]"
                          onClick={() => pindahTab("riwayat")}
                          type="button"
                        >
                          Lihat Riwayat
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col lg:h-full lg:min-h-0 lg:px-6 lg:py-4">
                      <div className="flex flex-1 flex-col lg:grid lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_480px] lg:overflow-hidden lg:rounded-[18px] lg:border lg:border-[#e3e7e3] lg:bg-white">
                        <KurirPeta
                          dapurNama={usaha.dapur}
                          statusLabel={statusTugas(tugasAktif)}
                          titikStops={tugasHariIni.map((t, idx) => ({
                            id: t.id,
                            urutan: idx + 1,
                            nama: t.nama,
                            lat: t.lat,
                            lng: t.lng,
                            aktif: t.id === tugasAktif.id,
                            selesai:
                              t.tahap === "selesai" || t.tahap === "gagal",
                          }))}
                          tujuanAlamat={tugasAktif.alamat}
                          tujuanLat={tugasAktif.lat}
                          tujuanLng={tugasAktif.lng}
                          tujuanNama={tugasAktif.nama}
                        />

                        <section className="flex flex-1 flex-col gap-2.5 bg-white p-4 lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-[#e3e7e3] lg:p-5">
                        {/* Stepper */}
                        <div className="flex items-center gap-2 text-[13px]">
                          <span
                            className={
                              tugasAktif.tahap === "ambil"
                                ? "rounded-full bg-[#20583d] px-3 py-1 font-semibold text-white shadow-sm"
                                : "font-semibold text-[#1d5e3e]"
                            }
                          >
                            {tugasAktif.tahap === "ambil"
                              ? "1 · Ambil"
                              : "✓ Ambil"}
                          </span>
                          <span
                            className={`h-[2px] flex-1 rounded-full ${
                              tugasAktif.tahap === "ambil"
                                ? "bg-[#d5ddd7]"
                                : "bg-[#20583d]"
                            }`}
                          />
                          <span
                            className={
                              tugasAktif.tahap === "antar"
                                ? "rounded-full bg-[#20583d] px-3 py-1 font-semibold text-white shadow-sm"
                                : "font-medium text-[#5e6861]"
                            }
                          >
                            2 · Antar
                          </span>
                          <span className="h-[2px] flex-1 rounded-full bg-[#d5ddd7]" />
                          <span className="font-medium text-[#5e6861]">
                            3 · Selesai
                          </span>
                        </div>

                        {/* Judul & Alamat */}
                        <div className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1">
                          <h1 className="text-[20px] leading-tight font-semibold tracking-[-0.025em] text-[#101510]">
                            {tugasAktif.tahap === "ambil"
                              ? usaha.dapur
                              : tugasAktif.nama}
                          </h1>
                          <span className="rounded-full bg-[#e4f2e8] px-2.5 py-0.5 text-xs font-semibold text-[#20583d]">
                            Tiba {tugasAktif.jamTiba}
                          </span>
                          <div className="col-span-2 flex items-start justify-between gap-2">
                            <p className="text-sm text-[#414d44]">
                              {tugasAktif.tahap === "ambil"
                                ? tugasAktif.alamatAmbil
                                : tugasAktif.alamat}
                            </p>
                            <button
                              aria-label="Salin alamat"
                              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[#d9e0db] bg-[#f7f9f7] px-2.5 text-[11px] font-semibold text-[#234d35] hover:bg-[#e8f2ea]"
                              onClick={() =>
                                salinAlamat(
                                  tugasAktif.tahap === "ambil"
                                    ? tugasAktif.alamatAmbil
                                    : tugasAktif.alamat,
                                )
                              }
                              type="button"
                            >
                              <Copy size={13} />
                              <span>Salin</span>
                            </button>
                          </div>
                          <div className="col-span-2 flex items-center gap-2 text-xs text-[#536257]">
                            <strong className="font-semibold text-[#17231b]">
                              {tugasAktif.porsi} porsi
                            </strong>
                            <span>·</span>
                            <span>{tugasAktif.jenis}</span>
                            <span>·</span>
                            <span>
                              {urutanAktif}/{tugasHariIni.length}
                            </span>
                          </div>
                          <div className="col-span-2 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-[#eef3ef] px-2 py-0.5 text-[11px] font-semibold text-[#234d35]">
                              Zona {tugasAktif.zona}
                            </span>
                          </div>
                          {tugasAktif.tahap === "antar" &&
                          tugasAktif.catatan ? (
                            <div className="col-span-2 mt-1 flex items-center gap-2 rounded-xl border border-[#d4e7d7] bg-gradient-to-r from-[#eef7f0] to-[#e4f2e7] px-3 py-2 text-xs text-[#234d35]">
                              <Note className="shrink-0" size={15} />
                              <span>{tugasAktif.catatan}</span>
                            </div>
                          ) : null}
                        </div>

                        {tugasAktif.tahap === "ambil" ? (
                          <div className="flex items-start justify-between gap-2 rounded-xl border border-[#e6eae6] bg-[#f7f8f7] px-3 py-2.5">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#17231b]">
                                Antar ke {tugasAktif.nama}
                              </div>
                              <div className="text-xs text-[#5d685f]">
                                {tugasAktif.alamat}
                              </div>
                            </div>
                            <button
                              aria-label="Salin alamat antar"
                              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[#d9e0db] bg-white px-2.5 text-[11px] font-semibold text-[#234d35] hover:bg-[#e8f2ea]"
                              onClick={() => salinAlamat(tugasAktif.alamat)}
                              type="button"
                            >
                              <Copy size={13} />
                              <span>Salin</span>
                            </button>
                          </div>
                        ) : null}

                        {/* Tombol ringkas */}
                        <div
                          className={`grid gap-1.5 ${
                            tugasAktif.tahap === "ambil"
                              ? "grid-cols-2"
                              : "grid-cols-4"
                          }`}
                        >
                          <button
                            aria-expanded={isiTerbuka}
                            className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                              isiTerbuka
                                ? "bg-[#dce9de] text-[#234d35]"
                                : "bg-[#f4f6f4] text-[#17231b] hover:bg-[#e9eeea]"
                            }`}
                            onClick={() => setIsiTerbuka((v) => !v)}
                            type="button"
                          >
                            <Package size={18} />
                            <span>Isi makanan</span>
                          </button>

                          <button
                            className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[#f4f6f4] px-1 py-1.5 text-[11px] font-semibold text-[#17231b] transition-colors hover:bg-[#e9eeea]"
                            onClick={() => setModalSlip(true)}
                            type="button"
                          >
                            <Note size={18} />
                            <span>Slip</span>
                          </button>

                          {tugasAktif.tahap === "antar" ? (
                            <>
                              <a
                                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[#f4f6f4] px-1 py-1.5 text-[11px] font-semibold text-[#17231b] no-underline transition-colors hover:bg-[#e9eeea]"
                                href={
                                  tugasAktif.telepon
                                    ? `tel:${tugasAktif.telepon.replace(/[^0-9+]/g, "")}`
                                    : undefined
                                }
                                onClick={(e) => {
                                  if (!tugasAktif.telepon) {
                                    e.preventDefault();
                                    tampilToast("Nomor belum diisi");
                                  }
                                }}
                              >
                                <Phone size={18} />
                                <span>Telepon</span>
                              </a>
                              <a
                                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[#f4f6f4] px-1 py-1.5 text-[11px] font-semibold text-[#17231b] no-underline transition-colors hover:bg-[#e9eeea]"
                                href={
                                  tugasAktif.telepon
                                    ? `https://wa.me/${tugasAktif.telepon.replace(/[^0-9]/g, "").replace(/^0/, "62")}`
                                    : undefined
                                }
                                onClick={(e) => {
                                  if (!tugasAktif.telepon) {
                                    e.preventDefault();
                                    tampilToast("Nomor belum diisi");
                                  }
                                }}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                <WhatsappLogo size={18} />
                                <span>WhatsApp</span>
                              </a>
                            </>
                          ) : null}
                        </div>

                        <AnimatePresence initial={false}>
                          {isiTerbuka ? (
                            <motion.div
                              animate={{ opacity: 1, height: "auto" }}
                              className="shrink-0 overflow-hidden rounded-xl border border-[#e3e7e3] bg-white"
                              exit={{ opacity: 0, height: 0 }}
                              initial={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: EASE_OUT }}
                            >
                              {tugasAktif.isi.map(([jml, namaItem], idx) => (
                                <div
                                  className={`flex items-center justify-between px-3 py-2 text-xs ${
                                    idx > 0 ? "border-t border-[#f0f2f0]" : ""
                                  }`}
                                  key={namaItem}
                                >
                                  <span>{namaItem}</span>
                                  <strong className="font-semibold text-[#101010]">
                                    {jml}
                                  </strong>
                                </div>
                              ))}
                              <div className="border-t border-[#e3e7e3] bg-[#f7f8f7] px-3 py-2 text-[11.5px] text-[#4a4a4a]">
                                {tugasAktif.kemasan}
                              </div>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>

                        {/* Tugas berikutnya */}
                        {tugasLainnya.length > 0 ? (
                          <div className="grid gap-1.5 border-t border-[#edf0ed] pt-3">
                            <span className="text-xs font-semibold text-[#5d685f]">
                              Berikutnya ({tugasLainnya.length})
                            </span>
                            {tugasLainnya.map((item) => {
                              const selesai =
                                item.tahap === "selesai" ||
                                item.tahap === "gagal";
                              return (
                                <button
                                  className="flex items-center justify-between gap-2 rounded-xl border border-[#e3e8e4] bg-[#fafbfa] px-3 py-2 text-left hover:bg-[#f1f5f2]"
                                  key={item.id}
                                  onClick={() =>
                                    selesai
                                      ? setRincianId(item.id)
                                      : pilihTugasAktif(item.id)
                                  }
                                  type="button"
                                >
                                  <div className="min-w-0">
                                    <strong className="block truncate text-xs font-semibold text-[#17231b]">
                                      {item.nama}
                                    </strong>
                                    <span className="block truncate text-[11.5px] text-[#5d685f]">
                                      {item.jamTiba} · {item.porsi} porsi · Zona {item.zona}
                                    </span>
                                  </div>
                                  <span
                                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                      item.tahap === "selesai"
                                        ? "bg-[#cdf0cd] text-[#0f5f1f]"
                                        : item.tahap === "gagal"
                                          ? "bg-[#fdecea] text-[#b42318]"
                                          : "bg-[#f1f2f1] text-[#4a4a4a]"
                                    }`}
                                  >
                                    {statusTugas(item)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : null}

                        {/* Buka peta & aksi utama */}
                        <div className="mt-auto flex flex-col gap-2 pt-1">
                          <a
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#cce4d2] bg-gradient-to-b from-[#eaf6ed] to-[#d9eedf] text-sm font-semibold text-[#1d5137] no-underline transition-opacity hover:opacity-95"
                            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                              tugasAktif.tahap === "ambil"
                                ? tugasAktif.alamatAmbil
                                : tugasAktif.alamat,
                            )}`}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            <MapPin size={17} />
                            <span>Buka peta</span>
                          </a>

                          <div className="flex items-center gap-2">
                          {tugasAktif.tahap === "ambil" ? (
                            <button
                              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#262626] to-[#0c0c0c] text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_12px_rgba(0,0,0,0.2)]"
                              onClick={mulaiAntar}
                              type="button"
                            >
                              <Check size={17} weight="bold" />
                              Mulai antar
                            </button>
                          ) : (
                            <>
                              <button
                                className="h-12 w-[38%] shrink-0 rounded-full border border-[#ebdedc] bg-gradient-to-b from-white to-[#fff7f6] text-xs font-semibold text-[#b42318]"
                                onClick={() => {
                                  setJumlahGagal(String(tugasAktif.porsi));
                                  pindahFlow("gagal");
                                }}
                                type="button"
                              >
                                Ada masalah
                              </button>
                              <button
                                className="h-12 flex-1 rounded-full bg-gradient-to-b from-[#262626] to-[#0c0c0c] text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_12px_rgba(0,0,0,0.2)]"
                                onClick={() => pindahFlow("bukti")}
                                type="button"
                              >
                                Sudah sampai
                              </button>
                            </>
                          )}
                          </div>
                        </div>
                      </section>
                      </div>
                    </div>
                  )
                ) : null}

                {/* BUKTI SUDAH SAMPAI */}
                {tab === "beranda" && flow === "bukti" && tugasAktif ? (
                  <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3.5 p-4 lg:py-6">
                    <div className="flex items-center gap-2">
                      <button
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[#d9d9d9] bg-white px-3 text-xs font-semibold"
                        onClick={() => pindahFlow("tugas")}
                        type="button"
                      >
                        <CaretLeft size={14} />
                        Kembali
                      </button>
                      <span className="truncate text-sm font-semibold text-[#101010]">
                        {tugasAktif.nama}
                      </span>
                    </div>

                    <input
                      accept="image/*"
                      capture="environment"
                      hidden
                      onChange={handleFoto}
                      ref={fotoInputRef}
                      type="file"
                    />
                    <div
                      className={`relative grid min-h-[144px] place-items-center overflow-hidden rounded-2xl text-center ${
                        tugasAktif.fotoUrl
                          ? "border border-[#e3e7e3] bg-[#101010]"
                          : "border border-dashed border-[#cbd2cb] bg-white"
                      }`}
                    >
                      {tugasAktif.fotoUrl ? (
                        <>
                          <img
                            alt="Foto diterima"
                            className="h-[170px] w-full object-cover"
                            src={tugasAktif.fotoUrl}
                          />
                          <button
                            className="absolute right-2.5 bottom-2.5 h-8 rounded-full bg-white px-3 text-xs font-semibold text-[#101010]"
                            onClick={() => fotoInputRef.current?.click()}
                            type="button"
                          >
                            Ganti foto
                          </button>
                        </>
                      ) : (
                        <button
                          className="flex flex-col items-center gap-1.5 p-5 text-xs font-semibold text-[#234d35]"
                          onClick={() => fotoInputRef.current?.click()}
                          type="button"
                        >
                          <Camera size={24} />
                          <span>Ambil foto</span>
                        </button>
                      )}
                    </div>

                    <div className="overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
                      <div className="p-3.5">
                        <label
                          className="mb-1 block text-xs font-semibold text-[#101010]"
                          htmlFor="penerima"
                        >
                          Diterima oleh
                        </label>
                        <input
                          className="h-9 w-full rounded-lg border border-[#d9d9d9] px-3 text-sm outline-none focus:border-[#101010]"
                          id="penerima"
                          onChange={(e) =>
                            ubahTugas(tugasAktif.id, {
                              penerima: e.target.value,
                            })
                          }
                          placeholder="Nama penerima"
                          value={tugasAktif.penerima}
                        />
                      </div>
                    </div>

                    <button
                      className="h-12 w-full rounded-full bg-gradient-to-b from-[#262626] to-[#0c0c0c] text-sm font-semibold text-white"
                      onClick={kirimBukti}
                      type="button"
                    >
                      Selesai antar
                    </button>
                  </div>
                ) : null}

                {/* ADA MASALAH */}
                {tab === "beranda" && flow === "gagal" && tugasAktif ? (
                  <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3.5 p-4 lg:py-6">
                    <div className="flex items-center gap-2">
                      <button
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[#d9d9d9] bg-white px-3 text-xs font-semibold"
                        onClick={() => pindahFlow("tugas")}
                        type="button"
                      >
                        <CaretLeft size={14} />
                        Kembali
                      </button>
                      <span className="truncate text-sm font-semibold text-[#101010]">
                        Ada masalah
                      </span>
                    </div>

                    <div className="rounded-[20px] bg-white p-3.5 shadow-[0_0_2px_rgba(0,0,0,0.18)]">
                      <label
                        className="mb-1 block text-xs font-semibold text-[#101010]"
                        htmlFor="jumlahGagal"
                      >
                        Porsi gagal (maks {tugasAktif.porsi})
                      </label>
                      <input
                        className="h-9 w-full rounded-lg border border-[#d9d9d9] px-3 text-sm outline-none focus:border-[#101010]"
                        id="jumlahGagal"
                        inputMode="numeric"
                        max={tugasAktif.porsi}
                        min={1}
                        onChange={(e) => setJumlahGagal(e.target.value)}
                        type="number"
                        value={jumlahGagal}
                      />
                    </div>

                    <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_2px_rgba(0,0,0,0.18)]">
                      {ALASAN_GAGAL.map((alasan, idx) => {
                        const dipilih = tugasAktif.alasanIdx === idx;
                        return (
                          <button
                            className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium ${
                              idx > 0 ? "border-t border-[#f0f2f0]" : ""
                            } ${dipilih ? "bg-[#f4f8f4]" : ""}`}
                            key={alasan}
                            onClick={() =>
                              ubahTugas(tugasAktif.id, { alasanIdx: idx })
                            }
                            type="button"
                          >
                            <span
                              className={`grid size-4 shrink-0 place-items-center rounded-full border-2 ${
                                dipilih
                                  ? "border-[#35684a]"
                                  : "border-[#c2cbc2]"
                              }`}
                            >
                              {dipilih ? (
                                <span className="size-2 rounded-full bg-[#35684a]" />
                              ) : null}
                            </span>
                            <span>{alasan}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="rounded-[20px] bg-white p-3.5 shadow-[0_0_2px_rgba(0,0,0,0.18)]">
                      <label
                        className="mb-1 block text-xs font-semibold text-[#101010]"
                        htmlFor="catatanGagal"
                      >
                        Catatan
                      </label>
                      <textarea
                        className="min-h-[68px] w-full rounded-lg border border-[#d9d9d9] px-3 py-2 text-sm outline-none focus:border-[#101010]"
                        id="catatanGagal"
                        onChange={(e) =>
                          ubahTugas(tugasAktif.id, {
                            catatanGagal: e.target.value,
                          })
                        }
                        placeholder="Catatan singkat"
                        value={tugasAktif.catatanGagal}
                      />
                    </div>

                    <button
                      className="h-12 w-full rounded-full bg-gradient-to-b from-[#262626] to-[#0c0c0c] text-sm font-semibold text-white"
                      onClick={kirimGagal}
                      type="button"
                    >
                      Simpan laporan
                    </button>
                  </div>
                ) : null}

                {/* KONFIRMASI */}
                {tab === "beranda" &&
                (flow === "beres" || flow === "gagalBeres")
                  ? (() => {
                      const selesaiTugas =
                        tugasList.find((t) => t.id === lastDoneId) ??
                        tugasHariIni[0];
                      const gagal = flow === "gagalBeres";
                      return (
                        <div className="mx-auto my-auto w-full max-w-[460px] p-4">
                          <section className="rounded-[20px] bg-white p-8 text-center shadow-[0_0_2px_rgba(0,0,0,0.16)]">
                            <div
                              className={`mx-auto grid size-12 place-items-center rounded-full ${
                                gagal
                                  ? "bg-[#fef2f1] text-[#b42318]"
                                  : "bg-[#cdf0cd] text-[#0f5f1f]"
                              }`}
                            >
                              {gagal ? (
                                <Warning size={24} weight="bold" />
                              ) : (
                                <Check size={24} weight="bold" />
                              )}
                            </div>
                            <h2 className="mt-3 text-base font-semibold text-[#101010]">
                              {gagal && selesaiTugas
                                ? statusTugas(selesaiTugas)
                                : "Tugas hari ini selesai"}
                            </h2>
                            <p className="mt-1 text-xs text-[#5d685f]">
                              {selesaiTugas
                                ? gagal
                                  ? `${selesaiTugas.riwayat.gagal} porsi · ${selesaiTugas.riwayat.alasan}`
                                  : `${selesaiTugas.porsi} porsi · ${selesaiTugas.riwayat.penerima}`
                                : ""}
                            </p>
                            <div className="mx-auto mt-5 flex max-w-[260px] flex-col gap-2">
                              <button
                                className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#262626] to-[#0c0c0c] text-sm font-semibold text-white"
                                onClick={kembaliKeBeranda}
                                type="button"
                              >
                                <House size={15} />
                                Kembali ke Beranda
                              </button>
                              <button
                                className="h-10 w-full rounded-full border border-[#d9d9d9] bg-white text-sm font-semibold text-[#101010]"
                                onClick={() => pindahTab("riwayat")}
                                type="button"
                              >
                                Lihat Riwayat
                              </button>
                            </div>
                          </section>
                        </div>
                      );
                    })()
                  : null}

                {/* RIWAYAT */}
                {tab === "riwayat" ? (
                  <KurirRiwayat
                    onBukaRincian={setRincianId}
                    onKeBeranda={() => pindahTab("beranda")}
                    semuaRiwayat={semuaRiwayat}
                  />
                ) : null}

                {/* JADWAL */}
                {tab === "jadwal" ? (
                  <KurirJadwal
                    hariDipilih={hariDipilih}
                    onBukaRincian={setRincianId}
                    onPilihHari={setHariDipilih}
                    tugasSaya={tugasSaya}
                  />
                ) : null}

                {/* KABAR */}
                {tab === "kabar" ? (
                  <KurirKabar
                    kabarDibaca={kabarDibaca}
                    onTandaiDibaca={() => setKabarDibaca(true)}
                  />
                ) : null}

                {/* PROFIL */}
                {tab === "profil" ? (
                  <KurirProfil
                    kurir={kurir}
                    onKeluar={() => tampilToast("Keluar akun (mode contoh)")}
                    onToggleNotifikasi={() =>
                      perbaruiData((prev) => ({
                        ...prev,
                        pengaturan: {
                          ...prev.pengaturan,
                          notifikasiTugas: !prev.pengaturan.notifikasiTugas,
                        },
                      }))
                    }
                    onUbahTelepon={() => {
                      setInputTelepon(kurir.telepon);
                      setModalTelepon(true);
                    }}
                    pengaturan={pengaturan}
                  />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Navigasi bawah (HP & desktop) */}
          <nav
            aria-label="Menu utama"
            className="z-50 shrink-0 border-t border-[#dfe4e0] bg-white/95 px-2 py-1.5 backdrop-blur-md"
          >
            <div
              className="mx-auto grid w-full max-w-[520px] grid-cols-5 justify-items-center"
              onMouseLeave={() => setHoverTab(null)}
            >
              {navItems.map(({ id, label, Icon }) => {
                const aktif = tab === id;
                const disorot = hoverTab === id && !aktif;
                return (
                  <button
                    aria-current={aktif ? "page" : undefined}
                    className={`relative isolate flex h-[48px] w-full max-w-[82px] flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[10.5px] transition-colors ${
                      aktif
                        ? "font-semibold text-white"
                        : "font-medium text-[#5d685f] hover:text-[#101010]"
                    }`}
                    key={id}
                    onClick={() => pindahTab(id)}
                    onMouseEnter={() => setHoverTab(id)}
                    type="button"
                  >
                    {disorot ? (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 -z-20 rounded-full bg-black/[0.06]"
                        layoutId="kurir-nav-hover"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                          mass: 0.6,
                        }}
                      />
                    ) : null}
                    {aktif ? (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#303030] to-[#1a1a1a] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_6px_rgba(0,0,0,0.28)]"
                        layoutId="kurir-nav-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                          mass: 0.7,
                        }}
                      />
                    ) : null}
                    <span className="relative grid h-5 w-7 place-items-center">
                      <Icon
                        className="relative z-10"
                        size={19}
                        weight={aktif ? "fill" : "regular"}
                      />
                      {id === "kabar" && !kabarDibaca ? (
                        <span className="absolute -top-1 -right-2 z-20 grid size-4 place-items-center rounded-full bg-[#b42318] text-[9px] font-bold text-white ring-2 ring-white">
                          2
                        </span>
                      ) : null}
                    </span>
                    <span className="relative z-10 leading-none">{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Modal Ubah Nomor HP */}
          <Dialog
            buka={modalTelepon}
            footer={
              <button
                className="h-9 rounded-full bg-[#101010] px-4 text-xs font-semibold text-white"
                onClick={() => {
                  const bersih = inputTelepon.trim();
                  if (!bersih) {
                    tampilToast("Isi nomor HP");
                    return;
                  }
                  perbaruiData((prev) => ({
                    ...prev,
                    kurir: { ...prev.kurir, telepon: bersih },
                  }));
                  setModalTelepon(false);
                  tampilToast("Nomor HP disimpan");
                }}
                type="button"
              >
                Simpan
              </button>
            }
            judul="Ubah nomor HP"
            onTutup={() => setModalTelepon(false)}
          >
            <input
              className="w-full rounded-xl border border-[#d6dcd7] bg-[#fafbfa] px-3 py-2.5 text-sm outline-none focus:border-[#234d35] focus:bg-white"
              inputMode="tel"
              onChange={(e) => setInputTelepon(e.target.value)}
              placeholder="0812-xxxx-xxxx"
              value={inputTelepon}
            />
          </Dialog>

          {/* Modal Slip Pesanan */}
          <Dialog
            buka={modalSlip}
            footer={
              <button
                className="h-9 rounded-full bg-[#101010] px-4 text-xs font-semibold text-white"
                onClick={() => setModalSlip(false)}
                type="button"
              >
                Tutup
              </button>
            }
            judul="Slip pesanan"
            onTutup={() => setModalSlip(false)}
          >
            {tugasAktif ? (
              <div className="flex flex-col gap-2.5 text-xs">
                <div>
                  <div className="text-sm font-semibold text-[#101010]">
                    {usaha.nama}
                  </div>
                  <div className="text-[#5d685f]">
                    {usaha.dapur} · {tugasAktif.alamatAmbil}
                  </div>
                </div>
                <div className="rounded-xl border border-dashed border-[#c9d4cc] bg-[#fbfcfb] p-3">
                  <div className="font-semibold text-[#101010]">
                    Antar ke {tugasAktif.nama}
                  </div>
                  <div className="text-[#5d685f]">{tugasAktif.alamat}</div>
                  <div className="mt-1 text-[#5d685f]">
                    Tiba {tugasAktif.jamTiba} · {tugasAktif.porsi} porsi ·{" "}
                    {tugasAktif.jenis} · Zona {tugasAktif.zona}
                  </div>
                </div>
                <div className="overflow-hidden rounded-xl border border-[#e3e7e3]">
                  {tugasAktif.isi.map(([jml, namaItem], idx) => (
                    <div
                      className={`flex justify-between px-3 py-2 ${
                        idx > 0 ? "border-t border-[#f0f2f0]" : ""
                      }`}
                      key={namaItem}
                    >
                      <span>{namaItem}</span>
                      <strong>{jml}</strong>
                    </div>
                  ))}
                  <div className="border-t border-[#e3e7e3] bg-[#f7f8f7] px-3 py-2 text-[#4a4a4a]">
                    {tugasAktif.kemasan}
                  </div>
                </div>
                {tugasAktif.catatan ? (
                  <p className="text-[#5d685f]">
                    Catatan: {tugasAktif.catatan}
                  </p>
                ) : null}
              </div>
            ) : null}
          </Dialog>

          {/* Modal Rincian */}
          <Dialog
            buka={Boolean(rincianTugas)}
            footer={
              <button
                className="h-9 rounded-full bg-[#101010] px-4 text-xs font-semibold text-white"
                onClick={() => {
                  if (
                    rincianTugas &&
                    rincianTugas.hariOffset === 0 &&
                    (rincianTugas.tahap === "ambil" ||
                      rincianTugas.tahap === "antar")
                  ) {
                    const id = rincianTugas.id;
                    setRincianId(null);
                    pilihTugasAktif(id);
                  } else {
                    setRincianId(null);
                  }
                }}
                type="button"
              >
                {rincianTugas &&
                rincianTugas.hariOffset === 0 &&
                (rincianTugas.tahap === "ambil" ||
                  rincianTugas.tahap === "antar")
                  ? "Buka tugas"
                  : "Tutup"}
              </button>
            }
            judul={rincianTugas?.nama ?? "Rincian"}
            onTutup={() => setRincianId(null)}
          >
            {rincianTugas ? (
              <div className="flex flex-col gap-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-[#101010]">
                    {rincianTugas.alamat}
                  </div>
                  <button
                    aria-label="Salin alamat"
                    className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-[#d9e0db] bg-[#f7f9f7] px-2 text-[11px] font-semibold text-[#234d35] hover:bg-[#e8f2ea]"
                    onClick={() => salinAlamat(rincianTugas.alamat)}
                    type="button"
                  >
                    <Copy size={12} />
                    <span>Salin</span>
                  </button>
                </div>
                <div className="text-[#5d685f]">
                  Tiba {rincianTugas.jamTiba} · {rincianTugas.porsi} porsi ·{" "}
                  {rincianTugas.jenis}
                </div>
                <div className="overflow-hidden rounded-xl border border-[#e3e7e3]">
                  {rincianTugas.isi.map(([jml, namaItem], idx) => (
                    <div
                      className={`flex justify-between px-3 py-2 ${
                        idx > 0 ? "border-t border-[#f0f2f0]" : ""
                      }`}
                      key={namaItem}
                    >
                      <span>{namaItem}</span>
                      <strong>{jml}</strong>
                    </div>
                  ))}
                  <div className="border-t border-[#e3e7e3] bg-[#f7f8f7] px-3 py-2 text-[#4a4a4a]">
                    {rincianTugas.kemasan}
                  </div>
                </div>
                {rincianTugas.tahap === "selesai" ? (
                  <div className="flex flex-col gap-2 rounded-xl border border-[#d4e7d7] bg-[#f3faf4] p-3 text-[#234d35]">
                    <div>
                      Diterima oleh:{" "}
                      <strong>{rincianTugas.riwayat.penerima || "-"}</strong>
                      {rincianTugas.riwayat.waktu
                        ? ` · ${rincianTugas.riwayat.waktu}`
                        : ""}
                    </div>
                    {rincianTugas.riwayat.fotoUrl ? (
                      <img
                        alt="Bukti foto"
                        className="h-32 w-full rounded-lg object-cover"
                        src={rincianTugas.riwayat.fotoUrl}
                      />
                    ) : null}
                  </div>
                ) : null}
                {rincianTugas.tahap === "gagal" ? (
                  <div className="rounded-xl border border-[#f5d0cc] bg-[#fef2f1] p-3 text-[#b42318]">
                    <strong>{statusTugas(rincianTugas)}</strong> ·{" "}
                    {rincianTugas.riwayat.gagal} porsi ·{" "}
                    {rincianTugas.riwayat.alasan}
                    {rincianTugas.riwayat.catatan ? (
                      <div className="mt-1 text-[#7a271a]">
                        {rincianTugas.riwayat.catatan}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </Dialog>

          {/* Toast */}
          <AnimatePresence>
            {pesanToast ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="fixed top-16 left-1/2 z-[600] -translate-x-1/2 rounded-full bg-[#101010] px-4 py-1.5 text-xs font-medium text-white shadow-lg"
                exit={{ opacity: 0, y: -6 }}
                initial={{ opacity: 0, y: -8 }}
                role="status"
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                {pesanToast}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
