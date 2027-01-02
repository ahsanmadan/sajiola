"use client";

import {
  ArrowsInSimple,
  ArrowsOutSimple,
  ArrowUp,
  CalendarX,
  CaretDown,
  ClockCounterClockwise,
  ForkKnife,
  MapPin,
  NotePencil,
  Paperclip,
  Plus,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as TekanTombol,
  type MouseEvent,
} from "react";
import { flushSync } from "react-dom";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import { KabarDikte, TombolDikte, useDikte } from "../asisten/dikte";
import { LatarBumbu } from "../asisten/latar-bumbu";
import { BarisLampiran, jenisDiterima, useLampiran } from "../asisten/lampiran-ui";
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

/** Lebar panel beserta celahnya. */
const LEBAR_PANEL = 360;
const LAMA_PANEL = 340;
const gerakPanel = { duration: LAMA_PANEL, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const geserPanel =
  "transition-[translate] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
const tombolKepala = `grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] border-0 bg-transparent p-0 text-ink transition-colors hover:bg-[#17231b]/10 active:bg-[#17231b]/15 max-md:size-10 motion-reduce:transition-none [&>svg]:transition-transform [&>svg]:duration-300 motion-reduce:[&>svg]:transition-none ${focusRing}`;

/** Awal kalimat, tinggal dilengkapi lalu dikirim. */
const pintasan = [
  { label: "Menu baru", awal: "Buat menu baru: ", Ikon: ForkKnife },
  { label: "Area kirim", awal: "Tambahkan area kirim ", Ikon: MapPin },
  { label: "Hari libur", awal: "Tambahkan hari libur dapur tanggal ", Ikon: CalendarX },
] as const;

const barisMenu = `flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-2.5 text-left text-[13.5px] leading-5 whitespace-nowrap text-ink transition-colors hover:bg-[#f1f3ef] active:bg-[#e4eeda] max-md:h-11 motion-reduce:transition-none ${focusRing}`;

function isTargetSaran(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.dataset.promptUtama === "true" ||
      target.dataset.saranCepat === "true")
  );
}

function MenuTambahan({
  align = "end",
  onPilih,
  onUnggah,
  panelBuka,
}: {
  align?: "start" | "end";
  onPilih: (awal: string) => void;
  onUnggah: () => void;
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
          aria-label="Tambah foto, file, atau pintasan"
          className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink max-md:size-10 hover:bg-black/5 active:bg-black/10 ${focusRing}`}
          type="button"
        >
          <Plus
            aria-hidden="true"
            className={`pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${menuBuka ? "rotate-45" : ""}`}
            size={18}
          />
        </button>
      </AnimatePopover.Trigger>
      <AnimatePopover.Portal>
        <AnimatePopover.Content
          align={align}
          className="z-20 w-[212px] rounded-[20px] border border-line bg-white p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          onCloseAutoFocus={(event) => event.preventDefault()}
          side="top"
          sideOffset={8}
        >
          <button
            className={barisMenu}
            onClick={() => {
              setMenuBuka(false);
              onUnggah();
            }}
            type="button"
          >
            <Paperclip aria-hidden="true" size={18} />
            Tambah foto atau file
          </button>
          <div aria-hidden="true" className="mx-2.5 my-1 border-t border-line" />
          {pintasan.map(({ label, awal, Ikon }) => (
            <button
              className={barisMenu}
              key={label}
              onClick={() => {
                setMenuBuka(false);
                onPilih(awal);
              }}
              type="button"
            >
              <Ikon aria-hidden="true" size={18} />
              {label}
            </button>
          ))}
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
  const dikte = useDikte(setPrompt);
  const lampiran = useLampiran();
  const bisaKirim = lampiran.siap !== null && (prompt.trim() !== "" || lampiran.siap.length > 0);
  const pilihBerkasRef = useRef<HTMLInputElement>(null);
  const [saranAktif, setSaranAktif] = useState(0);
  const [inputFokus, setInputFokus] = useState(false);
  const inputUtamaRef = useRef<HTMLTextAreaElement>(null);
  const inputPanelRef = useRef<HTMLTextAreaElement>(null);
  const panelJudulRef = useRef<HTMLButtonElement>(null);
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
  const saranTerbuka = inputFokus && !prompt && lampiran.daftar.length === 0 && !panelBuka && !dikte.mendengar;

  useEffect(() => {
    if (prompt || inputFokus || panelBuka) return;

    const interval = window.setInterval(() => {
      setSaranAktif((sekarang) => (sekarang + 1) % daftarSaran.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [daftarSaran.length, inputFokus, panelBuka, prompt]);

  useEffect(() => {
    if (panelBuka) {
      // Panelnya masih di luar layar, jadi jangan sampai halaman ikut bergulir ke sana.
      (panelTerbaru ? panelJudulRef : inputPanelRef).current?.focus({ preventScroll: true });
    } else if (panelSebelumnyaBuka.current) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    panelSebelumnyaBuka.current = panelBuka;
  }, [panelBuka, panelTerbaru]);

  useEffect(() => {
    if (panelBuka || !panelTerpasang) return;
    const timer = window.setTimeout(() => setPanelTerpasang(false), LAMA_PANEL);
    return () => window.clearTimeout(timer);
  }, [panelBuka, panelTerpasang]);

  // Tata letak berubah sekali saja, lalu isinya meluncur dari tempat lamanya. Menganimasikan
  // lebarnya membuat seluruh halaman dihitung ulang di setiap frame.
  const isiRef = useRef<HTMLDivElement>(null);
  const bukaTerakhir = useRef(false);
  useLayoutEffect(() => {
    if (panelBuka === bukaTerakhir.current) return;
    bukaTerakhir.current = panelBuka;
    if (!window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches) return;
    const geser = (panelBuka ? 1 : -1) * (LEBAR_PANEL / 2);
    isiRef.current?.animate([{ transform: `translateX(${geser}px)` }, { transform: "none" }], gerakPanel);
  }, [panelBuka]);

  const panelRef = useRef<HTMLElement>(null);
  function ubahLebar() {
    const lebar = !panelLebar;
    flushSync(() => setPanelLebar(lebar));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panelRef.current?.animate(
      lebar
        ? [
            { clipPath: `inset(0 0 0 calc(100% - ${LEBAR_PANEL - 4}px) round 20px)` },
            { clipPath: "inset(0 round 20px)" },
          ]
        : [{ opacity: 0.5 }, { opacity: 1 }],
      gerakPanel,
    );
  }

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
    if (!lampiran.siap || !asisten.kirim(teks, lampiran.siap)) return;
    dikte.batal();
    lampiran.kosongkan();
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
    if (!bisaKirim || !lampiran.siap) return;
    dikte.batal();
    lampiran.kosongkan();
    setPrompt("");
    tampilkanPanel();
    void asisten.mulai(teks, lampiran.siap);
  }

  function tekanEnter(event: TekanTombol<HTMLTextAreaElement>, kirimkan: (teks: string) => void) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    kirimkan(prompt);
  }

  /** Mengetik mengambil alih, supaya ucapan berikutnya tidak menimpa suntingan. */
  function ketik(teks: string) {
    if (dikte.mendengar) dikte.batal();
    setPrompt(teks);
  }

  function pakaiPintasan(awal: string) {
    ketik(awal);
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
    setPanelBuka(true);
  }

  return (
    <div
      className={`relative flex w-full items-stretch ${panelTerpasang ? "overflow-hidden" : ""} ${
        panelBuka
          ? "h-[calc(100dvh-8px)] min-h-0 bg-[#0a0a0a] max-md:h-[calc(100dvh-56px-var(--nav-ponsel))]"
          : "min-h-[calc(100dvh-8px)] bg-white"
      }`}
    >
      <section
        aria-hidden={panelLebar}
        className={`relative z-[2] min-w-0 flex-1 bg-white ${
          panelBuka ? "h-full min-h-0 overflow-hidden rounded-r-[20px] max-md:hidden" : ""
        } ${panelLebar ? "invisible [transition:visibility_0s_320ms] motion-reduce:[transition:none]" : ""}`}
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
            <div className="beranda-masuk" ref={isiRef}>
            <div className="px-5 pt-12 pb-10 md:px-8 md:pt-[128px]">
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
                <div className="min-h-[112px] rounded-[26px] border border-line bg-white px-3 py-[11px] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                  <BarisLampiran className="px-0.5 pt-1.5 pb-1" lampiran={lampiran} />
                  <label className="relative block h-14">
                    <span className="sr-only">Prompt Asisten Sajiola</span>
                    <textarea
                      aria-controls="beranda-saran-cepat"
                      aria-expanded={saranTerbuka}
                      className={`relative z-10 block h-full w-full resize-none bg-transparent p-0 pt-2 pl-1 text-left font-sans text-[15px] leading-6 font-normal tracking-normal text-ink outline-none ${focusRing}`}
                      data-prompt-utama="true"
                      onChange={(event) => ketik(event.currentTarget.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape" && saranTerbuka) {
                          event.preventDefault();
                          inputUtamaRef.current?.blur();
                          return;
                        }
                        tekanEnter(event, kirimBaru);
                      }}
                      onPaste={lampiran.tempel}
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
                              !inputFokus && !dikte.mendengar && saranAktif === index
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
                            inputFokus || dikte.mendengar
                              ? "opacity-100 blur-0"
                              : "opacity-0 blur-[6px]"
                          }`}
                        >
                          {dikte.mendengar ? "Mendengarkan, silakan bicara" : "Bekerja dengan Asisten Sajiola"}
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
                        onUnggah={() => pilihBerkasRef.current?.click()}
                        panelBuka={panelBuka}
                      />
                      <TombolDikte dikte={dikte} tulisan={prompt} />
                      {prompt.trim() || lampiran.daftar.length > 0 ? (
                        <TombolKirim
                          kosong={!bisaKirim}
                          onBerhenti={asisten.berhenti}
                          onKirim={() => kirimBaru(prompt)}
                          sibuk={false}
                        />
                      ) : null}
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

                <KabarDikte className="pt-3" dikte={dikte} />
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
          </div>
    </section>
      {panelBuka ? (
        <>
          <div aria-hidden="true" className="w-[360px] shrink-0 max-md:hidden" />
          {/* Tepi halaman yang mundur bersama datangnya panel. */}
          <div
            aria-hidden="true"
            className={`absolute inset-y-0 right-0 z-[1] w-[380px] -translate-x-[360px] rounded-r-[20px] bg-white starting:translate-x-0 max-md:hidden ${geserPanel}`}
          />
        </>
      ) : null}
      {panelTerpasang ? (
        <aside
          aria-hidden={!panelBuka}
          aria-label="Asisten Sajiola"
          className={`asisten-bermotif absolute top-0 right-0 isolate z-10 flex h-[calc(100dvh-8px)] max-w-full flex-col overflow-hidden rounded-[20px] border border-line bg-[#e4eeda] shadow-[0_4px_20px_rgba(0,0,0,0.1)] starting:translate-x-full max-md:h-[calc(100dvh-56px-var(--nav-ponsel))] max-md:w-full ${geserPanel} ${
            panelLebar ? "w-full" : "w-[356px]"
          } ${panelBuka ? "" : "translate-x-full"}`}
          id="beranda-sidekick-panel"
          inert={!panelBuka}
          ref={panelRef}
        >
          <LatarBumbu />
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 pr-2 pl-1.5">
          <h2 className="m-0 min-w-0">
            <button
              aria-expanded={panelTerbaru}
              className={`flex h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-[10px] border-0 bg-transparent px-2.5 text-[15px] font-medium tracking-[-0.01em] text-ink transition-colors hover:bg-[#17231b]/10 active:bg-[#17231b]/15 max-md:h-10 motion-reduce:transition-none ${focusRing}`}
              onClick={() => setPanelTerbaru((sebelumnya) => !sebelumnya)}
              ref={panelJudulRef}
              title="Obrolan terbaru"
              type="button"
            >
              <span className="truncate">
                {asisten.pesan.length > 0 ? judulObrolan(asisten.pesan) : "Asisten Sajiola"}
              </span>
              <span className="sr-only">, obrolan terbaru</span>
              <CaretDown
                aria-hidden="true"
                className={`shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${panelTerbaru ? "rotate-180" : ""}`}
                size={14}
              />
            </button>
          </h2>
          <div className="flex shrink-0 items-center">
            {asisten.pesan.length > 0 ? (
              <button
                aria-label="Obrolan baru"
                className={tombolKepala}
                onClick={() => {
                  setPrompt("");
                  void asisten.baru();
                  setPanelTerbaru(false);
                  inputPanelRef.current?.focus();
                }}
                title="Obrolan baru"
                type="button"
              >
                <NotePencil aria-hidden="true" size={19} />
              </button>
            ) : null}
            <button
              aria-label={panelLebar ? "Sembunyikan" : "Perluas"}
              aria-pressed={panelLebar}
              className={`${tombolKepala} hover:[&>svg]:scale-[1.18]`}
              onClick={ubahLebar}
              title={panelLebar ? "Kecilkan" : "Perluas"}
              type="button"
            >
              {panelLebar ? (
                <ArrowsInSimple aria-hidden="true" size={19} />
              ) : (
                <ArrowsOutSimple aria-hidden="true" size={19} />
              )}
            </button>
            <button
              aria-label="Tutup Asisten Sajiola"
              className={`${tombolKepala} hover:[&>svg]:rotate-90`}
              onClick={tutupPanel}
              title="Tutup"
              type="button"
            >
              <X aria-hidden="true" size={19} />
            </button>
          </div>
        </header>

        {panelTerbaru ? (
          <section
            aria-label="Obrolan terbaru"
            className="min-h-0 flex-1 overflow-y-auto px-3 py-1"
          >
            <div className="beranda-saran-masuk mx-auto max-w-[680px] rounded-[18px] bg-white p-1.5">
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
            </div>
          </section>
        ) : (
          <Percakapan asisten={asisten} className="min-h-0 flex-1 px-4 py-4">
            <div className="mx-auto flex min-h-full max-w-[680px] flex-col justify-end gap-4">
              <div className="flex items-end gap-2.5">
                <Maskot className="w-14 shrink-0" suasana={suasana} />
                <h2 className="asisten-balon max-w-[200px] origin-bottom-left rounded-[20px] rounded-bl-md bg-white px-[17px] py-3 text-base leading-[22px] font-medium text-ink">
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

        <footer className="shrink-0 p-3">
          <KabarDikte className="mx-auto mb-2 max-w-[704px] rounded-[20px] bg-white py-3 pr-3 pl-2" dikte={dikte} />
          <div className="mx-auto max-w-[704px] rounded-[24px] border border-white bg-white p-1.5 shadow-[0_4px_18px_rgba(53,104,74,0.14)] transition-colors focus-within:border-accent motion-reduce:transition-none">
            <BarisLampiran className="px-1.5 pt-1.5 pb-2" lampiran={lampiran} />
            <div className="flex items-end gap-1 max-md:gap-0">
            <MenuTambahan
              align="start"
              onPilih={pakaiPintasan}
              onUnggah={() => pilihBerkasRef.current?.click()}
              panelBuka={panelBuka}
            />
            <label className="flex min-w-0 flex-1">
              <span className="sr-only">Prompt Asisten Sajiola</span>
              <textarea
                className={`field-sizing-content max-h-32 min-h-8 w-full resize-none bg-transparent px-1 py-1.5 text-[13px] leading-5 text-ink outline-none placeholder:text-muted max-md:min-h-10 max-md:py-2.5 ${focusRing}`}
                onChange={(event) => ketik(event.currentTarget.value)}
                onKeyDown={(event) => tekanEnter(event, kirim)}
                placeholder={dikte.mendengar ? "Mendengarkan, silakan bicara" : "Bekerja dengan Asisten Sajiola"}
                onPaste={lampiran.tempel}
                ref={inputPanelRef}
                rows={1}
                value={prompt}
              />
            </label>
            <TombolDikte className="max-md:size-10" dikte={dikte} tulisan={prompt} />
            {prompt.trim() || lampiran.daftar.length > 0 || asisten.sibuk ? (
              <TombolKirim
                kosong={!bisaKirim}
                onBerhenti={asisten.berhenti}
                onKirim={() => kirim(prompt)}
                sibuk={asisten.sibuk}
              />
            ) : null}
            </div>
          </div>
        </footer>
        </aside>
      ) : null}
      <input
        accept={jenisDiterima}
        aria-label="Pilih foto atau file"
        className="hidden"
        multiple
        onChange={(event) => {
          lampiran.tambah([...(event.currentTarget.files ?? [])]);
          // Supaya berkas yang sama bisa dipilih lagi.
          event.currentTarget.value = "";
          (panelBuka ? inputPanelRef : inputUtamaRef).current?.focus();
        }}
        ref={pilihBerkasRef}
        type="file"
      />
    </div>
  );
}
