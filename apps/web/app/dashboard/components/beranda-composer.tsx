"use client";

import {
  ClockCounterClockwise,
  Microphone,
  Plus,
  Waveform,
} from "@phosphor-icons/react";
import Image from "next/image";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const iconButton = `grid size-8 place-items-center rounded-lg border-0 bg-transparent p-0 text-ink hover:bg-black/5 ${focusRing}`;

// TBD: kirim, terbaru, lampiran, dikte dan suara belum punya perilaku.
export function BerandaComposer() {
  return (
    <div className="rounded-3xl border border-line p-4">
      <label className="block">
        <span className="sr-only">Deskripsi produk</span>
        <textarea
          className={`w-full resize-none bg-transparent text-[15px] leading-6 text-ink outline-none placeholder:text-muted ${focusRing}`}
          placeholder="Tulis deskripsi produk"
          rows={2}
        />
      </label>
      <div className="flex items-center justify-between">
        <Image
          alt=""
          className="block h-auto w-[38px]"
          height={1254}
          src="/assets/sajiola-maskot.png"
          width={1254}
        />
        <div className="flex items-center gap-1">
          <button
            className={`flex h-8 items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-[13px] text-ink hover:bg-black/5 ${focusRing}`}
            type="button"
          >
            <ClockCounterClockwise aria-hidden="true" size={18} />
            Terbaru
          </button>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />
          <button
            aria-label="Tambahkan file dan lainnya"
            className={iconButton}
            type="button"
          >
            <Plus aria-hidden="true" size={18} />
          </button>
          <button aria-label="Dikte" className={iconButton} type="button">
            <Microphone aria-hidden="true" size={18} />
          </button>
          <button aria-label="Suara" className={iconButton} type="button">
            <Waveform aria-hidden="true" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
