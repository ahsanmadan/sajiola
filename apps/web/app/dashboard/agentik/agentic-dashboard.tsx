"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Add01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Dialog } from "@/components/animate-ui/dialog";
import { AgentikIcon } from "../components/agentik-icon";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { useMenuCatalog } from "../menu/menu-catalog";
import { menuDescriptionText, formatRupiah } from "../menu/menu-utils";

type AgenticFact = {
  id: string;
  title: string;
  content: string;
  published: boolean;
};

type FactDraft = Omit<AgenticFact, "id">;

const factsStorageKey = "sajiola-agentic-facts-v1";
const emptyFact: FactDraft = { title: "", content: "", published: false };
const buttonClassName =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink transition-colors hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
const primaryButtonClassName =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full bg-[#101010] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAgenticFact(value: unknown): value is AgenticFact {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.title === "string" &&
    value.title.length > 0 &&
    value.title.length <= 120 &&
    typeof value.content === "string" &&
    value.content.length > 0 &&
    value.content.length <= 2000 &&
    typeof value.published === "boolean"
  );
}

function readFacts() {
  try {
    const raw = window.localStorage.getItem(factsStorageKey);
    if (!raw) return { facts: [] as AgenticFact[], writable: true, warning: "" };
    const parsed: unknown = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      parsed.length > 50 ||
      parsed.some((fact) => !isAgenticFact(fact)) ||
      new Set(parsed.map((fact) => (fact as AgenticFact).id)).size !== parsed.length
    ) {
      return {
        facts: [] as AgenticFact[],
        writable: false,
        warning: "Fakta lokal tidak dapat dibaca; perubahan hanya berlaku selama halaman terbuka.",
      };
    }
    return { facts: parsed as AgenticFact[], writable: true, warning: "" };
  } catch {
    return {
      facts: [] as AgenticFact[],
      writable: false,
      warning: "Penyimpanan fakta lokal tidak tersedia; perubahan hanya berlaku selama halaman terbuka.",
    };
  }
}

function textParts(message: { parts: Array<{ type: string; text?: string }> }) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part, index) => <span key={index}>{part.text}</span>);
}

export function AgenticDashboard({ developmentMode }: { developmentMode: boolean }) {
  const {
    menus,
    categories,
    ready: catalogReady,
    storageWarning: catalogStorageWarning,
  } = useMenuCatalog();
  const [facts, setFacts] = useState<AgenticFact[]>([]);
  const [factsReady, setFactsReady] = useState(false);
  const [factsWritable, setFactsWritable] = useState(false);
  const [storageWarning, setStorageWarning] = useState("");
  const [factDialogOpen, setFactDialogOpen] = useState(false);
  const [editingFactId, setEditingFactId] = useState<string | null>(null);
  const [factDraft, setFactDraft] = useState<FactDraft>(emptyFact);
  const [factError, setFactError] = useState("");
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({ api: "/api/agentik/chat" }),
  });

  useEffect(() => {
    const result = readFacts();
    setFacts(result.facts);
    setFactsWritable(result.writable);
    setStorageWarning(result.warning);
    setFactsReady(true);
  }, []);

  const activeMenus = menus.filter((menu) => menu.status === "Aktif");
  const publishedFacts = facts.filter((fact) => fact.published);
  const chatBusy = status === "submitted" || status === "streaming";

  function persistFacts(next: AgenticFact[]) {
    setFacts(next);
    if (!factsWritable) return;
    try {
      window.localStorage.setItem(factsStorageKey, JSON.stringify(next));
      setStorageWarning("");
    } catch {
      setFactsWritable(false);
      setStorageWarning("Penyimpanan penuh atau tidak tersedia; perubahan fakta hanya berlaku selama halaman terbuka.");
    }
  }

  function openFactEditor(fact?: AgenticFact) {
    setEditingFactId(fact?.id ?? null);
    setFactDraft(
      fact
        ? { title: fact.title, content: fact.content, published: fact.published }
        : { ...emptyFact },
    );
    setFactError("");
    setFactDialogOpen(true);
  }

  function saveFact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = factDraft.title.trim();
    const content = factDraft.content.trim();
    if (!title || !content) {
      setFactError("Isi judul dan fakta.");
      return;
    }
    if (title.length > 120 || content.length > 2000) {
      setFactError("Judul maksimal 120 karakter dan fakta maksimal 2.000 karakter.");
      return;
    }
    if (!editingFactId && facts.length >= 50) {
      setFactError("Maksimal 50 fakta.");
      return;
    }

    const next = editingFactId
      ? facts.map((fact) =>
          fact.id === editingFactId
            ? { id: fact.id, title, content, published: factDraft.published }
            : fact,
        )
      : [
          ...facts,
          {
            id: crypto.randomUUID(),
            title,
            content,
            published: factDraft.published,
          },
        ];
    persistFacts(next);
    setFactDialogOpen(false);
    setFactDraft({ ...emptyFact });
  }

  function toggleFact(factId: string, published: boolean) {
    persistFacts(facts.map((fact) => (fact.id === factId ? { ...fact, published } : fact)));
  }

  function buildPublicContext() {
    return {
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
    };
  }

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || chatBusy || !catalogReady || !factsReady || !developmentMode) return;
    sendMessage({ text: question }, { body: { publicContext: buildPublicContext() } });
    setInput("");
  }

  return (
    <div className="px-5 py-4 sm:px-6 sm:py-5">
      <header>
        <DashboardPageHeading
          icon={
            <AgentikIcon
              aria-hidden="true"
              size={20}
            />
          }
          title="Agentik"
        />
        <p className="mt-2 text-sm leading-5 text-muted">
          Asisten read-only untuk katalog publik dan fakta yang kamu pilih.
        </p>
      </header>

      {storageWarning ? (
        <p className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
          {storageWarning}
        </p>
      ) : null}
      {catalogStorageWarning ? (
        <p className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
          {catalogStorageWarning}
        </p>
      ) : null}

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid content-start gap-4">
          <section
            aria-label="Asisten Agentik"
            className="flex min-h-[420px] flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
          >
            <div className="border-b border-line px-4 py-3 sm:px-5">
              <h2 className="text-sm font-semibold text-ink">Asisten Sajiola</h2>
              <p className="mt-1 text-xs leading-4 text-muted">
                {developmentMode
                  ? "Pertanyaan, katalog aktif, dan fakta terpilih dikirim ke Token Harbor. Asisten belum bisa mengubah data."
                  : "Chat AI hanya tersedia di development lokal sampai autentikasi dan backend server tersedia."}
              </p>
            </div>
            <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
              {!messages.length ? (
                <p className="text-sm leading-5 text-muted">
                  Tanyakan menu, harga, atau fakta toko yang sudah kamu aktifkan untuk AI.
                </p>
              ) : (
                messages.map((message) => (
                  <div
                    className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm leading-5 ${
                      message.role === "user"
                        ? "ml-auto bg-[#f0f1f0] text-ink"
                        : "bg-[#f7f8f7] text-ink"
                    }`}
                    key={message.id}
                  >
                    {textParts(message)}
                  </div>
                ))
              )}
              {status === "submitted" || status === "streaming" ? (
                <p className="text-xs text-muted" role="status">
                  Agentik sedang menyiapkan jawaban…
                </p>
              ) : null}
              {error ? (
                <p className="text-sm text-[#a33535]" role="alert">
                  Agentik belum dapat merespons. Pastikan TOKENHARBOR_API_KEY tersedia di server development.
                </p>
              ) : null}
            </div>
            <form className="border-t border-line p-3 sm:p-4" onSubmit={submitQuestion}>
              <label className="sr-only" htmlFor="agentic-question">
                Tanyakan pada Agentik
              </label>
              <div className="flex items-end gap-2 rounded-xl border border-line bg-white p-2 focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                <textarea
                  className="min-h-8 max-h-28 min-w-0 flex-1 resize-y bg-transparent px-1 py-1 text-sm leading-5 text-ink outline-none placeholder:text-muted"
                  id="agentic-question"
                  maxLength={1000}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Tanyakan tentang menu Sajiola"
                  rows={1}
                  value={input}
                />
                {status === "streaming" ? (
                  <button className={buttonClassName} onClick={stop} type="button">
                    Hentikan
                  </button>
                ) : (
                  <button
                    aria-label="Kirim pertanyaan"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-[#101010] text-white hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!input.trim() || chatBusy || !catalogReady || !factsReady || !developmentMode}
                    type="submit"
                  >
                    <HugeiconsIcon aria-hidden="true" icon={ArrowUp01Icon} size={16} strokeWidth={1.5} />
                  </button>
                )}
              </div>
              <p className="mt-2 text-[11px] leading-4 text-muted">
                Jangan masukkan data pelanggan. Jawaban AI perlu diperiksa sebelum dipakai.
              </p>
            </form>
          </section>

          <section className="rounded-[20px] border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:p-5">
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Basis pengetahuan</h2>
                <p className="mt-1 text-xs leading-4 text-muted">
                  Fakta publik yang aktif akan ikut dikirim bersama pertanyaan.
                </p>
              </div>
              <button className={buttonClassName} onClick={() => openFactEditor()} type="button">
                <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.5} />
                Tambah fakta
              </button>
            </header>
            {!factsReady ? (
              <p className="mt-4 text-sm text-muted" role="status">Memuat fakta…</p>
            ) : facts.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Belum ada fakta. Tambahkan informasi publik yang boleh dipakai AI.</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {facts.map((fact) => (
                  <li className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0" key={fact.id}>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{fact.title}</p>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-4 text-muted">{fact.content}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs text-ink">
                        <input
                          checked={fact.published}
                          onChange={(event) => toggleFact(fact.id, event.target.checked)}
                          type="checkbox"
                        />
                        Aktif untuk AI
                      </label>
                      <button
                        aria-label={`Edit fakta ${fact.title}`}
                        className="h-7 cursor-pointer rounded-full px-2 text-xs font-medium text-ink hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent"
                        onClick={() => openFactEditor(fact)}
                        type="button"
                      >
                        Edit
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="grid content-start gap-4">
          <section className="rounded-[20px] border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:p-5">
            <h2 className="text-sm font-semibold text-ink">Kesiapan</h2>
            <div className="mt-3 divide-y divide-line">
              <div className="flex items-start justify-between gap-3 py-3 first:pt-0">
                <div>
                  <p className="text-sm font-medium text-ink">Katalog Sajiola</p>
                  <p className="mt-1 text-xs leading-4 text-muted">
                    {catalogReady
                      ? `${activeMenus.length} menu aktif di browser ini`
                      : "Memuat katalog…"}
                  </p>
                </div>
                {!catalogReady ? (
                  <span className="text-xs text-muted">Memuat</span>
                ) : activeMenus.length ? (
                  <span className="rounded-md bg-[#edf5ee] px-2 py-1 text-xs text-[#234d35]">Tersedia</span>
                ) : (
                  <Link className="text-xs font-medium text-accent underline" href="/dashboard/menu/baru">
                    Tambah menu
                  </Link>
                )}
              </div>
              <div className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">Basis pengetahuan</p>
                  <p className="mt-1 text-xs leading-4 text-muted">
                    {factsReady ? `${publishedFacts.length} fakta aktif` : "Memuat fakta…"}
                  </p>
                </div>
                <span className="rounded-md bg-[#f0f1f0] px-2 py-1 text-xs text-muted">
                  {!factsReady ? "Memuat" : publishedFacts.length ? "Tersedia" : "Kosong"}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">Kebijakan toko</p>
                  <p className="mt-1 text-xs leading-4 text-muted">Tinjau kebijakan sebelum channel eksternal dihubungkan.</p>
                </div>
                <Link
                  className="shrink-0 text-xs font-medium text-accent underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                  href="/dashboard/pengaturan/kebijakan"
                >
                  Tinjau
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-[20px] border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:p-5">
            <h2 className="text-sm font-semibold text-ink">Saluran eksternal</h2>
            <p className="mt-1 text-xs leading-4 text-muted">
              Belum ada connector eksternal. Token Harbor hanya menyediakan model AI untuk chat lokal.
            </p>
            <ul className="mt-3 divide-y divide-line">
              {["ChatGPT", "Microsoft Copilot", "Shop", "Saluran lainnya"].map((channel) => (
                <li className="flex items-center justify-between gap-3 py-2 text-sm" key={channel}>
                  <span className="text-ink">{channel}</span>
                  <span className="rounded-md bg-[#f0f1f0] px-2 py-1 text-xs text-muted">
                    Belum terhubung
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <Dialog
        buka={factDialogOpen}
        judul={editingFactId ? "Edit fakta" : "Tambah fakta publik"}
        onTutup={() => {
          setFactDialogOpen(false);
          setFactError("");
        }}
        footer={
          <>
            <button className={buttonClassName} onClick={() => setFactDialogOpen(false)} type="button">
              Batal
            </button>
            <button className={primaryButtonClassName} form="agentic-fact-form" type="submit">
              Simpan fakta
            </button>
          </>
        }
      >
        <form className="grid gap-3" id="agentic-fact-form" onSubmit={saveFact}>
          <label className="block text-[13px] font-medium text-ink" htmlFor="agentic-fact-title">
            Judul
            <input
              aria-describedby={factError ? "agentic-fact-error" : undefined}
              aria-invalid={Boolean(factError)}
              autoFocus
              className="mt-1.5 h-10 w-full rounded-[10px] border border-[#d8d8d8] bg-white px-3 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10"
              id="agentic-fact-title"
              maxLength={120}
              onChange={(event) => setFactDraft((current) => ({ ...current, title: event.target.value }))}
              value={factDraft.title}
            />
          </label>
          <label className="block text-[13px] font-medium text-ink" htmlFor="agentic-fact-content">
            Fakta
            <textarea
              aria-describedby={factError ? "agentic-fact-error" : undefined}
              aria-invalid={Boolean(factError)}
              className="mt-1.5 min-h-24 w-full resize-y rounded-[10px] border border-[#d8d8d8] bg-white p-3 text-sm leading-5 text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10"
              id="agentic-fact-content"
              maxLength={2000}
              onChange={(event) => setFactDraft((current) => ({ ...current, content: event.target.value }))}
              value={factDraft.content}
            />
          </label>
          <label className="flex min-h-8 items-center gap-2 text-sm text-ink">
            <input
              checked={factDraft.published}
              onChange={(event) => setFactDraft((current) => ({ ...current, published: event.target.checked }))}
              type="checkbox"
            />
            Aktifkan fakta untuk konteks AI
          </label>
          <p className="text-xs leading-4 text-muted">
            Hanya fakta publik. Fakta aktif dikirim ke Token Harbor saat kamu mengirim pertanyaan.
          </p>
          {factError ? (
            <p className="text-sm text-[#a33535]" id="agentic-fact-error" role="alert">
              {factError}
            </p>
          ) : null}
        </form>
      </Dialog>
    </div>
  );
}
