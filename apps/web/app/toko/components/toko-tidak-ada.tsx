import Link from "next/link";
import { judul, tepi, tombolGelap } from "../../_pelanggan/gaya";
import { Kepala } from "../../_pelanggan/kepala";
import { warnaSajiola } from "../../_pelanggan/warna";
import { Tema } from "../../_pelanggan/tema";

/** `rumah` diisi bila tokonya ada, tetapi halamannya tidak. */
export function TokoTidakAda({ rumah }: { rumah?: string }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-(--t-tinta)">
      <Tema warna={warnaSajiola} />
      <Kepala aktif="toko" />
      <main
        className={`flex-1 bg-(--t-langganan) py-[clamp(2.5rem,7vw,7rem)] ${tepi}`}
        id="isi"
      >
        <h1
          className={`${judul} max-w-[16ch] text-[clamp(2.5rem,6.1vw,6.75rem)] leading-[0.95]`}
        >
          {rumah ? "Halaman ini tidak ditemukan" : "Toko ini tidak ditemukan"}
        </h1>
        <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-relaxed">
          {rumah
            ? "Halamannya mungkin sudah dipindah atau disembunyikan pemilik toko."
            : "Periksa lagi alamatnya, atau pilih dari daftar toko."}
        </p>
        <Link className={`${tombolGelap} mt-7`} href={rumah ?? "/toko"}>
          {rumah ? "Ke beranda toko" : "Lihat daftar toko"}
        </Link>
      </main>
    </div>
  );
}
