import { judul, tombolGaris, tombolGelap } from "../../_pelanggan/gaya";
import { infoLangganan } from "./data-akun";
import { NamaToko, TautanToko } from "./nama-toko";

const tanggalPanjang = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** Setiap porsi digambar sebagai satu kotak makan. */
export function SisaPorsi({
  terjadwal,
  porsiTerakhir,
  dijeda,
  onUbahStatus,
}: {
  /** Banyaknya kiriman terdekat yang jadi dikirim. */
  terjadwal: number;
  porsiTerakhir: string | null;
  dijeda: boolean;
  onUbahStatus: () => void;
}) {
  const { totalPorsi, sisaPorsi, namaPaket, toko } = infoLangganan;
  const diantar = totalPorsi - sisaPorsi;
  const ringkas = [
    { warna: "border-[#9fb0a5] bg-white", teks: `${diantar} sudah diantar` },
    { warna: "border-(--t-tinta) bg-(--t-acara)", teks: `${terjadwal} terjadwal` },
    {
      warna: "border-(--t-tinta) bg-(--t-langganan)",
      teks: `${sisaPorsi - terjadwal} belum dijadwalkan`,
    },
  ];

  return (
    <div className="grid items-center gap-x-[6vw] gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div>
        <h2
          className={`${judul} text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[0.95]`}
          id="judul-porsi"
        >
          Sisa {sisaPorsi} porsi
        </h2>
        <p className="mt-4 max-w-[46ch] text-[1.125rem] leading-relaxed">
          {namaPaket} dari <NamaToko slug={toko} />.{" "}
          {dijeda || !porsiTerakhir ? (
            "Selama dijeda, jatah porsi Anda tidak berkurang."
          ) : (
            <>
              Dengan jadwal ini, porsi terakhir tiba sekitar{" "}
              <strong className="font-semibold">
                {tanggalPanjang.format(new Date(`${porsiTerakhir}T00:00:00`))}
              </strong>
              .
            </>
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className={dijeda ? tombolGelap : tombolGaris}
            onClick={onUbahStatus}
            type="button"
          >
            {dijeda ? "Lanjutkan langganan" : "Jeda langganan"}
          </button>
          <TautanToko
            className={dijeda ? tombolGaris : tombolGelap}
            idToko={toko}
          >
            Tambah porsi
          </TautanToko>
        </div>
      </div>
      <div>
        <div aria-hidden="true" className="grid grid-cols-10 gap-[clamp(0.25rem,0.7vw,0.75rem)]">
          {Array.from({ length: totalPorsi }, (_, n) => (
            <span
              className={`relative aspect-[5/4] rounded-[22%] border-2 transition-colors duration-300 before:absolute before:inset-x-0 before:top-[30%] before:border-t-2 before:border-inherit ${ringkas[n < diantar ? 0 : n < diantar + terjadwal ? 1 : 2]!.warna}`}
              key={n}
            />
          ))}
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
          {ringkas.map((r) => (
            <li className="flex items-center gap-2" key={r.warna}>
              <span
                aria-hidden="true"
                className={`h-4 w-5 rounded-[5px] border-2 ${r.warna}`}
              />
              {r.teks}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
