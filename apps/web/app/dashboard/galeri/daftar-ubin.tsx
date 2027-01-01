"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { GambarGaleri } from "./galeri";
import { jedaNapas, rentangTampak, type Rentang } from "./jendela";

export interface KelompokUbin {
  judul: string;
  isi: GambarGaleri[];
}

const kosong: Rentang = [0, 0];

/**
 * Daftar gambar per kelompok. Yang dihidupkan hanya petak di sekitar layar,
 * jadi bebannya sama untuk puluhan maupun ribuan gambar.
 */
export function DaftarUbin({
  kelompok,
  kolom,
  muat,
  kepala,
  akhir,
  ubin,
}: {
  kelompok: readonly KelompokUbin[];
  /** Kelas jumlah kolom. Ukurannya dibaca dari sini, jadi tidak ditulis dua kali. */
  kolom: string;
  /** Petak kerangka untuk gambar yang sedang diunggah, di awal daftar. */
  muat: ReactNode[];
  kepala: (k: number) => ReactNode;
  /** Petak tambahan di akhir daftar. */
  akhir?: ReactNode;
  ubin: (g: GambarGaleri, letak: number, jumlah: number) => ReactNode;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const [ukuran, setUkuran] = useState<{ kolom: number; baris: number; celah: number } | null>(null);
  const [rentang, setRentang] = useState<readonly Rentang[]>([]);
  const jumlah = kelompok.map(({ isi }, k) => isi.length + (k ? 0 : muat.length));
  const terkini = useRef({ ukuran, jumlah });
  const tampak = useRef(rentang);
  const bolehLagi = useRef(0);

  const hitung = useCallback(() => {
    const u = terkini.current.ukuran;
    if (!u || !wadah.current) return;
    const baru = [...wadah.current.querySelectorAll("[data-daftar]")].map((el, k) =>
      rentangTampak(
        el.getBoundingClientRect().top,
        window.innerHeight,
        u.baris,
        Math.ceil((terkini.current.jumlah[k] ?? 0) / u.kolom),
      ),
    );
    const kini = tampak.current;
    if (
      kini.length === baru.length &&
      kini.every((r, k) => r[0] === baru[k]![0] && r[1] === baru[k]![1])
    )
      return;
    tampak.current = baru;
    setRentang(baru);
    const mulai = performance.now();
    requestAnimationFrame(() =>
      setTimeout(() => {
        const selesai = performance.now();
        bolehLagi.current = selesai + jedaNapas(selesai - mulai);
      }),
    );
  }, []);

  useLayoutEffect(() => {
    const el = wadah.current!;
    const ukur = () => {
      const gaya = getComputedStyle(el.querySelector("[data-daftar] > ul")!);
      const lebar = gaya.gridTemplateColumns.split(" ");
      const celah = Number.parseFloat(gaya.columnGap);
      const baris = Number.parseFloat(lebar[0]!) + celah;
      // Tidak terbaca selama daftarnya disembunyikan.
      if (!(baris > 0)) return;
      setUkuran((kini) =>
        kini?.baris === baris && kini.kolom === lebar.length
          ? kini
          : { kolom: lebar.length, baris, celah },
      );
    };
    ukur();
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, [kolom]);

  const susunan = jumlah.join();
  useLayoutEffect(() => {
    terkini.current = { ukuran, jumlah };
    hitung();
    // `jumlah` diwakili `susunan`, karena daftarnya selalu baru.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ukuran, susunan, hitung]);

  useEffect(() => {
    // Ditangkap di dokumen, karena yang bergulir bisa halaman, area kerja, atau jendela pilih.
    const opsi = { capture: true, passive: true } as const;
    let nanti: ReturnType<typeof setTimeout> | undefined;
    const gulir = () => {
      clearTimeout(nanti);
      const tunggu = bolehLagi.current - performance.now();
      if (tunggu > 0) nanti = setTimeout(gulir, tunggu);
      else hitung();
    };
    document.addEventListener("scroll", gulir, opsi);
    window.addEventListener("resize", hitung);
    return () => {
      clearTimeout(nanti);
      document.removeEventListener("scroll", gulir, opsi);
      window.removeEventListener("resize", hitung);
    };
  }, [hitung]);

  // Tetap sama selama digulir, karena tombol di kepala daftar mengukur letaknya tiap digambar.
  const daftarKepala = useMemo(() => kelompok.map((_, k) => kepala(k)), [kelompok, kepala]);

  const semua = kelompok.reduce((n, { isi }) => n + isi.length, 0);
  let letak = 0;
  return (
    <div ref={wadah}>
      {kelompok.map(({ judul, isi }, k) => {
        const mulai = letak;
        letak += isi.length;
        const n = ukuran?.kolom ?? 1;
        const total = Math.ceil(jumlah[k]! / n);
        const [a, b] = rentang[k] ?? kosong;
        const tambahan = k === kelompok.length - 1 ? akhir : null;
        // Petak tambahan hanya ada di daftar pendek, jadi daftarnya tampil utuh.
        const utuh = ukuran === null || Boolean(tambahan);
        const r: Rentang = !ukuran
          ? kosong
          : utuh
            ? [0, total]
            : [Math.min(a, total), Math.min(b, total)];
        // Petak kerangka unggahan menempati urutan pertama.
        const geser = k ? 0 : muat.length;
        const dari = Math.max(0, r[0] * n - geser);
        return (
          <section aria-label={judul || undefined} className={k ? "mt-7" : ""} key={judul}>
            {daftarKepala[k]}
            {/* Tingginya dipatok, jadi baris yang berganti tidak membuat halaman diukur ulang. */}
            <div
              className={utuh ? "relative" : "relative contain-size contain-layout"}
              data-daftar=""
              style={
                utuh ? undefined : { height: Math.max(0, total * ukuran.baris - ukuran.celah) }
              }
            >
              {utuh ? null : (
                <AlasUbin
                  baris={ukuran.baris}
                  celah={ukuran.celah}
                  penuh={Math.floor(jumlah[k]! / n)}
                />
              )}
              <ul
                className={`grid gap-1.5 @2xl:gap-2.5 ${kolom} ${utuh ? "" : "absolute inset-x-0 top-0 bg-white"}`}
                style={
                  utuh
                    ? undefined
                    : {
                        transform: `translateY(${r[0] * ukuran.baris}px)`,
                        gridAutoRows: ukuran.baris - ukuran.celah,
                      }
                }
              >
                {k ? null : muat.slice(r[0] * n, r[1] * n)}
                {isi.slice(dari, Math.max(0, r[1] * n - geser)).map((g, i) => ubin(g, mulai + dari + i + 1, semua))}
                {tambahan}
              </ul>
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Petak abu-abu sepanjang daftar, terlihat di baris yang belum dihidupkan saat digulir sangat cepat. */
function AlasUbin({ baris, celah, penuh }: { baris: number; celah: number; penuh: number }) {
  const sisi = baris - celah;
  const gambar = `<svg xmlns='http://www.w3.org/2000/svg' width='${baris}' height='${baris}'><rect width='${sisi}' height='${sisi}' rx='14' fill='#eceeec'/></svg>`;
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0"
      style={{
        height: Math.max(0, penuh * baris - celah),
        backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(gambar)}")`,
        backgroundSize: `${baris}px ${baris}px`,
      }}
    />
  );
}
