"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Halaman } from "@/app/_pelanggan/halaman";
import { RangkaBingkai } from "@/app/_pelanggan/rangka";
import {
  aksiPratinjau,
  LIHAT_SAJA,
  PESAN,
  TANDA_PRATINJAU,
  type AksiPratinjau,
} from "@/app/_pelanggan/simpanan-halaman";

export type JenisLayar = "desktop" | "ponsel";
const lebarLayar = { desktop: 1280, ponsel: 390 };

/** Halaman toko sungguhan di dalam bingkai, pada lebar ponsel atau desktop. */
export function Bingkai({
  alamat,
  halaman,
  layar,
  pilihan,
  onPilih,
  onAksi,
  lihatSaja = false,
}: {
  alamat: string;
  halaman: Halaman;
  layar: JenisLayar;
  pilihan: string | null;
  onPilih: (id: string) => void;
  onAksi: (aksi: AksiPratinjau, id: string) => void;
  /** Toko bisa dicoba seperti pelanggan, tanpa alat pengaturan. */
  lihatSaja?: boolean;
}) {
  const [ruang, setRuang] = useState({ w: 0, h: 0 });
  const [siap, setSiap] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const bingkai = useRef<HTMLIFrameElement>(null);
  // Disimpan di ref supaya bingkai yang baru siap selalu mendapat isi terakhir.
  const terakhir = useRef({ halaman, pilihan, onPilih, onAksi });
  terakhir.current = { halaman, pilihan, onPilih, onAksi };

  const kirim = useCallback((pesan: object) => {
    bingkai.current?.contentWindow?.postMessage(pesan, window.location.origin);
  }, []);

  useEffect(
    () => kirim({ jenis: PESAN.halaman, halaman }),
    [halaman, kirim],
  );
  // Dikirim lagi saat bagiannya berpindah, supaya pratinjau mengikutinya.
  const letak = halaman.bagian.findIndex((b) => b.id === pilihan);
  useEffect(
    () => kirim({ jenis: PESAN.sorot, id: pilihan }),
    [pilihan, letak, kirim],
  );

  useEffect(() => {
    function terima(e: MessageEvent) {
      if (
        e.origin !== window.location.origin ||
        e.source !== bingkai.current?.contentWindow
      ) {
        return;
      }
      const pesan = e.data as {
        jenis?: unknown;
        id?: unknown;
        aksi?: unknown;
      } | null;
      if (pesan?.jenis === PESAN.siap) {
        kirim({ jenis: PESAN.halaman, halaman: terakhir.current.halaman });
        kirim({ jenis: PESAN.sorot, id: terakhir.current.pilihan });
      } else if (pesan?.jenis === PESAN.pilih && typeof pesan.id === "string") {
        terakhir.current.onPilih(pesan.id);
      } else if (pesan?.jenis === PESAN.aksi && typeof pesan.id === "string") {
        const aksi = aksiPratinjau.find((a) => a === pesan.aksi);
        if (aksi) terakhir.current.onAksi(aksi, pesan.id);
      }
    }
    window.addEventListener("message", terima);
    return () => window.removeEventListener("message", terima);
  }, [kirim]);

  useEffect(() => {
    if (!wadah.current) return;
    const pengamat = new ResizeObserver(([entri]) => {
      if (!entri) return;
      setRuang({ w: entri.contentRect.width, h: entri.contentRect.height });
    });
    pengamat.observe(wadah.current);
    return () => pengamat.disconnect();
  }, []);

  // Layar besar menampilkan toko selebar ruangnya, jadi tidak ada sisi kosong.
  const lebar =
    layar === "desktop"
      ? Math.max(lebarLayar.desktop, ruang.w)
      : lebarLayar.ponsel;
  const skala = Math.min(1, ruang.w / lebar) || 1;
  const tinggi = ruang.h / skala;

  return (
    <div className="relative size-full overflow-hidden" ref={wadah}>
      <RangkaBingkai lebar={lebar} siap={siap} skala={skala} tinggi={tinggi} />
      <iframe
        className={`absolute top-0 left-1/2 origin-top border-0 bg-white transition-opacity duration-500 motion-reduce:transition-none ${siap ? "" : "opacity-0"}`}
        onLoad={() => setSiap(true)}
        ref={bingkai}
        src={`${alamat}?${TANDA_PRATINJAU}=${lihatSaja ? LIHAT_SAJA : 1}`}
        style={{
          width: lebar,
          height: tinggi,
          transform: `translateX(-50%) scale(${skala})`,
        }}
        title={
          lihatSaja
            ? "Pratinjau toko"
            : "Pratinjau toko. Klik bagian untuk mengaturnya."
        }
      />
    </div>
  );
}
