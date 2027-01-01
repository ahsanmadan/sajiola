import type { ReactNode } from "react";

/* Satu kapsul hitam untuk bilah simpan. Toast di components/ui/sonner memakai ukuran yang sama. */

/** Tempat di awal area kerja untuk bilah simpan yang dirender dari dalam halaman. */
export const ID_TEMPAT_BILAH = "tempat-bilah-simpan";

export const gayaKapsul =
  "flex w-max max-w-full items-center gap-1.5 rounded-full bg-[#101010] p-1 pl-3.5 text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)]";
const tombol =
  "inline-flex h-7 min-w-16 shrink-0 cursor-pointer items-center justify-center rounded-full px-3 text-[13px] font-medium transition-[background-color,scale] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 max-md:h-9 max-md:px-4 motion-reduce:transition-none";
export const gayaKapsulLain = `${tombol} bg-[#303030] text-white hover:bg-[#434343]`;
export const gayaKapsulUtama = `${tombol} bg-white text-[#101010] hover:bg-[#e5e5e5]`;

/** Jatuh dari tepi atas saat ada perubahan, naik lagi setelah disimpan atau dibuang. */
export function KapsulSimpan({
  tampil,
  goyang = 0,
  teks = "Perubahan yang belum disimpan",
  form,
  onSimpan,
  onBuang,
  sibuk = false,
  mati = false,
  isiSimpan = "Simpan",
}: {
  tampil: boolean;
  /** Bertambah setiap kali pengguna mencoba pergi. */
  goyang?: number;
  teks?: string;
  /** Id formulir yang dikirim. Tanpa ini `onSimpan` yang dipanggil. */
  form?: string;
  onSimpan?: () => void;
  onBuang: () => void;
  sibuk?: boolean;
  mati?: boolean;
  isiSimpan?: ReactNode;
}) {
  return (
    <div className="pointer-events-none sticky top-2 z-50 h-0">
      <div
        aria-hidden={!tampil}
        className="kapsul-turun absolute inset-x-0 top-0 mx-auto w-max max-w-full"
        data-tampil={tampil}
        inert={!tampil}
        role={tampil ? "status" : undefined}
      >
        <div className={`${gayaKapsul} ${goyang ? "menu-savebar-shake" : ""}`} key={goyang}>
          <span className="mr-1.5 min-w-0 truncate text-[13px] font-medium">{teks}</span>
          <button className={gayaKapsulLain} disabled={sibuk} onClick={onBuang} type="button">
            Buang
          </button>
          <button
            aria-busy={sibuk}
            aria-label={sibuk ? "Menyimpan" : "Simpan"}
            className={gayaKapsulUtama}
            disabled={sibuk || mati}
            form={form}
            onClick={onSimpan}
            type={form ? "submit" : "button"}
          >
            {isiSimpan}
          </button>
        </div>
      </div>
    </div>
  );
}
