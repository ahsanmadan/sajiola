import { Rangka, Tulang } from "@/components/ui/rangka";
import { tepi } from "./gaya";

/** Toko selama isinya dibaca dari browser: kepala, gambar besar, lalu menu. */
export function RangkaToko() {
  return (
    <Rangka className="h-full overflow-hidden bg-white" label="Memuat toko">
      <Kepala />
      <Tulang className="h-[min(62vh,36rem)] w-full !rounded-none" />
      <div className={`grid grid-cols-2 gap-4 pt-10 lg:grid-cols-4 ${tepi}`}>
        {[0, 1, 2, 3].map((k) => (
          <div className={k > 1 ? "max-lg:hidden" : ""} key={k}>
            <Tulang className="aspect-square rounded-[20px]" />
            <Tulang className="mt-4 h-4 w-3/4" />
            <Tulang className="mt-2.5 h-3.5 w-1/3" />
          </div>
        ))}
      </div>
    </Rangka>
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
