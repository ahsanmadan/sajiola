import type { Metadata } from "next";
import { Add01Icon, NoteEditIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { DaftarKosong } from "../../components/daftar-kosong";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";
import { PesananNavigation } from "../pesanan-navigation";

export const metadata: Metadata = {
  title: "Draf pesanan | Sajiola",
  description: "Lihat dan siapkan draf pesanan di Sajiola.",
};

const tombolHitam =
  "inline-flex h-7 items-center justify-center gap-1 rounded-full bg-black px-3 text-xs leading-4 font-medium text-white no-underline transition-[background-color,box-shadow,transform] duration-[400ms] ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none";

export default function DrafPesananPage() {
  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <header className="kepala-lekat flex min-h-7 flex-wrap items-center justify-between gap-4">
        <div>
          <DashboardPageHeading
            icon={
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={NoteEditIcon}
                size={20}
                strokeWidth={1.5}
              />
            }
            title="Draf"
          />
        </div>
        <Link
          className={tombolHitam}
          href="/dashboard/pesanan/draf/baru"
          transitionTypes={["nav-forward"]}
        >
          <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.5} />
          Buat draf pesanan
        </Link>
      </header>

      <PesananNavigation aktif="draf" />

      <DaftarKosong
        aksi={{
          label: "Buat draf pesanan",
          href: "/dashboard/pesanan/draf/baru",
          transitionTypes: ["nav-forward"],
        }}
        gambar="/assets/sajiola-empty-draf.svg"
        judul="Belum ada draf"
        keterangan="Pakai draf untuk mencatat pesanan yang masuk lewat telepon."
      />
    </div>
  );
}
