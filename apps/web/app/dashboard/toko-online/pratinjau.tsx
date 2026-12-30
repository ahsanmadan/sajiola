"use client";

import { useEffect, useRef, useState } from "react";
import { TANDA_PRATINJAU } from "@/app/_pelanggan/simpanan-halaman";

const DESKTOP = 1280;
const PONSEL = 390;

/** Halaman toko sungguhan, diperkecil sebagai gambar yang tidak bisa diklik. */
export function Pratinjau({
  alamat,
  tanda,
  desktop = false,
  className = "",
}: {
  alamat: string;
  /** Halaman mana yang ditampilkan, terlepas dari toko sedang privat atau tidak. */
  tanda: string;
  /** Selalu lebar desktop, walau ruangnya sempit. */
  desktop?: boolean;
  className?: string;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const [ruang, setRuang] = useState({ w: 0, h: 0 });
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    const pengamat = new ResizeObserver(([isi]) =>
      setRuang({ w: isi!.contentRect.width, h: isi!.contentRect.height }),
    );
    pengamat.observe(wadah.current!);
    return () => pengamat.disconnect();
  }, []);

  const lebar = desktop || ruang.w >= 512 ? DESKTOP : PONSEL;
  const skala = ruang.w / lebar;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 bg-[#dfe3df] ${className}`}
      ref={wadah}
    >
      {ruang.w > 0 ? (
        <iframe
          className={`pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white transition-opacity duration-500 motion-reduce:transition-none ${siap ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setSiap(true)}
          scrolling="no"
          src={`${alamat}?${TANDA_PRATINJAU}=${tanda}`}
          style={{
            width: lebar,
            height: ruang.h / skala,
            transform: `scale(${skala})`,
          }}
          tabIndex={-1}
          title="Pratinjau toko"
        />
      ) : null}
      {siap ? null : (
        <span className="absolute inset-0 animate-pulse bg-[#cfd6cf] motion-reduce:animate-none" />
      )}
    </div>
  );
}
