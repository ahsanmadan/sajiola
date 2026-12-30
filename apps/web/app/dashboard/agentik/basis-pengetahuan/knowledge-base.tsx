"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import { Switch } from "@animate-ui/react/primitives/base-ui/switch";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  DeliveryTruck01Icon,
  File01Icon,
  PencilEdit02Icon,
  RiceBowl01Icon,
  Search01Icon,
  Store01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Picker } from "../agentik-ui";
import {
  categoryOf,
  factCategories,
  maxFacts,
  useAgenticFacts,
  type AgenticFact,
  type FactCategoryId,
} from "../agentic-facts";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const chipClass = `inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg bg-[#e8e8e8] px-2 text-xs font-medium text-[#4a4a4a] transition-colors duration-150 hover:bg-[#dedede] active:bg-[#d4d4d4] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none md:min-h-6 ${focusRing}`;
const quietButton = `inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-[#f2f2f2] px-3 text-xs font-medium text-ink transition-colors duration-150 hover:bg-[#e8e8e8] disabled:cursor-not-allowed disabled:bg-[#f7f7f7] disabled:text-muted motion-reduce:transition-none md:min-h-7 ${focusRing}`;
const popoverClass =
  "z-40 rounded-xl border border-line bg-white p-1.5 text-ink shadow-lg";

const categoryIcons: Record<FactCategoryId, IconSvgElement> = {
  usaha: Store01Icon,
  menu: RiceBowl01Icon,
  pengiriman: DeliveryTruck01Icon,
  acara: Calendar03Icon,
  kebijakan: File01Icon,
};

type Change = Partial<Pick<AgenticFact, "title" | "content" | "published">>;
type Draft = { id: string; category: FactCategoryId; title: string; content: string; published: boolean };

function Ring({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`size-3 shrink-0 rounded-full border-2 ${on ? "border-[#47c10a]" : "border-[#d8d8d8]"}`}
    />
  );
}

/** Kartu fakta yang diisi langsung di tempat. Disimpan lewat bilah di atas halaman. */
function FactCard({
  fact,
  isDraft,
  invalid,
  onChange,
  onRemove,
}: {
  fact: Draft | AgenticFact;
  isDraft: boolean;
  invalid: boolean;
  onChange: (change: Change) => void;
  onRemove: () => void;
}) {
  const name = fact.title.trim() || "fakta baru";
  const empty = !fact.content.trim();

  return (
    <div className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.06)]">
      <div className="flex flex-wrap items-start gap-2">
        <span
          aria-hidden="true"
          className={`grid size-6 shrink-0 place-items-center rounded-full ${isDraft && empty ? "bg-[#fff3bf] text-[#4f4000]" : "bg-[#f2f2f2] text-muted"}`}
        >
          <HugeiconsIcon icon={PencilEdit02Icon} size={13} strokeWidth={1.8} />
        </span>
        <span className="flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-2">
          <input
            aria-invalid={invalid && !fact.title.trim()}
            aria-label={`Judul ${name}`}
            className={`field-sizing-content max-w-full min-w-10 rounded-md bg-transparent px-0.5 text-[13px] font-semibold text-ink aria-invalid:bg-[#fdecea] ${focusRing}`}
            maxLength={120}
            onChange={(event) => onChange({ title: event.target.value })}
            placeholder="Judul fakta"
            value={fact.title}
          />
          {isDraft && empty ? (
            <span className="rounded-md bg-[#ffe45c] px-1.5 py-0.5 text-xs text-[#4f4000]">Belum diisi</span>
          ) : null}
        </span>
        <label
          className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-xs font-medium md:min-h-[26px] ${
            fact.published ? "bg-[#f2f2f2] text-ink hover:bg-[#e8e8e8]" : "border border-dashed border-[#c9c9c9] text-muted hover:bg-[#f7f7f7]"
          } has-disabled:cursor-not-allowed has-disabled:opacity-60`}
        >
          <Switch.Root
            checked={fact.published}
            className={`grid size-3 shrink-0 cursor-pointer place-items-center rounded-full bg-[#b5b5b5] data-[checked]:bg-[#47c10a] disabled:cursor-not-allowed ${focusRing}`}
            disabled={empty}
            onCheckedChange={(published) => onChange({ published })}
          >
            <Switch.Thumb className="block size-1 rounded-full bg-white" />
          </Switch.Root>
          {fact.published ? "Aktif" : "Belum aktif"}
          <span className="sr-only">: {name}</span>
        </label>
        {isDraft ? (
          <button
            aria-label={`Hapus draf ${name}`}
            className={`grid size-11 cursor-pointer place-items-center rounded-full text-muted hover:bg-[#f2f2f2] hover:text-ink md:size-[26px] ${focusRing}`}
            onClick={onRemove}
            type="button"
          >
            <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
          </button>
        ) : null}
      </div>

      <textarea
        aria-label={`Isi ${name}`}
        autoFocus={isDraft && empty}
        className="mt-2 field-sizing-content min-h-10 w-full resize-none rounded-xl border border-transparent bg-white px-3 py-2.5 text-[13px] leading-5 text-ink transition-[background-color,border-color,box-shadow] duration-200 ease-linear outline-none placeholder:text-muted hover:bg-[#f7f7f7] focus:border-accent focus:bg-[#f7f7f7] focus:shadow-[0_0_0_3px_rgba(53,104,74,0.15)] motion-reduce:transition-none"
        maxLength={2000}
        onChange={(event) => onChange({ content: event.target.value })}
        placeholder="Tambahkan informasi"
        value={fact.content}
      />
      {invalid && !empty && !fact.title.trim() ? (
        <p className="mt-1 text-xs text-[#a33535]" role="alert">Isi judul fakta.</p>
      ) : null}
    </div>
  );
}

export function KnowledgeBase() {
  const { facts, ready, warning, save } = useAgenticFacts();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("semua");
  const [drafts, setDrafts] = useState<Draft[]>([]);

  const [edits, setEdits] = useState<Record<string, Change>>({});
  const [invalid, setInvalid] = useState(false);
  const [shake, setShake] = useState(0);

  const merged: AgenticFact[] = facts.map((fact) => ({ ...fact, ...edits[fact.id] }));
  const changed = merged.filter((fact, index) => {
    const before = facts[index];
    return fact.title !== before.title || fact.content !== before.content || fact.published !== before.published;
  });
  // Draf yang masih kosong belum dihitung sebagai perubahan.
  const filled = drafts.filter((draft) => draft.content.trim());
  const dirty = changed.length > 0 || filled.length > 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    const guard = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.pathname === window.location.pathname) return;
      event.preventDefault();
      setShake((current) => current + 1);
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guard, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guard, true);
    };
  }, [dirty]);

  const needle = query.trim().toLocaleLowerCase("id");
  const matches = (fact: AgenticFact) =>
    !needle || `${fact.title} ${fact.content}`.toLocaleLowerCase("id").includes(needle);
  const kept = merged.filter((fact) => fact.content.trim());
  const total = kept.length + filled.length;
  const publishedCount = [...kept, ...filled].filter((fact) => fact.published).length;
  const full = facts.length + drafts.length >= maxFacts;
  const lower = (text: string) => text.toLocaleLowerCase("id");

  const addDraft = (category: FactCategoryId, title: string) =>
    setDrafts((current) => [...current, { id: crypto.randomUUID(), category, title, content: "", published: false }]);
  const removeDraft = (id: string) =>
    setDrafts((current) => current.filter((draft) => draft.id !== id));
  const changeFact = (id: string, change: Change) =>
    setEdits((current) => ({ ...current, [id]: { ...current[id], ...change } }));
  const changeDraft = (id: string, change: Change) =>
    setDrafts((current) => current.map((draft) => (draft.id === id ? { ...draft, ...change } : draft)));
  const publish = (published: boolean, category?: FactCategoryId) => {
    merged
      .filter((fact) => !category || categoryOf(fact) === category)
      .forEach((fact) => changeFact(fact.id, { published }));
    filled
      .filter((draft) => !category || draft.category === category)
      .forEach((draft) => changeDraft(draft.id, { published }));
  };

  function discard() {
    setEdits({});
    setDrafts([]);
    setInvalid(false);
  }

  function saveAll() {
    // Isi dikosongkan berarti fakta dihapus, kartunya kembali jadi chip saran.
    const next = [...kept, ...filled].map((fact) => ({
      ...fact,
      title: fact.title.trim(),
      content: fact.content.trim(),
    }));
    if (next.some((fact) => !fact.title)) {
      setInvalid(true);
      setShake((current) => current + 1);
      return;
    }
    save(next);
    discard();
    toast.success("Perubahan disimpan", {
      icon: <HugeiconsIcon aria-hidden="true" className="text-[#5bd11a]" icon={CheckmarkCircle02Icon} size={16} strokeWidth={2} />,
      style: {
        background: "#101010",
        border: "none",
        borderRadius: 9999,
        color: "#fff",
        gap: 8,
        left: 0,
        marginInline: "auto",
        padding: "8px 14px",
        right: 0,
        width: "fit-content",
      },
    });
  }

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-5">
      <div className="pointer-events-none sticky top-2 z-50 h-0">
        <div
          aria-hidden={!dirty}
          className={`absolute top-0 left-1/2 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
            dirty ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
          }`}
          inert={!dirty}
          role={dirty ? "status" : undefined}
        >
          <div
            className={`flex items-center gap-3 rounded-full bg-[#101010] p-1 pl-3 text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)] ${shake ? "menu-savebar-shake" : ""}`}
            key={shake}
          >
            <span className="text-[13px] font-medium">Perubahan yang belum disimpan</span>
            <div className="flex items-center gap-1">
              <button className={`inline-flex h-7 cursor-pointer items-center rounded-full bg-[#303030] px-3 text-[13px] font-medium hover:bg-[#3a3a3a] ${focusRing}`} onClick={discard} type="button">
                Buang
              </button>
              <button className={`inline-flex h-7 cursor-pointer items-center rounded-full bg-white px-3 text-[13px] font-medium text-[#101010] hover:bg-[#ececec] ${focusRing}`} onClick={saveAll} type="button">
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      <header className="flex items-center gap-2">
        <Link
          aria-label="Kembali ke Agentik"
          className={`grid size-11 shrink-0 place-items-center rounded-full text-ink shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_12px_rgba(0,0,0,0.05)] hover:bg-[#f7f7f7] md:size-7 ${focusRing}`}
          href="/dashboard/agentik"
        >
          <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={20} strokeWidth={1.5} />
        </Link>
        <h1 className="flex-1 text-[13px] font-medium text-ink">Basis pengetahuan</h1>
        <AnimatePopover.Root>
          <AnimatePopover.Trigger asChild>
            <button className={quietButton} type="button">Apa ini?</button>
          </AnimatePopover.Trigger>
          <AnimatePopover.Portal>
            <AnimatePopover.Content align="end" className={`${popoverClass} w-[min(320px,calc(100vw-2rem))] p-4`} sideOffset={6}>
              <p className="text-[13px] font-semibold">Bagaimana asisten memakai basis pengetahuan?</p>
              <ol className="mt-2 grid list-decimal gap-1.5 pl-4 text-xs leading-4 text-muted">
                <li>Kamu menulis fakta tentang usahamu.</li>
                <li>Fakta yang aktif ikut dikirim bersama pertanyaanmu.</li>
                <li>Asisten menjawab memakai fakta itu. Tulis hanya yang boleh dibaca publik.</li>
              </ol>
            </AnimatePopover.Content>
          </AnimatePopover.Portal>
        </AnimatePopover.Root>
      </header>

      {warning ? (
        <p className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
          {warning}
        </p>
      ) : null}

      <div className="mx-auto mt-4 grid w-full max-w-[1088px] gap-8 lg:grid-cols-[minmax(0,760px)_280px] lg:gap-12">
        <aside className="grid content-start gap-4 text-[13px] lg:order-2">
          <div className="relative">
            <HugeiconsIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" icon={Search01Icon} size={14} strokeWidth={1.5} />
            <input
              aria-label="Cari fakta"
              className="h-11 w-full rounded-xl border border-line bg-white pr-9 pl-9 text-[13px] text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent md:h-9"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari"
              type="text"
              value={query}
            />
            {query ? (
              <button
                aria-label="Hapus pencarian"
                className={`absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted hover:text-ink ${focusRing}`}
                onClick={() => setQuery("")}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
              </button>
            ) : null}
          </div>
          <div className="border-b border-line pb-3">
            <h2 className="font-semibold text-ink">Status</h2>
            <AnimatePopover.Root>
              <AnimatePopover.Trigger asChild>
                <button
                  className={`mt-1 flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 text-left hover:bg-[#f2f2f2] md:min-h-8 ${focusRing}`}
                  disabled={!ready || !total}
                  type="button"
                >
                  <span className="flex-1">Fakta yang aktif</span>
                  <Ring on={publishedCount > 0} />
                  <span>{ready ? `${publishedCount} dari ${total}` : "Memuat"}</span>
                  <HugeiconsIcon aria-hidden="true" icon={ArrowDown01Icon} size={14} strokeWidth={1.5} />
                </button>
              </AnimatePopover.Trigger>
              <AnimatePopover.Portal>
                <AnimatePopover.Content align="end" className={`${popoverClass} grid w-60`} sideOffset={4}>
                  {[true, false].map((published) => (
                    <button
                      className={`flex h-9 cursor-pointer items-center rounded-lg px-3 text-left text-[13px] hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                      disabled={published ? publishedCount === total : publishedCount === 0}
                      key={String(published)}
                      onClick={() => publish(published)}
                      type="button"
                    >
                      {published ? "Aktifkan semua" : "Nonaktifkan semua"}
                    </button>
                  ))}
                </AnimatePopover.Content>
              </AnimatePopover.Portal>
            </AnimatePopover.Root>
          </div>
          <Picker
            label="Kategori"
            onChange={setFilter}
            options={[{ value: "semua", label: "Semua kategori" }, ...factCategories.map((category) => ({ value: category.id, label: category.label }))]}
            value={filter}
          />
          <Link
            className={`flex min-h-11 items-center justify-between rounded-lg px-1.5 text-ink no-underline hover:bg-[#f2f2f2] md:min-h-8 ${focusRing}`}
            href="/dashboard/pengaturan/kebijakan"
          >
            <span className="flex items-center gap-2">
              <HugeiconsIcon aria-hidden="true" icon={File01Icon} size={16} strokeWidth={1.5} />
              Kebijakan toko
            </span>
            <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} size={14} strokeWidth={1.5} />
          </Link>
        </aside>

        <div className="grid min-w-0 content-start gap-5">
          {factCategories.filter((category) => filter === "semua" || filter === category.id).map((category) => {
            const all = merged.filter((fact) => categoryOf(fact) === category.id);
            const shown = all.filter(matches);
            const pending = drafts.filter((draft) => draft.category === category.id);
            const counted = [...all, ...pending].filter((fact) => fact.content.trim());
            const active = counted.filter((fact) => fact.published).length;
            const allActive = counted.length > 0 && active === counted.length;
            const unused = category.suggestions.filter(
              (suggestion) => ![...all, ...pending].some((item) => lower(item.title) === lower(suggestion)),
            );
            if (needle && !shown.length) return null;

            return (
              <section aria-labelledby={`agentic-category-${category.id}`} key={category.id}>
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="grid size-7 place-items-center rounded-lg bg-[#f2f2f2] text-ink">
                      <HugeiconsIcon icon={categoryIcons[category.id]} size={16} strokeWidth={1.5} />
                    </span>
                    <h2 className="text-[13px] font-medium text-ink" id={`agentic-category-${category.id}`}>{category.label}</h2>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <Ring on={active > 0} />
                    <span>{active} dari {counted.length} aktif</span>
                    <button
                      className={quietButton}
                      disabled={!ready || !counted.length}
                      onClick={() => publish(!allActive, category.id)}
                      type="button"
                    >
                      {allActive ? "Nonaktifkan semua" : "Aktifkan semua"}
                    </button>
                  </div>
                </header>

                <div className={`mt-2 rounded-2xl ${shown.length || pending.length ? "bg-[#f7f7f7]" : "bg-[#f2f2f2]"}`}>
                  <ul className="grid gap-2">
                    <AnimatePresence initial={false}>
                      {[
                        ...shown.map((fact) => ({ fact, isDraft: false })),
                        ...(needle ? [] : pending).map((fact) => ({ fact, isDraft: true })),
                      ].map(({ fact, isDraft }) => (
                        <motion.li
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                          key={fact.id}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                          <FactCard
                            fact={fact}
                            invalid={invalid}
                            isDraft={isDraft}
                            onChange={(change) => (isDraft ? changeDraft : changeFact)(fact.id, change)}
                            onRemove={() => removeDraft(fact.id)}
                          />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>

                  <div className="p-3">
                    {shown.length || pending.length ? null : (
                      <p className="mb-3 text-[13px] text-muted">
                        {ready ? "Tambahkan fakta supaya asisten bisa menjawab pertanyaan." : "Memuat fakta..."}
                      </p>
                    )}
                    <div className="flex items-end justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {[...unused, "Fakta lain"].map((suggestion) => (
                          <button
                            className={chipClass}
                            disabled={!ready || full}
                            key={suggestion}
                            onClick={() => addDraft(category.id, suggestion === "Fakta lain" ? "" : suggestion)}
                            type="button"
                          >
                            <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={12} strokeWidth={1.8} />
                            {suggestion}
                          </button>
                        ))}
                      </div>
                      {unused.length ? (
                        <AnimatePopover.Root>
                          <AnimatePopover.Trigger asChild>
                            <button
                              aria-label={`Daftar saran ${category.label}`}
                              className={`group grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-ink hover:bg-[#e8e8e8] md:size-6 ${focusRing}`}
                              type="button"
                            >
                              <HugeiconsIcon aria-hidden="true" className="transition-transform duration-150 group-data-[state=open]:rotate-180 motion-reduce:transition-none" icon={ArrowDown01Icon} size={16} strokeWidth={1.8} />
                            </button>
                          </AnimatePopover.Trigger>
                          <AnimatePopover.Portal>
                            <AnimatePopover.Content align="end" className={`${popoverClass} grid w-56`} sideOffset={4}>
                              {unused.map((suggestion) => (
                                <AnimatePopover.Close asChild key={suggestion}>
                                  <button
                                    className={`flex h-9 cursor-pointer items-center justify-between rounded-lg px-3 text-left text-[13px] hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                                    disabled={!ready || full}
                                    onClick={() => addDraft(category.id, suggestion)}
                                    type="button"
                                  >
                                    {suggestion}
                                    <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.8} />
                                  </button>
                                </AnimatePopover.Close>
                              ))}
                            </AnimatePopover.Content>
                          </AnimatePopover.Portal>
                        </AnimatePopover.Root>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
          {needle && !facts.some(matches) ? (
            <p className="rounded-2xl border border-line p-4 text-[13px] text-muted" role="status">Tidak ada fakta yang cocok.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
