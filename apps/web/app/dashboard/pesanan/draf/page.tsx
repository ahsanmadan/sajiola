import type { Metadata } from "next";
import { NoteEditIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";
import { PesananNavigation } from "../pesanan-navigation";

export const metadata: Metadata = {
  title: "Draf pesanan | Sajiola",
  description: "Lihat dan siapkan draf pesanan di Sajiola.",
};

const tombolHitam =
  "inline-flex h-7 items-center justify-center rounded-full bg-black px-3 py-1.5 text-xs leading-4 font-medium text-white no-underline transition-[background-color,box-shadow,transform] duration-[400ms] ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none";

export default function DrafPesananPage() {
  return (
    <div className="px-5 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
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
            sharedName="draft-order-mark"
            title="Draf"
          />
        </div>
        <Link
          className={tombolHitam}
          href="/dashboard/pesanan/draf/baru"
          transitionTypes={["nav-forward"]}
        >
          Buat draf pesanan
        </Link>
      </header>

      <PesananNavigation aktif="draf" />

      <section
        aria-labelledby="draf-kosong-title"
        className="mt-6 flex min-h-[27rem] flex-col items-center justify-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-[0_2px_12px_rgba(23,35,27,0.04)]"
      >
        <Image
          alt=""
          className="size-[226px] max-w-full object-contain"
          height={226}
          src="/assets/sajiola-empty-draf.svg"
          width={226}
        />
        <h2
          className="mt-4 text-xl leading-7 font-semibold tracking-[-0.02em] text-ink"
          id="draf-kosong-title"
        >
          Buat pesanan dan invois secara manual
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
          Gunakan draf pesanan untuk menerima pesanan melalui telepon,
          mengirimkan invois melalui email kepada pelanggan, dan mengumpulkan
          pembayaran.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            className={tombolHitam}
            href="/dashboard/pesanan/draf/baru"
            transitionTypes={["nav-forward"]}
          >
            Buat draf pesanan
          </Link>
          <Link
            className="inline-flex h-7 items-center justify-center rounded-full border border-line bg-white px-3 text-xs leading-4 font-medium text-ink no-underline transition-colors hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            href="/dashboard/pengaturan"
          >
            Atur layanan
          </Link>
        </div>
      </section>
    </div>
  );
}
