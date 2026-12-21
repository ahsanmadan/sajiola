import type { ReactNode } from "react";

export function HalamanPengaturan({
  judul,
  aksi,
  children,
}: {
  judul: string;
  aksi?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="masuk-halaman mx-auto w-full max-w-[784px] px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl leading-8 font-semibold tracking-[-0.02em] text-[#101010]">
          {judul}
        </h1>
        {aksi ? <div className="flex items-center gap-2">{aksi}</div> : null}
      </div>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}