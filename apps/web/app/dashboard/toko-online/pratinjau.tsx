"use client";

import { useEffect, useRef, useState } from "react";
import { RangkaBingkai } from "@/app/_pelanggan/rangka";
import { TANDA_PRATINJAU } from "@/app/_pelanggan/simpanan-halaman";

const DESKTOP = 1280;
const PONSEL = 390;

/** Halaman toko sungguhan, diperkecil sebagai gambar yang tidak bisa diklik. */
export function Pratinjau({
  alamat,
  tanda,
  desktop = false,
  onSiap,
  className = "",
}: {
  alamat: string;
  /** Halaman mana yang ditampilkan, terlepas dari toko sedang privat atau tidak. */
  tanda: string;
  /** Selalu lebar desktop, walau ruangnya sempit. */
  desktop?: boolean;
  /** Dipanggil saat tokonya sudah tampil menggantikan rangka. */
  onSiap?: () => void;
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
  const tinggi = ruang.h / skala;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden bg-white ${className}`}
      ref={wadah}
    >
      {ruang.w > 0 ? (
        <>
          <RangkaBingkai
            lebar={lebar}
            siap={siap}
            skala={skala}
            tinggi={tinggi}
          />
          <iframe
            className={`pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white transition-opacity duration-500 motion-reduce:transition-none ${siap ? "opacity-100" : "opacity-0"}`}
            onLoad={() => {
              setSiap(true);
              onSiap?.();
            }}
            scrolling="no"
            src={`${alamat}?${TANDA_PRATINJAU}=${tanda}`}
            style={{
              width: lebar,
              height: tinggi,
              transform: `scale(${skala})`,
            }}
            tabIndex={-1}
            title="Pratinjau toko"
          />
        </>
      ) : null}
    </div>
  );
}
