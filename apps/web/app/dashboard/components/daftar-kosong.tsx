import Image from "next/image";
import Link from "next/link";

const tombol =
  "mt-4 inline-flex h-7 cursor-pointer items-center justify-center rounded-full bg-[#101010] px-3 text-xs leading-4 font-medium text-white no-underline transition-colors hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none max-md:h-11 max-md:px-4";

type Aksi = { label: string } & (
  | { href: string; transitionTypes?: string[] }
  | { onClick: () => void }
);

/** Isi daftar yang belum punya data. Bukan untuk pencarian tanpa hasil. */
export function DaftarKosong({
  gambar,
  judul,
  keterangan,
  aksi,
}: {
  /** Alamat gambar 226 x 226. */
  gambar: string;
  judul: string;
  keterangan: string;
  aksi: Aksi;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-10 text-center">
      <Image
        alt=""
        className="size-[226px] max-w-full object-contain"
        height={226}
        loading="eager"
        src={gambar}
        width={226}
      />
      <h2 className="mt-4 text-base leading-6 font-semibold text-ink">{judul}</h2>
      <p className="mt-1 text-[13px] leading-5 text-muted">{keterangan}</p>
      {"href" in aksi ? (
        <Link
          className={tombol}
          href={aksi.href}
          transitionTypes={aksi.transitionTypes}
        >
          {aksi.label}
        </Link>
      ) : (
        <button className={tombol} onClick={aksi.onClick} type="button">
          {aksi.label}
        </button>
      )}
    </div>
  );
}
