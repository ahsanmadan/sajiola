"use client";

import { useCompletion } from "@ai-sdk/react";
import { ArrowUp, ArrowsClockwise, Square, X } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Jawaban } from "../asisten/percakapan";
import { gayaTombolLain, gayaTombolUtama } from "../components/bagian-formulir";

const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const bulat = `grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 p-0 transition-colors max-md:size-10 motion-reduce:transition-none ${fokus}`;

/** Yang akan disunting: potongan yang dipilih, atau seluruh tulisan. */
export type Sasaran = { teks: string; sebagian: boolean; bolehGanti: boolean };

/** Isian di bawah editor untuk menulis atau menyunting deskripsi dengan AI. */
export function TulisDeskripsi({
  konteks,
  sasaran,
  onTerapkan,
  onTutup,
}: {
  /** Fakta yang boleh dipakai, misalnya { "Nama menu": "Nasi Box" }. */
  konteks: Record<string, string>;
  sasaran: Sasaran;
  onTerapkan: (teks: string, cara: "ganti" | "tambah") => void;
  onTutup: () => void;
}) {
  const diam = useReducedMotion();
  const isianRef = useRef<HTMLTextAreaElement>(null);
  const terakhir = useRef("");
  const [perintah, setPerintah] = useState("");
  const { completion, complete, isLoading, error, setCompletion, stop } = useCompletion({
    api: "/api/agentik/deskripsi",
    streamProtocol: "text",
  });

  useEffect(() => isianRef.current?.focus({ preventScroll: true }), []);

  const ada = sasaran.teks !== "";
  const punyaNama = Object.values(konteks)[0]?.trim() !== "";
  const pintasan = ada
    ? ["Lebih singkat", "Lebih menggugah selera", "Rapikan ejaannya"]
    : punyaNama
      ? ["Tulis dari namanya", "Ringkas dalam 3 poin"]
      : [];

  function buat(isi: string) {
    const prompt = isi.trim();
    if (!prompt || isLoading) return;
    terakhir.current = prompt;
    setCompletion("");
    void complete(prompt, {
      body: { teks: sasaran.teks.slice(0, 6000), sebagian: sasaran.sebagian, konteks },
    });
  }

  const hasil = completion.trim();
  const selesai = hasil !== "" && !isLoading && !error;
  const pesanGalat = error
    ? error.message && error.message.length < 120 && !/fetch|json|network|stream/i.test(error.message)
      ? error.message
      : "Tulisannya terputus. Coba lagi sebentar."
    : "";

  return (
    <motion.div
      animate={{ height: "auto", opacity: 1 }}
      className="menu-description-ai"
      initial={{ height: 0, opacity: 0 }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        void stop();
        onTutup();
      }}
      transition={{ duration: diam ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="grid gap-2.5 p-3">
        {hasil || isLoading ? (
          <div
            aria-busy={isLoading}
            aria-live="polite"
            className="grid max-h-[260px] gap-2.5 overflow-y-auto px-1.5 pt-1 text-sm leading-[1.55] text-ink"
          >
            {hasil ? (
              <Jawaban mengalir={isLoading} teks={hasil} />
            ) : (
              <p className="asisten-kilau w-fit">Menulis</p>
            )}
          </div>
        ) : null}
        {pesanGalat ? (
          <p className="px-1.5 text-[13px] leading-5 text-[#a33535]" role="alert">
            {pesanGalat}
          </p>
        ) : null}

        {selesai ? null : (
          <div className="flex items-end gap-1.5">
            <textarea
              aria-label="Permintaan untuk AI"
              className="field-sizing-content max-h-28 min-h-8 min-w-0 flex-1 resize-none border-0 bg-transparent px-1.5 py-1.5 text-sm leading-5 text-ink outline-none placeholder:text-[#5f6b62] disabled:text-muted max-md:min-h-10 max-md:py-2.5 max-md:text-base"
              disabled={isLoading}
              maxLength={500}
              onChange={(event) => setPerintah(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                event.preventDefault();
                buat(perintah);
              }}
              placeholder={
                sasaran.sebagian
                  ? "Ubah teks yang dipilih jadi seperti apa?"
                  : ada
                    ? "Mau diubah jadi seperti apa?"
                    : "Ceritakan isinya dan untuk acara apa"
              }
              ref={isianRef}
              rows={1}
              value={perintah}
            />
            <button
              aria-label="Tutup"
              className={`${bulat} bg-transparent text-[#4a4a4a] hover:bg-[#17231b]/10`}
              onClick={() => {
                void stop();
                onTutup();
              }}
              type="button"
            >
              <X aria-hidden="true" size={15} />
            </button>
            {isLoading ? (
              <button
                aria-label="Hentikan"
                className={`${bulat} bg-[#101010] text-white hover:bg-[#303030]`}
                onClick={() => void stop()}
                type="button"
              >
                <Square aria-hidden="true" size={12} weight="fill" />
              </button>
            ) : (
              <button
                aria-label="Buat"
                className={`${bulat} bg-[#101010] text-white hover:bg-[#303030] disabled:cursor-not-allowed disabled:bg-[#cfd6cd] disabled:text-white`}
                disabled={!perintah.trim()}
                onClick={() => buat(perintah)}
                type="button"
              >
                <ArrowUp aria-hidden="true" size={16} weight="bold" />
              </button>
            )}
          </div>
        )}

        {selesai ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              aria-label="Tulis ulang"
              className={`${bulat} mr-auto bg-transparent text-ink hover:bg-[#17231b]/10`}
              onClick={() => buat(terakhir.current)}
              title="Tulis ulang"
              type="button"
            >
              <ArrowsClockwise aria-hidden="true" size={17} />
            </button>
            <button
              className={gayaTombolLain}
              onClick={() => {
                setCompletion("");
                window.requestAnimationFrame(() => isianRef.current?.focus());
              }}
              type="button"
            >
              Buang
            </button>
            {ada && !sasaran.sebagian && sasaran.bolehGanti ? (
              <button className={gayaTombolLain} onClick={() => onTerapkan(hasil, "tambah")} type="button">
                Tambahkan
              </button>
            ) : null}
            <button
              className={gayaTombolUtama}
              onClick={() =>
                onTerapkan(hasil, ada && (sasaran.sebagian || sasaran.bolehGanti) ? "ganti" : "tambah")
              }
              type="button"
            >
              {ada && (sasaran.sebagian || sasaran.bolehGanti) ? "Ganti" : ada ? "Tambahkan" : "Pakai"}
            </button>
          </div>
        ) : !isLoading && pintasan.length > 0 && !perintah ? (
          <div className="flex flex-wrap gap-1.5">
            {pintasan.map((p) => (
              <button
                className={`h-7 cursor-pointer rounded-full border border-[#c9d6c4] bg-white px-3 text-[12.5px] font-medium text-[#2c4a36] transition-colors hover:border-[#1d3a28] hover:bg-[#1d3a28] hover:text-white max-md:h-10 motion-reduce:transition-none ${fokus}`}
                key={p}
                onClick={() => buat(p)}
                type="button"
              >
                {p}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
