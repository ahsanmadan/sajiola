"use client";

import { CaretLeft } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";

export function SubHalaman({
  induk,
  judul,
  ikon = (
    <HugeiconsIcon
      aria-hidden="true"
      color="currentColor"
      icon={Settings01Icon}
      size={20}
      strokeWidth={1.5}
    />
  ),
  aksi,
  onKembali,
  children,
}: {
  induk: string;
  judul: string;
  keterangan?: string;
  ikon?: ReactNode;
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

      <div className="kepala-lekat mt-0 flex flex-wrap items-start justify-between gap-3">
        <DashboardPageHeading icon={ikon} title={judul} />
        {aksi ? <div className="flex flex-wrap items-center gap-2">{aksi}</div> : null}
      </div>

      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
