"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Add01Icon, ArrowLeft01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Dialog } from "@/components/animate-ui/dialog";
import { Switch } from "@animate-ui/react/primitives/base-ui/switch";
import { Picker } from "../agentik-ui";
import {
  categoryOf,
  factCategories,
  maxFacts,
  useAgenticFacts,
  type AgenticFact,
  type FactCategoryId,
  type FactDraft,
} from "../agentic-facts";

const focusClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const buttonClassName = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-full border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none md:min-h-7 ${focusClassName}`;
const saveButtonClassName = `inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#101010] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#303030] motion-reduce:transition-none md:h-8 ${focusClassName}`;
const fieldClassName =
  "mt-1.5 w-full rounded-[10px] border border-[#d8d8d8] bg-white px-3 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10";

export function KnowledgeBase() {
  const { facts, ready, warning, save } = useAgenticFacts();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("semua");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<FactDraft>({ title: "", content: "", published: true, category: "usaha" });
  const [formError, setFormError] = useState("");
  const pickerContainerRef = useRef<HTMLDivElement>(null);

  const needle = query.trim().toLocaleLowerCase("id");
  const matches = (fact: AgenticFact) =>
    !needle || `${fact.title} ${fact.content}`.toLocaleLowerCase("id").includes(needle);
  const publishedCount = facts.filter((fact) => fact.published).length;
  const full = facts.length >= maxFacts;

  function openEditor(category: FactCategoryId, fact?: AgenticFact, title = "") {
    setEditingId(fact?.id ?? null);
    setDraft(
      fact
        ? { title: fact.title, content: fact.content, published: fact.published, category }
        : { title, content: "", published: true, category },
    );
    setFormError("");
    setOpen(true);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.title.trim();
    const content = draft.content.trim();
    if (!title || !content) {
      setFormError("Isi judul dan fakta.");
      return;
    }
    const next = { ...draft, title, content };
    save(
      editingId
        ? facts.map((fact) => (fact.id === editingId ? { id: fact.id, ...next } : fact))
        : [...facts, { id: crypto.randomUUID(), ...next }],
    );
    setOpen(false);
  }

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-5">
      <header className="flex items-center gap-2">
        <Link
          aria-label="Kembali ke Agentik"
          className={`grid size-11 shrink-0 place-items-center rounded-full text-ink shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_12px_rgba(0,0,0,0.05)] hover:bg-[#f7f7f7] md:size-7 ${focusClassName}`}
          href="/dashboard/agentik"
        >
          <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={20} strokeWidth={1.5} />
        </Link>
        <h1 className="text-sm font-medium text-ink">Basis pengetahuan</h1>
      </header>

      {warning ? (
        <p className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
          {warning}
        </p>
      ) : null}

      <div className="mx-auto mt-4 grid md:mt-6 w-full max-w-[960px] gap-8 lg:grid-cols-[minmax(0,1fr)_240px]">
        <aside className="grid content-start gap-4 lg:order-2">
          <div className="relative">
            <label className="sr-only" htmlFor="agentic-search">Cari fakta</label>
            <HugeiconsIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" icon={Search01Icon} size={14} strokeWidth={1.5} />
            <input
              className="h-11 w-full rounded-full border border-line bg-white pr-3 pl-9 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent md:h-8"
              id="agentic-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari fakta"
              type="search"
              value={query}
            />
          </div>
          <Picker
            label="Kategori"
            onChange={setFilter}
            options={[{ value: "semua", label: "Semua kategori" }, ...factCategories.map((category) => ({ value: category.id, label: category.label }))]}
            value={filter}
          />
          <p className="text-sm text-ink" role="status">
            {ready ? `${publishedCount} dari ${facts.length} fakta aktif` : "Memuat fakta..."}
          </p>
          <p className="text-xs leading-4 text-muted">
            Fakta aktif ikut dikirim bersama pertanyaanmu. Tulis hanya informasi yang boleh dibaca publik. Maksimal {maxFacts} fakta.
          </p>
          <Link className={buttonClassName + " w-fit no-underline"} href="/dashboard/pengaturan/kebijakan">
            Buka kebijakan toko
          </Link>
        </aside>

        <div className="grid min-w-0 content-start gap-6">
          {factCategories.filter((category) => filter === "semua" || filter === category.id).map((category) => {
            const all = facts.filter((fact) => categoryOf(fact) === category.id);
            const shown = all.filter(matches);
            const active = all.filter((fact) => fact.published).length;
            const allActive = all.length > 0 && active === all.length;
            const unused = category.suggestions.filter(
              (suggestion) => !all.some((fact) => fact.title.toLocaleLowerCase("id") === suggestion.toLocaleLowerCase("id")),
            );
            if (needle && !shown.length) return null;

            return (
              <section aria-labelledby={`agentic-category-${category.id}`} key={category.id}>
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-ink" id={`agentic-category-${category.id}`}>{category.label}</h2>
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-muted">{active} dari {all.length} aktif</p>
                    <button
                      className={buttonClassName}
                      disabled={!ready || !all.length}
                      onClick={() =>
                        save(facts.map((fact) => (categoryOf(fact) === category.id ? { ...fact, published: !allActive } : fact)))
                      }
                      type="button"
                    >
                      {allActive ? "Nonaktifkan semua" : "Aktifkan semua"}
                    </button>
                  </div>
                </header>

                <div className="mt-2 rounded-2xl border border-line px-4 py-3">
                  {shown.length ? (
                    <ul className="divide-y divide-line">
                      {shown.map((fact) => (
                        <li className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0" key={fact.id}>
                          <div className="min-w-0 flex-1 basis-48">
                            <p className="break-words text-sm font-medium text-ink">{fact.title}</p>
                            <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-4 text-muted">{fact.content}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs text-ink md:min-h-7">
                              <Switch.Root
                                checked={fact.published}
                                className="flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-[#d8d8d8] p-0.5 transition-colors data-[checked]:justify-end data-[checked]:bg-accent"
                                onCheckedChange={(published) =>
                                  save(facts.map((item) => (item.id === fact.id ? { ...item, published } : item)))
                                }
                              >
                                <Switch.Thumb className="block size-4 rounded-full bg-white shadow" />
                              </Switch.Root>
                              {fact.published ? "Aktif" : "Nonaktif"}
                              <span className="sr-only">: {fact.title}</span>
                            </label>
                            <button aria-label={`Edit fakta ${fact.title}`} className={buttonClassName} onClick={() => openEditor(category.id, fact)} type="button">
                              Edit
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">{ready ? "Belum ada fakta di kategori ini." : "Memuat fakta..."}</p>
                  )}
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {[...unused, "Fakta lain"].map((suggestion) => (
                      <li key={suggestion}>
                        <button
                          className={buttonClassName}
                          disabled={!ready || full}
                          onClick={() => openEditor(category.id, undefined, suggestion === "Fakta lain" ? "" : suggestion)}
                          type="button"
                        >
                          <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.5} />
                          {suggestion}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
          {needle && !facts.some(matches) ? (
            <p className="text-sm text-muted" role="status">Tidak ada fakta yang cocok dengan pencarian.</p>
          ) : null}
        </div>
      </div>

      <Dialog
        buka={open}
        footer={
          <>
            <button className={buttonClassName} onClick={() => setOpen(false)} type="button">Batal</button>
            <button className={saveButtonClassName} form="agentic-fact-form" type="submit">Simpan fakta</button>
          </>
        }
        judul={editingId ? "Edit fakta" : "Tambah fakta publik"}
        onTutup={() => setOpen(false)}
      >
        <form className="grid gap-3" id="agentic-fact-form" onSubmit={submit}>
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-ink">Kategori</span>
            <Picker
              label="Kategori fakta"
              container={pickerContainerRef}
              onChange={(value) => setDraft((current) => ({ ...current, category: value as FactCategoryId }))}
              options={factCategories.map((category) => ({ value: category.id, label: category.label }))}
              value={draft.category}
            />
            <div ref={pickerContainerRef} />
          </div>
          <label className="block text-[13px] font-medium text-ink" htmlFor="agentic-fact-title">
            Judul
            <input
              aria-describedby={formError ? "agentic-fact-error" : undefined}
              aria-invalid={Boolean(formError) && !draft.title.trim()}
              className={`${fieldClassName} h-10`}
              id="agentic-fact-title"
              maxLength={120}
              onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
              value={draft.title}
            />
          </label>
          <label className="block text-[13px] font-medium text-ink" htmlFor="agentic-fact-content">
            Fakta
            <textarea
              aria-describedby={formError ? "agentic-fact-error" : undefined}
              aria-invalid={Boolean(formError) && !draft.content.trim()}
              className={`${fieldClassName} min-h-24 resize-y py-3 leading-5`}
              id="agentic-fact-content"
              maxLength={2000}
              onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))}
              value={draft.content}
            />
          </label>
          <label className="flex min-h-8 cursor-pointer items-center gap-2 text-sm text-ink">
            <input
              checked={draft.published}
              onChange={(event) => setDraft((current) => ({ ...current, published: event.target.checked }))}
              type="checkbox"
            />
            Aktifkan untuk asisten
          </label>
          {formError ? (
            <p className="text-sm text-[#a33535]" id="agentic-fact-error" role="alert">{formError}</p>
          ) : null}
        </form>
      </Dialog>
    </div>
  );
}
