import Link from "next/link";
import { gayaLatar, judul } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import type { Blok, Latar } from "../../_pelanggan/halaman";
import { useEtalase } from "./konteks";

/** Blok pembuka: judul, teks, dan tombol, sesuai urutan yang diatur pemilik. */
export function IsiBlok({
  blok,
  latar,
  ukuranJudul,
  className = "",
}: {
  blok: Blok[];
  latar: Latar;
  /** Kelas ukuran huruf judul. */
  ukuranJudul: string;
  className?: string;
}) {
  const { saring } = useEtalase();
  const gaya = gayaLatar[latar];
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {blok.map((b) => {
        const teks = b.atur.teks?.trim();
        if (b.sembunyi || !teks) return null;
        if (b.jenis === "judul") {
          return (
            <JudulNaik
              className={`${judul} w-full leading-[0.95] break-words ${ukuranJudul}`}
              data-atur={b.id}
              key={b.id}
              teks={teks}
            />
          );
        }
        if (b.jenis === "teks") {
          return (
            <p
              className="my-1 w-full max-w-[56ch] text-[1.125rem] leading-relaxed break-words whitespace-pre-line"
              data-atur={b.id}
              key={b.id}
            >
              {teks}
            </p>
          );
        }
        const tombol = b.atur.gaya === "garis" ? gaya.garis : gaya.penuh;
        const tujuan = b.atur.tujuan;
        return tujuan === "akun" ? (
          <Link
            className={`${tombol} mt-2`}
            data-atur={b.id}
            href="/akun"
            key={b.id}
          >
            {teks}
          </Link>
        ) : (
          <button
            className={`${tombol} mt-2`}
            data-atur={b.id}
            key={b.id}
            onClick={() =>
              saring(
                {
                  kategori: null,
                  layanan:
                    tujuan === "langganan"
                      ? "Langganan"
                      : tujuan === "acara"
                        ? "Katering Acara"
                        : null,
                },
                true,
              )
            }
            type="button"
          >
            {teks}
          </button>
        );
      })}
    </div>
  );
}
