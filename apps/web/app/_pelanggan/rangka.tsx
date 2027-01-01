import type { CSSProperties } from "react";
import { Rangka, Tulang } from "@/components/ui/rangka";
import { tepi } from "./gaya";

/**
 * Toko selama isinya dibaca dari browser: kepala, gambar besar, lalu menu.
 * Ukurannya mengikuti wadah, jadi sama bentuknya di dalam pratinjau kecil.
 */
export function RangkaToko() {
  return (
    <Rangka
      className="@container h-full overflow-hidden bg-white"
      label="Memuat toko"
    >
      <Kepala />
      <div className="relative">
        <Tulang className="h-[min(calc(var(--layar,100vh)*0.62),36rem)] w-full rounded-none" />
        <div
          className={`absolute inset-x-0 bottom-[14%] [--tulang:#d6dbd6] ${tepi}`}
        >
          <Tulang className="h-[clamp(1.75rem,4cqw,3.5rem)] w-3/5 max-w-[34rem] rounded-xl" />
          <Tulang className="mt-3 h-[clamp(1.75rem,4cqw,3.5rem)] w-2/5 max-w-[24rem] rounded-xl" />
          <Tulang className="mt-5 h-11 w-36 rounded-full" />
        </div>
      </div>
      <div className={`grid grid-cols-2 gap-4 pt-10 @5xl:grid-cols-4 ${tepi}`}>
        {[0, 1, 2, 3].map((k) => (
          <div className={k > 1 ? "@max-5xl:hidden" : ""} key={k}>
            <Tulang className="aspect-square rounded-[20px]" />
            <Tulang className="mt-4 h-4 w-3/4" />
            <Tulang className="mt-2.5 h-3.5 w-1/3" />
          </div>
        ))}
      </div>
    </Rangka>
  );
}

/** Rangka toko di belakang bingkai, hilang setelah tokonya selesai tampil. */
export function RangkaBingkai({
  lebar,
  tinggi,
  skala,
  siap,
}: {
  /** Ukuran layar toko sebelum diperkecil, dalam piksel. */
  lebar: number;
  tinggi: number;
  skala: number;
  siap: boolean;
}) {
  return (
    <div
      className={`pointer-events-none absolute top-0 left-1/2 origin-top transition-[visibility] duration-500 ${siap ? "invisible" : ""}`}
      style={
        {
          width: lebar,
          height: tinggi,
          transform: `translateX(-50%) scale(${skala})`,
          "--layar": `${tinggi}px`,
        } as CSSProperties
      }
    >
      <RangkaToko />
    </div>
  );
}

/** Checkout: isian di kiri, ringkasan pesanan di kanan. */
export function RangkaCheckout() {
  return (
    <Rangka className="min-h-dvh bg-white" label="Memuat checkout">
      <Kepala />
      <div className={`grid gap-10 pt-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16 ${tepi}`}>
        <div className="grid content-start gap-6">
          <Tulang className="h-9 w-56" />
          {[0, 1, 2, 3].map((k) => (
            <div className="grid gap-2.5" key={k}>
              <Tulang className="h-3.5 w-28" />
              <Tulang className="h-12 w-full rounded-xl" />
            </div>
          ))}
        </div>
        <Tulang className="h-80 rounded-[20px]" />
      </div>
    </Rangka>
  );
}

function Kepala() {
  return (
    <div className={`flex h-16 items-center gap-3 ${tepi}`}>
      <Tulang className="size-9 rounded-xl" />
      <Tulang className="h-4 w-40" />
      <Tulang className="ml-auto size-8 rounded-full" />
      <Tulang className="size-8 rounded-full" />
    </div>
  );
}
