"use client";

import {
  ArrowUp,
  ClockCounterClockwise,
  Microphone,
  NotePencil,
  Plus,
  Waveform,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as TekanTombol,
  type MouseEvent,
} from "react";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import { Maskot } from "../asisten/maskot";
import { Percakapan, TombolKirim, useSuasana } from "../asisten/percakapan";
import { judulObrolan } from "../asisten/riwayat";
import { saranAwal, susunSaran } from "../asisten/saran";
import { DaftarTerbaru } from "../asisten/terbaru";
import { useAsisten } from "../asisten/use-asisten";
import { useMenuCatalog } from "../menu/menu-catalog";
import { menuDescriptionText } from "../menu/menu-utils";
import { useUsaha } from "../pengaturan/components/use-draf";
import { BerandaSetup } from "./beranda-setup";
import { useBeranda } from "./use-beranda";
import { Tulang } from "./rangka";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const iconButton = `grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-ink hover:bg-black/5 active:bg-black/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${focusRing}`;

/** Awal kalimat, tinggal dilengkapi lalu dikirim. */
const pintasan = [
  { label: "Menu baru", awal: "Buat menu baru: " },
  { label: "Deskripsi menu", awal: "Tulis deskripsi untuk menu " },
  { label: "Fakta toko", awal: "Catat fakta toko: " },
  { label: "Area kirim", awal: "Tambahkan area kirim " },
  { label: "Hari libur", awal: "Tambahkan hari libur dapur tanggal " },
] as const;

function isTargetSaran(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.dataset.promptUtama === "true" ||
      target.dataset.saranCepat === "true")
  );
}

function MenuTambahan({
  onPilih,
  panelBuka,
}: {
  onPilih: (awal: string) => void;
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
          aria-label="Pintasan dan file"
          className={`flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink hover:bg-black/5 active:bg-black/10 ${focusRing}`}
          type="button"
        >
          <Plus aria-hidden="true" className="pointer-events-none" size={18} />
        </button>
      </AnimatePopover.Trigger>
      <AnimatePopover.Portal>
        <AnimatePopover.Content
          align="end"
          className="z-20 w-60 rounded-2xl border border-line bg-white p-2 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          onCloseAutoFocus={(event) => event.preventDefault()}
          side="top"
          sideOffset={8}
        >
          <p className="px-2.5 py-1 text-[11px] font-medium text-muted">Siapkan</p>
          {pintasan.map(({ label, awal }) => (
            <button
              className={`flex h-8 w-full cursor-pointer items-center rounded-lg px-2.5 text-left text-[13px] leading-4 text-ink hover:bg-black/5 active:bg-black/10 max-md:h-10 ${focusRing}`}
              key={label}
              onClick={() => {
                setMenuBuka(false);
                onPilih(awal);
              }}
              type="button"
            >
              {label}
            </button>
          ))}
          <div aria-hidden="true" className="my-1 border-t border-line" />
          <button
            className="flex h-8 w-full items-center justify-between rounded-lg px-2.5 text-left text-[13px] leading-4 text-muted disabled:cursor-not-allowed"
            disabled
            type="button"
          >
            Unggah file <span className="text-[11px]">Segera hadir</span>
          </button>
        </AnimatePopover.Content>
      </AnimatePopover.Portal>
    </AnimatePopover.Root>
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
  const asisten = useAsisten();
  const suasana = useSuasana(asisten);
  const { menus } = useMenuCatalog();
  const [panelBuka, setPanelBuka] = useState(false);
  const [panelTerpasang, setPanelTerpasang] = useState(false);
  const [panelLebar, setPanelLebar] = useState(false);
  const [panelTerbaru, setPanelTerbaru] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [saranAktif, setSaranAktif] = useState(0);
  const [inputFokus, setInputFokus] = useState(false);
  const inputUtamaRef = useRef<HTMLTextAreaElement>(null);
  const inputPanelRef = useRef<HTMLTextAreaElement>(null);
  const panelKembaliRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelSebelumnyaBuka = useRef(false);
  // `isi` baru ada di browser, jadi deskripsi menu aman dibaca di sini.
  const daftarSaran = beranda.isi
    ? susunSaran({
        ...beranda.isi,
        menu: menus.map((m) => ({
          nama: m.name,
          deskripsi: menuDescriptionText(m.description),
        })),
      })
    : saranAwal;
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

  function kirim(teks: string) {
    if (!asisten.kirim(teks)) return;
    setPrompt("");
    tampilkanPanel();
  }

  /** Balon saran meluncur ke tempat pesannya di obrolan. */
  function kirimSaran(event: MouseEvent<HTMLButtonElement>, teks: string) {
    const asal = event.currentTarget.getBoundingClientRect();
    kirim(teks);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.requestAnimationFrame(() => {
      const pesan = document.querySelector("#beranda-sidekick-panel [role=log] > p");
      if (!pesan) return;
      const tujuan = pesan.getBoundingClientRect();
      pesan.animate(
        [
          {
            opacity: 1,
            transform: `translate(${asal.right - tujuan.right}px, ${asal.top - tujuan.top}px)`,
          },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    });
  }

  /** Dari kotak di tengah halaman selalu mulai obrolan baru. */
  function kirimBaru(teks: string) {
    if (!teks.trim()) return;
    setPrompt("");
    tampilkanPanel();
    void asisten.mulai(teks);
  }

  function tekanEnter(event: TekanTombol<HTMLTextAreaElement>, kirimkan: (teks: string) => void) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    kirimkan(prompt);
  }

  function pakaiPintasan(awal: string) {
    setPrompt(awal);
    window.requestAnimationFrame(() => {
      const isian = panelBuka ? inputPanelRef.current : inputUtamaRef.current;
      isian?.focus();
      isian?.setSelectionRange(awal.length, awal.length);
    });
  }

  function bukaPanel(event: MouseEvent<HTMLButtonElement>, terbaru = false) {
    triggerRef.current = event.currentTarget;
    tampilkanPanel(terbaru);
  }

  function tampilkanPanel(terbaru = false) {
    setInputFokus(false);
    setPanelTerbaru(terbaru);
    setPanelTerpasang(true);
    window.requestAnimationFrame(() => setPanelBuka(true));
  }

  return (
    <div
      className={`flex w-full items-stretch transition-[gap] duration-200 [transition-timing-function:cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none ${
        panelTerpasang
          ? "h-[calc(100dvh-8px)] min-h-0 gap-1 overflow-hidden bg-[#0a0a0a] max-md:h-[calc(100dvh-58px)]"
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
                className={`rounded-[4px] text-ink underline decoration-dotted decoration-[2px] underline-offset-[6px] transition-colors duration-150 hover:text-accent motion-reduce:transition-none ${usaha ? "" : "inline-block"} ${focusRing}`}
                href="/dashboard/pengaturan"
              >
                {usaha ? (
                  usaha.nama || "Katering Anda"
                ) : (
                  <Tulang className="h-6 w-56 align-middle" />
                )}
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
                      aria-expanded={saranTerbuka}
                      className={`relative z-10 block h-full w-full resize-none bg-transparent p-0 pt-2 pl-1 text-left font-sans text-[15px] leading-6 font-normal tracking-normal text-ink outline-none ${focusRing}`}
                      data-prompt-utama="true"
                      onChange={(event) => setPrompt(event.currentTarget.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape" && saranTerbuka) {
                          event.preventDefault();
                          inputUtamaRef.current?.blur();
                          return;
                        }
                        tekanEnter(event, kirimBaru);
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
                    <Maskot className="ml-1 w-8" suasana={suasana} />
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
                        onPilih={pakaiPintasan}
                        panelBuka={panelBuka}
                      />
                      <button
                        aria-label="Dikte, segera hadir"
                        className={iconButton}
                        disabled
                        type="button"
                      >
                        <Microphone aria-hidden="true" size={18} />
                      </button>
                      {prompt.trim() ? (
                        <TombolKirim
                          kosong={false}
                          onBerhenti={asisten.berhenti}
                          onKirim={() => kirimBaru(prompt)}
                          sibuk={false}
                        />
                      ) : (
                        <button
                          aria-label="Mode suara, segera hadir"
                          className={iconButton}
                          disabled
                          type="button"
                        >
                          <Waveform aria-hidden="true" size={18} />
                        </button>
                      )}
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
                        aria-label={`Tanyakan: ${saran}`}
                        className={`group flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 px-2.5 text-left text-[13px] leading-4 font-medium text-muted transition-colors duration-100 hover:bg-black/[0.04] hover:text-ink active:bg-black/10 ${focusRing} ${
                          saranTerbuka ? "beranda-saran-masuk" : "opacity-0"
                        }`}
                        data-saran-cepat="true"
                        onClick={() => kirimBaru(saran)}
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
              </div>
            ) : null}
            <div className="mx-auto mt-[72px] w-full max-w-[932px]">
              <BerandaSetup {...beranda} />
            </div>
            </div>
          </div>
          </div>
    </section>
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
          } ${panelBuka ? "max-md:ml-0 max-md:h-[calc(100dvh-58px)] max-md:w-auto max-md:flex-1" : ""}`}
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
                  void asisten.baru();
                  setPanelTerbaru(false);
                }}
                type="button"
              >
                <Plus aria-hidden="true" size={17} />
              </button>
            </div>
          ) : asisten.pesan.length > 0 ? (
            <div className="flex min-w-0 flex-1 items-center gap-2 pr-2">
              <button
                aria-label="Obrolan terbaru"
                className={`${iconButton} rounded-full border border-line bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]`}
                onClick={() => setPanelTerbaru(true)}
                type="button"
              >
                <ClockCounterClockwise aria-hidden="true" size={17} />
              </button>
              <h2 className="min-w-0 truncate text-[13px] font-medium text-ink">
                {judulObrolan(asisten.pesan)}
              </h2>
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
          <div className="flex shrink-0 items-center gap-1.5">
            {asisten.pesan.length > 0 && !panelTerbaru ? (
              <button
                aria-label="Obrolan baru"
                className={`${iconButton} rounded-full border border-line bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]`}
                onClick={() => {
                  void asisten.baru();
                  inputPanelRef.current?.focus();
                }}
                type="button"
              >
                <NotePencil aria-hidden="true" size={17} />
              </button>
            ) : null}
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

        {panelTerbaru ? (
          <section
            aria-label="Obrolan terbaru"
            className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
          >
            <DaftarTerbaru
              aktif={asisten.pesan[0]?.id}
              onBuka={(obrolan) => {
                void asisten.buka(obrolan);
                setPanelTerbaru(false);
              }}
              onHapus={(id) => {
                if (asisten.pesan[0]?.id === id) void asisten.baru();
              }}
            />
          </section>
        ) : (
          <Percakapan asisten={asisten} className="min-h-0 flex-1 px-4 py-4">
            <div className="mx-auto flex min-h-full max-w-[680px] flex-col justify-end gap-4">
              <div className="flex items-end gap-2.5">
                <Maskot className="w-14 shrink-0" suasana={suasana} />
                <h2 className="asisten-balon max-w-[200px] origin-bottom-left rounded-[20px] rounded-bl-md bg-[#f1f3ef] px-[17px] py-3 text-base leading-[22px] font-medium text-ink">
                  Dari mana sebaiknya kita mulai?
                </h2>
              </div>
              <ul
                aria-label="Saran pertanyaan"
                className="m-0 flex list-none flex-col items-end gap-1.5 p-0 max-md:gap-2"
              >
                {daftarSaran.map((saran, index) => (
                  <li
                    className="asisten-balon max-w-full origin-bottom-right"
                    key={saran}
                    style={{ animationDelay: `${150 + index * 70}ms` }}
                  >
                    {/* Di ponsel bidang sentuhnya dilebihkan tanpa membesarkan balon. */}
                    <button
                      className={`group/saran relative flex min-h-8 cursor-pointer items-center rounded-2xl rounded-br-[5px] border border-[#c9d6c4] bg-white px-3 py-1 text-left text-[12.5px] leading-[18px] font-medium text-[#2c4a36] transition-colors duration-200 hover:border-[#1d3a28] hover:bg-[#1d3a28] hover:text-white focus-visible:border-[#1d3a28] focus-visible:bg-[#1d3a28] focus-visible:text-white active:bg-[#14291c] max-md:min-h-9 max-md:before:absolute max-md:before:-inset-1 motion-reduce:transition-none ${focusRing}`}
                      onClick={(event) => kirimSaran(event, saran)}
                      type="button"
                    >
                      {saran}
                      <ArrowUp
                        aria-hidden="true"
                        className="ml-0 w-0 shrink-0 opacity-0 transition-[width,margin,opacity] duration-200 group-hover/saran:ml-1.5 group-hover/saran:w-3.5 group-hover/saran:opacity-100 group-focus-visible/saran:ml-1.5 group-focus-visible/saran:w-3.5 group-focus-visible/saran:opacity-100 motion-reduce:transition-none"
                        size={14}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Percakapan>
        )}

        <footer className={`shrink-0 p-3 ${panelTerbaru ? "hidden" : ""}`}>
          <div className="mx-auto max-w-[704px] rounded-[22px] border border-line bg-white px-3 pt-2.5 pb-2 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <label className="block min-h-12">
              <span className="sr-only">Prompt Asisten Sajiola</span>
              <textarea
                className={`min-h-12 max-h-28 w-full resize-none bg-transparent text-[13px] leading-5 text-ink outline-none placeholder:text-muted ${focusRing}`}
                onChange={(event) => setPrompt(event.currentTarget.value)}
                onKeyDown={(event) => tekanEnter(event, kirim)}
                placeholder="Bekerja dengan Asisten Sajiola"
                ref={inputPanelRef}
                rows={2}
                value={prompt}
              />
            </label>
            <div className="mt-1 flex h-8 items-center justify-between gap-1">
              <Maskot className="ml-0.5 w-8" suasana={suasana} />
              <div className="flex items-center gap-1">
                <MenuTambahan
                  onPilih={pakaiPintasan}
                  panelBuka={panelBuka}
                />
                <button
                  aria-label="Dikte, segera hadir"
                  className={iconButton}
                  disabled
                  type="button"
                >
                  <Microphone aria-hidden="true" size={18} />
                </button>
                <button
                  aria-label="Mode suara, segera hadir"
                  className={iconButton}
                  disabled
                  type="button"
                >
                  <Waveform aria-hidden="true" size={18} />
                </button>
                {prompt.trim() || asisten.sibuk ? (
                  <TombolKirim
                    kosong={!prompt.trim()}
                    onBerhenti={asisten.berhenti}
                    onKirim={() => kirim(prompt)}
                    sibuk={asisten.sibuk}
                  />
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
