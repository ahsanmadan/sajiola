import { NoteEditIcon, ShoppingBag01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

export function PesananNavigation({
  aktif,
}: {
  aktif: "pesanan" | "draf";
}) {
  return (
    <nav
      aria-label="Bagian pesanan"
      className="mt-5 flex gap-1 border-b border-line md:hidden"
    >
      <Link
        aria-current={aktif === "pesanan" ? "page" : undefined}
        className={`inline-flex h-7 items-center gap-1.5 border-b-2 px-2.5 text-xs leading-4 font-medium no-underline ${
          aktif === "pesanan"
            ? "border-black text-ink"
            : "border-transparent text-muted"
        }`}
        href="/dashboard/pesanan"
        transitionTypes={aktif === "draf" ? ["nav-back"] : undefined}
      >
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={ShoppingBag01Icon}
          size={16}
          strokeWidth={1.5}
        />
        Pesanan
      </Link>
      <Link
        aria-current={aktif === "draf" ? "page" : undefined}
        className={`inline-flex h-7 items-center gap-1.5 border-b-2 px-2.5 text-xs leading-4 font-medium no-underline ${
          aktif === "draf"
            ? "border-black text-ink"
            : "border-transparent text-muted"
        }`}
        href="/dashboard/pesanan/draf"
        transitionTypes={aktif === "pesanan" ? ["nav-forward"] : undefined}
      >
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={NoteEditIcon}
          size={16}
          strokeWidth={1.5}
        />
        Draf
      </Link>
    </nav>
  );
}
