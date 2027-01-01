import type { ReactNode } from "react";
import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";

export function HalamanPengaturan({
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
  children,
}: {
  judul: string;
  ikon?: ReactNode;
  aksi?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="masuk-halaman mx-auto w-full max-w-[784px] px-8 pt-9 pb-10">
      <div className="kepala-lekat flex min-h-7 flex-wrap items-center justify-between gap-3 [--atas:2.25rem]">
        <DashboardPageHeading icon={ikon} title={judul} />
        {aksi ? <div className="flex flex-wrap items-center gap-2">{aksi}</div> : null}
      </div>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
