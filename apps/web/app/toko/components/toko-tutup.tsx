import Image from "next/image";
import { judul, tepi } from "../../_pelanggan/gaya";
import type { PreferensiToko } from "../../_usaha/preferensi-toko";

export const tanggalPanjang = (tanggal: string) =>
  new Date(`${tanggal}T00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Pemberitahuan di atas halaman selama pemilik menutup tokonya sementara. */
export function TokoTutup({ preferensi }: { preferensi: PreferensiToko }) {
  return (
    <div
      className={`flex items-center gap-5 bg-(--t-acara-muda) py-5 sm:gap-8 ${tepi}`}
      role="status"
    >
      <Image
        alt=""
        className="size-24 shrink-0 object-contain sm:size-32"
        height={256}
        src="/assets/toko-online/toko-tutup.webp"
        width={256}
      />
      <div className="min-w-0">
        <p
          className={`${judul} text-[clamp(1.5rem,2.6vw,2.5rem)] leading-[1.05]`}
        >
          Toko sedang tutup
        </p>
        <p className="mt-2 max-w-[70ch] text-[1.0625rem] leading-relaxed break-words whitespace-pre-line">
          {preferensi.pesanTutup ||
            "Menu dan harganya tetap bisa dilihat. Pemesanan dibuka lagi nanti."}
        </p>
        {preferensi.bukaLagi ? (
          <p className="mt-1 font-semibold">
            Buka lagi {tanggalPanjang(preferensi.bukaLagi)}.
          </p>
        ) : null}
      </div>
    </div>
  );
}
