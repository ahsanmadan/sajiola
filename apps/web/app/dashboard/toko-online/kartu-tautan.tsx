import { alamatPublik } from "../../_usaha/pengaturan-usaha";
import { GambarToko } from "@/app/_pelanggan/gambar";

/** Perkiraan kartu yang muncul saat tautan dikirim di aplikasi chat. */
export function KartuTautan({
  alamat,
  gambar,
  judul,
  keterangan,
}: {
  alamat: string;
  gambar: string;
  judul: string;
  keterangan: string;
}) {
  return (
    <div className="rounded-2xl bg-[#eef3ec] p-3">
      <div className="ml-auto max-w-72 overflow-hidden rounded-xl rounded-tr-sm bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
        <div className="relative grid aspect-[1.91/1] place-items-center bg-[#dfe7db]">
          {gambar ? (
            <GambarToko
              alt=""
              className="object-cover"
              fill
              sizes="288px"
              src={gambar}
            />
          ) : (
            <span aria-hidden="true" className="text-[28px] font-semibold text-[#35581f]">
              {judul.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div className="px-3 py-2 text-[13px] leading-5 wrap-anywhere">
          <p className="line-clamp-2 font-semibold text-[#101010]">{judul}</p>
          {keterangan ? (
            <p className="line-clamp-2 text-[#4a4a4a]">{keterangan}</p>
          ) : null}
          <p className="truncate text-[12px] text-[#616161]">{alamatPublik(alamat)}</p>
        </div>
      </div>
    </div>
  );
}
