"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown01Icon, ArrowUp01Icon, StopIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { BottomSheet, useIsMobile } from "./agentik-ui";

const suggestions = [
  "Menu apa saja yang aktif?",
  "Menu mana yang paling murah?",
  "Ringkas fakta pengiriman toko",
];

const roundButtonClassName =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed motion-reduce:transition-none md:size-8";

export function AssistantBar({
  developmentMode,
  ready,
  buildPublicContext,
}: {
  developmentMode: boolean;
  ready: boolean;
  buildPublicContext: () => unknown;
}) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const mobile = useIsMobile();
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({ api: "/api/agentik/chat" }),
  });
  // Fokus yang dikembalikan setelah menciutkan tidak boleh membuka bar lagi.
  const skipOpenRef = useRef(false);
  const busy = status === "submitted" || status === "streaming";
  const canSend = developmentMode && ready && !busy;

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, status, open]);

  function collapse() {
    setOpen(false);
    if (document.activeElement !== inputRef.current) {
      skipOpenRef.current = true;
      inputRef.current?.focus();
    }
  }

  function ask(question: string) {
    const text = question.trim();
    if (!text || !canSend) return;
    setOpen(true);
    sendMessage({ text }, { body: { publicContext: buildPublicContext() } });
    setInput("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      ask(input);
    }
  }

  const conversation = (
            <div aria-live="polite" className="max-h-[min(360px,45dvh)] max-md:max-h-[50dvh] space-y-3 overflow-y-auto py-2" ref={logRef}>
              {!messages.length ? (
                <div>
                  <p className="text-sm leading-5 text-muted">
                    Jawaban hanya berasal dari menu aktif dan fakta yang kamu aktifkan.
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
                </div>
              ) : (
                messages.map((message) => (
                  <p
                    className={`whitespace-pre-wrap break-words text-sm leading-5 text-ink ${
                      message.role === "user" ? "ml-auto w-fit max-w-[85%] rounded-2xl bg-accent-soft px-3 py-2" : ""
                    }`}
                    key={message.id}
                  >
                    {message.parts.map((part, index) =>
                      part.type === "text" ? <span key={index}>{part.text}</span> : null,
                    )}
                  </p>
                ))
              )}
              {busy ? (
                <p className="text-xs text-muted" role="status">Menyiapkan jawaban...</p>
              ) : null}
              {error ? (
                <p className="text-sm text-[#a33535]" role="alert">
                  Asisten belum dapat menjawab. Pastikan TOKENHARBOR_API_KEY tersedia di server development, lalu kirim lagi.
                </p>
              ) : null}
            </div>
  );

  const composer = (
        <form className="flex items-end gap-2" onSubmit={submit}>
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
            placeholder={developmentMode ? "Tanya asisten tentang menumu" : "Chat hanya tersedia di development lokal"}
            ref={inputRef}
            rows={1}
            value={input}
          />
          {busy ? (
            <button aria-label="Hentikan jawaban" className={`${roundButtonClassName} bg-accent text-white hover:bg-accent-strong`} onClick={stop} type="button">
              <HugeiconsIcon aria-hidden="true" icon={StopIcon} size={16} strokeWidth={1.5} />
            </button>
          ) : (
            <button
              aria-label="Kirim pertanyaan"
              className={`${roundButtonClassName} bg-accent text-white hover:bg-accent-strong disabled:bg-[#e5e5e5] disabled:text-[#777]`}
              disabled={!input.trim() || !canSend}
              type="submit"
            >
              <HugeiconsIcon aria-hidden="true" icon={ArrowUp01Icon} size={16} strokeWidth={1.5} />
            </button>
          )}
        </form>
  );

  if (mobile) {
    return (
      <section aria-label="Asisten Sajiola" className="sticky bottom-3 z-30 mt-auto flex justify-end pt-6">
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
      className="pointer-events-none sticky bottom-3 z-30 mx-auto mt-auto w-full max-w-[640px] pt-6"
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
              <h2 className="text-sm font-semibold text-ink">Asisten Sajiola</h2>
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
