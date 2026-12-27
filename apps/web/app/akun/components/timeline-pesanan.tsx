import { CheckCircle, Circle } from "@phosphor-icons/react";
import { formatRupiah, formatTanggal, type RiwayatPesanan } from "./data-akun";

export function TimelinePesanan({ pesanan }: { pesanan: RiwayatPesanan }) {
  const gayaBayar =
    pesanan.statusPembayaran === "Lunas"
      ? "bg-[#cdf0cd] text-[#0f5f1f]"
      : pesanan.statusPembayaran === "DP Dibayar"
        ? "bg-[#e8f4fb] text-[#1b5e8a]"
        : "bg-[#f2f2f2] text-[#4a4a4a]";

  return (
    <article className="rounded-[20px] border border-[#e5e9e5] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#f2f4f2] px-2.5 py-0.5 text-[12px] font-medium text-[#101010]">
              {pesanan.kode}
            </span>
            <span className="text-[12px] text-[#5d685f]">{pesanan.jenis}</span>
          </div>
          <h3 className="mt-2 text-[15px] leading-6 font-semibold text-[#101010]">
            {pesanan.judul}
          </h3>
          <p className="mt-0.5 text-[13px] text-[#5d685f]">
            Kirim: {formatTanggal(pesanan.tanggalKirim)} · {pesanan.jumlahPorsi}{" "}
            porsi
          </p>
        </div>

        <div className="text-right">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${gayaBayar}`}
          >
            {pesanan.statusPembayaran}
          </span>
          <p className="mt-1.5 text-[15px] font-semibold text-[#101010]">
            {formatRupiah(pesanan.totalHarga)}
          </p>
        </div>
      </div>

      <ol className="mt-4 grid gap-3 border-t border-[#eef1ee] pt-4 sm:grid-cols-4">
        {pesanan.timeline.map((langkah) => (
          <li className="flex items-start gap-2.5 sm:block" key={langkah.judul}>
            <div className="mt-0.5 flex items-center gap-2 sm:mt-0">
              {langkah.selesai ? (
                <CheckCircle
                  aria-hidden="true"
                  className="shrink-0 text-[#015f1d]"
                  size={18}
                  weight="fill"
                />
              ) : langkah.aktif ? (
                <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#dce9de]">
                  <span className="size-2.5 rounded-full bg-[#015f1d]" />
                </span>
              ) : (
                <Circle
                  aria-hidden="true"
                  className="shrink-0 text-[#c4cbc4]"
                  size={18}
                />
              )}
              <span
                aria-hidden="true"
                className="hidden h-px flex-1 bg-[#e5e9e5] sm:block"
              />
            </div>
            <div className="sm:mt-2">
              <p
                className={`text-[13px] font-medium ${
                  langkah.selesai || langkah.aktif
                    ? "text-[#101010]"
                    : "text-[#7c867e]"
                }`}
              >
                {langkah.judul}
              </p>
              <p className="text-[12px] text-[#5d685f]">{langkah.waktu}</p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
