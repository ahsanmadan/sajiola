import Link from "next/link";

const destinations = [
  { id: "menu", href: "/dashboard/menu", label: "Semua menu" },
  { id: "kategori", href: "/dashboard/menu/kategori", label: "Kategori" },
  { id: "koleksi", href: "/dashboard/menu/koleksi", label: "Koleksi" },
  { id: "inventaris", href: "/dashboard/menu/inventaris", label: "Inventaris" },
] as const;

export function MenuNavigation({
  aktif,
}: {
  aktif: (typeof destinations)[number]["id"];
}) {
  return (
    <nav
      aria-label="Bagian Menu dan Porsi"
      className="-mx-5 mt-3 flex gap-5 overflow-x-auto border-b border-line px-5 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:hidden"
    >
      {destinations.map((destination) => (
        <Link
          aria-current={aktif === destination.id ? "page" : undefined}
          className={`inline-flex h-11 shrink-0 items-center border-b-2 text-sm font-medium whitespace-nowrap no-underline ${
            aktif === destination.id
              ? "border-black text-ink"
              : "border-transparent text-muted"
          }`}
          href={destination.href}
          key={destination.id}
        >
          {destination.label}
        </Link>
      ))}
    </nav>
  );
}
