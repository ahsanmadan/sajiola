import { judul } from "../../_pelanggan/gaya";
import { NamaToko } from "./nama-toko";
import { formatRupiah, formatTanggal, type RiwayatPesanan } from "./data-akun";

export function Pesanan({ pesanan }: { pesanan: RiwayatPesanan }) {
  return (
    <article className="grid gap-x-[5vw] gap-y-5 border-t-2 border-(--t-tinta) py-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <h3
          className={`${judul} text-[clamp(1.375rem,2vw,1.875rem)] leading-tight`}
        >
          {pesanan.judul}
        </h3>
        <p className="mt-2">
          Dari <NamaToko slug={pesanan.toko} />
        </p>
        <p className="mt-1">
          {pesanan.waktu ?? (
            <>
              {pesanan.jenis === "Langganan" ? "Dibeli" : "Dikirim"}{" "}
              {formatTanggal(pesanan.tanggalKirim)}, {pesanan.jumlahPorsi} porsi
            </>
          )}
        </p>
        {pesanan.rincian?.map((baris) => (
          <p className="mt-1 break-words" key={baris}>
            {baris}
          </p>
        ))}
        <p className="mt-1">
          <strong className="font-semibold">
            {formatRupiah(pesanan.totalHarga)}
          </strong>
          {pesanan.belumOngkir ? " sebelum ongkir" : null}
          , {pesanan.statusPembayaran.toLocaleLowerCase("id-ID")}
        </p>
        <p className="mt-1 text-[0.9375rem] text-(--t-sekunder)">
          Nomor pesanan {pesanan.kode}
        </p>
      </div>
      <ol className="flex flex-col gap-3 sm:flex-row sm:gap-2">
        {pesanan.timeline.map((l) => (
          <li
            aria-current={l.aktif ? "step" : undefined}
            className="flex flex-1 gap-3 sm:block"
            key={l.judul}
          >
            <span
              aria-hidden="true"
              className={`block w-2.5 shrink-0 rounded-full sm:h-2.5 sm:w-full ${l.selesai ? "bg-(--t-tinta)" : l.aktif ? "bg-(--t-acara)" : "bg-[#dfe5dc]"}`}
            />
            <span className="block sm:mt-3">
              <span className="block leading-snug font-semibold">
                {l.judul}
                <span className="sr-only">
                  {l.selesai
                    ? ", selesai"
                    : l.aktif
                      ? ", sedang berlangsung"
                      : ", belum"}
                </span>
              </span>
              <span className="block text-[0.9375rem] text-(--t-sekunder)">
                {l.waktu.replace(" · ", ", ").replace(/(\d\d):(\d\d)/, "$1.$2")}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
}
