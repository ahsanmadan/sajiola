import Link from "next/link";

const destinations = [
  { id: "menu", href: "/dashboard/menu", label: "Menu dan Porsi" },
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
      className="mt-5 flex gap-1 border-b border-line md:hidden"
    >
      {destinations.map((destination) => (
        <Link
          aria-current={aktif === destination.id ? "page" : undefined}
          className={`inline-flex h-8 items-center border-b-2 px-2.5 text-xs leading-4 font-medium no-underline ${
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
