"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AgentikIcon } from "../components/agentik-icon";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { useMenuCatalog } from "../menu/menu-catalog";
import { menuDescriptionText } from "../menu/menu-utils";
import { useAgenticFacts } from "./agentic-facts";
import { DetailPanel } from "./agentik-ui";
import { AssistantBar } from "./assistant-bar";

const focusClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const actionClassName = `inline-flex min-h-11 items-center rounded-full bg-[#101010] px-4 text-sm font-medium text-white no-underline transition-colors hover:bg-[#303030] motion-reduce:transition-none md:min-h-8 ${focusClassName}`;
const stepButtonClassName = `grid size-11 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-[#f2f2f2] motion-reduce:transition-none md:size-8 ${focusClassName}`;
const rowClassName = `flex min-h-11 w-full border-0 cursor-pointer items-center justify-between gap-3 rounded-lg px-2 text-left text-sm text-ink transition-colors hover:bg-[#f2f2f2] data-[popup-open]:bg-[#f2f2f2] motion-reduce:transition-none md:min-h-9 ${focusClassName}`;

type SlideCustom = { direction: number; time: number };
const slideEase: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

// direction 1 = maju, -1 = mundur; time 0 saat reduceMotion
const slideVariants: Variants = {
  enter: ({ direction }: SlideCustom) =>
    direction > 0
      ? { y: 8, scale: 0.985, zIndex: 0 }
      : { y: -20, scale: 0.992, opacity: 0, zIndex: 2 },
  visible: ({ direction, time }: SlideCustom) =>
    direction > 0
      ? {
          y: 0,
          scale: 1,
          opacity: 1,
          zIndex: 0,
          pointerEvents: "auto" as const,
          transition: { default: { duration: 0.33 * time, ease: slideEase }, zIndex: { duration: 0 } },
        }
      : {
          y: 0,
          scale: 1,
          opacity: 1,
          zIndex: 2,
          pointerEvents: "auto" as const,
          transition: {
            default: { duration: 0.43 * time, ease: slideEase },
            opacity: { duration: 0.15 * time, ease: slideEase },
            zIndex: { duration: 0 },
          },
        },
  exit: ({ direction, time }: SlideCustom) =>
    direction > 0
      ? {
          y: -24,
          opacity: 0,
          zIndex: 1,
          pointerEvents: "none" as const,
          transition: { default: { duration: 0.23 * time, ease: slideEase }, zIndex: { duration: 0 } },
        }
      : {
          y: 8,
          opacity: 0,
          zIndex: 0,
          pointerEvents: "none" as const,
          transition: { default: { duration: 0.25 * time, ease: slideEase }, zIndex: { duration: 0 } },
        },
};

export function AgenticDashboard({ developmentMode }: { developmentMode: boolean }) {
  const { menus, categories, ready: catalogReady, storageWarning } = useMenuCatalog();
  const { facts, ready: factsReady, warning: factsWarning } = useAgenticFacts();
  // serial: setiap perpindahan dapat key baru agar card yang sedang keluar tidak dipakai ulang
  const [[step, direction, serial], setSlide] = useState([0, 1, 0]);
  const reduceMotion = useReducedMotion();

  const ready = catalogReady && factsReady;
  const activeMenus = menus.filter((menu) => menu.status === "Aktif");
  const publishedFacts = facts.filter((fact) => fact.published);

  const headline = !ready
    ? "Memeriksa menu dan fakta tokomu..."
    : !activeMenus.length
      ? "Asisten belum punya menu aktif untuk diceritakan"
      : !publishedFacts.length
        ? "Menumu sudah terbaca, tetapi fakta toko belum diaktifkan"
        : "Asisten siap menjawab dari menu dan fakta tokomu";

  const cards = [
    {
      image: "/assets/agentik/slide-1.png",
      imageClassName: "sm:-top-[30px] sm:-right-[60px] sm:size-[360px]",
      title: "Lengkapi basis pengetahuan",
      body: "Tulis jam antar, minimum porsi, dan aturan pembatalan agar asisten tidak menebak.",
      meta: ready ? `${publishedFacts.length} dari ${facts.length} fakta aktif` : "Memuat fakta...",
      action: "Kelola fakta",
      href: "/dashboard/agentik/basis-pengetahuan",
    },
    {
      image: "/assets/agentik/slide-2.png",
      imageClassName: "sm:-top-[34px] sm:-right-[60px] sm:size-[330px]",
      title: "Periksa menu yang dibaca asisten",
      body: "Hanya menu berstatus Aktif yang ikut dikirim, beserta harga dan ukuran porsinya.",
      action: "Buka menu",
      href: "/dashboard/menu",
    },
    {
      image: "/assets/agentik/slide-3.png",
      imageClassName: "sm:-top-[16px] sm:-right-[36px] sm:size-[300px]",
      title: "Tinjau kebijakan toko",
      body: "Perbarui kebijakan tokomu agar tetap sesuai dengan cara kamu melayani.",
      action: "Buka kebijakan",
      href: "/dashboard/pengaturan/kebijakan",
    },
  ];
  const card = cards[step];
  const warnings = [factsWarning, storageWarning].filter(Boolean);
  const slideCustom: SlideCustom = { direction, time: reduceMotion ? 0 : 1 };

  return (
    <div className="flex min-h-[calc(100dvh-0.5rem)] flex-col px-5 py-4 sm:px-6 sm:pb-5">
      <header className="flex min-h-7 items-center">
        <DashboardPageHeading icon={<AgentikIcon aria-hidden="true" size={20} />} title="Agentik" />
      </header>

      {warnings.map((warning) => (
        <p className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" key={warning} role="alert">
          {warning}
        </p>
      ))}

      <div className="mx-auto mt-4 grid md:mt-6 w-full max-w-[1090px] gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <h2 className="text-xl leading-7 md:text-[26px] md:leading-8 font-semibold tracking-[-0.025em] text-balance text-ink" role="status">
            {headline}
          </h2>

          <div className="relative mt-5 pb-2 md:mt-7">
            <section
              aria-label="Langkah menyiapkan asisten"
              aria-roledescription="carousel"
              className="relative grid"
            >
              <div aria-hidden="true" className="origin-bottom translate-y-2 scale-[0.96] rounded-[20px] border border-line bg-white shadow-[0_2px_12px_rgba(23,35,27,0.05)] [grid-area:1/1]" />
              <div aria-hidden="true" className="origin-bottom translate-y-1 scale-[0.98] rounded-[20px] border border-line bg-white shadow-[0_2px_12px_rgba(23,35,27,0.05)] [grid-area:1/1]" />
              <AnimatePresence custom={slideCustom} initial={false}>
                <motion.div
                  animate="visible"
                  className="relative flex touch-pan-y flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_2px_12px_rgba(23,35,27,0.05)] [grid-area:1/1]"
                  custom={slideCustom}
                  exit="exit"
                  initial="enter"
                  key={serial}
                  onPanEnd={(event, info) => {
                    // geser dengan jari; mouse tetap bisa menyeleksi teks
                    if ((event as PointerEvent).pointerType !== "touch" || Math.abs(info.offset.x) < 60) return;
                    const next = info.offset.x < 0 ? 1 : -1;
                    setSlide([(step + cards.length + next) % cards.length, next, serial + 1]);
                  }}
                  variants={slideVariants}
                >
                  <div className="pointer-events-none h-40 sm:absolute sm:inset-0 sm:h-auto">
                    <Image
                      alt=""
                      className={`mx-auto size-40 sm:absolute sm:mx-0 sm:max-w-none ${card.imageClassName}`}
                      height={360}
                      priority={step === 0}
                      src={card.image}
                      width={360}
                    />
                  </div>
                  <div className="flex min-h-[244px] flex-col items-start p-4 pb-[72px] sm:p-5 sm:pb-[60px] sm:pr-[260px]">
                    <h3 className="text-sm font-semibold text-ink">{card.title}</h3>
                    <p className="mt-3 text-sm leading-5 text-muted">{card.body}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
                      <Link className={actionClassName} href={card.href}>
                        {card.action}
                      </Link>
                      {card.meta ? <p className="text-xs text-muted">{card.meta}</p> : null}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1 sm:bottom-5 sm:left-5">
                <button aria-label="Langkah sebelumnya" className={stepButtonClassName} onClick={() => setSlide([(step + cards.length - 1) % cards.length, -1, serial + 1])} type="button">
                  <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={16} strokeWidth={1.5} />
                </button>
                <p aria-live="polite" className="text-xs text-muted">{step + 1} dari {cards.length}</p>
                <button aria-label="Langkah berikutnya" className={stepButtonClassName} onClick={() => setSlide([(step + 1) % cards.length, 1, serial + 1])} type="button">
                  <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} size={16} strokeWidth={1.5} />
                </button>
              </div>
            </section>
          </div>

          <p className="mx-auto mt-5 max-w-[60ch] text-center text-xs leading-4 text-muted">
            Saat kamu bertanya, pertanyaan, menu aktif, dan fakta aktif dikirim ke Token Harbor. Asisten tidak bisa mengubah data.
            Jangan masukkan data pelanggan, dan periksa jawabannya sebelum dipakai.
          </p>
        </div>

        <aside className="grid content-start gap-5">
          <section aria-labelledby="agentic-sources">
            <h2 className="px-2 text-sm font-semibold text-ink" id="agentic-sources">Sumber</h2>
            <div className="mt-1">
              <Link className={`${rowClassName} no-underline`} href="/dashboard/agentik/basis-pengetahuan">
                <span>Basis pengetahuan</span>
                <span className="text-right text-xs text-muted">{factsReady ? `${publishedFacts.length} dari ${facts.length} aktif` : "Memuat"}</span>
              </Link>
              <DetailPanel
                title="Katalog Sajiola"
                trigger={
                  <>
                    <span>Katalog</span>
                    <span className="flex items-center gap-1 text-xs text-muted">
                      {catalogReady ? `${activeMenus.length} menu` : "Memuat"}
                      <HugeiconsIcon aria-hidden="true" className="transition-transform duration-150 group-data-[popup-open]:rotate-180 motion-reduce:transition-none" icon={ArrowDown01Icon} size={14} strokeWidth={1.5} />
                    </span>
                  </>
                }
                triggerClassName={`group ${rowClassName}`}
              >
                <p className="text-sm leading-5 text-muted md:text-xs md:leading-4">
                  {menus.length
                    ? `${activeMenus.length} dari ${menus.length} menu berstatus Aktif. Data tersimpan di browser ini.`
                    : "Belum ada menu. Tambahkan menu agar asisten punya bahan jawaban."}
                </p>
                <Link className={`${actionClassName} mt-3`} href={menus.length ? "/dashboard/menu" : "/dashboard/menu/baru"}>
                  {menus.length ? "Atur menu" : "Tambah menu"}
                </Link>
              </DetailPanel>
            </div>
          </section>
        </aside>
      </div>

      <AssistantBar
        buildPublicContext={() => ({
          menus: activeMenus.slice(0, 50).map((menu) => ({
            name: menu.name,
            description: menuDescriptionText(menu.description).slice(0, 1000),
            category: categories.find((category) => category.id === menu.categoryId)?.name ?? "",
            service: menu.service,
            portionLabel: menu.portionLabel,
            price: menu.price,
            variants: menu.variants.slice(0, 20).map((variant) => ({
              name: variant.label,
              price: variant.price,
            })),
          })),
          facts: publishedFacts.slice(0, 50).map(({ title, content }) => ({ title, content })),
        })}
        developmentMode={developmentMode}
        ready={ready}
      />
    </div>
  );
}
