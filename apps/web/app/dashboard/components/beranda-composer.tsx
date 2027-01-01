"use client";

import {
  ClockCounterClockwise,
  Microphone,
  Plus,
  Waveform,
  X,
} from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from "react";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import { useUsaha } from "../pengaturan/components/use-draf";
import { BerandaSetup } from "./beranda-setup";
import { useBeranda } from "./use-beranda";

type LampiranLokal = {
  id: number;
  name: string;
  size: number;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const iconButton = `grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-ink hover:bg-black/5 active:bg-black/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${focusRing}`;

const saranPlaceholder = [
  "Buat deskripsi menu",
  "Susun menu katering mingguan",
  "Buat paket langganan",
  "Tulis promo untuk pelanggan",
  "Catat pesanan acara",
] as const;

const saranAplikasi = [
  "Buat portal pelanggan",
  "Rancang alur pesanan",
  "Susun dashboard katering",
  "Buat tampilan langganan",
  "Rancang katalog menu",
] as const;

function isTargetSaran(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.dataset.promptUtama === "true" ||
      target.dataset.saranCepat === "true")
  );
}

function MenuTambahan({
  modeAplikasi,
  idModeAplikasi,
  onModeAplikasiChange,
  onPilihFile,
  panelBuka,
}: {
  modeAplikasi: boolean;
  idModeAplikasi: string;
  onModeAplikasiChange: (aktif: boolean) => void;
  onPilihFile: () => void;
  panelBuka: boolean;
}) {
  const [menuBuka, setMenuBuka] = useState(false);

  useEffect(() => {
    if (panelBuka) setMenuBuka(false);
  }, [panelBuka]);

  return (
    <AnimatePopover.Root open={menuBuka} onOpenChange={setMenuBuka}>
      <AnimatePopover.Trigger asChild>
        <button
          aria-expanded={menuBuka}
          aria-label="Tambahkan file dan lainnya"
          className={`flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink hover:bg-black/5 active:bg-black/10 ${focusRing}`}
          type="button"
        >
          <Plus aria-hidden="true" className="pointer-events-none" size={18} />
        </button>
      </AnimatePopover.Trigger>
      <AnimatePopover.Portal>
        <AnimatePopover.Content
          align="end"
          className="z-20 w-64 rounded-2xl border border-line bg-white p-2 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          side="top"
          sideOffset={8}
        >
        <p className="px-2.5 py-1 text-[11px] font-medium text-muted">File</p>
        <button
          className="flex h-7 w-full cursor-pointer items-center rounded-lg px-2.5 text-left text-xs leading-4 text-ink hover:bg-black/5 active:bg-black/10"
          onClick={() => {
            setMenuBuka(false);
            onPilihFile();
          }}
          type="button"
        >
          Unggah dari perangkat
        </button>
        <button
          className="flex h-7 w-full items-center justify-between rounded-lg px-2.5 text-left text-xs leading-4 text-muted disabled:cursor-not-allowed"
          disabled
          type="button"
        >
          Target <span className="text-[11px]">Segera hadir</span>
        </button>
        <button
          className="flex h-7 w-full items-center justify-between rounded-lg px-2.5 text-left text-xs leading-4 text-muted disabled:cursor-not-allowed"
          disabled
          type="button"
        >
          Sebut <span className="text-[11px]">Segera hadir</span>
        </button>
        <div aria-hidden="true" className="my-1 border-t border-line" />
        <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-[13px] text-ink hover:bg-black/5 active:bg-black/10">
          <span>Buat aplikasi</span>
          <input
            aria-describedby={idModeAplikasi}
            checked={modeAplikasi}
            className="peer sr-only"
            onChange={(event) =>
              onModeAplikasiChange(event.currentTarget.checked)
            }
            role="switch"
            type="checkbox"
          />
          <span
            aria-hidden="true"
            className="relative h-5 w-9 shrink-0 rounded-full bg-[#d8d8d8] transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-[#6b963d] peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
          />
        </label>
        <p className="px-2.5 pt-1 text-[11px] leading-4 text-muted">
          <span id={idModeAplikasi}>
            Mode aplikasi hanya mengubah tampilan. Provider AI belum aktif.
          </span>{" "}
          File hanya ditampilkan di sesi ini.
        </p>
        </AnimatePopover.Content>
      </AnimatePopover.Portal>
    </AnimatePopover.Root>
  );
}

function DaftarLampiran({
  lampiran,
  onHapus,
}: {
  lampiran: LampiranLokal[];
  onHapus: (id: number) => void;
}) {
  if (!lampiran.length) return null;

  return (
    <ul
      aria-label="Lampiran lokal"
      className="mt-2 flex max-h-20 flex-wrap gap-2 overflow-y-auto"
    >
      {lampiran.map((file) => (
        <li
            className="flex max-w-full items-center gap-2 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs text-ink"
          key={file.id}
        >
          <span className="max-w-52 truncate" title={file.name}>
            {file.name}
          </span>
          <span className="shrink-0 text-muted">
            {Math.ceil(file.size / 1024)} KB
          </span>
          <button
            aria-label={`Hapus lampiran ${file.name}`}
            className={`grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:bg-black/5 hover:text-ink active:bg-black/10 ${focusRing}`}
            onClick={() => onHapus(file.id)}
            type="button"
          >
            <X aria-hidden="true" size={14} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function IkonPanel() {
  return (
    <svg
      aria-hidden="true"
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      viewBox="0 0 20 20"
    >
      <rect height="14" rx="4" width="14" x="3" y="3" />
      <path d="M12.5 3.5v13" />
    </svg>
  );
}

function IkonUkuranPanel({ besar }: { besar: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="size-[17px]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 18 18"
    >
      <path
        d={
          besar
            ? "M3 6h3V3M15 6h-3V3M15 12h-3v3M3 12h3v3"
            : "M6 3H3v3M12 3h3v3M15 12v3h-3M6 15H3v-3"
        }
      />
    </svg>
  );
}

export function BerandaHome() {
  const usaha = useUsaha();
  const beranda = useBeranda();
  const [panelBuka, setPanelBuka] = useState(false);
  const [panelTerpasang, setPanelTerpasang] = useState(false);
  const [panelLebar, setPanelLebar] = useState(false);
  const [panelTerbaru, setPanelTerbaru] = useState(false);
  const [modeAplikasi, setModeAplikasi] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [saranAktif, setSaranAktif] = useState(0);
  const [inputFokus, setInputFokus] = useState(false);
  const [lampiran, setLampiran] = useState<LampiranLokal[]>([]);
  const inputFileRef = useRef<HTMLInputElement>(null);
  const inputUtamaRef = useRef<HTMLTextAreaElement>(null);
  const inputPanelRef = useRef<HTMLTextAreaElement>(null);
  const panelKembaliRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelSebelumnyaBuka = useRef(false);
  const urutanLampiran = useRef(0);
  const daftarSaran = modeAplikasi ? saranAplikasi : saranPlaceholder;
  const saranTerbuka = inputFokus && !prompt && !panelBuka;

  useEffect(() => {
    if (prompt || inputFokus || panelBuka) return;

    const interval = window.setInterval(() => {
      setSaranAktif((sekarang) => (sekarang + 1) % daftarSaran.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [daftarSaran.length, inputFokus, panelBuka, prompt]);

  useEffect(() => {
    if (panelBuka) {
      if (panelTerbaru) panelKembaliRef.current?.focus();
      else inputPanelRef.current?.focus();
    } else if (panelSebelumnyaBuka.current) {
      triggerRef.current?.focus();
    }
    panelSebelumnyaBuka.current = panelBuka;
  }, [panelBuka, panelTerbaru]);

  useEffect(() => {
    if (panelBuka || !panelTerpasang) return;
    const timer = window.setTimeout(() => setPanelTerpasang(false), 300);
    return () => window.clearTimeout(timer);
  }, [panelBuka, panelTerpasang]);

  function tutupPanel() {
    setPanelBuka(false);
    setPanelLebar(false);
    setPanelTerbaru(false);
  }

  useEffect(() => {
    if (!panelBuka) return;

    const tutupDenganEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const menuTerbuka = document.querySelector<HTMLDetailsElement>(
        "#beranda-sidekick-panel details[open]",
      );
      if (menuTerbuka) {
        menuTerbuka.open = false;
        return;
      }
      tutupPanel();
    };

    document.addEventListener("keydown", tutupDenganEscape);
    return () => document.removeEventListener("keydown", tutupDenganEscape);
  }, [panelBuka]);

  function bukaPanel(event: MouseEvent<HTMLButtonElement>, terbaru = false) {
    triggerRef.current = event.currentTarget;
    setInputFokus(false);
    setPanelTerbaru(terbaru);
    setPanelTerpasang(true);
    window.requestAnimationFrame(() => setPanelBuka(true));
  }

  function tambahLampiran(event: ChangeEvent<HTMLInputElement>) {
    const terpilih = Array.from(event.currentTarget.files ?? []).map((file) => ({
      id: urutanLampiran.current++,
      name: file.name,
      size: file.size,
    }));

    if (terpilih.length) {
      setLampiran((sebelumnya) => [...sebelumnya, ...terpilih]);
    }
    event.currentTarget.value = "";
  }

  function hapusLampiran(id: number) {
    setLampiran((sebelumnya) => sebelumnya.filter((file) => file.id !== id));
  }

  function pilihFile() {
    inputFileRef.current?.click();
  }

  return (
    <div
      className={`flex w-full items-stretch transition-[gap] duration-200 [transition-timing-function:cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none ${
        panelTerpasang
          ? "h-[calc(100dvh-8px)] min-h-0 gap-1 overflow-hidden bg-[#0a0a0a]"
          : "min-h-[calc(100dvh-8px)] gap-0 bg-white"
      }`}
    >
      <section
        aria-hidden={panelLebar}
        className={`min-w-0 transition-[flex-basis,opacity] duration-200 [transition-timing-function:cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none ${
          panelLebar
            ? "invisible w-0 flex-none opacity-0"
            : "min-w-0 flex-1 opacity-100"
        } bg-white ${
          panelTerpasang
            ? "max-md:hidden h-full min-h-0 overflow-hidden rounded-r-[20px]"
            : ""
        }`}
      >
        <div
          className={
            panelBuka ? "relative h-full min-h-0 overflow-hidden" : ""
          }
        >
          <div
            aria-label={panelBuka ? "Konten Beranda" : undefined}
            className={
              panelBuka
                ? `beranda-scroll-area h-full min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain ${focusRing}`
                : ""
            }
            id="beranda-content-scroll"
            role={panelBuka ? "region" : undefined}
            tabIndex={panelBuka ? 0 : undefined}
          >
            <div className="beranda-masuk px-5 pt-12 pb-10 md:px-8 md:pt-[128px]">
            <h1 className="mx-auto max-w-[600px] text-center text-[28px] leading-[1.2] font-normal tracking-[-0.02em] text-ink">
              Selamat datang di{" "}
              <span className="italic text-[#6b963d]">Sajiola</span>
              <br />
              {beranda.isi?.beres ? "Mari kelola" : "Mari siapkan"}{" "}
              <Link
                aria-label={`${usaha?.nama || "Katering Anda"}, ubah nama dan kontak usaha`}
                className={`rounded-[4px] text-ink underline decoration-dotted decoration-[2px] underline-offset-[6px] transition-colors duration-150 hover:text-accent motion-reduce:transition-none ${usaha ? "" : "invisible"} ${focusRing}`}
                href="/dashboard/pengaturan"
              >
                {usaha?.nama || "Katering Anda"}
              </Link>
            </h1>
            {!panelBuka ? (
              <div className="mx-auto mt-[21px] w-full max-w-[620px]">
              <div
                className="relative"
                onBlurCapture={(event) => {
                  if (
                    isTargetSaran(event.target) &&
                    !isTargetSaran(event.relatedTarget)
                  ) {
                    setInputFokus(false);
                  }
                }}
                onFocusCapture={(event) => {
                  if (isTargetSaran(event.target)) setInputFokus(true);
                }}
              >
                <div className="h-[112px] rounded-[26px] border border-line bg-white px-3 py-[11px] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                  <label className="relative block h-14">
                    <span className="sr-only">Prompt Asisten Sajiola</span>
                    <textarea
                      aria-controls="beranda-saran-cepat"
                      aria-describedby="asisten-belum-tersedia"
                      aria-expanded={saranTerbuka}
                      className={`relative z-10 block h-full w-full resize-none bg-transparent p-0 pt-2 pl-1 text-left font-sans text-[15px] leading-6 font-normal tracking-normal text-ink outline-none ${focusRing}`}
                      data-prompt-utama="true"
                      onChange={(event) => setPrompt(event.currentTarget.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape" && saranTerbuka) {
                          event.preventDefault();
                          inputUtamaRef.current?.blur();
                        }
                      }}
                      ref={inputUtamaRef}
                      rows={2}
                      value={prompt}
                    />
                    {!prompt ? (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden text-left font-sans text-[15px] leading-6 font-normal tracking-normal text-muted"
                      >
                        {daftarSaran.map((saran, index) => (
                          <span
                            className={`absolute inset-0 block pt-2 pl-1 transition-[opacity,filter] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] motion-reduce:transition-none ${
                              !inputFokus && saranAktif === index
                                ? "opacity-100 blur-0"
                                : "opacity-0 blur-[6px]"
                            }`}
                            key={saran}
                          >
                            {saran}
                          </span>
                        ))}
                        <span
                          className={`absolute inset-0 block pt-2 pl-1 transition-[opacity,filter] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] motion-reduce:transition-none ${
                            inputFokus
                              ? "opacity-100 blur-0"
                              : "opacity-0 blur-[6px]"
                          }`}
                        >
                          Bekerja dengan Asisten Sajiola
                        </span>
                      </div>
                    ) : null}
                  </label>
                  <div className="flex h-8 items-center justify-between">
                    <Image
                      alt=""
                      className="block size-8"
                      height={1254}
                      src="/assets/sajiola-maskot.png"
                      width={1254}
                    />
                    <div className="flex items-center gap-1">
                      <button
                        aria-controls="beranda-sidekick-panel"
                        aria-expanded={panelBuka && panelTerbaru}
                        className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-[13px] text-ink hover:bg-black/5 active:bg-black/10 ${focusRing}`}
                        onClick={(event) => bukaPanel(event, true)}
                        type="button"
                      >
                        <ClockCounterClockwise
                          aria-hidden="true"
                          size={18}
                        />
                        Terbaru
                      </button>
                      <span
                        aria-hidden="true"
                        className="mx-1 h-5 w-px bg-line"
                      />
                      <MenuTambahan
                        idModeAplikasi="mode-aplikasi-kompak"
                        modeAplikasi={modeAplikasi}
                        onModeAplikasiChange={setModeAplikasi}
                        onPilihFile={pilihFile}
                        panelBuka={panelBuka}
                      />
                      <button
                        aria-describedby="asisten-belum-tersedia"
                        aria-label="Dikte, segera hadir"
                        className={iconButton}
                        disabled
                        type="button"
                      >
                        <Microphone aria-hidden="true" size={18} />
                      </button>
                      <button
                        aria-describedby="asisten-belum-tersedia"
                        aria-label="Mode suara, segera hadir"
                        className={iconButton}
                        disabled
                        type="button"
                      >
                        <Waveform aria-hidden="true" size={18} />
                      </button>
                      <button
                        aria-controls="beranda-sidekick-panel"
                        aria-expanded={panelBuka}
                        aria-label={
                          panelBuka
                            ? "Tutup Asisten Sajiola"
                            : "Buka Asisten Sajiola"
                        }
                        className={iconButton}
                        onClick={(event) => {
                          if (panelBuka) {
                            triggerRef.current = event.currentTarget;
                            tutupPanel();
                          } else {
                            bukaPanel(event);
                          }
                        }}
                        ref={triggerRef}
                        type="button"
                      >
                        <IkonPanel />
                      </button>
                    </div>
                  </div>
                </div>

                <ul
                  aria-hidden={!saranTerbuka}
                  aria-label="Saran Asisten Sajiola"
                  className={`flex w-full flex-col overflow-hidden transition-[max-height,opacity,padding-top] duration-200 ease-out motion-reduce:transition-none ${
                    saranTerbuka
                      ? "max-h-[224px] pt-1 opacity-100"
                      : "pointer-events-none max-h-0 pt-0 opacity-0"
                  }`}
                  id="beranda-saran-cepat"
                >
                  {daftarSaran.map((saran, index) => (
                    <li key={saran}>
                      <button
                        aria-label={`Gunakan saran: ${saran}`}
                        className={`group flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 px-2.5 text-left text-[13px] leading-4 font-medium text-muted transition-colors duration-100 hover:bg-black/[0.04] hover:text-ink active:bg-black/10 ${focusRing} ${
                          saranTerbuka ? "beranda-saran-masuk" : "opacity-0"
                        }`}
                        data-saran-cepat="true"
                        onClick={() => {
                          setPrompt(saran);
                          inputUtamaRef.current?.focus();
                        }}
                        style={
                          saranTerbuka
                            ? { animationDelay: `${index * 25}ms` }
                            : undefined
                        }
                        tabIndex={saranTerbuka ? 0 : -1}
                        type="button"
                      >
                        <span className="grid size-5 shrink-0 place-items-center text-muted/70 transition-[opacity,transform,color] duration-100 group-hover:translate-x-[3px] group-hover:text-ink group-hover:opacity-100">
                          <svg
                            aria-hidden="true"
                            className="size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            viewBox="0 0 16 16"
                          >
                            <path d="M2.5 8h10M8.5 4l4 4-4 4" />
                          </svg>
                        </span>
                        <span>{saran}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <DaftarLampiran lampiran={lampiran} onHapus={hapusLampiran} />
              </div>
            ) : null}
            <div className="mx-auto mt-[72px] w-full max-w-[932px]">
              <BerandaSetup {...beranda} />
            </div>
            </div>
          </div>
          </div>
    </section>
      <p className="sr-only" id="asisten-belum-tersedia">
        Asisten AI belum dikonfigurasi. Prompt dan lampiran tidak dikirim.
      </p>
      <input
        aria-label="Pilih lampiran lokal"
        className="sr-only"
        multiple
        onChange={tambahLampiran}
        ref={inputFileRef}
        tabIndex={-1}
        type="file"
      />

      {panelTerpasang ? (
        <aside
          aria-hidden={!panelBuka}
          aria-label="Asisten Sajiola"
          className={`flex h-[calc(100dvh-8px)] shrink-0 flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_4px_20px_rgba(0,0,0,0.1)] transition-[width,flex-basis,opacity] duration-300 [transition-timing-function:cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none ${
            panelBuka
              ? panelLebar
                ? "min-w-0 flex-1 opacity-100"
                : "w-[356px] max-w-full opacity-100"
              : "invisible w-0 border-transparent opacity-0"
          } ${panelBuka ? "max-md:ml-0 max-md:w-auto max-md:flex-1" : ""}`}
          id="beranda-sidekick-panel"
        >
        <header className="flex h-14 shrink-0 items-center justify-between px-3">
          {panelTerbaru ? (
            <div className="flex items-center gap-1.5">
              <button
                aria-label="Kembali ke obrolan"
                className={`${iconButton} rounded-full border border-line bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]`}
                onClick={() => setPanelTerbaru(false)}
                ref={panelKembaliRef}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className="size-[17px]"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                  viewBox="0 0 20 20"
                >
                  <path d="M15.5 10H4.5m0 0 4.5-4.5M4.5 10 9 14.5" />
                </svg>
              </button>
              <span className="px-1 text-[13px] font-medium text-ink">
                Terbaru
              </span>
              <button
                aria-label="Obrolan baru"
                className={`${iconButton} rounded-full border border-line bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]`}
                onClick={() => {
                  setPrompt("");
                  setLampiran([]);
                  setPanelTerbaru(false);
                }}
                type="button"
              >
                <Plus aria-hidden="true" size={17} />
              </button>
            </div>
          ) : (
            <button
              aria-expanded={panelTerbaru}
                className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-[#f7f7f7] active:bg-black/10 ${focusRing}`}
              onClick={() => setPanelTerbaru(true)}
              type="button"
            >
              <ClockCounterClockwise aria-hidden="true" size={18} />
              Terbaru
            </button>
          )}
          <div className="flex items-center gap-1.5">
            <button
              aria-label={panelLebar ? "Sembunyikan" : "Perluas"}
              aria-pressed={panelLebar}
              className={`${iconButton} rounded-full border border-line bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]`}
              onClick={() => setPanelLebar((sebelumnya) => !sebelumnya)}
              type="button"
            >
              <IkonUkuranPanel besar={panelLebar} />
            </button>
            <button
              aria-label="Tutup Asisten Sajiola"
              className={`${iconButton} rounded-full border border-line bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]`}
              onClick={tutupPanel}
              type="button"
            >
              <X aria-hidden="true" size={17} />
            </button>
          </div>
        </header>

        <section
          aria-label={panelTerbaru ? "Percakapan terbaru" : "Percakapan"}
          className="min-h-0 flex-1 overflow-y-auto px-5 py-6"
        >
          {panelTerbaru ? (
            <div className="grid h-full content-center justify-items-center gap-3 text-center">
              <ClockCounterClockwise
                aria-hidden="true"
                className="text-muted"
                size={24}
              />
              <h2 className="text-[16px] font-medium text-ink">
                Belum ada percakapan terbaru
              </h2>
              <p className="max-w-[260px] text-[13px] leading-5 text-muted">
                Percakapan hanya tersedia di sesi ini dan belum ada yang
                dikirim.
              </p>
            </div>
          ) : (
            <div className="grid h-full content-center justify-items-center gap-3 text-center">
              <Image
                alt=""
                className="size-10"
                height={1254}
                src="/assets/sajiola-maskot.png"
                width={1254}
              />
              <h2 className="max-w-[280px] text-[22px] leading-7 font-medium text-ink">
                Dari mana sebaiknya kita mulai?
              </h2>
            </div>
          )}
        </section>

        <footer className="shrink-0 p-3">
          <DaftarLampiran lampiran={lampiran} onHapus={hapusLampiran} />
          <div className="rounded-[22px] border border-line bg-white px-3 pt-2.5 pb-2 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <label className="block min-h-12">
              <span className="sr-only">Prompt Asisten Sajiola</span>
              <textarea
                aria-describedby="asisten-belum-tersedia"
                className={`min-h-12 max-h-28 w-full resize-none bg-transparent text-[13px] leading-5 text-ink outline-none placeholder:text-muted ${focusRing}`}
                onChange={(event) => setPrompt(event.currentTarget.value)}
                placeholder={
                  modeAplikasi
                    ? "Buat aplikasi dengan Asisten Sajiola"
                    : "Bekerja dengan Asisten Sajiola"
                }
                ref={inputPanelRef}
                rows={2}
                value={prompt}
              />
            </label>
            <div className="mt-1 flex h-8 items-center justify-between gap-1">
              <Image
                alt=""
                className="size-6"
                height={1254}
                src="/assets/sajiola-maskot.png"
                width={1254}
              />
              <div className="flex items-center gap-1">
                <MenuTambahan
                  idModeAplikasi="mode-aplikasi-panel"
                  modeAplikasi={modeAplikasi}
                  onModeAplikasiChange={setModeAplikasi}
                  onPilihFile={pilihFile}
                  panelBuka={panelBuka}
                />
                <button
                  aria-describedby="asisten-belum-tersedia"
                  aria-label="Dikte, segera hadir"
                  className={iconButton}
                  disabled
                  type="button"
                >
                  <Microphone aria-hidden="true" size={18} />
                </button>
                <button
                  aria-describedby="asisten-belum-tersedia"
                  aria-label="Mode suara, segera hadir"
                  className={iconButton}
                  disabled
                  type="button"
                >
                  <Waveform aria-hidden="true" size={18} />
                </button>
                {prompt ? (
                  <button
                    aria-describedby="asisten-belum-tersedia"
                    aria-label="Kirim, provider belum tersedia"
                    className={iconButton}
                    disabled
                    type="button"
                  >
                    <svg
                      aria-hidden="true"
                      className="size-[18px]"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.6"
                      viewBox="0 0 20 20"
                    >
                      <path d="m3.5 10 13-6-4 13-2.5-5.5L3.5 10Z" />
                      <path d="m10 11.5 6.5-7.5" />
                    </svg>
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </footer>
        </aside>
      ) : null}
    </div>
  );
}
