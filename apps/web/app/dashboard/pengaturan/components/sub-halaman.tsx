"use client";

import { CaretLeft } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export function SubHalaman({
  induk,
  judul,
  keterangan,
  aksi,
  onKembali,
  children,
}: {
  induk: string;
  judul: string;
  keterangan?: string;
  aksi?: ReactNode;
  onKembali: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="masuk-halaman mx-auto w-full max-w-[784px] px-8 py-10">
      <button
        className="inline-flex items-center gap-2 rounded-full text-[13px] leading-5 text-[#4a4a4a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#101010]"
        onClick={onKembali}
        type="button"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[#e3e3e3] bg-white text-[#101010] shadow-[0_0_2px_rgba(0,0,0,0.24),0_1px_4px_rgba(0,0,0,0.06)]">
          <CaretLeft aria-hidden="true" size={16} weight="bold" />
        </span>
        {induk}
      </button>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-8 font-semibold tracking-[-0.02em] text-[#101010]">
            {judul}
          </h1>
          {keterangan ? (
            <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
              {keterangan}
            </p>
          ) : null}
        </div>
        {aksi ? <div className="flex items-center gap-2">{aksi}</div> : null}
      </div>

      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
