"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Percakapan, TombolKirim } from "../asisten/percakapan";
import { useAsisten } from "../asisten/use-asisten";
import { BottomSheet, useIsMobile } from "./agentik-ui";

const suggestions = [
  "Menu apa saja yang aktif?",
  "Fakta apa yang belum saya tulis?",
  "Tulis deskripsi menu",
];

const roundButtonClassName =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed motion-reduce:transition-none md:size-8";

export function AssistantBar({
  developmentMode,
  ready,
}: {
  developmentMode: boolean;
  ready: boolean;
}) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const mobile = useIsMobile();
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const asisten = useAsisten();
  // Fokus yang dikembalikan setelah menciutkan tidak boleh membuka bar lagi.
  const skipOpenRef = useRef(false);
  const canSend = developmentMode && ready && !asisten.sibuk;

  function collapse() {
    setOpen(false);
    if (document.activeElement !== inputRef.current) {
      skipOpenRef.current = true;
      inputRef.current?.focus();
    }
  }

  function ask(question: string) {
    if (!canSend || !asisten.kirim(question)) return;
    setOpen(true);
    setInput("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      ask(input);
    }
  }

  const conversation = (
    <Percakapan
      asisten={asisten}
      className="max-h-[min(440px,55dvh)] py-2 max-md:max-h-[60dvh]"
    >
      <p className="text-sm leading-5 text-muted">
        Asisten membaca menu, fakta toko, dan ringkasan usahamu. Nama dan kontak pelanggan tidak dikirim.
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <li key={suggestion}>
            <button
              className="min-h-11 cursor-pointer rounded-full bg-accent-soft px-3 text-xs font-medium text-accent-strong transition-colors hover:bg-[#cfe0d2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none md:min-h-8"
              disabled={!canSend}
              onClick={() => ask(suggestion)}
              type="button"
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </Percakapan>
  );

  const composer = (
        <div className="flex items-end gap-2">
          <label className="sr-only" htmlFor="agentic-question">Tanyakan pada asisten Sajiola</label>
          <textarea
            className="max-h-28 min-h-11 min-w-0 flex-1 resize-none rounded-2xl bg-transparent px-3 py-3 text-sm leading-5 text-ink outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed md:min-h-8 md:py-1.5"
            disabled={!developmentMode}
            id="agentic-question"
            maxLength={1000}
            onChange={(event) => setInput(event.target.value)}
            onClick={() => setOpen(true)}
            onFocus={() => {
              if (skipOpenRef.current) skipOpenRef.current = false;
              else setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={developmentMode ? "Tanya asisten tentang usahamu" : "Chat hanya tersedia di development lokal"}
            ref={inputRef}
            rows={1}
            value={input}
          />
          <TombolKirim
            kosong={!input.trim() || !canSend}
            onBerhenti={asisten.berhenti}
            onKirim={() => ask(input)}
            sibuk={asisten.sibuk}
          />
        </div>
  );

  if (mobile) {
    return (
      <section aria-label="Asisten Sajiola" className="sticky bottom-[calc(0.75rem+var(--nav-ponsel))] z-30 mt-auto flex justify-end pt-6">
        <BottomSheet
          onOpenChange={setOpen}
          open={open}
          title="Asisten Sajiola"
          trigger="Tanya asisten"
          triggerClassName="min-h-12 cursor-pointer rounded-full border-0 bg-accent px-5 text-sm font-medium text-white shadow-[0_8px_24px_rgba(23,35,27,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {conversation}
          <div className="mt-2 rounded-[24px] border border-line p-2">{composer}</div>
        </BottomSheet>
      </section>
    );
  }

  return (
    <section
      aria-label="Asisten Sajiola"
      className="pointer-events-none sticky bottom-[calc(0.75rem+var(--nav-ponsel))] z-30 mx-auto mt-auto w-full max-w-[640px] pt-6"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) collapse();
      }}
    >
      <div className="pointer-events-auto rounded-[24px] border border-line bg-white p-2 shadow-[0_8px_32px_rgba(23,35,27,0.14)]">
        <AnimatePresence initial={false}>
          {open ? (
          <motion.div
            animate={{ height: "auto", opacity: 1 }}
            className="overflow-hidden"
            exit={{ height: 0, opacity: 0 }}
            initial={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
          >
          <div className="px-2 pt-1">
            <header className="flex items-center justify-between gap-2">
              <h2 className="mr-auto text-sm font-semibold text-ink">Asisten Sajiola</h2>
              {asisten.pesan.length > 0 ? (
                <button
                  aria-label="Obrolan baru"
                  className={`${roundButtonClassName} text-muted hover:bg-[#f2f2f2] hover:text-ink`}
                  onClick={() => {
                    void asisten.baru();
                    inputRef.current?.focus();
                  }}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={PencilEdit02Icon} size={16} strokeWidth={1.5} />
                </button>
              ) : null}
              <button
                aria-label="Ciutkan percakapan"
                className={`${roundButtonClassName} text-muted hover:bg-[#f2f2f2] hover:text-ink`}
                onClick={collapse}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={ArrowDown01Icon} size={16} strokeWidth={1.5} />
              </button>
            </header>
            {conversation}
          </div>
          </motion.div>
          ) : null}
        </AnimatePresence>

        {composer}
      </div>
    </section>
  );
}
