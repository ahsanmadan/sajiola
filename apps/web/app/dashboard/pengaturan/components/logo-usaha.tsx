"use client";

import { GambarToko } from "@/app/_pelanggan/gambar";

/** Logo usaha, atau huruf pertamanya bila belum ada. Ukuran diatur pemakai. */
export function LogoUsaha({
  logo,
  nama,
  className,
  style,
}: {
  logo: string;
  nama: string;
  className: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      className={`relative grid shrink-0 place-items-center overflow-hidden font-semibold ${className}`}
      style={style}
    >
      {logo ? (
        <GambarToko alt="" className="object-cover" fill sizes="96px" src={logo} />
      ) : (
        (nama.trim()[0] ?? "S").toLocaleUpperCase("id-ID")
      )}
    </span>
  );
}
